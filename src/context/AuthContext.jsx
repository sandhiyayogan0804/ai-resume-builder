import { createContext, useContext, useState, useCallback } from 'react';

const USERS_STORAGE_KEY = 'ai_resume_builder_demo_users';
const SESSION_STORAGE_KEY = 'ai_resume_builder_demo_session';

const AuthContext = createContext(null);

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err?.name === 'QuotaExceededError'
          ? 'Browser storage is full. Unable to save session.'
          : 'Unable to write to browser storage.',
    };
  }
}

/**
 * Frontend-only demo authentication context using Local Storage.
 * Note: This provides client-side demo session management only and does
 * not represent production authentication or security.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const session = safeReadJson(SESSION_STORAGE_KEY, null);
    if (
      session &&
      typeof session === 'object' &&
      typeof session.id === 'string' &&
      typeof session.email === 'string' &&
      typeof session.name === 'string'
    ) {
      return session;
    }
    return null;
  });

  const registerDemoUser = useCallback(({ name, email, password }) => {
    const trimmedName = (name || '').trim();
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!trimmedName) {
      return { ok: false, error: 'Full name is required.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizedEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!password || password.length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters for demo login.' };
    }

    const users = safeReadJson(USERS_STORAGE_KEY, []);
    const existingList = Array.isArray(users) ? users : [];

    if (existingList.some((u) => u?.email?.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'A demo account with this email already exists.' };
    }

    const newUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: trimmedName,
      email: normalizedEmail,
      password,
    };

    const writeUsers = safeWriteJson(USERS_STORAGE_KEY, [...existingList, newUser]);
    if (!writeUsers.ok) return writeUsers;

    const sessionUser = { id: newUser.id, name: newUser.name, email: newUser.email };
    const writeSession = safeWriteJson(SESSION_STORAGE_KEY, sessionUser);
    if (!writeSession.ok) return writeSession;

    setUser(sessionUser);
    return { ok: true, user: sessionUser };
  }, []);

  const loginDemoUser = useCallback(({ email, password }) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const users = safeReadJson(USERS_STORAGE_KEY, []);
    const list = Array.isArray(users) ? users : [];

    const matched = list.find(
      (u) => u?.email?.toLowerCase() === normalizedEmail && u?.password === password
    );

    if (!matched) {
      return { ok: false, error: 'Invalid demo email or password.' };
    }

    const sessionUser = { id: matched.id, name: matched.name, email: matched.email };
    const writeSession = safeWriteJson(SESSION_STORAGE_KEY, sessionUser);
    if (!writeSession.ok) return writeSession;

    setUser(sessionUser);
    return { ok: true, user: sessionUser };
  }, []);

  const logoutDemoUser = useCallback(() => {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        registerDemoUser,
        loginDemoUser,
        logoutDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
