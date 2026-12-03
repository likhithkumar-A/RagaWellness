import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { DbUser, DbResetToken } from './db';

dotenv.config();

// Strictly load only SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
// Public anon keys are strictly rejected for server-side database administration
const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

let supabaseClient: SupabaseClient | null = null;

/**
 * Validates the presence, format, and role of configured Supabase credentials.
 * Ensures the service-role key is present and is not an anonymous/public key.
 */
export function validateSupabaseCredentials(): {
  configured: boolean;
  valid: boolean;
  error?: string;
} {
  if (!SUPABASE_URL && !SUPABASE_SERVICE_ROLE_KEY) {
    return {
      configured: false,
      valid: false,
      error: 'Supabase credentials (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) are not configured.',
    };
  }

  if (!SUPABASE_URL) {
    return {
      configured: false,
      valid: false,
      error: 'SUPABASE_URL environment variable is missing.',
    };
  }

  if (!SUPABASE_SERVICE_ROLE_KEY) {
    return {
      configured: false,
      valid: false,
      error: 'SUPABASE_SERVICE_ROLE_KEY environment variable is missing.',
    };
  }

  try {
    const parsed = new URL(SUPABASE_URL);
    if (!parsed.protocol.startsWith('http')) {
      return {
        configured: true,
        valid: false,
        error: 'SUPABASE_URL must be a valid HTTP or HTTPS URL.',
      };
    }
  } catch {
    return {
      configured: true,
      valid: false,
      error: 'SUPABASE_URL is not a valid URL format.',
    };
  }

  // Reject public anon keys
  if (
    SUPABASE_SERVICE_ROLE_KEY.toLowerCase().includes('anon') ||
    (process.env.SUPABASE_ANON_KEY && SUPABASE_SERVICE_ROLE_KEY === process.env.SUPABASE_ANON_KEY)
  ) {
    return {
      configured: true,
      valid: false,
      error:
        'Insecure configuration: SUPABASE_SERVICE_ROLE_KEY must be the secret service-role key, not an anon or public key.',
    };
  }

  return { configured: true, valid: true };
}

/**
 * Returns true if Supabase credentials are validly configured for server-side usage.
 */
export function isSupabaseReady(): boolean {
  return validateSupabaseCredentials().valid;
}

/**
 * Lazily initializes and returns the Supabase client using the service-role key.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (supabaseClient) return supabaseClient;

  const validation = validateSupabaseCredentials();
  if (!validation.valid) {
    return null;
  }

  try {
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    return supabaseClient;
  } catch (err) {
    console.error('[Supabase] Failed to initialize Supabase client:', err);
    supabaseClient = null;
    return null;
  }
}

/**
 * Performs a live connectivity check to the Supabase PostgreSQL database.
 */
export async function testSupabaseConnection(): Promise<{
  ok: boolean;
  latencyMs?: number;
  error?: string;
}> {
  const validation = validateSupabaseCredentials();
  if (!validation.valid) {
    return { ok: false, error: validation.error || 'Supabase credentials invalid' };
  }

  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, error: 'Could not create Supabase client' };
  }

  const start = Date.now();
  try {
    const { error } = await client
      .from('users')
      .select('id', { count: 'exact', head: true });

    if (error) {
      return { ok: false, error: `Supabase database error: ${error.message}` };
    }

    return { ok: true, latencyMs: Date.now() - start };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Supabase connection probe failed' };
  }
}

/**
 * Convert Supabase database row to application DbUser model.
 */
export function rowToDbUser(row: any): DbUser {
  return {
    id: String(row.id),
    fullName: String(row.full_name || row.fullName || ''),
    email: String(row.email || '').trim().toLowerCase(),
    dateOfBirth: String(row.date_of_birth || row.dateOfBirth || ''),
    passwordHash: String(row.password_hash || row.passwordHash || ''),
    createdAt: String(row.created_at || row.createdAt || new Date().toISOString()),
    updatedAt: String(row.updated_at || row.updatedAt || new Date().toISOString()),
    tokenVersion:
      typeof row.token_version === 'number'
        ? row.token_version
        : typeof row.tokenVersion === 'number'
        ? row.tokenVersion
        : 1,
  };
}

// -------------------------------------------------------------
// User Operations via Supabase (Strict - No Silent Fallback)
// -------------------------------------------------------------

