"use client";

import { useActionState } from "react";
import { createTag, type FormState } from "@/app/(app)/tags/actions";

const initial: FormState = {};

export function TagForm({ labels }: { labels: { placeholder: string; create: string; exists: string } }) {
  const [state, formAction, pending] = useActionState(createTag, initial);
  return (
    <form action={formAction} className="tag-create">
      <input className="inp" name="name" placeholder={labels.placeholder} maxLength={32} />
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {labels.create}
      </button>
      {state.error ? (
        <p className="auth-error">{state.error === "exists" ? labels.exists : state.error}</p>
      ) : null}
    </form>
  );
}
