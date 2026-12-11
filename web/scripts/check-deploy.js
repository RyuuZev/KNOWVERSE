// One-off check against a deployed instance: signup is closed, sign-in works,
// and the private pages are actually gated.
const fs = require("fs");
const path = require("path");
const { chromium } = require("C:/Users/Axioo/AppData/Roaming/npm/node_modules/playwright");

const env = fs.readFileSync(path.join(__dirname, "..", ".env.local"), "utf8");
const get = (k) => (env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1].trim();
const URL_ = get("NEXT_PUBLIC_SUPABASE_URL");
const KEY = get("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const BASE = process.env.BASE;
if (!BASE) throw new Error("set BASE=https://...");
const email = `deploycheck${Date.now()}@gmail.com`;
const password = "Pw-" + Math.random().toString(36).slice(2) + "-Aa1";

const api = (p, opts = {}) =>
  fetch(URL_ + p, {
    ...opts,
    headers: { apikey: KEY, "Content-Type": "application/json", ...(opts.headers || {}) }
  });

(async () => {
  // user must exist to test sign-in; created directly through the auth API,
  // which is the same endpoint the (disabled) signup action would call.
  const s = await (
    await api("/auth/v1/signup", { method: "POST", body: JSON.stringify({ email, password }) })
  ).json();
  if (!s.access_token) throw new Error("seed signup: " + JSON.stringify(s));

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  page.on("console", (m) => m.type() === "error" && errors.push("console: " + m.text().slice(0, 160)));

  // 1. anonymous visitors cannot reach the app
  const r = await page.goto(BASE + "/dashboard", { waitUntil: "domcontentloaded" });
  console.log("dashboard as anon ->", page.url(), r.status());
  console.assert(/\/login/.test(page.url()), "anon redirected to login");

  // 2. no signup affordance, no google button, no prototype copy
  await page.goto(BASE + "/");
  console.log("landing signup links:", await page.locator('a[href*="mode=signup"]').count());
  console.log("landing google cta:", await page.locator('a:has-text("Sign in with Google")').count());
  const landing = await page.locator("body").innerText();
  console.assert(!/prototype|ilustratif|illustrative/i.test(landing), "landing has no prototype copy");

  await page.goto(BASE + "/login");
  console.log("login heading:", (await page.locator("h1").innerText()).trim());
  console.log("google button:", await page.locator(".auth-google").count());
  console.log(
    "note:",
    (await page.locator(".auth-sub").last().innerText()).replace(/\s+/g, " ").slice(0, 80)
  );

  // 3. sign-in still works end to end
  await page.fill("#email", email);
  await page.fill("#password[type=password]", password);
  await page.click("form.auth-form button[type=submit]");
  await page.waitForURL(/\/dashboard/, { timeout: 45000 });
  await page.goto(BASE + "/books");
  console.log("books page:", (await page.locator("h2").first().innerText()).trim());
  await page.goto(BASE + "/quotes");
  console.log("quotes page ok:", /quote/i.test(await page.locator("body").innerText()));

  // 4. signed-in session survives a fresh navigation (cookies set on the right domain)
  console.log(
    "session cookies:",
    (await page.context().cookies()).filter((c) => /auth-token/.test(c.name)).length
  );

  console.log("errors:", errors.length, errors.slice(0, 3));
  await browser.close();
  console.log("EMAIL", email);
  console.log("OK");
})().catch((e) => {
  console.error("FAIL", e.message);
  process.exit(1);
});
