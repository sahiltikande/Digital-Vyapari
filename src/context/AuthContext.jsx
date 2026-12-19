import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setApiToken, setOnUnauthorized } from '../services/api';

const SESSION_KEY = 'dv_session_v2';
const THEME_KEY = 'dv_dark_mode_v1';

const AuthContext = createContext(null);

function loadStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.user?.uid || !parsed?.user?.role) return null;
    if (parsed.mode === 'postgres' && !parsed.token) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const loaded = loadStoredSession();
    setApiToken(loaded?.mode === 'postgres' ? loaded.token : null);
    return loaded;
  });
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    setApiToken(session?.mode === 'postgres' ? session.token : null);
  }, [session]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_KEY, String(darkMode));
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const signOut = useCallback(() => {
    setApiToken(null);
    setSession(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setOnUnauthorized(() => signOut());
    return () => setOnUnauthorized(null);
  }, [signOut]);

  const setAuthenticated = useCallback((user, mode = 'postgres', token = null) => {
    const next = { user, mode, token };
    setApiToken(mode === 'postgres' ? token : null);
    setSession(next);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const enterDemoMode = useCallback(
    (role = 'Vyapari') => {
      const demoUser =
        role === 'Shopkeeper'
          ? {
              uid: 'demo-shopkeeper',
              name: 'Demo Shopkeeper',
              email: 'shopkeeper@demo.local',
              role: 'Shopkeeper',
            }
          : {
              uid: 'demo-vyapari',
              name: 'Sahil Tikande',
              email: 'sahil@demo.local',
              role: 'Vyapari',
            };
      setAuthenticated(demoUser, 'demo', null);
    },
    [setAuthenticated],
  );

  const switchToDemo = useCallback(() => {
    const role = session?.user?.role || 'Vyapari';
    enterDemoMode(role);
  }, [enterDemoMode, session]);

  const toggleDarkMode = useCallback(() => setDarkMode((v) => !v), []);

  const user = session?.user || null;
  const mode = session?.mode || 'postgres';
  const isVyapari = user?.role?.toLowerCase() === 'vyapari';

  return (
    <AuthContext.Provider
      value={{
        user,
        mode,
        isVyapari,
        darkMode,
        toggleDarkMode,
        setAuthenticated,
        enterDemoMode,
        switchToDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
