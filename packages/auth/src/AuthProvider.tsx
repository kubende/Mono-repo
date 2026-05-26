import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { SignInResult, User } from './types';

interface AuthContextValue {
  user: User | null;
  signIn: (email: string, password: string) => SignInResult;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  /** Hardcoded user pool for this console (stubbed; replace with real auth later). */
  users: User[];
  /** localStorage key — namespace per console so insurer and broker sessions don't collide. */
  storageKey: string;
  children: ReactNode;
}

export function AuthProvider({ users, storageKey, children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as User;
      return users.some((u) => u.id === parsed.id) ? parsed : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      window.localStorage.setItem(storageKey, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(storageKey);
    }
  }, [user, storageKey]);

  const signIn = useCallback<AuthContextValue['signIn']>(
    (email, _password) => {
      const match = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!match) return { ok: false, error: 'No account with that email.' };
      setUser(match);
      return { ok: true, user: match };
    },
    [users],
  );

  const signOut = useCallback(() => setUser(null), []);

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
