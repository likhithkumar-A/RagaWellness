import fs from 'fs';
import path from 'path';
import {
  isSupabaseReady,
  testSupabaseConnection,
  supabaseFindUserByEmail,
  supabaseFindUserById,
  supabaseGetAllUsers,
  supabaseCreateUser,
  supabaseUpdatePassword,
  supabaseInvalidateSessions,
  supabaseCreateToken,
  supabaseFindTokenByHash,
  supabaseMarkTokenUsed,
  migrateLegacyUsersToSupabase,
} from './supabase';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const USERS_BACKUP_FILE = path.join(DATA_DIR, 'users.backup.json');
const TOKENS_FILE = path.join(DATA_DIR, 'reset_tokens.json');
const TOKENS_BACKUP_FILE = path.join(DATA_DIR, 'reset_tokens.backup.json');

export interface DbUser {
  id: string;
  fullName: string;
  email: string; // stored normalized (lowercase, trimmed)
  dateOfBirth: string;
  passwordHash: string; // bcrypt hash
  createdAt: string;
  updatedAt: string;
  tokenVersion?: number; // increments on password change to invalidate all existing sessions
}

export interface DbResetToken {
  id: string;
  email: string;
  tokenHash: string; // SHA-256 hash of the plain token
  expiresAt: number;
  used: boolean;
  usedAt?: number;
  createdAt: number;
}

// In-memory synchronized caches for zero-latency lookups and resilience
let userCache: DbUser[] | null = null;
let tokenCache: DbResetToken[] | null = null;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

/**
 * Resilient JSON file reader with automatic backup restoration.
 * NEVER overwrites or wipes data on read errors.
 */
export function safeReadUsersWithBackup(): DbUser[] {
  ensureDataDir();

  // Try reading primary users.json
  if (fs.existsSync(USERS_FILE)) {
    try {
      const content = fs.readFileSync(USERS_FILE, 'utf-8').trim();
      if (content.length > 0) {
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          if (parsed.length > 0 && !fs.existsSync(USERS_BACKUP_FILE)) {
            try {
              fs.writeFileSync(USERS_BACKUP_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
            } catch {}
          }
          userCache = parsed;
          return parsed;
        }
      }
    } catch (readErr) {
      console.error('Warning: Failed reading primary users.json:', readErr);
    }
  }

  // Primary failed, empty, or missing: Try recovering from backup file
  if (fs.existsSync(USERS_BACKUP_FILE)) {
    try {
      const backupContent = fs.readFileSync(USERS_BACKUP_FILE, 'utf-8').trim();
      if (backupContent.length > 0) {
        const parsedBackup = JSON.parse(backupContent);
        if (Array.isArray(parsedBackup) && parsedBackup.length > 0) {
          console.warn(`Recovered ${parsedBackup.length} user account(s) from users.backup.json`);
          fs.writeFileSync(USERS_FILE, JSON.stringify(parsedBackup, null, 2), 'utf-8');
          userCache = parsedBackup;
          return parsedBackup;
        }
      }
    } catch (backupErr) {
      console.error('Warning: Failed reading users.backup.json:', backupErr);
    }
  }

  // If in-memory cache exists from a previous valid read, return it rather than returning empty
  if (userCache !== null && userCache.length > 0) {
    return userCache;
  }

  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), 'utf-8');
    fs.writeFileSync(USERS_BACKUP_FILE, JSON.stringify([], null, 2), 'utf-8');
  }

  userCache = [];
  return [];
}

/**
 * Atomic write to disk with immediate backup synchronization
 */
export function safeWriteUsersWithBackup(users: DbUser[]): void {
  ensureDataDir();

  // Safety safeguard: Never write an empty array over an existing populated database!
  if (users.length === 0 && userCache !== null && userCache.length > 0) {
    throw new Error('Refusing to overwrite existing user accounts with an empty array.');
  }

  const payload = JSON.stringify(users, null, 2);
  const tmpFile = `${USERS_FILE}.${Date.now()}.${Math.random().toString(36).substring(2, 7)}.tmp`;

  try {
    fs.writeFileSync(tmpFile, payload, 'utf-8');
    fs.renameSync(tmpFile, USERS_FILE);

    // Synchronize backup file atomically
    const backupTmp = `${USERS_BACKUP_FILE}.${Date.now()}.${Math.random().toString(36).substring(2, 7)}.tmp`;
    fs.writeFileSync(backupTmp, payload, 'utf-8');
    fs.renameSync(backupTmp, USERS_BACKUP_FILE);

    userCache = [...users];
  } catch (err) {
    console.error('Fatal error writing users database:', err);
    try {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    } catch {}
    throw err;
  }
}

