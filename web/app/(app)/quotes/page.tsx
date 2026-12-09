import Link from "next/link";
import { getLang, translator } from "@/lib/lang";
import { getAllQuotes, getBooks, getQuoteTagIds, getTags } from "@/lib/queries";
import { QuoteCard } from "@/components/QuoteCard";
import { QuoteForm } from "@/components/QuoteForm";

export default async function QuotesPage({
  searchParams
}: {
  searchParams: Promise<{ tag?: string; q?: string }>;
}) {
  const lang = await getLang();
  const t = translator(lang);
  const sp = await searchParams;

  const [quotes, books, tags, links] = await Promise.all([
    getAllQuotes(),
    getBooks(),
    getTags(),
    getQuoteTagIds()
  ]);

  const bookTitle = new Map(books.map((b) => [b.id, b.title]));
  const tagName = new Map(tags.map((tag) => [tag.id, tag.name]));
  const tagsForQuote = new Map<string, string[]>();
  for (const link of links) {
    const name = tagName.get(link.tag_id);
    if (!name) continue;
    const list = tagsForQuote.get(link.quote_id) ?? [];
    list.push(name);
    tagsForQuote.set(link.quote_id, list);
  }

  let visible = quotes;
  const active = sp.tag;
  if (active) visible = visible.filter((quote) => (tagsForQuote.get(quote.id) ?? []).includes(active));

  const searchTerm = (sp.q ?? "").trim();
  if (searchTerm) {
    const needle = searchTerm.toLowerCase();
    visible = visible.filter(
      (quote) =>
        quote.content.toLowerCase().includes(needle) ||
        (quote.explanation ?? "").toLowerCase().includes(needle)
    );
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
            {visible.length} {visible.length === 1 ? t("common.quote") : t("common.quotes")}
            {active ? ` · #${active}` : ""}
          </h2>
          <div className="sub">{t("quotes.sub")}</div>
        </div>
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

      {visible.length === 0 ? (
        <div className="empty">
          <h3>{t("quotes.emptyTitle")}</h3>
          <p>{t("quotes.emptyText")}</p>
        </div>
      ) : (
        <div className="quote-grid">
          {visible.map((quote) => (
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
    </>
  );
}
