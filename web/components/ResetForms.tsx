"use client";

import { useActionState } from "react";
import { requestPasswordReset, updatePassword, type ResetState } from "@/app/login/reset-actions";

const initial: ResetState = {};

export function ForgotPasswordForm({ strings }: { strings: Record<string, string> }) {
  const [state, action, pending] = useActionState(requestPasswordReset, initial);

  return (
    <form action={action} className="auth-form">
      <div className="field">
        <label htmlFor="email">{strings.email}</label>
        <input className="inp" id="email" name="email" type="email" autoComplete="email" required />
      </div>
      {state.ok ? <p className="auth-ok">{strings.sent}</p> : null}
      {state.error ? <p className="auth-error">{state.error}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {strings.submit}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ strings }: { strings: Record<string, string> }) {
  const [state, action, pending] = useActionState(updatePassword, initial);

  return (
    <form action={action} className="auth-form">
      <div className="field">
        <label htmlFor="password">{strings.password}</label>
        <input
          className="inp"
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </div>
      <div className="field">
        <label htmlFor="confirm">{strings.confirm}</label>
        <input
          className="inp"
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </div>
      {state.error ? <p className="auth-error">{state.error}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {strings.submit}
      </button>
    </form>
  );
}