/**
 * Resilient JSON reader for reset tokens
 */
export function safeReadTokensWithBackup(): DbResetToken[] {
  ensureDataDir();

  if (fs.existsSync(TOKENS_FILE)) {
    try {
      const content = fs.readFileSync(TOKENS_FILE, 'utf-8').trim();
      if (content.length > 0) {
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          tokenCache = parsed;
          return parsed;
        }
      }
    } catch (readErr) {
      console.error('Warning: Failed reading reset_tokens.json:', readErr);
    }
  }

  if (fs.existsSync(TOKENS_BACKUP_FILE)) {
    try {
      const backupContent = fs.readFileSync(TOKENS_BACKUP_FILE, 'utf-8').trim();
      if (backupContent.length > 0) {
        const parsedBackup = JSON.parse(backupContent);
        if (Array.isArray(parsedBackup)) {
          fs.writeFileSync(TOKENS_FILE, JSON.stringify(parsedBackup, null, 2), 'utf-8');
          tokenCache = parsedBackup;
          return parsedBackup;
        }
      }
    } catch {}
  }

  if (tokenCache !== null) {
    return tokenCache;
  }

  if (!fs.existsSync(TOKENS_FILE)) {
    fs.writeFileSync(TOKENS_FILE, JSON.stringify([], null, 2), 'utf-8');
  }

  tokenCache = [];
  return [];
}

/**
 * Atomic write for reset tokens
 */
export function safeWriteTokensWithBackup(tokens: DbResetToken[]): void {
  ensureDataDir();
  const payload = JSON.stringify(tokens, null, 2);
  const tmpFile = `${TOKENS_FILE}.${Date.now()}.${Math.random().toString(36).substring(2, 7)}.tmp`;

  try {
    fs.writeFileSync(tmpFile, payload, 'utf-8');
    fs.renameSync(tmpFile, TOKENS_FILE);

    try {
      fs.writeFileSync(TOKENS_BACKUP_FILE, payload, 'utf-8');
    } catch {}

    tokenCache = [...tokens];
  } catch (err) {
    console.error('Error writing tokens file:', err);
    try {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    } catch {}
    throw err;
  }
}

