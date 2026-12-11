"use client";

import { useActionState } from "react";
import { createQuote, updateQuote, type FormState } from "@/app/(app)/quotes/actions";
import type { Quote } from "@/lib/queries";

const initial: FormState = {};

export function QuoteForm({
  bookId,
  quote,
  labels,
  defaultTags
}: {
  bookId: string;
  quote?: Quote | null;
  labels: Record<string, string>;
  defaultTags?: string;
}) {
  const action = quote ? updateQuote : createQuote;
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="form-grid">
      <input type="hidden" name="book_id" value={bookId} />
      {quote ? <input type="hidden" name="id" value={quote.id} /> : null}
      <div className="field">
        <label htmlFor="content">{labels.content}</label>
        <textarea
          className="inp"
          id="content"
          name="content"
          rows={3}
          defaultValue={quote?.content ?? ""}
          placeholder={labels.contentPh}
          required
        />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="page">{labels.page}</label>
          <input
            className="inp"
            id="page"
            name="page"
            type="number"
            min={1}
            defaultValue={quote?.page ?? ""}
          />
        </div>
        <div className="field">
          <label htmlFor="visibility">{labels.visibility}</label>
          <select
            className="inp"
            id="visibility"
            name="visibility"
            defaultValue={quote?.visibility ?? "private"}
          >
            <option value="private">{labels.private}</option>
            <option value="public">{labels.public}</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="explanation">{labels.explanation}</label>
        <textarea
          className="inp"
          id="explanation"
          name="explanation"
          rows={3}
          defaultValue={quote?.explanation ?? ""}
          placeholder={labels.explanationPh}
        />
      </div>
      <div className="field">
        <label htmlFor="tags">{labels.tags}</label>
        <input
          className="inp"
          id="tags"
          name="tags"
          defaultValue={defaultTags ?? ""}
          placeholder={labels.tagsPh}
        />
      </div>
      {state.error ? <p className="auth-error">{state.error}</p> : null}
      {state.ok ? <p className="auth-ok">{labels.saved}</p> : null}
      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {quote ? labels.saveChanges : labels.add}
        </button>
      </div>
    </form>
  );
}
