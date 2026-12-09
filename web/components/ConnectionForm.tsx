"use client";

import { useActionState } from "react";
import { createConnection, type FormState } from "@/app/(app)/quotes/actions";

const initial: FormState = {};

export function ConnectionForm({
  options,
  labels
}: {
  options: { id: string; label: string }[];
  labels: { pickA: string; pickB: string; reason: string; reasonPh: string; create: string };
}) {
  const [state, formAction, pending] = useActionState(createConnection, initial);

  return (
    <form action={formAction} className="form-grid">
      <div className="field-row">
        <div className="field">
          <label htmlFor="quote_a">{labels.pickA}</label>
          <select className="inp" id="quote_a" name="quote_a" required defaultValue="">
            <option value="" disabled>
              —
            </option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="quote_b">{labels.pickB}</label>
          <select className="inp" id="quote_b" name="quote_b" required defaultValue="">
            <option value="" disabled>
              —
            </option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="reason">{labels.reason}</label>
        <input className="inp" id="reason" name="reason" placeholder={labels.reasonPh} />
      </div>
      {state.error ? <p className="auth-error">{state.error}</p> : null}
      {state.ok ? <p className="auth-ok">{state.ok}</p> : null}
      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={pending || options.length < 2}>
          {labels.create}
        </button>
      </div>
    </form>
  );
}