// User Database Operations
// When Supabase is configured: strictly routes all operations to Supabase PostgreSQL without silent local fallbacks.
// When Supabase is not configured: runs in explicit local development mode using resilient local JSON files.
export const userDb = {
  getAll: async (): Promise<DbUser[]> => {
    if (isSupabaseReady()) {
      return await supabaseGetAllUsers();
    }
    return safeReadUsersWithBackup();
  },

  findByEmail: async (email: string): Promise<DbUser | null> => {
    if (!email || typeof email !== 'string') return null;
    const normalized = email.trim().toLowerCase();

    if (isSupabaseReady()) {
      return await supabaseFindUserByEmail(normalized);
    }

    const localUsers = safeReadUsersWithBackup();
    return localUsers.find((u) => u.email.trim().toLowerCase() === normalized) || null;
  },

  findById: async (id: string): Promise<DbUser | null> => {
    if (!id || typeof id !== 'string') return null;

    if (isSupabaseReady()) {
      return await supabaseFindUserById(id);
    }

    const localUsers = safeReadUsersWithBackup();
    return localUsers.find((u) => u.id === id) || null;
  },

  create: async (userData: {
    id: string;
    fullName: string;
    email: string;
    dateOfBirth: string;
    passwordHash: string;
  }): Promise<DbUser> => {
    const normalized = userData.email.trim().toLowerCase();

    if (isSupabaseReady()) {
      // In Supabase mode, never create a local-only account
      const existing = await supabaseFindUserByEmail(normalized);
      if (existing) {
        throw new Error('An account with this email already exists.');
      }

      return await supabaseCreateUser({
        id: userData.id,
        fullName: userData.fullName.trim(),
        email: normalized,
        dateOfBirth: userData.dateOfBirth,
        passwordHash: userData.passwordHash,
      });
    }

    // Local JSON development mode ONLY
    const existing = await userDb.findByEmail(normalized);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const now = new Date().toISOString();
    const newUser: DbUser = {
      id: userData.id,
      fullName: userData.fullName.trim(),
      email: normalized,
      dateOfBirth: userData.dateOfBirth,
      passwordHash: userData.passwordHash,
      createdAt: now,
      updatedAt: now,
      tokenVersion: 1,
    };

    const localUsers = safeReadUsersWithBackup();
    localUsers.push(newUser);
    safeWriteUsersWithBackup(localUsers);
    return newUser;
  },

  updatePassword: async (email: string, passwordHash: string): Promise<boolean> => {
    const normalized = email.trim().toLowerCase();

    if (isSupabaseReady()) {
      return await supabaseUpdatePassword(normalized, passwordHash);
    }

    // Local JSON development mode ONLY
    const localUsers = safeReadUsersWithBackup();
    const index = localUsers.findIndex((u) => u.email.trim().toLowerCase() === normalized);
    if (index !== -1) {
      localUsers[index].passwordHash = passwordHash;
      localUsers[index].updatedAt = new Date().toISOString();
      localUsers[index].tokenVersion = (localUsers[index].tokenVersion || 1) + 1;
      safeWriteUsersWithBackup(localUsers);
      return true;
    }

    return false;
  },

  invalidateUserSessions: async (userId: string): Promise<boolean> => {
    if (isSupabaseReady()) {
      return await supabaseInvalidateSessions(userId);
    }

    const localUsers = safeReadUsersWithBackup();
    const index = localUsers.findIndex((u) => u.id === userId);
    if (index !== -1) {
      localUsers[index].tokenVersion = (localUsers[index].tokenVersion || 1) + 1;
      localUsers[index].updatedAt = new Date().toISOString();
      safeWriteUsersWithBackup(localUsers);
      return true;
    }

    return false;
  },

  healthCheck: async (): Promise<{
    status: 'healthy' | 'unhealthy';
    databaseType: 'supabase_postgres' | 'local_development';
    storageMode: 'production_supabase' | 'development_with_supabase' | 'local_development';
    supabaseConfigured: boolean;
    supabaseConnected: boolean;
    connectionLatencyMs?: number;
    userCount: number;
    error?: string;
    backupActive?: boolean;
    timestamp: string;
  }> => {
    const isConfigured = isSupabaseReady();
    const isProd = process.env.NODE_ENV === 'production';

    if (isConfigured) {
      const conn = await testSupabaseConnection();
      if (!conn.ok) {
        return {
          status: 'unhealthy',
          databaseType: 'supabase_postgres',
          storageMode: isProd ? 'production_supabase' : 'development_with_supabase',
          supabaseConfigured: true,
          supabaseConnected: false,
          userCount: 0,
          error: conn.error,
          timestamp: new Date().toISOString(),
        };
      }

      try {
        const users = await supabaseGetAllUsers();
        return {
          status: 'healthy',
          databaseType: 'supabase_postgres',
          storageMode: isProd ? 'production_supabase' : 'development_with_supabase',
          supabaseConfigured: true,
          supabaseConnected: true,
          connectionLatencyMs: conn.latencyMs,
          userCount: users.length,
          timestamp: new Date().toISOString(),
        };
      } catch (err: any) {
        return {
          status: 'unhealthy',
          databaseType: 'supabase_postgres',
          storageMode: isProd ? 'production_supabase' : 'development_with_supabase',
          supabaseConfigured: true,
          supabaseConnected: false,
          userCount: 0,
          error: err?.message || 'Failed to retrieve users',
          timestamp: new Date().toISOString(),
        };
      }
    }

    // Local development mode when Supabase is not configured
    const localUsers = safeReadUsersWithBackup();
    return {
      status: isProd ? 'unhealthy' : 'healthy',
      databaseType: 'local_development',
      storageMode: 'local_development',
      supabaseConfigured: false,
      supabaseConnected: false,
      userCount: localUsers.length,
      backupActive: fs.existsSync(USERS_BACKUP_FILE),
      error: isProd
        ? 'Insecure configuration: Production environment requires Supabase PostgreSQL.'
        : undefined,
      timestamp: new Date().toISOString(),
    };
  },
};

