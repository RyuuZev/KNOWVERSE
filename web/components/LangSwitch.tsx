"use client";

import { useRouter } from "next/navigation";

export function LangSwitch({ lang, label }: { lang: "en" | "id"; label: string }) {
  const router = useRouter();

  function set(next: "en" | "id") {
    if (next === lang) return;
    document.cookie = `kv_lang=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <div className="lang-switch" role="group" aria-label={label}>
      <button type="button" data-lang="en" className={lang === "en" ? "on" : ""} onClick={() => set("en")}>
        EN
      </button>
      <button type="button" data-lang="id" className={lang === "id" ? "on" : ""} onClick={() => set("id")}>
        ID
      </button>
    </div>
  );
}
