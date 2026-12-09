import Link from "next/link";
import { getLang, translator } from "@/lib/lang";

export default async function NotFound() {
  const lang = await getLang();
  const t = translator(lang);
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>404</h1>
        <p className="auth-sub">{t("book.notFoundTitle")}</p>
        <Link className="btn btn-outline" href="/">
          {t("common.home")}
        </Link>
      </div>
    </div>
  );
}
