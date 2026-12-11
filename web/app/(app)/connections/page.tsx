import Link from "next/link";
import { Icon } from "@/lib/icons";
import { getLang, translator } from "@/lib/lang";
import { getBookTitles, getConnectionsPage, getQuoteOptions, getQuotesByIds } from "@/lib/queries";
import { flagConnection, deleteConnection } from "@/app/(app)/quotes/actions";
import { ConnectionForm } from "@/components/ConnectionForm";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Pager } from "@/components/Pager";

export default async function ConnectionsPage({
  searchParams
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const lang = await getLang();
  const t = translator(lang);
  const sp = await searchParams;
  const page = Number(sp.page) || 1;

  const [connections, pickable] = await Promise.all([getConnectionsPage(page), getQuoteOptions()]);
  const pageQuotes = await getQuotesByIds([
    ...new Set(connections.rows.flatMap((c) => [c.quote_a, c.quote_b]))
  ]);
  const bookTitle = await getBookTitles([
    ...new Set([...pageQuotes.map((q) => q.book_id), ...pickable.map((q) => q.book_id)])
  ]);

  const quoteById = new Map(pageQuotes.map((q) => [q.id, q]));

  function label(quoteId: string) {
    const q = quoteById.get(quoteId);
    if (!q) return "?";
    return `${bookTitle.get(q.book_id) ?? ""} #${String(q.quote_no).padStart(2, "0")}`;
  }

  return (
    <>
      <div className="section-head">
        <div>
          <h2>{t("conn.title")}</h2>
          <div className="sub">{t("conn.sub")}</div>
        </div>
        <span className="pill pill-accent">
          <Icon name="spark" style={{ width: 14, height: 14 }} />
          {t("conn.hybrid")}
        </span>
      </div>

      <div className="section-head">
        <div>
          <h2>{t("conn.new")}</h2>
        </div>
      </div>

      <ConnectionForm
        options={pickable.map((q) => ({
          id: q.id,
          label: `${bookTitle.get(q.book_id) ?? ""} #${String(q.quote_no).padStart(2, "0")}`
        }))}
        labels={{
          pickA: t("conn.pickA"),
          pickB: t("conn.pickB"),
          reason: t("conn.reason"),
          reasonPh: t("conn.sub"),
          create: t("conn.create")
        }}
      />

      <div className="section-head">
        <div>
          <h2>{t("conn.suggested")}</h2>
          <div className="sub">{t("conn.candidates", { n: connections.total })}</div>
        </div>
      </div>

      {connections.rows.length === 0 ? (
        <div className="empty">
          <h3>{t("conn.empty")}</h3>
          <p>{t("conn.sub")}</p>
        </div>
      ) : (
        <div className="conn-panel">
          {connections.rows.map((c) => (
            <div key={c.id} className="conn-card">
              <div className="conn-pair">
                <span className="dot" />
                {label(c.quote_a)} <span style={{ color: "var(--faint)" }}>↔</span> {label(c.quote_b)}{" "}
                {c.flagged ? <span className="pill">{t("conn.flagged")}</span> : null}
              </div>
              {c.reason ? <div className="conn-why">{c.reason}</div> : null}
              <div className="conn-links">
                {quoteById.get(c.quote_a) ? (
                  <Link className="link-quiet" href={`/books/${quoteById.get(c.quote_a)!.book_id}`}>
                    {t("conn.openQuote")}
                  </Link>
                ) : null}
                {quoteById.get(c.quote_b) ? (
                  <Link className="link-quiet" href={`/books/${quoteById.get(c.quote_b)!.book_id}`}>
                    {t("conn.openQuote")}
                  </Link>
                ) : null}
                <form action={flagConnection}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="flagged" value={String(c.flagged)} />
                  <button className="link-quiet" type="submit">
                    <Icon name="flag" style={{ width: 14, height: 14 }} />
                    {c.flagged ? t("conn.unflag") : t("conn.flag")}
                  </button>
                </form>
                <form action={deleteConnection}>
                  <input type="hidden" name="id" value={c.id} />
                  <ConfirmButton className="link-quiet" message={t("conn.deleteConfirm")}>
                    <Icon name="trash" style={{ width: 14, height: 14 }} />
                    {t("common.delete")}
                  </ConfirmButton>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pager
        page={connections.page}
        pages={connections.pages}
        basePath="/connections"
        labels={{
          prev: t("common.prev"),
          next: t("common.next"),
          of: t("common.pageOf", { p: connections.page, n: connections.pages })
        }}
      />
    </>
  );
}
