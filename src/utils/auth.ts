import { UserAccount } from '../types';
import { storage } from './storage';

export interface AuthSessionState {
  authenticated: boolean;
  user: UserAccount | null;
  isGuest: boolean;
  checked: boolean;
  unauthenticated?: boolean;
  error?: string | null;
  isNetworkError?: boolean;
}

export interface UserProfileResult {
  success: boolean;
  user: UserAccount | null;
  unauthenticated: boolean;
  error?: string | null;
  isNetworkError?: boolean;
}

/**
 * Verifies authentication status with the server via GET /api/auth/me (with session credentials).
 * Supports both HttpOnly cookies and Bearer session tokens for seamless iframe compatibility.
 * Redirects to login ONLY when the server confirms genuine 401 unauthenticated status.
 * Preserves Guest Mode without requiring login or touching server sessions.
 */
export async function verifyAuthSession(): Promise<AuthSessionState> {
  const currentUser = storage.getCurrentUser();
  const isGuest = currentUser?.id === 'guest';

  // Guest users intentionally run client-side without server sessions
  if (isGuest) {
    return {
      authenticated: false,
      user: currentUser,
      isGuest: true,
      checked: true,
    };
  }

  const sessionToken = storage.getSessionToken();
  const headers: Record<string, string> = {
    'Accept': 'application/json',
  };
  if (sessionToken) {
    headers['Authorization'] = `Bearer ${sessionToken}`;
  }

  try {
    const res = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      headers,
    });

    if (res.ok) {
      const data = await res.json();
      if (data.authenticated && data.user) {
        // Sync verified server profile
        storage.setCurrentUser(data.user);
        return {
          authenticated: true,
          user: data.user,
          isGuest: false,
          checked: true,
        };
      }
    }

    // Server explicitly confirmed 401 Unauthenticated
    if (res.status === 401) {
      if (currentUser) {
        storage.setCurrentUser(null);
      }
      return {
        authenticated: false,
        user: null,
        isGuest: false,
        checked: true,
        unauthenticated: true,
        error: 'Session expired or unauthenticated.',
      };
    }

    // Server returned 500, 502, 503, or temporary error:
    // DO NOT wipe local storage or mark genuinely unauthenticated!
    return {
      authenticated: false,
      user: currentUser,
      isGuest: false,
      checked: true,
      unauthenticated: false,
      error: 'Authentication server is temporarily unavailable.',
      isNetworkError: false,
    };
  } catch {
    // Temporary network disconnection: preserve client cache and flag unverified
    return {
      authenticated: false,
      user: currentUser,
      isGuest: false,
      checked: true,
      unauthenticated: false,
      error: 'Unable to connect to the authentication server.',
      isNetworkError: true,
    };
  }
}

/**
 * Loads the authenticated user's actual information securely from the server.
 * Returns distinct flags for success, unauthenticated (401), or server/network errors.
 */
export async function fetchUserProfile(): Promise<UserProfileResult> {
  const currentUser = storage.getCurrentUser();
  if (currentUser?.id === 'guest') {
    return {
      success: true,
      user: currentUser,
      unauthenticated: false,
    };
  }

  const sessionToken = storage.getSessionToken();
  const headers: Record<string, string> = {
    'Accept': 'application/json',
  };
  if (sessionToken) {
    headers['Authorization'] = `Bearer ${sessionToken}`;
  }

  try {
    const res = await fetch('/api/user/profile', {
      method: 'GET',
      credentials: 'include',
      headers,
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.user) {
        // Update local cache with full fresh server record
        storage.setCurrentUser(data.user);
        return {
          success: true,
          user: data.user,
          unauthenticated: false,
        };
      }
    }

    if (res.status === 401) {
      storage.setCurrentUser(null);
      storage.setSessionToken(null);
      return {
        success: false,
        user: null,
        unauthenticated: true,
        error: 'Your session has expired. Please log in again to view your profile.',
      };
    }

    const errData = await res.json().catch(() => ({}));
    return {
      success: false,
      user: currentUser,
      unauthenticated: false,
      error: errData.error || 'The profile service encountered a temporary error. Please retry.',
      isNetworkError: false,
    };
  } catch {
    return {
      success: false,
      user: currentUser,
      unauthenticated: false,
      error: 'Unable to connect to the authentication server. Please check your connection and try again.',
      isNetworkError: true,
    };
  }
}

/**
 * Destroys server-managed session on the backend and purges local storage.
 */
export async function logoutUser(): Promise<void> {
  const sessionToken = storage.getSessionToken();
  const headers: Record<string, string> = {};
  if (sessionToken) {
    headers['Authorization'] = `Bearer ${sessionToken}`;
  }

  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers,
    });
  } catch (err) {
    console.error('Logout request failed:', err);
  } finally {
    storage.setCurrentUser(null);
    storage.setSessionToken(null);
  }
}
