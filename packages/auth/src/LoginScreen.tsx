import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '@ginja/design-system';
import { LogIn } from 'lucide-react';
import { useAuth } from './AuthProvider';
import type { User } from './types';

interface LoginScreenProps {
  /** Console name shown on the login card. */
  consoleName: string;
  /** Suggested users (rendered as hint chips). Stub-only. */
  demoUsers?: User[];
}

export function LoginScreen({ consoleName, demoUsers = [] }: LoginScreenProps) {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const result = signIn(email.trim(), password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate(from, { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary">
            <LogIn className="h-5 w-5" />
            <span className="text-sm font-medium">{consoleName}</span>
          </div>
          <CardTitle>Sign in</CardTitle>
          <CardDescription>
            Stubbed auth — any password works for a recognised email.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full">
              Sign in
            </Button>
          </form>

          {demoUsers.length > 0 && (
            <div className="mt-6 border-t pt-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Demo accounts
              </p>
              <ul className="mt-2 space-y-1">
                {demoUsers.map((u) => (
                  <li key={u.id}>
                    <button
                      type="button"
                      onClick={() => setEmail(u.email)}
                      className="text-left text-sm text-primary hover:underline"
                    >
                      {u.email}
                    </button>
                    <span className="ml-2 text-xs text-muted-foreground">
                      {u.name} · {u.role}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
