import fs from 'fs';
import express from 'express';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import bcrypt from 'bcryptjs';
import session from 'express-session';
import FileStoreFactory from 'session-file-store';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { isSupabaseReady } from './src/server/supabase';
import {
  SupabaseSessionStore,
  lookupSessionFromStore,
  invalidateSessionsForUser,
  cleanupExpiredSupabaseSessions,
} from './src/server/sessionStore';
import { userDb, tokenDb, initializeDatabase } from './src/server/db';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const IS_DEV = process.env.NODE_ENV !== 'production';
const isProduction = process.env.NODE_ENV === 'production';

// Fail safely during production startup if SESSION_SECRET is missing
if (isProduction && !process.env.SESSION_SECRET) {
  console.error(
    '[Security] FATAL: SESSION_SECRET environment variable is missing in production. Halting startup.'
  );
  process.exit(1);
}

// In production, Supabase PostgreSQL is required; local JSON storage is not permitted
if (isProduction && !isSupabaseReady()) {
  console.error(
    '[Security] FATAL: Supabase credentials (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY) are required in production. Halting startup.'
  );
  process.exit(1);
}

const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  'raga-wellness-dev-session-secret-local-only-do-not-use-in-prod';

if (!isProduction && !process.env.SESSION_SECRET) {
  console.warn(
    '[Security] Notice: Using consistent development session secret. Set SESSION_SECRET in production.'
  );
}

// Enable trust proxy for Cloud Run and reverse-proxy deployment
app.set('trust proxy', 1);

app.use(express.json());

// Persistent Server-Managed Session Store
declare module 'express-session' {
  interface SessionData {
    userId?: string;
    tokenVersion?: number;
    userEmail?: string;
    loginTime?: number;
  }
}

const DATA_SESSIONS_DIR = path.resolve(process.cwd(), 'data', 'sessions');
if (!fs.existsSync(DATA_SESSIONS_DIR)) {
  fs.mkdirSync(DATA_SESSIONS_DIR, { recursive: true });
}

// Initialize session store: PostgreSQL-backed via Supabase when configured, FileStore in local dev
let sessionStore: session.Store;
if (isSupabaseReady()) {
  console.log('[Server] Using PostgreSQL-backed persistent session storage (Supabase).');
  sessionStore = new SupabaseSessionStore();
} else {
  console.log('[Server] Using development file session store (data/sessions).');
  const FileStore = FileStoreFactory(session);
  sessionStore = new FileStore({
    path: DATA_SESSIONS_DIR,
    ttl: 7 * 24 * 60 * 60, // 7 days in seconds
    retries: 1,
    reapInterval: 60 * 60,
    logFn: () => {},
  });
}

const isSecureCookie =
  process.env.COOKIE_SECURE !== undefined
    ? process.env.COOKIE_SECURE === 'true'
    : isProduction;

app.use(
  session({
    store: sessionStore,
    name: 'raga_session',
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      secure: isSecureCookie,
      sameSite: isSecureCookie ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
  })
);

// Helper: Resolve session from Cookie or Bearer token (for cross-origin/iframe environments)
async function getSessionFromRequest(
  req: express.Request
): Promise<{ userId?: string; tokenVersion?: number } | null> {
  if (req.session && req.session.userId) {
    return {
      userId: req.session.userId,
      tokenVersion: req.session.tokenVersion || 1,
    };
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const sid = authHeader.substring(7).trim();
    if (sid && /^[\w-]+$/.test(sid)) {
      try {
        const sessData = await lookupSessionFromStore(sessionStore, sid);
        if (sessData && sessData.userId) {
          return {
            userId: sessData.userId,
            tokenVersion: sessData.tokenVersion || 1,
          };
        }
      } catch (e) {
        console.error('[Server] Error reading session from store for Bearer token:', e);
      }
    }
  }
  return null;
}

