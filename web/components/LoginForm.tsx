"use client";

import { useActionState } from "react";
import {
  signInWithPassword,
  signUpWithPassword,
  signInWithGoogle,
  sendMagicLink,
  type AuthState
} from "@/app/login/actions";

const initial: AuthState = {};

export function LoginForm({
  mode,
  isConfigured,
  strings
}: {
  mode: "signin" | "signup";
  isConfigured: boolean;
  strings: Record<string, string>;
}) {
  const [signinState, signinAction, signinPending] = useActionState(signInWithPassword, initial);
  const [signupState, signupAction, signupPending] = useActionState(signUpWithPassword, initial);
  const [magicState, magicAction, magicPending] = useActionState(sendMagicLink, initial);

  const state = mode === "signup" ? signupState : signinState;
  const pending = mode === "signup" ? signupPending : signinPending;

  if (!isConfigured) {
    return (
      <div className="auth-card">
        <h1>{mode === "signup" ? strings.signupTitle : strings.signinTitle}</h1>
        <p className="auth-sub">{strings.notConfigured}</p>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <h1>{mode === "signup" ? strings.signupTitle : strings.signinTitle}</h1>
      <p className="auth-sub">{strings.sub}</p>

      <form action={mode === "signup" ? signupAction : signinAction} className="auth-form">
        <div className="field">
          <label htmlFor="email">{strings.email}</label>
          <input className="inp" id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor="password">{strings.password}</label>
          <input
            className="inp"
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            minLength={8}
            required
          />
        </div>
        {state.error ? <p className="auth-error">{state.error}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {mode === "signup" ? strings.signupBtn : strings.signinBtn}
        </button>
      </form>

      <form action={magicAction} className="auth-form auth-magic">
        <div className="field">
          <label htmlFor="magic-email">{strings.magicLabel}</label>
          <input className="inp" id="magic-email" name="email" type="email" autoComplete="email" required />
        </div>
        {magicState.ok ? <p className="auth-ok">{magicState.ok}</p> : null}
        {magicState.error ? <p className="auth-error">{magicState.error}</p> : null}
        <button className="btn btn-outline" type="submit" disabled={magicPending}>
          {strings.magicBtn}
        </button>
      </form>

      <p className="auth-switch">
        <a href="/forgot-password">{strings.forgot}</a>
      </p>

      <div className="auth-or">{strings.or}</div>

      {strings.googleAuth === "1" ? (
        <form action={signInWithGoogle}>
          <button className="btn btn-primary auth-google" type="submit">
            {strings.googleBtn}
          </button>
        </form>
      ) : (
        <p className="auth-sub">{strings.googleUnavailable}</p>
      )}

      {strings.allowSignup === "1" ? (
        <p className="auth-switch">
          {mode === "signup" ? strings.haveAccount : strings.noAccount}{" "}
          <a href={mode === "signup" ? "/login?mode=signin" : "/login?mode=signup"}>
            {mode === "signup" ? strings.signinLink : strings.signupLink}
          </a>
        </p>
      ) : null}
    </div>
  );
}
