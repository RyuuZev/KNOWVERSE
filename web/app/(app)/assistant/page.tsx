import { Icon } from "@/lib/icons";
import { getLang, translator } from "@/lib/lang";
import { searchRecords, getBookTitles } from "@/lib/queries";

export default async function AssistantPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const lang = await getLang();
  const t = translator(lang);
  const sp = await searchParams;
  const query = (sp.q ?? "").trim();

  const result = query ? await searchRecords(query) : { books: [], quotes: [] };
  const bookTitle = await getBookTitles([...new Set(result.quotes.map((q) => q.book_id))]);

  const suggestions = [t("asst.sugg1"), t("asst.sugg2"), t("asst.sugg3"), t("asst.sugg4")];

  return (
    <div className="assistant-wrap">
      <div className="panel" style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
        <span className="disc-ico" style={{ flex: "0 0 34px" }}>
          <Icon name="spark" />
        </span>
        <div>
          <strong style={{ fontSize: 13.5 }}>{t("asst.cardTitle")}</strong>
          <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4, lineHeight: 1.6 }}>
            {t("asst.cardText")}
          </p>
        </div>
        <span className="pill" style={{ marginLeft: "auto" }}>
          {t("common.prototype")}
        </span>
      </div>

      <div className="suggestions">
        {suggestions.map((s) => (
          <a key={s} className="sugg" href={`/assistant?q=${encodeURIComponent(s)}`}>
            {s}
          </a>
        ))}
      </div>

      <form action="/assistant" method="get" className="composer">
        <input
          className="inp"
          name="q"
          defaultValue={query}
          placeholder={t("asst.placeholder")}
          aria-label={t("asst.aria")}
        />
        <button className="btn btn-primary" type="submit">
          <Icon name="send" style={{ width: 15, height: 15 }} />
          {t("asst.ask")}
        </button>
      </form>

      {query ? (
        <div className="chat-stream">
          <div className="msg ai">
            <div className="msg-avatar">
              <Icon name="spark" />
            </div>
            <div className="msg-body">
              <span className="msg-ground">
                <Icon name="check" style={{ width: 13, height: 13 }} />
                {t("asst.grounded")}
              </span>
              <p>{t("asst.unavailable")}</p>
              {result.quotes.length ? (
                <>
                  <p style={{ marginTop: 12 }}>
                    <strong>{t("asst.results")}</strong>
                  </p>
                  <div className="cited">
                    {result.quotes.map((q) => (
                      <a key={q.id} className="cited-card" href={`/books/${q.book_id}`}>
                        <blockquote>{q.content}</blockquote>
                        <div className="cite-src">
                          <em>{bookTitle.get(q.book_id) ?? ""}</em>
                          {q.page != null ? ` · ${t("common.page")} ${q.page}` : ""} · #
                          {String(q.quote_no).padStart(2, "0")}
                        </div>
                      </a>
                    ))}
                  </div>
                </>
              ) : (
                <p style={{ marginTop: 12 }}>{t("asst.empty")}</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="empty">
          <h3>{t("asst.sub")}</h3>
          <p>{t("asst.empty")}</p>
        </div>
      )}
    </div>
  );
}