// Middleware: Authenticate Request via Server-Managed Session
async function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const sessionInfo = await getSessionFromRequest(req);
  if (!sessionInfo || !sessionInfo.userId) {
    return res.status(401).json({
      success: false,
      authenticated: false,
      error: 'Authentication required. Please log in.',
    });
  }

  let user;
  try {
    user = await userDb.findById(sessionInfo.userId);
  } catch (err: any) {
    console.error('[requireAuth] Database lookup error:', err?.message || err);
    return res.status(503).json({
      success: false,
      authenticated: false,
      error: 'Authentication database is temporarily unavailable. Please try again shortly.',
    });
  }

  if (!user) {
    if (req.session) req.session.destroy(() => {});
    res.clearCookie('raga_session');
    return res.status(401).json({
      success: false,
      authenticated: false,
      error: 'Account not found. Please log in again.',
    });
  }

  const currentVersion = user.tokenVersion || 1;
  const sessionVersion = sessionInfo.tokenVersion || 1;
  if (currentVersion !== sessionVersion) {
    if (req.session) req.session.destroy(() => {});
    res.clearCookie('raga_session');
    return res.status(401).json({
      success: false,
      authenticated: false,
      error: 'Session has been invalidated due to a password reset. Please log in again with your new credentials.',
    });
  }

  (req as any).user = user;
  next();
}

// In-memory sliding window rate limiter for auth endpoints
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= maxRequests) {
    return false;
  }

  entry.count += 1;
  return true;
}

// Cleanup rate limit map every 10 minutes and expired sessions
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap.entries()) {
    if (now > entry.resetAt) {
      rateLimitMap.delete(key);
    }
  }
  tokenDb.cleanupExpired().catch((e) => console.error('Error during token cleanup:', e));
  cleanupExpiredSupabaseSessions().catch((e) => console.error('Error during session cleanup:', e));
}, 10 * 60 * 1000);

// Helper to check if SMTP email service is configured
function getEmailTransporter() {
  if (
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  ) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return null;
}

// Helper: Hash a reset token for secure storage
function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

