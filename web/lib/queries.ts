import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

export type Book = Database["public"]["Tables"]["books"]["Row"];
export type Quote = Database["public"]["Tables"]["quotes"]["Row"];
export type Tag = Database["public"]["Tables"]["tags"]["Row"];
export type Connection = Database["public"]["Tables"]["connections"]["Row"];

// Only the columns the UI renders; keeps payloads small.
const BOOK_COLS = "id,user_id,title,author,publisher,year,isbn,genre,description,source_type,drive_file_id,cover_url,created_at,updated_at";
const QUOTE_COLS =
  "id,user_id,book_id,content,page,source_locator,explanation,visibility,quote_no,display_order,created_at,updated_at";

export async function getBooks() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("books").select(BOOK_COLS).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getBook(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("books").select(BOOK_COLS).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function getBookQuotes(bookId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quotes")
    .select(QUOTE_COLS)
    .eq("book_id", bookId)
    .order("display_order", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getAllQuotes() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quotes")
    .select(QUOTE_COLS)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getTags() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tags")
    .select("id,user_id,name,created_at")
    .order("name", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getQuoteTagIds() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("quote_tags").select("quote_id, tag_id");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getConnections() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("connections").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getDashboardStats() {
  const supabase = await createClient();
  // Four parallel head-counts: PostgREST cannot count unrelated tables in one call
  // (tags/connections hang off auth.users, not books), and they run concurrently.
  const [books, quotes, tags, connections] = await Promise.all([
    supabase.from("books").select("id", { count: "exact", head: true }),
    supabase.from("quotes").select("id", { count: "exact", head: true }),
    supabase.from("tags").select("id", { count: "exact", head: true }),
    supabase.from("connections").select("id", { count: "exact", head: true })
  ]);
  return {
    books: books.count ?? 0,
    quotes: quotes.count ?? 0,
    tags: tags.count ?? 0,
    connections: connections.count ?? 0
  };
}

export async function searchRecords(query: string) {
  const supabase = await createClient();
  const like = `%${query}%`;
  const [books, quotes] = await Promise.all([
    supabase.from("books").select("id,title,author").or(`title.ilike.${like},author.ilike.${like},genre.ilike.${like}`).limit(8),
    supabase.from("quotes").select("id,content,book_id,page,quote_no").or(`content.ilike.${like},explanation.ilike.${like}`).limit(10)
  ]);
  return { books: books.data ?? [], quotes: quotes.data ?? [] };
}
