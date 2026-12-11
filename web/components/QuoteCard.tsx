import type { ReactNode } from "react";
import { Icon } from "@/lib/icons";
import { deleteQuote, moveQuote } from "@/app/(app)/quotes/actions";
import type { Quote } from "@/lib/queries";

export function QuoteCard({
  quote,
  bookTitle,
  tagNames,
  labels,
  showBook,
  reorder,
  editSlot
}: {
  quote: Quote;
  bookTitle?: string;
  tagNames: string[];
  labels: {
    explanation: string;
    moveUp: string;
    moveDown: string;
    remove: string;
    public: string;
    private: string;
    edit: string;
  };
  showBook?: boolean;
  reorder?: boolean;
  editSlot?: ReactNode;
}) {
  return (
    <article className="quote-card">
      <div className="qc-head">
        <span className="qno-badge">#{String(quote.quote_no).padStart(2, "0")}</span>
        {quote.page != null ? <span className="qc-page">{quote.page}</span> : null}
        {showBook && bookTitle ? (
          <span className="quote-src">
            — <em>{bookTitle}</em>
          </span>
        ) : null}
      </div>
      <div className="qc-text">{quote.content}</div>
      {quote.explanation ? (
        <div className="qc-expl">
          <span className="expl-label">{labels.explanation}</span>
          {quote.explanation}
        </div>
      ) : null}
      <div className="qc-foot">
        <div className="tag-row">
          {tagNames.map((name) => (
            <span key={name} className="chip tag-chip">
              #{name}
            </span>
          ))}
        </div>
        <span className={quote.visibility === "public" ? "pill pill-ok" : "pill"}>
          {quote.visibility === "public" ? (
            <Icon name="globe" style={{ width: 12, height: 12 }} />
          ) : (
            <Icon name="shield" style={{ width: 12, height: 12 }} />
          )}
          {quote.visibility === "public" ? labels.public : labels.private}
        </span>
        <div className="qc-actions">
          {reorder ? (
            <>
              <form action={moveQuote}>
                <input type="hidden" name="id" value={quote.id} />
                <input type="hidden" name="book_id" value={quote.book_id} />
                <input type="hidden" name="direction" value="up" />
                <button className="icon-btn" type="submit" title={labels.moveUp} aria-label={labels.moveUp}>
                  <Icon name="up" />
                </button>
              </form>
              <form action={moveQuote}>
                <input type="hidden" name="id" value={quote.id} />
                <input type="hidden" name="book_id" value={quote.book_id} />
                <input type="hidden" name="direction" value="down" />
                <button
                  className="icon-btn"
                  type="submit"
                  title={labels.moveDown}
                  aria-label={labels.moveDown}
                >
                  <Icon name="down" />
                </button>
              </form>
            </>
          ) : null}
          <form action={deleteQuote}>
            <input type="hidden" name="id" value={quote.id} />
            <input type="hidden" name="book_id" value={quote.book_id} />
            <button className="icon-btn" type="submit" title={labels.remove} aria-label={labels.remove}>
              <Icon name="trash" />
            </button>
          </form>
        </div>
      </div>
      {editSlot ? (
        <details className="qc-edit">
          <summary className="link-quiet">{labels.edit}</summary>
          <div style={{ marginTop: 12 }}>{editSlot}</div>
        </details>
      ) : null}
    </article>
  );
}
