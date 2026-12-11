import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/lib/icons";
import { getLang, translator } from "@/lib/lang";
import { getBook, getBookQuotes, getQuoteTagIds, getTags } from "@/lib/queries";
import { BookCover } from "@/components/BookCover";
import { BookForm } from "@/components/BookForm";
import { QuoteForm } from "@/components/QuoteForm";
import { QuoteCard } from "@/components/QuoteCard";
import { ConfirmButton } from "@/components/ConfirmButton";
import { deleteBook } from "@/app/(app)/books/actions";
import { resetOrder } from "@/app/(app)/quotes/actions";

export default async function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lang = await getLang();
  const t = translator(lang);

  const book = await getBook(id);
  if (!book) notFound();

  const [quotes, tags] = await Promise.all([getBookQuotes(id), getTags()]);
  const links = await getQuoteTagIds(quotes.map((q) => q.id));
  const tagName = new Map(tags.map((tag) => [tag.id, tag.name]));
  const tagsForQuote = new Map<string, string[]>();
  for (const link of links) {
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

  const bookLabels = {
    title: t("bf.title"),
    author: t("bf.author"),
    year: t("bf.year"),
    publisher: t("bf.publisher"),
    genre: t("bf.genre"),
    isbn: t("bf.isbn"),
    description: t("bf.description"),
    add: t("bf.addBtn"),
    saveChanges: t("common.saveChanges"),
    saved: t("books.updated")
  };

  return (
    <>
      <Link
        className="link-quiet"
        href="/books"
        style={{ marginBottom: 20, display: "inline-flex", alignItems: "center", gap: 6 }}
      >
        <Icon name="back" style={{ width: 16, height: 16 }} />
        {t("book.all")}
      </Link>

      <div className="detail-head">
        <BookCover
          id={book.id}
          title={book.title}
          author={book.author}
          genre={book.genre}
          className="detail-cover"
        />
        <div className="detail-info">
          <h2>{book.title}</h2>
          <div className="byline">
            {book.author}
            {book.year ? ` · ${book.year}` : ""}
            {book.publisher ? ` · ${book.publisher}` : ""}
          </div>
          <div className="detail-metas">
            {book.genre ? <span className="pill pill-accent">{book.genre}</span> : null}
            <span className="pill">
              {book.source_type === "full_book" ? t("common.fullBook") : t("common.metadataOnly")}
            </span>
            {book.isbn ? <span className="pill">ISBN {book.isbn}</span> : null}
            <span className="pill">
              {quotes.length} {quotes.length === 1 ? t("common.quote") : t("common.quotes")}
            </span>
          </div>
          {book.description ? <p className="detail-desc">{book.description}</p> : null}
        </div>
      </div>

      <details className="panel add-panel">
        <summary className="link-quiet">{t("book.editMeta")}</summary>
        <div style={{ marginTop: 14 }}>
          <BookForm book={book} labels={bookLabels} />
          <form action={deleteBook} style={{ marginTop: 14 }}>
            <input type="hidden" name="id" value={book.id} />
            <ConfirmButton className="btn btn-danger" message={t("books.deleteConfirm")}>
              <Icon name="trash" style={{ width: 15, height: 15 }} />
              {t("book.deleteBook")}
            </ConfirmButton>
          </form>
        </div>
      </details>

      <div className="section-head">
        <div>
          <h2>{t("book.quotesHead")}</h2>
          <div className="sub">{t("web.reorderHint")}</div>
        </div>
        <form action={resetOrder}>
          <input type="hidden" name="book_id" value={book.id} />
          <button className="btn btn-sm btn-outline" type="submit">
            {t("web.resetOrder")}
          </button>
        </form>
      </div>

      <details className="panel add-panel">
        <summary className="btn btn-primary add-summary">{t("book.addQuote")}</summary>
        <div style={{ marginTop: 16 }}>
          <QuoteForm bookId={book.id} labels={quoteLabels} />
        </div>
      </details>

      {quotes.length === 0 ? (
        <div className="empty">
          <h3>{t("book.emptyTitle")}</h3>
          <p>{t("book.emptyText")}</p>
        </div>
      ) : (
        <div className="quote-list">
          {quotes.map((quote) => (
            <QuoteCard
              key={quote.id}
              quote={quote}
              tagNames={tagsForQuote.get(quote.id) ?? []}
              labels={cardLabels}
              reorder
              editSlot={
                <QuoteForm
                  bookId={book.id}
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
