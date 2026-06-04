import { getBrowserClient } from "./supabase/browser";

export async function signIn(email: string, password: string): Promise<string | null> {
  const { error } = await getBrowserClient().auth.signInWithPassword({ email, password });
  return error?.message ?? null;
}

export async function signOut(): Promise<void> {
  await getBrowserClient().auth.signOut();
}

export async function getSession() {
  const { data: { session } } = await getBrowserClient().auth.getSession();
  return session;
}
