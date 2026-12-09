"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: string };

function str(fd: FormData, key: string) {
  return String(fd.get(key) ?? "").trim();
}

export async function createBook(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const title = str(formData, "title");
  const author = str(formData, "author");
  if (!title || !author) return { error: "Title and author are required." };

  const yearRaw = str(formData, "year");
  const { data, error } = await supabase
    .from("books")
    .insert({
      user_id: user.id,
      title,
      author,
      publisher: str(formData, "publisher") || null,
      year: yearRaw ? Number(yearRaw) : null,
      isbn: str(formData, "isbn") || null,
      genre: str(formData, "genre") || null,
      description: str(formData, "description") || null,
      source_type: "metadata_only"
    })
    .select("id")
    .single();

  if (error) return { error: error.message };
  revalidatePath("/books");
  revalidatePath("/dashboard");
  redirect(`/books/${data.id}`);
}

export async function updateBook(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  const id = str(formData, "id");
  if (!id) return { error: "Missing book id." };

  const yearRaw = str(formData, "year");
  const { error } = await supabase
    .from("books")
    .update({
      title: str(formData, "title"),
      author: str(formData, "author"),
      publisher: str(formData, "publisher") || null,
      year: yearRaw ? Number(yearRaw) : null,
      isbn: str(formData, "isbn") || null,
      genre: str(formData, "genre") || null,
      description: str(formData, "description") || null
    })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidatePath(`/books/${id}`);
  revalidatePath("/books");
  return { ok: "saved" };
}

export async function deleteBook(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await supabase.from("books").delete().eq("id", id);
  revalidatePath("/books");
  revalidatePath("/dashboard");
  redirect("/books");
}
