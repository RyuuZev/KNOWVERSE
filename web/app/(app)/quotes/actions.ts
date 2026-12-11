"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: string };

function str(fd: FormData, key: string) {
  return String(fd.get(key) ?? "").trim();
}

async function ensureTags(userId: string, names: string[]): Promise<string[]> {
  const supabase = await createClient();
  const ids: string[] = [];
  for (const name of names) {
    const clean = name.trim().slice(0, 32);
    if (!clean) continue;
    const { data: existing } = await supabase
      .from("tags")
      .select("id")
      .eq("user_id", userId)
      .ilike("name", clean)
      .maybeSingle();
    if (existing) {
      ids.push(existing.id);
      continue;
    }
    const { data: created, error } = await supabase
      .from("tags")
      .insert({ user_id: userId, name: clean })
      .select("id")
      .single();
    if (!error && created) ids.push(created.id);
  }
  return ids;
}

export async function createQuote(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const bookId = str(formData, "book_id");
  const content = str(formData, "content");
  if (!bookId || !content) return { error: "Book and quote text are required." };

  const pageRaw = str(formData, "page");
  const { data: quote, error } = await supabase
    .from("quotes")
    .insert({
      user_id: user.id,
      book_id: bookId,
      content,
      page: pageRaw ? Number(pageRaw) : null,
      explanation: str(formData, "explanation") || null,
      visibility: str(formData, "visibility") === "public" ? "public" : "private"
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  const tagNames = str(formData, "tags")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (tagNames.length) {
    const tagIds = await ensureTags(user.id, tagNames);
    if (tagIds.length) {
      await supabase
        .from("quote_tags")
        .insert(tagIds.map((tagId) => ({ quote_id: quote.id, tag_id: tagId, user_id: user.id })));
    }
  }

  revalidatePath(`/books/${bookId}`);
  revalidatePath("/quotes");
  revalidatePath("/dashboard");
  revalidatePath("/tags");
  return { ok: "saved" };
}

export async function updateQuote(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  const id = str(formData, "id");
  if (!id) return { error: "Missing quote id." };

  const pageRaw = str(formData, "page");
  const { error } = await supabase
    .from("quotes")
    .update({
      content: str(formData, "content"),
      page: pageRaw ? Number(pageRaw) : null,
      explanation: str(formData, "explanation") || null,
      visibility: str(formData, "visibility") === "public" ? "public" : "private"
    })
    .eq("id", id);

  if (error) return { error: error.message };

  // Tags live in quote_tags, not on the quotes row: resync them on every edit.
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (user) {
    const names = str(formData, "tags")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const tagIds = names.length ? [...new Set(await ensureTags(user.id, names))] : [];
    await supabase.from("quote_tags").delete().eq("quote_id", id);
    if (tagIds.length) {
      await supabase
        .from("quote_tags")
        .insert(tagIds.map((tagId) => ({ quote_id: id, tag_id: tagId, user_id: user.id })));
    }
    revalidatePath("/tags");
  }

  revalidatePath(`/books/${str(formData, "book_id")}`);
  revalidatePath("/quotes");
  return { ok: "saved" };
}

export async function deleteQuote(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const bookId = String(formData.get("book_id") ?? "");
  if (id) await supabase.from("quotes").delete().eq("id", id);
  revalidatePath(`/books/${bookId}`);
  revalidatePath("/quotes");
  revalidatePath("/dashboard");
}

export async function moveQuote(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const bookId = String(formData.get("book_id") ?? "");
  const direction = String(formData.get("direction") ?? "up");
  if (!id || !bookId) return;

  const { data: list } = await supabase
    .from("quotes")
    .select("id,display_order")
    .eq("book_id", bookId)
    .order("display_order", { ascending: true });
  if (!list) return;

  const idx = list.findIndex((r) => r.id === id);
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;

  const a = list[idx];
  const b = list[swapIdx];
  // Re-assign sequential positions so the swap is unambiguous.
  const ordered = [...list];
  ordered[idx] = b;
  ordered[swapIdx] = a;
  for (let i = 0; i < ordered.length; i++) {
    await supabase
      .from("quotes")
      .update({ display_order: i + 1 })
      .eq("id", ordered[i].id);
  }
  revalidatePath(`/books/${bookId}`);
}

export async function resetOrder(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const bookId = String(formData.get("book_id") ?? "");
  if (!bookId) return;
  const { data: list } = await supabase.from("quotes").select("id,quote_no").eq("book_id", bookId);
  if (!list) return;
  for (const row of list) {
    await supabase.from("quotes").update({ display_order: row.quote_no }).eq("id", row.id);
  }
  revalidatePath(`/books/${bookId}`);
}

export async function flagConnection(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const flagged = String(formData.get("flagged") ?? "") === "true";
  if (!id) return;
  await supabase.from("connections").update({ flagged: !flagged }).eq("id", id);
  revalidatePath("/connections");
}

export async function createConnection(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const a = str(formData, "quote_a");
  const b = str(formData, "quote_b");
  if (!a || !b) return { error: "Pick two quotes." };
  if (a === b) return { error: "Pick two different quotes." };

  const [quote_a, quote_b] = [a, b].sort();
  const { error } = await supabase.from("connections").insert({
    user_id: user.id,
    quote_a,
    quote_b,
    reason: str(formData, "reason") || null
  });
  if (error) return { error: error.code === "23505" ? "That connection already exists." : error.message };

  revalidatePath("/connections");
  return { ok: "Connection saved." };
}

export async function deleteConnection(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await supabase.from("connections").delete().eq("id", id);
  revalidatePath("/connections");
}
