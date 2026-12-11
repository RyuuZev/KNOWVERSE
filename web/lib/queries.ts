import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

export type Book = Database["public"]["Tables"]["books"]["Row"];
export type Quote = Database["public"]["Tables"]["quotes"]["Row"];
export type Tag = Database["public"]["Tables"]["tags"]["Row"];
export type Connection = Database["public"]["Tables"]["connections"]["Row"];

// Only the columns the UI renders; keeps payloads small.
const BOOK_COLS =
  "id,user_id,title,author,publisher,year,isbn,genre,description,source_type,drive_file_id,cover_url,created_at,updated_at";
const QUOTE_COLS =
  "id,user_id,book_id,content,page,source_locator,explanation,visibility,quote_no,display_order,created_at,updated_at";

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

export async function getTags() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tags")
    .select("id,user_id,name,created_at")
    .order("name", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getQuoteTagIds(quoteIds?: string[]) {
  const supabase = await createClient();
  let builder = supabase.from("quote_tags").select("quote_id, tag_id");
  if (quoteIds && quoteIds.length) builder = builder.in("quote_id", quoteIds);
  else if (quoteIds) return [] as { quote_id: string; tag_id: string }[];
  const { data, error } = await builder;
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

export async function getTaggedQuoteIds(tagName: string) {
  const supabase = await createClient();
  const { data: tag } = await supabase.from("tags").select("id").ilike("name", tagName).maybeSingle();
  if (!tag) return [] as string[];
  const { data, error } = await supabase.from("quote_tags").select("quote_id").eq("tag_id", tag.id);
  if (error) throw new Error(error.message);
  return (data ?? []).map((link) => link.quote_id);
}

export type Paged<T> = { rows: T[]; total: number; page: number; pages: number };

const PER_PAGE = 24;

function span(page?: number) {
  const p = Math.max(1, Math.floor(page ?? 1));
  const size = PER_PAGE;
  return { p, size, from: (p - 1) * size, to: p * size - 1 };
}

export async function getBooksPage(page?: number): Promise<Paged<Book>> {
  const supabase = await createClient();
  const { p, size, from, to } = span(page);
  const { data, count, error } = await supabase
    .from("books")
    .select(BOOK_COLS, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  return { rows, total: count ?? rows.length, page: p, pages: Math.max(1, Math.ceil((count ?? 0) / size)) };
}

export async function getQuoteCountsByBook(bookIds: string[]) {
  const counts = new Map<string, number>();
  if (!bookIds.length) return counts;
  const supabase = await createClient();
  const { data, error } = await supabase.from("quotes").select("book_id").in("book_id", bookIds);
  if (error) throw new Error(error.message);
  for (const row of data ?? []) counts.set(row.book_id, (counts.get(row.book_id) ?? 0) + 1);
  return counts;
}

export async function getQuotesPage(
  opts: { page?: number; tag?: string; q?: string } = {}
): Promise<Paged<Quote>> {
  const supabase = await createClient();
  const { p, size, from, to } = span(opts.page);

  let builder = supabase.from("quotes").select(QUOTE_COLS, { count: "exact" });
  if (opts.tag) {
    const ids = await getTaggedQuoteIds(opts.tag);
    if (!ids.length) return { rows: [], total: 0, page: 1, pages: 1 };
    builder = builder.in("id", ids);
  }
  const term = (opts.q ?? "").trim().replace(/[,()*%]/g, " ");
  if (term) builder = builder.or(`content.ilike.%${term}%,explanation.ilike.%${term}%`);

  const { data, count, error } = await builder.order("created_at", { ascending: false }).range(from, to);
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  return { rows, total: count ?? rows.length, page: p, pages: Math.max(1, Math.ceil((count ?? 0) / size)) };
}

export async function getConnectionsPage(page?: number): Promise<Paged<Connection>> {
  const supabase = await createClient();
  const { p, size, from, to } = span(page);
  const { data, count, error } = await supabase
    .from("connections")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  return { rows, total: count ?? rows.length, page: p, pages: Math.max(1, Math.ceil((count ?? 0) / size)) };
}

export async function getRecentBooks(limit = 4) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("books")
    .select(BOOK_COLS)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getRandomQuote(): Promise<Quote | null> {
  const supabase = await createClient();
  const { count } = await supabase.from("quotes").select("id", { count: "exact", head: true });
  if (!count) return null;
  const idx = Math.floor(Math.random() * count);
  const { data, error } = await supabase
    .from("quotes")
    .select(QUOTE_COLS)
    .order("created_at", { ascending: true })
    .range(idx, idx);
  if (error) throw new Error(error.message);
  return data?.[0] ?? null;
}

export async function getBookTitle(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("books").select("title").eq("id", id).maybeSingle();
  return data?.title ?? null;
}

// ponytail: picker caps at the 1000 newest quotes; add search-based picking past that.
export async function getQuoteOptions(limit = 1000) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quotes")
    .select("id,book_id,quote_no")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getBookTitles(ids: string[]) {
  const map = new Map<string, string>();
  if (!ids.length) return map;
  const supabase = await createClient();
  const { data, error } = await supabase.from("books").select("id,title").in("id", ids);
  if (error) throw new Error(error.message);
  for (const row of data ?? []) map.set(row.id, row.title);
  return map;
}

export async function getQuotesByIds(ids: string[]) {
  if (!ids.length) return [] as Quote[];
  const supabase = await createClient();
  const { data, error } = await supabase.from("quotes").select(QUOTE_COLS).in("id", ids);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function searchRecords(query: string) {
  const supabase = await createClient();
  const like = `%${query}%`;
  const [books, quotes] = await Promise.all([
    supabase
      .from("books")
      .select("id,title,author")
      .or(`title.ilike.${like},author.ilike.${like},genre.ilike.${like}`)
      .limit(8),
    supabase
      .from("quotes")
      .select("id,content,book_id,page,quote_no")
      .or(`content.ilike.${like},explanation.ilike.${like}`)
      .limit(10)
  ]);
  return { books: books.data ?? [], quotes: quotes.data ?? [] };
}