// -------------------------------------------------------------
// 1. User Registration: POST /api/auth/register
// -------------------------------------------------------------
app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, email, dateOfBirth, password } = req.body;

    if (!fullName || !email || !dateOfBirth || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please fill in all required fields.',
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid email address.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long.',
      });
    }

    let existingUser;
    try {
      existingUser = await userDb.findByEmail(cleanEmail);
    } catch (dbErr) {
      console.error('Database lookup error during registration:', dbErr);
      return res.status(503).json({
        success: false,
        error: 'Authentication database is temporarily unavailable. Please try again shortly.',
      });
    }

    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'An account with this email address is already registered.',
      });
    }

    // Secure password hashing with bcrypt (salt rounds = 12)
    const passwordHash = await bcrypt.hash(password, 12);
    const userId = `user_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

    let newUser;
    try {
      newUser = await userDb.create({
        id: userId,
        fullName: String(fullName).trim(),
        email: cleanEmail,
        dateOfBirth: String(dateOfBirth),
        passwordHash,
      });
    } catch (createErr: any) {
      console.error('Database save error during registration:', createErr);
      return res.status(503).json({
        success: false,
        error: createErr.message || 'Unable to save user account to database. Please try again shortly.',
      });
    }

    // Establish server-managed session with session regeneration to prevent session fixation
    req.session.regenerate((err) => {
      if (err) {
        console.error('Session regeneration error during registration:', err);
        return res.status(500).json({
          success: false,
          error: 'Failed to initialize session. Please try logging in.',
        });
      }

      req.session.userId = newUser.id;
      req.session.tokenVersion = newUser.tokenVersion || 1;
      req.session.userEmail = newUser.email;
      req.session.loginTime = Date.now();

      req.session.save((saveErr) => {
        if (saveErr) {
          console.error('Session save error during registration:', saveErr);
          return res.status(500).json({
            success: false,
            error: 'Failed to persist session. Please try logging in.',
          });
        }

        // Return sanitized user profile (NO password or hash)
        return res.status(201).json({
          success: true,
          authenticated: true,
          sessionToken: req.sessionID,
          user: {
            id: newUser.id,
            fullName: newUser.fullName,
            email: newUser.email,
            dateOfBirth: newUser.dateOfBirth,
            createdAt: newUser.createdAt,
          },
        });
      });
    });
  } catch (err: any) {
    console.error('Registration Error:', err.message || err);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while creating your account. Please try again.',
    });
  }
});

// -------------------------------------------------------------
// 2. User Login: POST /api/auth/login
// -------------------------------------------------------------
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both email and password.',
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();

    // Rate limiting: max 15 failed login attempts per IP/email per 15 mins
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rateKey = `login_${cleanEmail}_${clientIp}`;
    if (!checkRateLimit(rateKey, 15, 15 * 60 * 1000)) {
      return res.status(429).json({
        success: false,
        error: 'Too many login attempts. Please wait a few minutes before trying again.',
      });
    }

    let user;
    try {
      user = await userDb.findByEmail(cleanEmail);
    } catch (dbErr) {
      console.error('Database lookup error during login:', dbErr);
      return res.status(503).json({
        success: false,
        error: 'Authentication database is temporarily unavailable. Please try again shortly.',
      });
    }

    if (!user) {
      // Dummy compare to avoid timing side-channel attacks for email enumeration
      await bcrypt.compare(password, '$2a$12$e80yq9B2b1F5kZ5Yx9q5peq6V3G3m4Yv8g2K1n5M7P9R1S3T5U7W.');
      return res.status(401).json({
        success: false,
        error: 'Incorrect email or password.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Incorrect email or password.',
      });
    }

    // Establish server-managed session with session regeneration to prevent session fixation
    req.session.regenerate((err) => {
      if (err) {
        console.error('Session regeneration error during login:', err);
        return res.status(500).json({
          success: false,
          error: 'Could not initialize session. Please try again.',
        });
      }

      req.session.userId = user.id;
      req.session.tokenVersion = user.tokenVersion || 1;
      req.session.userEmail = user.email;
      req.session.loginTime = Date.now();

      req.session.save((saveErr) => {
        if (saveErr) {
          console.error('Session save error during login:', saveErr);
          return res.status(500).json({
            success: false,
            error: 'Could not persist session. Please try again.',
          });
        }

        // Return sanitized user record (NO password or hash)
        return res.json({
          success: true,
          authenticated: true,
          sessionToken: req.sessionID,
          user: {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            dateOfBirth: user.dateOfBirth,
            createdAt: user.createdAt,
          },
        });
      });
    });
  } catch (err: any) {
    console.error('Login Error:', err.message || err);
    return res.status(500).json({
      success: false,
      error: 'An unexpected error occurred during login. Please try again.',
    });
  }
});

// -------------------------------------------------------------
// 3. Current Session Retrieval: GET /api/auth/me
// Returns current authenticated profile derived solely from session
// -------------------------------------------------------------
app.get('/api/auth/me', async (req, res) => {
  const sessionInfo = await getSessionFromRequest(req);
  if (!sessionInfo || !sessionInfo.userId) {
    return res.status(401).json({
      success: false,
      authenticated: false,
      error: 'Not authenticated. No active server session found.',
    });
  }

  let user;
  try {
    user = await userDb.findById(sessionInfo.userId);
  } catch (err: any) {
    console.error('[Me] Database lookup error:', err?.message || err);
    return res.status(503).json({
      success: false,
      authenticated: false,
      error: 'Authentication database is temporarily unavailable. Please try again shortly.',
    });
  }

  if (!user) {
    if (req.session) req.session.destroy(() => {});
    res.clearCookie('raga_session');
    return res.status(401).json({
      success: false,
      authenticated: false,
      error: 'User account not found.',
    });
  }

  // Check tokenVersion to guarantee that password reset invalidates old sessions
  const currentVersion = user.tokenVersion || 1;
  const sessionVersion = sessionInfo.tokenVersion || 1;
  if (currentVersion !== sessionVersion) {
    if (req.session) req.session.destroy(() => {});
    res.clearCookie('raga_session');
    return res.status(401).json({
      success: false,
      authenticated: false,
      error: 'Session has been invalidated due to a password reset. Please log in again.',
    });
  }

  return res.json({
    success: true,
    authenticated: true,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      dateOfBirth: user.dateOfBirth,
      createdAt: user.createdAt,
    },
  });
});

// Diagnostic & Health Check Endpoint
app.get('/api/auth/health', async (_req, res) => {
  const health = await userDb.healthCheck();
  const statusCode = health.status === 'healthy' ? 200 : 503;
  return res.status(statusCode).json(health);
});

// -------------------------------------------------------------
// 4. Session Logout: POST /api/auth/logout
// Destroys server-side session and clears the session cookie
// -------------------------------------------------------------
app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const sid = authHeader.substring(7).trim();
    if (sid && /^[\w-]+$/.test(sid)) {
      sessionStore.destroy(sid, () => {});
    }
  }

  if (req.session) {
    req.session.destroy((err) => {
      res.clearCookie('raga_session');
      if (err) {
        console.error('[Logout] Error destroying session:', err);
        return res.status(500).json({
          success: false,
          error: 'An error occurred while destroying the session.',
        });
      }
      return res.json({
        success: true,
        message: 'Logged out successfully.',
      });
    });
  } else {
    res.clearCookie('raga_session');
    return res.json({
      success: true,
      message: 'Logged out successfully.',
    });
  }
});

// -------------------------------------------------------------
// 5. Account Migration: POST /api/auth/migrate-local-account
// Migrates legacy localStorage accounts safely to the server database
// -------------------------------------------------------------
app.post('/api/auth/migrate-local-account', async (req, res) => {
  try {
    const { fullName, email, dateOfBirth, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Invalid migration data.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const existing = await userDb.findByEmail(cleanEmail);

    if (existing) {
      // User already migrated to server: verify password
      const isMatch = await bcrypt.compare(password, existing.passwordHash);
      if (isMatch) {
        req.session.regenerate((err) => {
          if (err) return res.status(500).json({ success: false, error: 'Session creation failed.' });
          req.session.userId = existing.id;
          req.session.tokenVersion = existing.tokenVersion || 1;
          req.session.userEmail = existing.email;
          req.session.save(() => {
            return res.json({
              success: true,
              authenticated: true,
              migrated: false,
              user: {
                id: existing.id,
                fullName: existing.fullName,
                email: existing.email,
                dateOfBirth: existing.dateOfBirth,
              },
            });
          });
        });
        return;
      } else {
        return res.status(401).json({ success: false, error: 'Password does not match existing account.' });
      }
    }

    // Hash and migrate to server database
    const passwordHash = await bcrypt.hash(password, 12);
    const userId = `user_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

    const newUser = await userDb.create({
      id: userId,
      fullName: fullName ? String(fullName).trim() : 'Registered User',
      email: cleanEmail,
      dateOfBirth: dateOfBirth ? String(dateOfBirth) : '2000-01-01',
      passwordHash,
    });

    req.session.regenerate((err) => {
      if (err) return res.status(500).json({ success: false, error: 'Session creation failed.' });
      req.session.userId = newUser.id;
      req.session.tokenVersion = newUser.tokenVersion || 1;
      req.session.userEmail = newUser.email;
      req.session.save(() => {
        return res.status(201).json({
          success: true,
          authenticated: true,
          migrated: true,
          user: {
            id: newUser.id,
            fullName: newUser.fullName,
            email: newUser.email,
            dateOfBirth: newUser.dateOfBirth,
          },
        });
      });
    });
  } catch (err: any) {
    console.error('Migration error:', err.message || err);
    return res.status(500).json({ success: false, error: 'Migration failed.' });
  }
});

