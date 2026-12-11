import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { getLang, translator } from "@/lib/lang";

// Self-hosted at build time: no third-party font origin, no render-blocking CSS.
const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-jakarta",
  display: "swap"
});

const serif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
  display: "swap"
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = translator(lang);
  return {
    title: t("doc.title"),
    description: t("doc.description"),
    // Private library: keep search engines out of the auth pages.
    robots: { index: false, follow: false }
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const store = await cookies();
  const theme = store.get("kv_theme")?.value === "light" ? "light" : "dark";

  return (
    <html
      lang={lang}
      data-theme={theme}
      className={`${sans.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <body>
        <div className="grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