export async function supabaseFindUserByEmail(email: string): Promise<DbUser | null> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase client is not available or credentials are invalid.');
  }

  const normalized = email.trim().toLowerCase();
  const { data, error } = await client
    .from('users')
    .select('*')
    .ilike('email', normalized)
    .maybeSingle();

  if (error) {
    console.error('[Supabase] findUserByEmail error:', error.message);
    throw new Error(`Database error during user lookup: ${error.message}`);
  }

  return data ? rowToDbUser(data) : null;
}

export async function supabaseFindUserById(id: string): Promise<DbUser | null> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase client is not available or credentials are invalid.');
  }

  const { data, error } = await client
    .from('users')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[Supabase] findUserById error:', error.message);
    throw new Error(`Database error during user lookup: ${error.message}`);
  }

  return data ? rowToDbUser(data) : null;
}

export async function supabaseGetAllUsers(): Promise<DbUser[]> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase client is not available or credentials are invalid.');
  }

  const { data, error } = await client
    .from('users')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('[Supabase] getAllUsers error:', error.message);
    throw new Error(`Database error during getAllUsers: ${error.message}`);
  }

  return (data || []).map(rowToDbUser);
}

export async function supabaseCreateUser(userData: {
  id: string;
  fullName: string;
  email: string;
  dateOfBirth: string;
  passwordHash: string;
}): Promise<DbUser> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase client is not configured.');
  }

  const normalized = userData.email.trim().toLowerCase();
  const now = new Date().toISOString();

  const insertPayload = {
    id: userData.id,
    full_name: userData.fullName.trim(),
    email: normalized,
    date_of_birth: userData.dateOfBirth,
    password_hash: userData.passwordHash,
    created_at: now,
    updated_at: now,
    token_version: 1,
  };

  const { data, error } = await client
    .from('users')
    .insert([insertPayload])
    .select()
    .single();

  if (error) {
    console.error('[Supabase] createUser error:', error.message);
    if (
      error.code === '23505' ||
      error.message.includes('unique') ||
      error.message.includes('duplicate')
    ) {
      throw new Error('An account with this email already exists.');
    }
    throw new Error(`Failed to create user in Supabase database: ${error.message}`);
  }

  return rowToDbUser(data);
}

export async function supabaseUpdatePassword(
  email: string,
  passwordHash: string
): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase client is not available.');
  }

  const normalized = email.trim().toLowerCase();
  const existing = await supabaseFindUserByEmail(normalized);
  if (!existing) return false;

  const nextVersion = (existing.tokenVersion || 1) + 1;
  const now = new Date().toISOString();

  const { error } = await client
    .from('users')
    .update({
      password_hash: passwordHash,
      token_version: nextVersion,
      updated_at: now,
    })
    .ilike('email', normalized);

  if (error) {
    console.error('[Supabase] updatePassword error:', error.message);
    throw new Error(`Failed to update password in Supabase database: ${error.message}`);
  }

  return true;
}

export async function supabaseInvalidateSessions(userId: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase client is not available.');
  }

  const existing = await supabaseFindUserById(userId);
  if (!existing) return false;

  const nextVersion = (existing.tokenVersion || 1) + 1;
  const now = new Date().toISOString();

  const { error } = await client
    .from('users')
    .update({
      token_version: nextVersion,
      updated_at: now,
    })
    .eq('id', userId);

  return !error;
}

// -------------------------------------------------------------
// Reset Token Operations via Supabase (Strict)
// -------------------------------------------------------------

export async function supabaseCreateToken(tokenData: {
  id: string;
  email: string;
  tokenHash: string;
  expiresAt: number;
}): Promise<DbResetToken> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase client is not configured.');
  }

  const normalized = tokenData.email.trim().toLowerCase();
  const now = Date.now();

  // Invalidate any existing unused tokens for this email in Supabase
  await client
    .from('reset_tokens')
    .update({ used: true, used_at: now })
    .ilike('email', normalized)
    .eq('used', false);

  const payload = {
    id: tokenData.id,
    email: normalized,
    token_hash: tokenData.tokenHash,
    expires_at: tokenData.expiresAt,
    used: false,
    created_at: now,
  };

  const { data, error } = await client
    .from('reset_tokens')
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error('[Supabase] createToken error:', error.message);
    throw new Error(`Failed to store reset token in Supabase: ${error.message}`);
  }

  return {
    id: String(data.id),
    email: String(data.email),
    tokenHash: String(data.token_hash),
    expiresAt: Number(data.expires_at),
    used: Boolean(data.used),
    usedAt: data.used_at ? Number(data.used_at) : undefined,
    createdAt: Number(data.created_at),
  };
}

