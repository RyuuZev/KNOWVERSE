"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: string };

export async function createTag(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const name = String(formData.get("name") ?? "")
    .trim()
    .slice(0, 32);
  if (!name) return { error: "Tag name is required." };

  const { data: existing } = await supabase
    .from("tags")
    .select("id")
    .eq("user_id", user.id)
    .ilike("name", name)
    .maybeSingle();
  if (existing) return { error: "exists" };

  const { error } = await supabase.from("tags").insert({ user_id: user.id, name });
  if (error) return { error: error.message };
  revalidatePath("/tags");
  revalidatePath("/quotes");
  return { ok: "created" };
}

export async function deleteTag(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await supabase.from("tags").delete().eq("id", id);
  revalidatePath("/tags");
  revalidatePath("/quotes");
}
