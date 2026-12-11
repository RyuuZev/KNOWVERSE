"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/ratelimit";

export type ResetState = { error?: string; ok?: string };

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

export async function requestPasswordReset(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Email is required." };
  if (!rateLimit(`reset:${await ip()}`, 5, 15 * 60_000).ok) return { error: TOO_MANY };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteUrl()}/auth/callback?next=/reset-password`
  });

  // Do not distinguish "no such account" from "sent" - that would leak emails.
  if (error && !/user not found/i.test(error.message)) return { error: error.message };
  return { ok: "If that email has an account, a reset link is on its way." };
}

export async function updatePassword(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "Use at least 8 characters for the password." };
  if (password !== confirm) return { error: "The two passwords do not match." };
  if (!rateLimit(`pwchange:${await ip()}`, 10, 60 * 60_000).ok) return { error: TOO_MANY };

  const supabase = await createClient();
  // The recovery link lands on /auth/callback, which exchanges the code for a
  // session; updateUser then only works while that session cookie is present.
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: "This reset link is invalid or has expired. Request a new one." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  await supabase.auth.signOut();
  redirect("/login?reset=done");
}
