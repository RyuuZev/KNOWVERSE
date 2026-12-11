import Link from "next/link";
import { getLang, translator } from "@/lib/lang";
import { getBookTitles, getQuoteTagIds, getQuotesPage, getTags } from "@/lib/queries";
import { QuoteCard } from "@/components/QuoteCard";
import { QuoteForm } from "@/components/QuoteForm";
import { Pager } from "@/components/Pager";

export default async function QuotesPage({
  searchParams
}: {
  searchParams: Promise<{ tag?: string; q?: string; page?: string }>;
}) {
  const lang = await getLang();
  const t = translator(lang);
  const sp = await searchParams;
  const active = sp.tag;
  const searchTerm = (sp.q ?? "").trim();
  const page = Number(sp.page) || 1;

  const [quotes, tags, links] = await Promise.all([
    getQuotesPage({ page, tag: active, q: searchTerm }),
    getTags(),
    getQuoteTagIds()
  ]);
  const bookTitle = await getBookTitles([...new Set(quotes.rows.map((q) => q.book_id))]);
  const quoteIds = new Set(quotes.rows.map((q) => q.id));

  const tagName = new Map(tags.map((tag) => [tag.id, tag.name]));
  const tagsForQuote = new Map<string, string[]>();
  for (const link of links) {
    if (!quoteIds.has(link.quote_id)) continue;
    const name = tagName.get(link.tag_id);
    if (!name) continue;
    const list = tagsForQuote.get(link.quote_id) ?? [];
    list.push(name);
    tagsForQuote.set(link.quote_id, list);
  }

  const cardLabels = {
    explanation: t("quote.explanation"),
    moveUp: t("quote.moveUp"),
    moveDown: t("quote.moveDown"),
    remove: t("common.delete"),
    public: t("quote.public"),
    private: t("quote.private"),
    edit: t("quote.edit")
  };

  const quoteLabels = {
    content: t("qf.text"),
    contentPh: t("qf.textPh"),
    page: t("qf.page"),
    visibility: t("qf.visibility"),
    private: t("qf.visPrivate"),
    public: t("qf.visPublic"),
    explanation: t("qf.explanation"),
    explanationPh: t("qf.explanationPh"),
    tags: t("qf.tags"),
    tagsPh: t("qf.newTag"),
    add: t("book.addQuote"),
    saveChanges: t("common.saveChanges"),
    saved: t("quote.updated")
  };

  return (
    <>
      <div className="section-head">
        <div>
          <h2>
            {quotes.total} {quotes.total === 1 ? t("common.quote") : t("common.quotes")}
            {active ? ` · #${active}` : ""}
          </h2>
          <div className="sub">{t("quotes.sub")}</div>
        </div>
      </div>

      <div className="search" style={{ marginBottom: 14, maxWidth: 420 }}>
        <form action="/quotes" method="get">
          {active ? <input type="hidden" name="tag" value={active} /> : null}
          <input
            name="q"
            defaultValue={searchTerm}
            placeholder={t("quotes.searchPh")}
            aria-label={t("quotes.searchPh")}
          />
        </form>
      </div>

      <div className="tag-row" style={{ marginBottom: 20 }}>
        <Link className={`chip${!active ? " on" : ""}`} href="/quotes">
          {t("common.all")}
        </Link>
        {tags.map((tag) => (
          <Link
            key={tag.id}
            className={`chip${active === tag.name ? " on" : ""}`}
            href={`/quotes?tag=${encodeURIComponent(tag.name)}`}
          >
            #{tag.name}
          </Link>
        ))}
      </div>

      {quotes.rows.length === 0 ? (
        <div className="empty">
          <h3>{t("quotes.emptyTitle")}</h3>
          <p>{t("quotes.emptyText")}</p>
        </div>
      ) : (
        <div className="quote-grid">
          {quotes.rows.map((quote) => (
            <QuoteCard
              key={quote.id}
              quote={quote}
              bookTitle={bookTitle.get(quote.book_id)}
              tagNames={tagsForQuote.get(quote.id) ?? []}
              labels={cardLabels}
              showBook
              editSlot={
                <QuoteForm
                  bookId={quote.book_id}
                  quote={quote}
                  labels={quoteLabels}
                  defaultTags={(tagsForQuote.get(quote.id) ?? []).join(", ")}
                />
              }
            />
          ))}
        </div>
      )}

      <Pager
        page={quotes.page}
        pages={quotes.pages}
        basePath="/quotes"
        params={{ tag: active, q: searchTerm || undefined }}
        labels={{
          prev: t("common.prev"),
          next: t("common.next"),
          of: t("common.pageOf", { p: quotes.page, n: quotes.pages })
        }}
      />
    </>
  );
}
