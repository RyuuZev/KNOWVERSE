import Link from "next/link";
import { getLang, translator } from "@/lib/lang";
import { getBooksPage, getQuoteCountsByBook } from "@/lib/queries";
import { BookCover } from "@/components/BookCover";
import { BookForm } from "@/components/BookForm";
import { Pager } from "@/components/Pager";

export default async function BooksPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const lang = await getLang();
  const t = translator(lang);
  const sp = await searchParams;
  const page = Number(sp.page) || 1;

  const books = await getBooksPage(page);
  const counts = await getQuoteCountsByBook(books.rows.map((b) => b.id));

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
          <h2>{t("books.count", { n: books.total })}</h2>
          <div className="sub">{t("books.sub")}</div>
        </div>
      </div>

      <details className="panel add-panel">
        <summary className="btn btn-primary add-summary">{t("books.add")}</summary>
        <div style={{ marginTop: 16 }}>
          <BookForm labels={labels} />
        </div>
      </details>

      {books.rows.length === 0 ? (
        <div className="empty">
          <h3>{t("books.empty")}</h3>
        </div>
      ) : (
        <div className="book-grid">
          {books.rows.map((b) => {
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

      <Pager
        page={books.page}
        pages={books.pages}
        basePath="/books"
        labels={{
          prev: t("common.prev"),
          next: t("common.next"),
          of: t("common.pageOf", { p: books.page, n: books.pages })
        }}
      />
    </>
  );
}