export async function supabaseFindTokenByHash(
  tokenHash: string
): Promise<DbResetToken | null> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase client is not available.');
  }

  const { data, error } = await client
    .from('reset_tokens')
    .select('*')
    .eq('token_hash', tokenHash)
    .maybeSingle();

  if (error) {
    console.error('[Supabase] findTokenByHash error:', error.message);
    throw new Error(`Database error during token lookup: ${error.message}`);
  }

  if (!data) return null;

  return {
    id: String(data.id),
    email: String(data.email),
    tokenHash: String(data.token_hash),
    expiresAt: Number(data.expires_at),
    used: Boolean(data.used),
    usedAt: data.used_at ? Number(data.used_at) : undefined,
    createdAt: Number(data.created_at),
  };
}

export async function supabaseMarkTokenUsed(tokenHash: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase client is not available.');
  }

  const { error } = await client
    .from('reset_tokens')
    .update({
      used: true,
      used_at: Date.now(),
    })
    .eq('token_hash', tokenHash);

  if (error) {
    console.error('[Supabase] markTokenUsed error:', error.message);
    throw new Error(`Database error marking token used: ${error.message}`);
  }

  return true;
}

// -------------------------------------------------------------
// Legacy Account Migration with Verification
// -------------------------------------------------------------

/**
 * Reads legacy user accounts and migrates any missing ones to Supabase.
 * Strictly verifies that all accounts exist in Supabase before marking migration complete.
 */
export async function migrateLegacyUsersToSupabase(localUsers: DbUser[]): Promise<{
  migratedCount: number;
  skippedCount: number;
  totalLegacyCount: number;
  allVerified: boolean;
}> {
  const client = getSupabaseClient();
  if (!client || localUsers.length === 0) {
    return {
      migratedCount: 0,
      skippedCount: 0,
      totalLegacyCount: localUsers.length,
      allVerified: localUsers.length === 0,
    };
  }

  let migratedCount = 0;
  let skippedCount = 0;

  for (const user of localUsers) {
    try {
      const normalized = user.email.trim().toLowerCase();
      // Check if user already exists in Supabase
      const { data: existing, error: checkErr } = await client
        .from('users')
        .select('id, email')
        .ilike('email', normalized)
        .maybeSingle();

      if (checkErr) {
        console.warn(`[Migration] Error checking account ${normalized}:`, checkErr.message);
        continue;
      }

      if (existing) {
        skippedCount++;
        continue;
      }

      // Insert existing account with preserved ID, date, and bcrypt passwordHash
      const { error: insertErr } = await client
        .from('users')
        .insert([
          {
            id: user.id,
            full_name: user.fullName,
            email: normalized,
            date_of_birth: user.dateOfBirth,
            password_hash: user.passwordHash,
            created_at: user.createdAt || new Date().toISOString(),
            updated_at: user.updatedAt || new Date().toISOString(),
            token_version: user.tokenVersion || 1,
          },
        ]);

      if (insertErr) {
        console.warn(`[Migration] Failed to migrate user ${normalized}:`, insertErr.message);
      } else {
        migratedCount++;
        console.log(
          `[Migration] Safely migrated legacy user ${normalized} (ID: ${user.id}) to Supabase PostgreSQL`
        );
      }
    } catch (err: any) {
      console.error(`[Migration] Error processing user ${user.email}:`, err.message || err);
    }
  }

  // Explicit verification: check that EVERY legacy account exists in Supabase
  let allVerified = true;
  for (const user of localUsers) {
    const normalized = user.email.trim().toLowerCase();
    const { data: verifiedUser, error: verifyErr } = await client
      .from('users')
      .select('id')
      .ilike('email', normalized)
      .maybeSingle();

    if (verifyErr || !verifiedUser) {
      allVerified = false;
      console.warn(
        `[Migration Verification] Legacy account ${normalized} could not be confirmed in Supabase.`
      );
    }
  }

  return {
    migratedCount,
    skippedCount,
    totalLegacyCount: localUsers.length,
    allVerified,
  };
}
