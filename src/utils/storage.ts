import { UserAccount, WellnessSession } from '../types';

const USERS_KEY = 'rw_users';
const CURRENT_USER_KEY = 'rw_current_user';
const SESSIONS_KEY = 'rw_sessions';

export const storage = {
  getUsers: (): UserAccount[] => {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    } catch {
      return [];
    }
  },
  
  saveUser: (user: UserAccount) => {
    const users = storage.getUsers();
    // Guarantee no sensitive fields are saved in client storage
    const sanitizedUser: UserAccount = {
      id: user.id,
      fullName: user.fullName,
      dateOfBirth: user.dateOfBirth,
      email: user.email,
      createdAt: user.createdAt,
    };
    const index = users.findIndex(u => u.email.toLowerCase() === sanitizedUser.email.toLowerCase());
    if (index >= 0) {
      users[index] = sanitizedUser;
    } else {
      users.push(sanitizedUser);
    }
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  getSessionToken: (): string | null => {
    try {
      return sessionStorage.getItem('rw_session_token') || localStorage.getItem('rw_session_token');
    } catch {
      return null;
    }
  },

  setSessionToken: (token: string | null) => {
    try {
      if (token) {
        sessionStorage.setItem('rw_session_token', token);
        localStorage.setItem('rw_session_token', token);
      } else {
        sessionStorage.removeItem('rw_session_token');
        localStorage.removeItem('rw_session_token');
      }
    } catch {}
  },

  clearPlaintextPassword: (email: string) => {
    try {
      const users = storage.getUsers();
      const updated = users.map(u => {
        if (u.email.toLowerCase() === email.toLowerCase()) {
          const { password, ...clean } = u as any;
          return clean as UserAccount;
        }
        return u;
      });
      localStorage.setItem(USERS_KEY, JSON.stringify(updated));
    } catch {}
  },
  
  getCurrentUser: (): UserAccount | null => {
    try {
      // Check session storage first (for guest)
      let user = JSON.parse(sessionStorage.getItem(CURRENT_USER_KEY) || 'null');
      if (user) return user;
      // Fallback to local storage (for registered users)
      return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || 'null');
    } catch {
      return null;
    }
  },
  
  setCurrentUser: (user: UserAccount | null) => {
    if (user) {
      if (user.id === 'guest') {
        sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
        localStorage.removeItem(CURRENT_USER_KEY);
        // Wipe any previous guest history on new guest login
        sessionStorage.removeItem(SESSIONS_KEY);
      } else {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
        sessionStorage.removeItem(CURRENT_USER_KEY);
      }
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
      sessionStorage.removeItem(CURRENT_USER_KEY);
      sessionStorage.removeItem('rw_session_token');
      localStorage.removeItem('rw_session_token');
      // Wipe guest history on logout
      sessionStorage.removeItem(SESSIONS_KEY);
    }
  },

  getSessions: (userId: string): WellnessSession[] => {
    try {
      const storageImpl = userId === 'guest' ? sessionStorage : localStorage;
      const allSessions: WellnessSession[] = JSON.parse(storageImpl.getItem(SESSIONS_KEY) || '[]');
      return allSessions.filter(s => s.userId === userId);
    } catch {
      return [];
    }
  },

  saveSession: (session: WellnessSession) => {
    try {
      const isGuest = session.userId === 'guest';
      const storageImpl = isGuest ? sessionStorage : localStorage;
      const allSessions: WellnessSession[] = JSON.parse(storageImpl.getItem(SESSIONS_KEY) || '[]');
      const index = allSessions.findIndex(s => s.id === session.id);
      
      if (index >= 0) {
        allSessions[index] = session;
      } else {
        allSessions.push(session);
      }
      
      storageImpl.setItem(SESSIONS_KEY, JSON.stringify(allSessions));
    } catch (e) {
      console.error('Failed to save session', e);
    }
  },

  updateSession: (sessionId: string, updates: Partial<WellnessSession>) => { 
    try {
      // Try local storage first
      let allSessions: WellnessSession[] = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]');
      let index = allSessions.findIndex(s => s.id === sessionId);
      
      if (index >= 0) {
        allSessions[index] = { ...allSessions[index], ...updates };
        localStorage.setItem(SESSIONS_KEY, JSON.stringify(allSessions));
        return allSessions[index];
      }
      
      // Try session storage (guest)
      allSessions = JSON.parse(sessionStorage.getItem(SESSIONS_KEY) || '[]');
      index = allSessions.findIndex(s => s.id === sessionId);
      if (index >= 0) {
        allSessions[index] = { ...allSessions[index], ...updates };
        sessionStorage.setItem(SESSIONS_KEY, JSON.stringify(allSessions));
        return allSessions[index];
      }
      
      return null;
    } catch (e) {
      console.error('Failed to update session', e);
      return null;
    }
  },
  
  getSession: (sessionId: string): WellnessSession | null => { 
    try {
      const localSessions: WellnessSession[] = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]');
      let session = localSessions.find(s => s.id === sessionId);
      if (session) return session;
      
      const sessionSessions: WellnessSession[] = JSON.parse(sessionStorage.getItem(SESSIONS_KEY) || '[]');
      return sessionSessions.find(s => s.id === sessionId) || null;
    } catch {
      return null;
    }
  }
};
