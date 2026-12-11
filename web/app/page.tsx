import Link from "next/link";
import { cookies } from "next/headers";
import { getLang, translator } from "@/lib/lang";
import { createClient } from "@/lib/supabase/server";
import { LangSwitch } from "@/components/LangSwitch";
import { allowSignup, googleAuthEnabled } from "@/lib/flags";
import { ThemeToggle } from "@/components/ThemeToggle";

function BrandMark() {
  return (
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
        <circle cx="33" cy="12" r="1.6" fill="currentColor" />
      </svg>
    </span>
  );
}

export default async function LandingPage() {
  const lang = await getLang();
  const t = translator(lang);
  const store = await cookies();
  const theme = store.get("kv_theme")?.value === "light" ? "light" : "dark";

  let authed = false;
  try {
    const supabase = await createClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    authed = !!user;
  } catch {
    authed = false;
  }

  const loops: Array<[string, string]> = [
    ["landing.loop.read.t", "landing.loop.read.d"],
    ["landing.loop.capture.t", "landing.loop.capture.d"],
    ["landing.loop.understand.t", "landing.loop.understand.d"],
    ["landing.loop.rediscover.t", "landing.loop.rediscover.d"]
  ];

  return (
    <div className="landing">
      <div className="landing-glow" aria-hidden="true" />
      <header className="landing-header">
        <Link className="brand" href="/">
          <BrandMark />
          <span className="brand-name">Knowverse</span>
        </Link>
        <nav className="landing-nav">
          <a href="#how" className="nav-quiet">
            {t("landing.how")}
          </a>
          <LangSwitch lang={lang} label={t("lang.label")} />
          {authed ? (
            <Link className="btn btn-primary" href="/dashboard">
              {t("landing.goDashboard")}
            </Link>
          ) : (
            <>
              <Link className="btn btn-ghost" href="/login?mode=signin">
                {t("landing.signin")}
              </Link>
              {allowSignup ? (
                <Link className="btn btn-primary" href="/login?mode=signup">
                  {t("landing.signup")}
                </Link>
              ) : null}
            </>
          )}
        </nav>
      </header>

      <main className="landing-main">
        <p className="eyebrow">{t("landing.eyebrow")}</p>
        <blockquote className="hero-quote">
          <span className="quote-glyph" aria-hidden="true">
            &ldquo;
          </span>
          You have power over your mind — not outside events. Realize this, and you will find strength.
        </blockquote>
        <p className="hero-attrib">
          Marcus Aurelius &middot; <em>Meditations</em>
        </p>

        <p className="hero-lede">{t("landing.lede")}</p>

        <div className="hero-actions">
          {authed ? (
            <>
              <Link className="btn btn-primary btn-lg" href="/dashboard">
                {t("landing.goDashboard")}
              </Link>
            </>
          ) : (
            <>
              {allowSignup ? (
                <Link className="btn btn-primary btn-lg" href="/login?mode=signup">
                  {t("landing.start")}
                </Link>
              ) : (
                <Link className="btn btn-primary btn-lg" href="/login?mode=signin">
                  {t("landing.signin")}
                </Link>
              )}
              {googleAuthEnabled ? (
                <Link className="btn btn-outline btn-lg" href="/login?mode=signin">
                  {t("landing.signinGoogle")}
                </Link>
              ) : null}
            </>
          )}
        </div>

        <p className="hero-fine">{t("landing.fine")}</p>
      </main>

      <section id="how" className="landing-loop">
        {loops.map(([title, desc], i) => (
          <div key={title} style={{ display: "contents" }}>
            {i > 0 ? (
              <div className="loop-arrow" aria-hidden="true">
                →
              </div>
            ) : null}
            <div className="loop-item">
              <span className="loop-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{t(title)}</h3>
              <p>{t(desc)}</p>
            </div>
          </div>
        ))}
      </section>

      <footer className="landing-footer">
        <span>{t("landing.footer.a")}</span>
        <span className="dot-sep" />
        <span>{t("landing.footer.b")}</span>
        <span className="dot-sep" />
        <ThemeToggle
          variant="inline"
          initial={theme}
          label={theme === "dark" ? t("nav.appearance.light") : t("nav.appearance.dark")}
        />
      </footer>
    </div>
  );
}
