import Link from "next/link";
import { getLang, translator } from "@/lib/lang";
import { getBooks, getAllQuotes } from "@/lib/queries";
import { BookCover } from "@/components/BookCover";
import { BookForm } from "@/components/BookForm";

export default async function BooksPage() {
  const lang = await getLang();
  const t = translator(lang);
  const [books, quotes] = await Promise.all([getBooks(), getAllQuotes()]);

  const counts = new Map<string, number>();
  for (const q of quotes) counts.set(q.book_id, (counts.get(q.book_id) ?? 0) + 1);

  const labels = {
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
      <div className="section-head">
        <div>
          <h2>{t("books.count", { n: books.length })}</h2>
          <div className="sub">{t("books.sub")}</div>
        </div>
      </div>

      <details className="panel add-panel">
        <summary className="btn btn-primary add-summary">
          {t("books.add")}
        </summary>
        <div style={{ marginTop: 16 }}>
          <BookForm labels={labels} />
        </div>
      </details>

      {books.length === 0 ? (
        <div className="empty">
          <h3>{t("books.empty")}</h3>
        </div>
      ) : (
        <div className="book-grid">
          {books.map((b) => {
            const n = counts.get(b.id) ?? 0;
            return (
              <Link key={b.id} className="book-card" href={`/books/${b.id}`}>
                <BookCover id={b.id} title={b.title} author={b.author} genre={b.genre} />
                <div className="book-meta">
                  <h3>{b.title}</h3>
                  <div className="author">
                    {b.author}
                    {b.year ? ` · ${b.year}` : ""}
                  </div>
                </div>
                <div className="book-foot">
                  <span className="qcount">
                    {n} {n === 1 ? t("common.quote") : t("common.quotes")}
                  </span>
                  <span className="pill">
                    {b.source_type === "full_book" ? t("common.fileLinked") : t("common.metadataOnly")}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
