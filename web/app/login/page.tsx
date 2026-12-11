import Link from "next/link";
import { redirect } from "next/navigation";
import { getLang, translator } from "@/lib/lang";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "@/components/LoginForm";
import { allowSignup, googleAuthEnabled } from "@/lib/flags";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ mode?: string; error?: string; reset?: string }>;
}) {
  const lang = await getLang();
  const t = translator(lang);
  const sp = await searchParams;
  const mode = sp.mode === "signup" && allowSignup ? "signup" : "signin";
  const isConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (isConfigured) {
    try {
      const supabase = await createClient();
      const {
        data: { user }
      } = await supabase.auth.getUser();
      if (user) redirect("/dashboard");
    } catch {
      // fall through to the form
    }
  }

  const strings: Record<string, string> = {
    title: t("auth.signin.title"),
    signinTitle: t("auth.signin.title"),
    signupTitle: t("auth.signup.title"),
    sub: t("auth.sub"),
    email: "Email",
    password: "Password",
    signinBtn: t("auth.signinBtn"),
    signupBtn: t("auth.signupBtn"),
    magicLabel: "Email magic link",
    magicBtn: "Send magic link",
    forgot: t("auth.forgot"),
    or: "or",
    googleBtn: t("auth.signinBtn"),
    haveAccount: "Already have an account?",
    noAccount: "New to Knowverse?",
    signinLink: t("landing.signin"),
    signupLink: t("landing.signup"),
    notConfigured: t("auth.notConfigured"),
    googleUnavailable: t("auth.googleUnavailable"),
    allowSignup: allowSignup ? "1" : "",
    googleAuth: googleAuthEnabled ? "1" : ""
  };

  return (
    <div className="auth-page">
      <div className="auth-glow" aria-hidden="true" />
      <Link className="brand auth-brand" href="/">
        <span className="brand-name">Knowverse</span>
      </Link>
      {sp.error ? <p className="auth-error">{t("auth.error")}</p> : null}
      {sp.reset === "done" ? <p className="auth-ok">{t("reset.done")}</p> : null}
      <LoginForm mode={mode} isConfigured={isConfigured} strings={strings} />
      <p className="auth-back">
        <Link className="link-quiet" href="/">
          {t("book.notFoundLink")}
        </Link>
      </p>
    </div>
  );
}
