import Link from "next/link";
import { Icon } from "@/lib/icons";
import { getLang, translator } from "@/lib/lang";
import { getBooks, getAllQuotes, getDashboardStats } from "@/lib/queries";

export default async function DashboardPage() {
  const lang = await getLang();
  const t = translator(lang);
  const [stats, books, quotes] = await Promise.all([getDashboardStats(), getBooks(), getAllQuotes()]);

  const featured = quotes.length ? quotes[Math.floor(Math.random() * quotes.length)] : null;
  const bookTitle = new Map(books.map((b) => [b.id, b.title]));
  const recent = books.slice(0, 4);

  return (
    <>
      <section className="dash-hero">
        <div className="dash-hero-copy">
          <p className="eyebrow">{t("dash.eyebrow")}</p>
          <h2>{t("dash.title")}</h2>
          <p>{t("dash.lede", { q: stats.quotes, b: stats.books })}</p>
          <div className="dash-hero-actions">
            <Link className="btn btn-primary" href="/books">
              <Icon name="plus" style={{ width: 16, height: 16 }} />
              {t("books.add")}
            </Link>
            <Link className="btn btn-outline" href="/assistant">
              <Icon name="spark" style={{ width: 16, height: 16 }} />
              {t("dash.ask")}
            </Link>
          </div>
        </div>
        <div className="orbit-deco" aria-hidden="true">
          <span className="core" />
          <span className="sat" />
        </div>
      </section>

      <div className="stat-row">
        <div className="stat">
          <b>{stats.books}</b>
          <span>{t("dash.books")}</span>
        </div>
        <div className="stat">
          <b>{stats.quotes}</b>
          <span>{t("dash.quotes")}</span>
        </div>
        <div className="stat">
          <b>{stats.tags}</b>
          <span>{t("dash.tags")}</span>
        </div>
        <div className="stat">
          <b>{stats.connections}</b>
          <span>{t("dash.connections")}</span>
        </div>
      </div>

      <div className="dash-grid">
        <div>
          <div className="section-head">
            <div>
              <h2>{t("dash.worth")}</h2>
              <div className="sub">{t("dash.worthSub")}</div>
            </div>
          </div>
          {featured ? (
            <div className="featured-quote">
              <div className="fq-label">
                <Icon name="spark" style={{ width: 14, height: 14 }} />
                {t("dash.featured")}
              </div>
              <blockquote>{featured.content}</blockquote>
              <div className="fq-source">
                {bookTitle.get(featured.book_id) ?? ""}
                {featured.page != null ? ` · ${t("common.page")} ${featured.page}` : ""}
              </div>
              {featured.explanation ? <div className="fq-expl">{featured.explanation}</div> : null}
              <div className="fq-foot">
                <Link className="btn btn-sm btn-outline" href={`/books/${featured.book_id}`}>
                  {t("book.openBook")}
                </Link>
              </div>
            </div>
          ) : (
            <div className="empty">
              <h3>{t("dash.emptyTitle")}</h3>
              <p>{t("dash.noBooks")}</p>
            </div>
          )}
        </div>

        <div>
          <div className="section-head">
            <div>
              <h2>{t("dash.recent")}</h2>
            </div>
          </div>
          {recent.length ? (
            <div className="disc-list">
              {recent.map((b) => (
                <Link key={b.id} className="disc-card" href={`/books/${b.id}`}>
                  <span className="disc-ico">
                    <Icon name="book" />
                  </span>
                  <span className="disc-body">
                    <strong>{b.title}</strong>
                    <span>{b.author}</span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="disc-list">
              <Link className="disc-card" href="/books">
                <span className="disc-ico">
                  <Icon name="plus" />
                </span>
                <span className="disc-body">
                  <strong>{t("books.add")}</strong>
                  <span>{t("dash.noBooks")}</span>
                </span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
