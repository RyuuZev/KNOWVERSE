"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/ratelimit";
import { allowSignup, googleAuthEnabled } from "@/lib/flags";

export type AuthState = { error?: string; ok?: string };

async function siteUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function ip() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim();
}

const TOO_MANY = "Too many attempts. Wait a minute and try again.";

export async function signInWithPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email and password are required." };

  // 10 sign-in attempts per IP per minute; GoTrue has its own limits behind this.
  if (!rateLimit(`login:${await ip()}`, 10, 60_000).ok) return { error: TOO_MANY };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  redirect("/dashboard");
}

export async function signUpWithPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  // A hidden form does not disable a server action: the action id ships in the
  // client bundle, so refuse here too. The real gate is Supabase's
  // "Allow new users to sign up" setting - this is the second lock.
  if (!allowSignup) return { error: "Sign-up is closed on this deployment." };

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email and password are required." };
  if (password.length < 8) return { error: "Use at least 8 characters for the password." };

  if (!rateLimit(`signup:${await ip()}`, 5, 60 * 60_000).ok) return { error: TOO_MANY };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${await siteUrl()}/auth/callback` }
  });
  if (error) return { error: error.message };
  if (!data.session) return { ok: "Check your email to confirm your account, then sign in." };
  redirect("/dashboard");
}

export async function signInWithGoogle(): Promise<void> {
  if (!googleAuthEnabled) redirect("/login?error=google");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${await siteUrl()}/auth/callback` }
  });
  if (error || !data.url) redirect("/login?error=google");
  redirect(data.url);
}

export async function sendMagicLink(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Email is required." };
  if (!rateLimit(`magic:${await ip()}`, 5, 15 * 60_000).ok) return { error: TOO_MANY };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${await siteUrl()}/auth/callback` }
  });
  if (error) return { error: error.message };
  return { ok: "Magic link sent. Check your email." };
}
