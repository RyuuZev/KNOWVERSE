import { cookies } from "next/headers";
import { dictionaries, type Lang } from "./i18n";
import { extra } from "./i18n.extra";

function dict(lang: Lang): Record<string, string> {
  return {
    ...(dictionaries.en ?? {}),
    ...(extra.en ?? {}),
    ...(dictionaries[lang] ?? {}),
    ...(extra[lang] ?? {})
  };
}

export const LANG_COOKIE = "kv_lang";

export async function getLang(): Promise<Lang> {
  const store = await cookies();
  const value = store.get(LANG_COOKIE)?.value;
  return value === "id" ? "id" : "en";
}

export function translator(lang: Lang) {
  return function t(key: string, vars?: Record<string, string | number>): string {
    const merged = dict(lang);
    let out = merged[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        out = out.split("{" + k + "}").join(String(v));
      }
    }
    return out;
  };
}

export function localized<T extends Record<string, unknown>>(row: T, field: string, lang: Lang): string {
  if (!row) return "";
  const idValue = row[`${field}_id`];
  const baseValue = row[field];
  if (lang === "id" && typeof idValue === "string" && idValue) return idValue;
  return typeof baseValue === "string" ? baseValue : "";
}
