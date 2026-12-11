"use client";

import { useActionState } from "react";
import { createBook, updateBook, type FormState } from "@/app/(app)/books/actions";
import type { Book } from "@/lib/queries";

const initial: FormState = {};

export function BookForm({ book, labels }: { book?: Book | null; labels: Record<string, string> }) {
  const action = book ? updateBook : createBook;
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="form-grid">
      {book ? <input type="hidden" name="id" value={book.id} /> : null}
      <div className="field">
        <label htmlFor="title">{labels.title}</label>
        <input className="inp" id="title" name="title" defaultValue={book?.title ?? ""} required />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="author">{labels.author}</label>
          <input className="inp" id="author" name="author" defaultValue={book?.author ?? ""} required />
        </div>
        <div className="field">
          <label htmlFor="year">{labels.year}</label>
          <input className="inp" id="year" name="year" type="number" defaultValue={book?.year ?? ""} />
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="publisher">{labels.publisher}</label>
          <input className="inp" id="publisher" name="publisher" defaultValue={book?.publisher ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="genre">{labels.genre}</label>
          <input className="inp" id="genre" name="genre" defaultValue={book?.genre ?? ""} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="isbn">{labels.isbn}</label>
        <input className="inp" id="isbn" name="isbn" defaultValue={book?.isbn ?? ""} />
      </div>
      <div className="field">
        <label htmlFor="description">{labels.description}</label>
        <textarea
          className="inp"
          id="description"
          name="description"
          rows={3}
          defaultValue={book?.description ?? ""}
        />
      </div>
      {state.error ? <p className="auth-error">{state.error}</p> : null}
      {state.ok ? <p className="auth-ok">{labels.saved}</p> : null}
      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {book ? labels.saveChanges : labels.add}
        </button>
      </div>
    </form>
  );
}
