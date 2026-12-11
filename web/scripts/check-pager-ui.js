// One-off UI check: pagination, tag filter, delete tag, delete connection.
const fs = require("fs");
const path = require("path");
const { chromium } = require("C:/Users/Axioo/AppData/Roaming/npm/node_modules/playwright");

const env = fs.readFileSync(path.join(__dirname, "..", ".env.local"), "utf8");
const get = (k) => (env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1].trim();
const URL = get("NEXT_PUBLIC_SUPABASE_URL");
const KEY = get("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const BASE = process.env.BASE || "http://localhost:3100";
const email = `uicheck${Date.now()}@gmail.com`;
const password = "Pw-" + Math.random().toString(36).slice(2) + "-Aa1";

const api = (p, opts = {}) =>
  fetch(URL + p, {
    ...opts,
    headers: { apikey: KEY, "Content-Type": "application/json", ...(opts.headers || {}) }
  });

(async () => {
  const su = await api("/auth/v1/signup", { method: "POST", body: JSON.stringify({ email, password }) });
  const s = await su.json();
  if (!s.access_token) throw new Error("signup: " + JSON.stringify(s));
  const auth = { Authorization: `Bearer ${s.access_token}` };
  const uid = s.user.id;

  const books = Array.from({ length: 26 }, (_, i) => ({
    user_id: uid,
    title: `Page Book ${String(i).padStart(2, "0")}`,
    author: "Tester"
  }));
  let r = await api("/rest/v1/books", { method: "POST", headers: auth, body: JSON.stringify(books) });
  if (!r.ok) throw new Error("books: " + (await r.text()));

  const bookRows = await (await api("/rest/v1/books?select=id,title", { headers: auth })).json();
  const quotes = bookRows.map((b, i) => ({
    user_id: uid,
    book_id: b.id,
    content: `UC Quote ${i}`,
    quote_no: 1
  }));
  await api("/rest/v1/quotes", { method: "POST", headers: auth, body: JSON.stringify(quotes) });
  const qrows = await (await api("/rest/v1/quotes?select=id&limit=3", { headers: auth })).json();

  await api("/rest/v1/tags", {
    method: "POST",
    headers: auth,
    body: JSON.stringify([{ user_id: uid, name: "uicheck" }])
  });
  const [tag] = await (await api("/rest/v1/tags?select=id&name=eq.uicheck", { headers: auth })).json();
  await api("/rest/v1/quote_tags", {
    method: "POST",
    headers: auth,
    body: JSON.stringify(qrows.map((q) => ({ quote_id: q.id, tag_id: tag.id, user_id: uid })))
  });
  await api("/rest/v1/connections", {
    method: "POST",
    headers: auth,
    body: JSON.stringify([{ user_id: uid, quote_a: qrows[0].id, quote_b: qrows[1].id, reason: "ui check" }])
  });

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto(BASE + "/login");
  await page.fill("#email", email);
  await page.fill("#password[type=password]", password);
  await page.click("form.auth-form button[type=submit]");
  await page.waitForURL(/\/dashboard/, { timeout: 30000 });

  await page.goto(BASE + "/books");
  const pager = page.locator("nav.pager");
  const pagerText = await pager.innerText();
  const cardCount1 = await page.locator(".book-card").count();
  await pager.getByRole("link", { name: /next|berikutnya/i }).click();
  await page.waitForURL(/page=2/);
  const cardCount2 = await page.locator(".book-card").count();
  console.log("books pager:", pagerText.replace(/\s+/g, " ").trim());
  console.log("books rows p1/p2:", cardCount1, cardCount2);
  console.assert(cardCount1 === 24 && cardCount2 === 2, "book pagination 24/2");

  await page.goto(BASE + "/quotes?tag=uicheck");
  const quotedCount = await page.locator(".quote-card").count();
  console.log("quotes filtered:", quotedCount);
  console.assert(quotedCount === 3, "tag filter shows 3");

  await page.goto(BASE + "/quotes");
  const qSearch = await page.locator('input[name="q"]').first();
  await qSearch.fill("UC Quote 2");
  await qSearch.press("Enter");
  await page.waitForURL(/q=/);
  console.log("quotes search count:", await page.locator(".quote-card").count());

  await page.goto(BASE + "/tags");
  page.once("dialog", (d) => d.accept());
  await page.locator(".tag-card form button").first().click();
  await page.waitForTimeout(2500);
  const tagsLeft = await page.locator(".tag-card").count();
  console.log("tags after delete:", tagsLeft);
  console.assert(tagsLeft === 0, "tag deleted");

  await page.goto(BASE + "/connections");
  page.once("dialog", (d) => d.accept());
  await page.locator(".conn-card form").last().locator("button").click();
  await page.waitForTimeout(2500);
  const connsLeft = await page.locator(".conn-card").count();
  console.log("connections after delete:", connsLeft);
  console.assert(connsLeft === 0, "connection deleted");

  const check = await (await api(`/rest/v1/tags?user_id=eq.${uid}&select=id`, { headers: auth })).json();
  const ccheck = await (
    await api(`/rest/v1/connections?user_id=eq.${uid}&select=id`, { headers: auth })
  ).json();
  console.log("db tags/connections:", check.length, ccheck.length);
  console.assert(check.length === 0 && ccheck.length === 0, "db rows gone");
  console.log("console errors:", errors.length, errors.slice(0, 3));

  await browser.close();
  console.log("EMAIL", email);
  console.log("OK");
})().catch(async (e) => {
  console.error("FAIL", e.message);
  process.exit(1);
});
