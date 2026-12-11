import Link from "next/link";
import { redirect } from "next/navigation";
import { getLang, translator } from "@/lib/lang";
import { createClient } from "@/lib/supabase/server";
import { ResetPasswordForm } from "@/components/ResetForms";

export default async function ResetPasswordPage() {
  const lang = await getLang();
  const t = translator(lang);

  // Comes from the recovery link via /auth/callback; without a session there is
  // nothing to update, so send the user to request a fresh link.
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/forgot-password?error=expired");

  const strings = {
    password: t("reset.newPassword"),
    confirm: t("reset.confirm"),
    submit: t("reset.update")
  };

  return (
    <div className="auth-page">
      <div className="auth-glow" aria-hidden="true" />
      <Link className="brand auth-brand" href="/">
        <span className="brand-name">Knowverse</span>
      </Link>
      <div className="auth-card">
        <h1>{t("reset.newTitle")}</h1>
        <p className="auth-sub">{t("reset.newSub")}</p>
        <ResetPasswordForm strings={strings} />
      </div>
    </div>
  );
}
