import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { searchRecords } from "@/lib/queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  if (!q) return NextResponse.json({ hits: [] });

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ hits: [] }, { status: 401 });

  const { books, quotes } = await searchRecords(q);
  const hits = [
    ...books.map((b) => ({ type: "book" as const, id: b.id, title: b.title, sub: b.author })),
    ...quotes.map((quote) => ({
      type: "quote" as const,
      id: quote.id,
      title: quote.content.slice(0, 80),
      sub: `${quote.page != null ? `p. ${quote.page}` : ""}`.trim()
    }))
  ].slice(0, 10);

  return NextResponse.json({ hits });
}