// -------------------------------------------------------------
// 4. Request Password Reset: POST /api/auth/forgot-password
// Generates single-use token; stores ONLY the token hash in DB
// -------------------------------------------------------------
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email address.',
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email address format.',
      });
    }

    // Rate limiting: max 5 requests per 15 minutes per IP/email
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rateKey = `forgot_${cleanEmail}_${clientIp}`;
    if (!checkRateLimit(rateKey, 5, 15 * 60 * 1000)) {
      return res.status(429).json({
        success: false,
        error: 'Too many password reset requests. Please wait 15 minutes before trying again.',
      });
    }

    const user = await userDb.findByEmail(cleanEmail);
    const transporter = getEmailTransporter();
    const appUrl = (process.env.APP_URL || `http://localhost:${PORT}`).replace(/\/$/, '');

    // If user exists, create token and hash it
    let rawToken: string | null = null;
    let resetUrl: string | null = null;

    if (user) {
      rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = hashToken(rawToken);
      const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes

      // Store ONLY the token hash in database!
      await tokenDb.create({
        id: `tok_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
        email: cleanEmail,
        tokenHash,
        expiresAt,
      });

      resetUrl = `${appUrl}/reset-password?token=${rawToken}`;
    }

    if (transporter) {
      // If user exists and SMTP is active, dispatch real email
      if (user && resetUrl) {
        try {
          await transporter.sendMail({
            from: process.env.SMTP_FROM || `"RagaWellness" <no-reply@${new URL(appUrl).hostname}>`,
            to: cleanEmail,
            subject: 'Reset Your RagaWellness Password',
            text: `You requested a password reset for your RagaWellness account.\n\nClick the link below to set a new password:\n${resetUrl}\n\nThis single-use link expires in 15 minutes.\nIf you did not make this request, you can safely ignore this email.\n\nWarm regards,\nThe RagaWellness Team`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background-color: #F3FBF6; border-radius: 16px; border: 1px solid #DDF4E8;">
                <h2 style="color: #123D2E; margin-bottom: 16px;">RagaWellness Password Reset</h2>
                <p style="color: #37474F; line-height: 1.6; font-size: 15px;">
                  You requested to reset your password for your RagaWellness account associated with <strong>${cleanEmail}</strong>.
                </p>
                <div style="margin: 28px 0; text-align: center;">
                  <a href="${resetUrl}" style="background-color: #176B4D; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 9999px; font-weight: bold; font-size: 15px; display: inline-block;">
                    Reset My Password
                  </a>
                </div>
                <p style="color: #60766D; font-size: 13px; line-height: 1.5;">
                  This link is single-use and will expire in <strong>15 minutes</strong>.<br/>
                  If you did not request this, please disregard this email. Your account remains secure.
                </p>
              </div>
            `,
          });
        } catch (mailError: any) {
          console.error('SMTP Error:', mailError.message || mailError);
        }
      }

      // Consistent response to prevent email-address enumeration
      return res.json({
        success: true,
        emailSent: true,
        message: 'If an account exists for this email address, password reset instructions have been dispatched.',
      });
    } else {
      // SMTP is NOT configured: do NOT fake that an email was sent!
      if (!user) {
        return res.json({
          success: true,
          emailSent: false,
          requiresEmailConfig: true,
          message: 'If an account exists for this email address, password reset instructions would be dispatched.',
        });
      }

      return res.json({
        success: true,
        emailSent: false,
        requiresEmailConfig: true,
        message: 'A secure reset token was created in the persistent database. However, SMTP email delivery is not configured on this server.',
        devResetUrl: IS_DEV ? resetUrl : undefined,
        resetUrl: IS_DEV ? resetUrl : undefined,
        token: IS_DEV ? rawToken : undefined,
      });
    }
  } catch (error: any) {
    console.error('Forgot Password Handler Error:', error);
    return res.status(500).json({
      success: false,
      error: 'An unexpected server error occurred while processing your request.',
    });
  }
});