// Purge any session files on disk associated with a specific user
export function purgeUserSessionsFromDisk(userId: string) {
  const sessionsDir = path.resolve(process.cwd(), 'data', 'sessions');
  try {
    if (!fs.existsSync(sessionsDir)) return;
    const files = fs.readdirSync(sessionsDir);
    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = path.join(sessionsDir, file);
        try {
          const content = fs.readFileSync(filePath, 'utf-8');
          const data = JSON.parse(content);
          if (data && data.userId === userId) {
            fs.unlinkSync(filePath);
          }
        } catch {}
      }
    }
  } catch (err) {
    console.error('Error purging session files from disk:', err);
  }
}

// Reset Token Database Operations
export const tokenDb = {
  create: async (data: {
    id: string;
    email: string;
    tokenHash: string;
    expiresAt: number;
  }): Promise<DbResetToken> => {
    if (isSupabaseReady()) {
      return await supabaseCreateToken(data);
    }

    const tokens = safeReadTokensWithBackup();
    const normalized = data.email.trim().toLowerCase();

    for (const t of tokens) {
      if (t.email === normalized && !t.used) {
        t.used = true;
        t.usedAt = Date.now();
      }
    }

    const newToken: DbResetToken = {
      id: data.id,
      email: normalized,
      tokenHash: data.tokenHash,
      expiresAt: data.expiresAt,
      used: false,
      createdAt: Date.now(),
    };

    tokens.push(newToken);
    safeWriteTokensWithBackup(tokens);
    return newToken;
  },

  findByHash: async (tokenHash: string): Promise<DbResetToken | null> => {
    if (isSupabaseReady()) {
      return await supabaseFindTokenByHash(tokenHash);
    }

    const tokens = safeReadTokensWithBackup();
    return tokens.find((t) => t.tokenHash === tokenHash) || null;
  },

  markUsed: async (tokenHash: string): Promise<boolean> => {
    if (isSupabaseReady()) {
      return await supabaseMarkTokenUsed(tokenHash);
    }

    const tokens = safeReadTokensWithBackup();
    const token = tokens.find((t) => t.tokenHash === tokenHash);
    if (token) {
      token.used = true;
      token.usedAt = Date.now();
      safeWriteTokensWithBackup(tokens);
      return true;
    }

    return false;
  },

  cleanupExpired: async (): Promise<number> => {
    if (isSupabaseReady()) {
      return 0;
    }
    const tokens = safeReadTokensWithBackup();
    const now = Date.now();
    const active = tokens.filter((t) => now - t.expiresAt < 48 * 60 * 60 * 1000);
    const removedCount = tokens.length - active.length;
    if (removedCount > 0) {
      safeWriteTokensWithBackup(active);
    }
    return removedCount;
  },
};

// Initial verification and cache warm-up on startup
export async function initializeDatabase(): Promise<void> {
  try {
    const localUsers = safeReadUsersWithBackup();
    safeReadTokensWithBackup();

    if (isSupabaseReady()) {
      console.log('[Database] Connecting to Supabase PostgreSQL...');
      const conn = await testSupabaseConnection();
      if (!conn.ok) {
        console.error('[Database] Supabase connection probe failed:', conn.error);
        if (process.env.NODE_ENV === 'production') {
          throw new Error(`Production database startup failed: ${conn.error}`);
        }
        return;
      }

      console.log(
        `[Database] Supabase connected successfully (${conn.latencyMs}ms). Checking legacy account migration...`
      );
      const { migratedCount, skippedCount, totalLegacyCount, allVerified } =
        await migrateLegacyUsersToSupabase(localUsers);

      if (allVerified) {
        console.log(
          `[Database] Legacy account verification complete! Verified ${totalLegacyCount} account(s) in Supabase (${migratedCount} newly migrated, ${skippedCount} already existed).`
        );
      } else {
        console.warn(
          `[Database] Warning: Some legacy accounts could not be verified in Supabase.`
        );
      }
    } else {
      console.log(
        `[Database] Running in local development mode (${localUsers.length} local accounts in data/users.json).`
      );
      if (process.env.NODE_ENV === 'production') {
        throw new Error(
          '[Database] FATAL: Production environment requires Supabase PostgreSQL (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY).'
        );
      }
    }
  } catch (e: any) {
    console.error('[Database] Initialization error:', e.message || e);
    if (process.env.NODE_ENV === 'production') {
      throw e;
    }
  }
}
