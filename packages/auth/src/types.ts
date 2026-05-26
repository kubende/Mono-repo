export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  tenant: string;
}

export type SignInResult = { ok: true; user: User } | { ok: false; error: string };