// -------------------------------------------------------------
// 5. Verify Reset Token: GET /api/auth/verify-reset-token
// Verifies raw token against stored SHA-256 hash in database
// -------------------------------------------------------------
app.get('/api/auth/verify-reset-token', async (req, res) => {
  const rawToken = req.query.token;

  if (!rawToken || typeof rawToken !== 'string') {
    return res.status(400).json({
      valid: false,
      error: 'Missing or malformed password reset token.',
    });
  }

  const tokenHash = hashToken(rawToken);
  const record = await tokenDb.findByHash(tokenHash);

  if (!record) {
    return res.status(404).json({
      valid: false,
      error: 'This password reset link is invalid or does not exist.',
    });
  }

  if (record.used) {
    return res.status(410).json({
      valid: false,
      used: true,
      error: 'This password reset link has already been used. Please request a new link.',
    });
  }

  if (Date.now() > record.expiresAt) {
    return res.status(410).json({
      valid: false,
      expired: true,
      error: 'This password reset link has expired (15-minute validity). Please request a new link.',
    });
  }

  return res.json({
    valid: true,
    email: record.email,
  });
});

// -------------------------------------------------------------
// 6. Complete Password Reset: POST /api/auth/reset-password
// Hashes new password, persists in server database, marks token used
// -------------------------------------------------------------
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token: rawToken, newPassword } = req.body;

    if (!rawToken || typeof rawToken !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Missing reset token.',
      });
    }

    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'New password must be at least 6 characters long.',
      });
    }

    const tokenHash = hashToken(rawToken);
    const record = await tokenDb.findByHash(tokenHash);

    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Invalid password reset token.',
      });
    }

    if (record.used) {
      return res.status(410).json({
        success: false,
        error: 'This reset token has already been used. Please request a fresh reset link.',
      });
    }

    if (Date.now() > record.expiresAt) {
      return res.status(410).json({
        success: false,
        error: 'This reset token has expired. Please request a new reset link.',
      });
    }

    // Hash the new password with bcrypt (salt rounds = 12)
    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    // Persist new password hash in the server-side database (increments tokenVersion)
    const updated = await userDb.updatePassword(record.email, newPasswordHash);
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: 'The account associated with this reset link was not found.',
      });
    }

    // Invalidate all active sessions for this user:
    // 1. Purge active session files on disk
    const targetUser = await userDb.findByEmail(record.email);
    if (targetUser) {
      await invalidateSessionsForUser(targetUser.id);
    }
    // 2. Destroy current caller's session if it belongs to this account
    if (req.session && req.session.userId === targetUser?.id) {
      req.session.destroy(() => {});
      res.clearCookie('raga_session');
    }

    // Invalidate the token immediately in persistent database
    await tokenDb.markUsed(tokenHash);

    return res.json({
      success: true,
      email: record.email,
      message: 'Password successfully updated in server database.',
    });
  } catch (err: any) {
    console.error('Password reset error:', err.message || err);
    return res.status(500).json({
      success: false,
      error: 'An internal server error occurred while resetting your password.',
    });
  }
});

// -------------------------------------------------------------
// 7. Protected User Profile: GET /api/user/profile
// Derives user identity strictly from server-managed session
// -------------------------------------------------------------
app.get('/api/user/profile', requireAuth, (req, res) => {
  const user = (req as any).user;
  return res.json({
    success: true,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      dateOfBirth: user.dateOfBirth,
      createdAt: user.createdAt,
    },
  });
});

// Vite Development or Production Static Serving
async function startServer() {
  await initializeDatabase();

  if (IS_DEV) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RagaWellness server running on port ${PORT}`);
  });
}

startServer();
