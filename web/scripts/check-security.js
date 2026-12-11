// One-off check: security headers, rate limits, CSP with no violations.
const fs = require("fs");
const path = require("path");
const { chromium } = require("C:/Users/Axioo/AppData/Roaming/npm/node_modules/playwright");

const env = fs.readFileSync(path.join(__dirname, "..", ".env.local"), "utf8");
const get = (k) => (env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1].trim();
const URL_ = get("NEXT_PUBLIC_SUPABASE_URL");
const KEY = get("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const BASE = process.env.BASE || "http://localhost:3100";
const email = `seccheck${Date.now()}@gmail.com`;
const password = "Pw-" + Math.random().toString(36).slice(2) + "-Aa1";

const api = (p, opts = {}) =>
  fetch(URL_ + p, {
    ...opts,
    headers: { apikey: KEY, "Content-Type": "application/json", ...(opts.headers || {}) }
  });

(async () => {
  // --- headers ---
  const res = await fetch(BASE + "/login");
  const h = res.headers;
  console.log("status", res.status);
  const csp = h.get("content-security-policy");
  console.log("CSP:", csp ? csp.slice(0, 90) + "..." : "MISSING");
  console.log("nosniff:", h.get("x-content-type-options"));
  console.log("x-frame:", h.get("x-frame-options"));
  console.log("referrer:", h.get("referrer-policy"));
  console.log("hsts:", h.get("strict-transport-security"));
  console.log("powered-by:", h.get("x-powered-by") || "(absent, good)");
  console.assert(csp && csp.includes("frame-ancestors 'none'"), "CSP present");
  console.assert(!h.get("x-powered-by"), "no x-powered-by");
  console.assert(h.get("x-content-type-options") === "nosniff", "nosniff");

  // --- login rate limit (10/min per IP) ---
  const su = await api("/auth/v1/signup", { method: "POST", body: JSON.stringify({ email, password }) });
  const s = await su.json();
  if (!s.access_token) throw new Error("signup: " + JSON.stringify(s));

  // --- CSP in a real browser: no violations, fonts/supabase still work ---
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const issues = [];
  page.on("console", (m) => {
    const t = m.text();
    if (/Content Security Policy|Refused to/i.test(t)) issues.push(t.slice(0, 200));
  });
  page.on("pageerror", (e) => issues.push("PAGEERROR " + String(e).slice(0, 150)));
  await page.goto(BASE + "/login");
  await page.fill("#email", email);
  await page.fill("#password[type=password]", password);
  await page.click("form.auth-form button[type=submit]");
  await page.waitForURL(/\/dashboard/, { timeout: 30000 });

  // search route uses the session cookie, so hit it from the browser context.
  // Size check runs before the limiter, so probe it first.
  const longStatus = await page.evaluate(
    async () => (await fetch("/api/search?q=" + "a".repeat(200))).status
  );
  console.log("long q:", longStatus);
  console.assert(longStatus === 413, "oversized q rejected");

  const statuses = await page.evaluate(async () => {
    const out = [];
    for (let i = 0; i < 64; i++) {
      const r = await fetch("/api/search?q=zzz");
      out.push(r.status);
      if (r.status === 429) {
        out.push(r.headers.get("retry-after"));
        break;
      }
    }
    return out;
  });
  const blockedAt = statuses.indexOf(429);
  console.log(
    "search: 200s =",
    statuses.filter((s) => s === 200).length,
    "blocked at request",
    blockedAt + 1,
    "retry-after",
    statuses[blockedAt + 1] ?? "n/a"
  );
  console.assert(blockedAt > 0, "search rate limited");

  const fontOk = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  await page.goto(BASE + "/books");
  const cards = await page.locator(".book-card, .empty").count();
  console.log("font-family:", fontOk.slice(0, 60));
  console.log("books page rendered blocks:", cards);
  console.log("CSP violations:", issues.length, issues.slice(0, 3));
  console.assert(issues.length === 0, "no CSP violations");

  // login brute-force guard: 11th failed attempt within the minute is refused
  const page2 = await browser.newPage();
  await page2.goto(BASE + "/login");
  let sawLimit = false;
  for (let i = 0; i < 12; i++) {
    await page2.fill("#email", email);
    await page2.fill("#password[type=password]", "wrong-password-" + i);
    await page2.click("form.auth-form button[type=submit]");
    await page2.waitForTimeout(1200);
    const txt = await page2
      .locator(".auth-error")
      .innerText()
      .catch(() => "");
    if (/too many/i.test(txt)) {
      console.log("login blocked at attempt", i + 1, "-", txt.slice(0, 60));
      sawLimit = true;
      break;
    }
  }
  console.assert(sawLimit, "login rate limited after 10 failures");
  await page2.close();
  await browser.close();

  console.log("EMAIL", email);
  console.log("OK");
})().catch((e) => {
  console.error("FAIL", e.message);
  process.exit(1);
});
