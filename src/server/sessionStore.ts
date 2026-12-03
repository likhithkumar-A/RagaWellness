import session from 'express-session';
import { getSupabaseClient, isSupabaseReady } from './supabase';
import fs from 'fs';
import path from 'path';

/**
 * PostgreSQL-backed session store using Supabase for production deployments.
 * Stores session data in the public.sessions table.
 * Survives application restarts, redeployments, and works seamlessly across multiple instances.
 */
export class SupabaseSessionStore extends session.Store {
  constructor() {
    super();
  }

  /**
   * Retrieves a session by its session ID.
   */
  get = async (
    sid: string,
    callback: (err?: any, session?: session.SessionData | null) => void
  ): Promise<void> => {
    try {
      const client = getSupabaseClient();
      if (!client) {
        return callback(new Error('Supabase client is not available for session store'));
      }

      const { data, error } = await client
        .from('sessions')
        .select('sess, expire')
        .eq('sid', sid)
        .maybeSingle();

      if (error) {
        console.error('[SupabaseSessionStore] Error fetching session:', error.message);
        return callback(new Error(`Session lookup error: ${error.message}`));
      }

      if (!data) {
        return callback(null, null);
      }

      // Check for expiration
      const expireTime = new Date(data.expire).getTime();
      if (expireTime < Date.now()) {
        // Asynchronously clean up the expired session row
        client.from('sessions').delete().eq('sid', sid).then(() => {}, () => {});
        return callback(null, null);
      }

      const sessionData = typeof data.sess === 'string' ? JSON.parse(data.sess) : data.sess;
      return callback(null, sessionData as session.SessionData);
    } catch (err) {
      console.error('[SupabaseSessionStore] Unexpected error in get():', err);
      return callback(err);
    }
  };

  /**
   * Persists or updates a session in the database.
   */
  set = async (
    sid: string,
    sess: session.SessionData,
    callback?: (err?: any) => void
  ): Promise<void> => {
    try {
      const client = getSupabaseClient();
      if (!client) {
        if (callback) callback(new Error('Supabase client is not available'));
        return;
      }

      const maxAge = sess.cookie?.maxAge || 7 * 24 * 60 * 60 * 1000;
      const expire = sess.cookie?.expires
        ? new Date(sess.cookie.expires).toISOString()
        : new Date(Date.now() + maxAge).toISOString();

      const userId = sess.userId || null;

      const { error } = await client
        .from('sessions')
        .upsert(
          {
            sid,
            sess: typeof sess === 'object' ? sess : {},
            expire,
            user_id: userId,
          },
          { onConflict: 'sid' }
        );

      if (error) {
        console.error('[SupabaseSessionStore] Error saving session:', error.message);
        if (callback) callback(new Error(`Session save error: ${error.message}`));
        return;
      }

      if (callback) callback(null);
    } catch (err) {
      console.error('[SupabaseSessionStore] Unexpected error in set():', err);
      if (callback) callback(err);
    }
  };

  /**
   * Destroys a session row by its session ID.
   */
  destroy = async (sid: string, callback?: (err?: any) => void): Promise<void> => {
    try {
      const client = getSupabaseClient();
      if (!client) {
        if (callback) callback(null);
        return;
      }

      const { error } = await client.from('sessions').delete().eq('sid', sid);
      if (error) {
        console.error('[SupabaseSessionStore] Error destroying session:', error.message);
        if (callback) callback(new Error(`Session destroy error: ${error.message}`));
        return;
      }

      if (callback) callback(null);
    } catch (err) {
      console.error('[SupabaseSessionStore] Unexpected error in destroy():', err);
      if (callback) callback(err);
    }
  };

  /**
   * Refreshes the expiration timestamp of an active session.
   */
  touch = async (
    sid: string,
    sess: session.SessionData,
    callback?: (err?: any) => void
  ): Promise<void> => {
    try {
      const client = getSupabaseClient();
      if (!client) {
        if (callback) callback(null);
        return;
      }

      const maxAge = sess.cookie?.maxAge || 7 * 24 * 60 * 60 * 1000;
      const expire = sess.cookie?.expires
        ? new Date(sess.cookie.expires).toISOString()
        : new Date(Date.now() + maxAge).toISOString();

      const { error } = await client
        .from('sessions')
        .update({ expire })
        .eq('sid', sid);

      if (error) {
        console.error('[SupabaseSessionStore] Error touching session:', error.message);
      }

      if (callback) callback(null);
    } catch (err) {
      console.error('[SupabaseSessionStore] Unexpected error in touch():', err);
      if (callback) callback(null);
    }
  };
}

/**
 * Invalidate all sessions belonging to a specific user ID across all devices/instances.
 * Called when password is reset or user requests logout from all devices.
 */
export async function invalidateSessionsForUser(userId: string): Promise<number> {
  let invalidatedCount = 0;

  if (isSupabaseReady()) {
    try {
      const client = getSupabaseClient();
      if (client) {
        const { data, error } = await client
          .from('sessions')
          .delete()
          .eq('user_id', userId)
          .select('sid');

        if (!error && data) {
          invalidatedCount += data.length;
        }
      }
    } catch (err) {
      console.error('[SessionStore] Error invalidating Supabase sessions for user:', err);
    }
  }

  // Also clean up local file sessions if they exist
  const sessionsDir = path.resolve(process.cwd(), 'data', 'sessions');
  try {
    if (fs.existsSync(sessionsDir)) {
      const files = fs.readdirSync(sessionsDir);
      for (const file of files) {
        if (file.endsWith('.json')) {
          const filePath = path.join(sessionsDir, file);
          try {
            const content = fs.readFileSync(filePath, 'utf-8');
            const data = JSON.parse(content);
            if (data && data.userId === userId) {
              fs.unlinkSync(filePath);
              invalidatedCount++;
            }
          } catch {}
        }
      }
    }
  } catch (err) {
    console.error('[SessionStore] Error clearing local session files:', err);
  }

  return invalidatedCount;
}

/**
 * Periodically cleans up expired sessions in Supabase PostgreSQL.
 */
export async function cleanupExpiredSupabaseSessions(): Promise<number> {
  if (!isSupabaseReady()) return 0;
  try {
    const client = getSupabaseClient();
    if (!client) return 0;

    const now = new Date().toISOString();
    const { data, error } = await client
      .from('sessions')
      .delete()
      .lt('expire', now)
      .select('sid');

    if (error) {
      console.warn('[SessionStore] Error cleaning up expired sessions:', error.message);
      return 0;
    }

    return data ? data.length : 0;
  } catch (err) {
    console.warn('[SessionStore] Failed to run expired session cleanup:', err);
    return 0;
  }
}

/**
 * Asynchronously looks up session data from any active session store.
 * Allows Bearer token headers to query the store directly without filesystem dependencies.
 */
export function lookupSessionFromStore(
  store: session.Store,
  sid: string
): Promise<session.SessionData | null> {
  return new Promise((resolve) => {
    store.get(sid, (err, sessionData) => {
      if (err || !sessionData) {
        return resolve(null);
      }
      return resolve(sessionData);
    });
  });
}
