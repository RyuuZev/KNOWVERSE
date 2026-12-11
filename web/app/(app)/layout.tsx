import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getLang, translator } from "@/lib/lang";
import { createClient } from "@/lib/supabase/server";
import { SideNav, type NavItem } from "@/components/SideNav";
import { SearchBox } from "@/components/SearchBox";
import { LangSwitch } from "@/components/LangSwitch";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MenuButton } from "@/components/MenuButton";
import { Scrim } from "@/components/Scrim";
import { signOut } from "./actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const t = translator(lang);
  const store = await cookies();
  const theme = store.get("kv_theme")?.value === "light" ? "light" : "dark";

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Knowverse</h1>
          <p className="auth-sub">{t("auth.notConfigured")}</p>
          <Link className="btn btn-outline" href="/">
            {t("common.home")}
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  // Middleware already refreshed the session; verify the JWT locally instead of
  // paying a second round trip to GoTrue on every navigation.
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  if (!claims?.sub) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", claims.sub)
    .maybeSingle();

  const displayName =
    profile?.display_name || (claims.email as string | undefined)?.split("@")[0] || "Reader";
  const initial = displayName.slice(0, 1).toUpperCase();

  const navItems: NavItem[] = [
    { href: "/dashboard", label: t("nav.dashboard"), icon: "compass" },
    { href: "/books", label: t("nav.books"), icon: "book" },
    { href: "/quotes", label: t("nav.quotes"), icon: "quote" },
    { href: "/connections", label: t("nav.connections"), icon: "nodes" },
    { href: "/assistant", label: t("nav.assistant"), icon: "spark" },
    { href: "/tags", label: t("nav.tags"), icon: "tag" }
  ];

  return (
    <div className="app" id="app">
      <aside className="sidebar" id="sidebar">
        <div className="sidebar-top">
          <Link className="brand brand-sm" href="/dashboard">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="4.5" fill="currentColor" />
                <ellipse
                  cx="20"
                  cy="20"
                  rx="16"
                  ry="7"
                  stroke="currentColor"
                  strokeOpacity=".55"
                  strokeWidth="1.3"
                  transform="rotate(-25 20 20)"
                />
                <ellipse
                  cx="20"
                  cy="20"
                  rx="16"
                  ry="7"
                  stroke="currentColor"
                  strokeOpacity=".3"
                  strokeWidth="1.3"
                  transform="rotate(50 20 20)"
                />
              </svg>
            </span>
            <span className="brand-name">Knowverse</span>
          </Link>
        </div>

        <SideNav items={navItems} />

        <div className="sidebar-bottom">
          <LangSwitch lang={lang} label={t("lang.label")} />
          <ThemeToggle
            initial={theme}
            label={theme === "dark" ? t("nav.appearance.light") : t("nav.appearance.dark")}
          />
          <div className="user-card">
            <span className="avatar">{initial}</span>
            <div className="user-meta">
              <strong>{displayName}</strong>
              <span>{t("nav.user.sub")}</span>
            </div>
            <form action={signOut}>
              <button
                className="icon-btn"
                type="submit"
                title={t("nav.signout")}
                aria-label={t("nav.signout")}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="M16 17l5-5-5-5" />
                  <path d="M21 12H9" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="app-body">
        <header className="topbar">
          <MenuButton label={t("nav.openNav")} />
          <div className="topbar-titles">
            <h1>Knowverse</h1>
            <p>{t("web.builtWith")}</p>
          </div>
          <div className="topbar-tools">
            <SearchBox placeholder={t("search.placeholder")} aria={t("search.aria")} />
            <ThemeToggle
              variant="icon"
              initial={theme}
              label={theme === "dark" ? t("nav.appearance.light") : t("nav.appearance.dark")}
            />
          </div>
        </header>

        <main className="view" id="view">
          {children}
        </main>
      </div>

      <Scrim />
    </div>
  );
}
