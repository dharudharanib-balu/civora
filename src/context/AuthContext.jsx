import { createContext, useContext, useMemo, useState } from 'react';
import { normalizeRole } from '../utils/demoAuth';

const AUTH_STORAGE_KEY = 'civora_auth_session_v1';
const LEGACY_AUTH_STORAGE_KEY = 'civora_demo_session_v1';

const AuthContext = createContext(null);

function readStoredSession() {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.id != null && parsed.fullName && parsed.email && parsed.role) {
      return {
        ...parsed,
        role: normalizeRole(parsed.role),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredSession());

  function login(authData) {
    const normalizedRole = normalizeRole(authData?.role);
    const fullName = String(authData?.fullName || '').trim();
    const mobile = authData?.mobile || '';
    const address = authData?.address || '';

    const session = {
      id: authData.id,
      fullName,
      displayName: fullName,
      email: authData.email,
      mobile,
      phone: mobile,
      address,
      ward: address,
      role: normalizedRole,
      scope: `${normalizedRole} Portal`,
      signedInAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      window.localStorage.removeItem(LEGACY_AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage write errors in restricted environments
    }

    setUser(session);
    return session;
  }

  function logout() {
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      logout,
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
