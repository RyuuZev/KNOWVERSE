// One-off check: fonts are self-hosted (no Google origin) and the UI still looks right.
const fs = require("fs");
const path = require("path");
const { chromium } = require("C:/Users/Axioo/AppData/Roaming/npm/node_modules/playwright");

const env = fs.readFileSync(path.join(__dirname, "..", ".env.local"), "utf8");
const get = (k) => (env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1].trim();
const BASE = process.env.BASE || "http://localhost:3100";
const email = `fontcheck${Date.now()}@gmail.com`;
const password = "Pw-" + Math.random().toString(36).slice(2) + "-Aa1";

const api = (p, opts = {}) =>
  fetch(get("NEXT_PUBLIC_SUPABASE_URL") + p, {
    ...opts,
    headers: {
      apikey: get("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
      "Content-Type": "application/json",
      ...(opts.headers || {})
    }
  });

(async () => {
  const s = await (
    await api("/auth/v1/signup", { method: "POST", body: JSON.stringify({ email, password }) })
  ).json();
  if (!s.access_token) throw new Error("signup: " + JSON.stringify(s));
  const auth = { Authorization: `Bearer ${s.access_token}` };
  await api("/rest/v1/books", {
    method: "POST",
    headers: auth,
    body: JSON.stringify([{ user_id: s.user.id, title: "Font Check", author: "Tester" }])
  });

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const external = [];
  const failed = [];
  page.on("request", (r) => {
    const u = r.url();
    if (!u.startsWith(BASE) && !u.includes("supabase.co")) external.push(u.slice(0, 70));
  });
  page.on("response", (r) => {
    if (r.status() >= 400) failed.push(r.status() + " " + r.url().slice(0, 80));
  });
  page.on("pageerror", (e) => console.log("PAGEERROR", String(e).slice(0, 150)));

  await page.goto(BASE + "/login");
  const fontFiles = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].map((f) => `${f.family} ${f.style} ${f.weight} ${f.status}`);
  });
  console.log("font faces:", fontFiles.length);
  console.log("sample:", fontFiles.slice(0, 3).join(" | "));

  const families = await page.evaluate(() => {
    const ui = getComputedStyle(document.body).fontFamily;
    const h = document.querySelector("h1");
    return { ui, heading: h ? getComputedStyle(h).fontFamily : "(none)" };
  });
  console.log("body font:", families.ui.slice(0, 80));
  console.log("h1 font:", families.heading.slice(0, 80));

  await page.fill("#email", email);
  await page.fill("#password[type=password]", password);
  await page.click("form.auth-form button[type=submit]");
  await page.waitForURL(/\/dashboard/, { timeout: 30000 });
  await page.goto(BASE + "/books", { waitUntil: "networkidle" });
  const h2 = await page.locator("h2").first().innerText();
  console.log("books heading:", h2);

  console.log("external requests:", external.length, external.slice(0, 3));
  console.log("failed responses:", failed.length, failed.slice(0, 3));
  console.assert(external.length === 0, "no third-party requests");
  console.assert(failed.length === 0, "no failed assets");
  console.assert(
    fontFiles.some((f) => /Jakarta/i.test(f)),
    "Jakarta face loaded"
  );

  await browser.close();
  console.log("EMAIL", email);
  console.log("OK");
})().catch((e) => {
  console.error("FAIL", e.message);
  process.exit(1);
});
