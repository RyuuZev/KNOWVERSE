import Link from "next/link";
import { getLang, translator } from "@/lib/lang";
import { ForgotPasswordForm } from "@/components/ResetForms";

export default async function ForgotPasswordPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const lang = await getLang();
  const t = translator(lang);
  const sp = await searchParams;
  const strings = {
    email: "Email",
    submit: t("reset.send"),
    sent: t("reset.sent")
  };

  return (
    <div className="auth-page">
      <div className="auth-glow" aria-hidden="true" />
      <Link className="brand auth-brand" href="/">
        <span className="brand-name">Knowverse</span>
      </Link>
      <div className="auth-card">
        <h1>{t("reset.title")}</h1>
        <p className="auth-sub">{t("reset.sub")}</p>
        {sp.error ? <p className="auth-error">{t("reset.expired")}</p> : null}
        <ForgotPasswordForm strings={strings} />
        <p className="auth-switch">
          <Link className="link-quiet" href="/login">
            {t("reset.back")}
          </Link>
        </p>
      </div>
    </div>
  );
}
