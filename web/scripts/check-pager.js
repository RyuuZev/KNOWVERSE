// One-off check: pagination math + range behaviour against the real project.
const fs = require("fs");
const env = fs.readFileSync(require("path").join(__dirname, "..", ".env.local"), "utf8");
const get = (k) => (env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1].trim();
const URL = get("NEXT_PUBLIC_SUPABASE_URL");
const KEY = get("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const email = `pagertest${Date.now()}@gmail.com`;
const password = "Test-pass-1234";

const api = (path, opts = {}) =>
  fetch(URL + path, {
    ...opts,
    headers: { apikey: KEY, "Content-Type": "application/json", ...(opts.headers || {}) }
  });

(async () => {
  const su = await api("/auth/v1/signup", { method: "POST", body: JSON.stringify({ email, password }) });
  const session = await su.json();
  const token = session.access_token;
  if (!token) throw new Error("signup failed: " + JSON.stringify(session));
  const uid = session.user.id;
  const auth = { Authorization: `Bearer ${token}` };

  const books = Array.from({ length: 30 }, (_, i) => ({
    user_id: uid,
    title: `Book ${String(i).padStart(2, "0")}`,
    author: "Tester"
  }));
  let r = await api("/rest/v1/books", { method: "POST", headers: auth, body: JSON.stringify(books) });
  if (!r.ok) throw new Error("books insert: " + (await r.text()));

  const listed = await api("/rest/v1/books?select=id&order=created_at.desc", { headers: auth });
  const ids = (await listed.json()).map((b) => b.id);
  const quotes = ids.map((book_id, i) => ({ user_id: uid, book_id, content: `Quote ${i}`, quote_no: 1 }));
  r = await api("/rest/v1/quotes", { method: "POST", headers: auth, body: JSON.stringify(quotes) });
  if (!r.ok) throw new Error("quotes insert: " + (await r.text()));

  const PER = 24;
  async function page(n) {
    const from = (n - 1) * PER;
    const res = await api(`/rest/v1/books?select=id&order=created_at.desc&offset=${from}&limit=${PER}`, {
      headers: { ...auth, Prefer: "count=exact" }
    });
    const rows = await res.json();
    const total = Number((res.headers.get("content-range") || "/0").split("/")[1]);
    return { n, rows: rows.length, total, pages: Math.max(1, Math.ceil(total / PER)) };
  }

  const p1 = await page(1);
  const p2 = await page(2);
  console.log("page1", p1);
  console.log("page2", p2);
  console.assert(p1.total === 30, "total should be 30");
  console.assert(p1.rows === 24 && p2.rows === 6, "rows per page 24 then 6");
  console.assert(p1.pages === 2 && p2.pages === 2, "pages should be 2");

  // tag filter path: quote_tags -> in("id", ids)
  const t = await api("/rest/v1/tags", {
    method: "POST",
    headers: { ...auth, Prefer: "return=representation" },
    body: JSON.stringify([{ user_id: uid, name: "stoic" }])
  });
  const [tag] = await t.json();
  const someQuotes = await api("/rest/v1/quotes?select=id&limit=5", { headers: auth });
  const qids = (await someQuotes.json()).map((q) => q.id);
  await api("/rest/v1/quote_tags", {
    method: "POST",
    headers: auth,
    body: JSON.stringify(qids.map((quote_id) => ({ quote_id, tag_id: tag.id })))
  });
  const tagged = await api(`/rest/v1/quotes?select=id&id=in.(${qids.join(",")})&offset=0&limit=24`, {
    headers: { ...auth, Prefer: "count=exact" }
  });
  const taggedRows = await tagged.json();
  console.log("tagged quotes filtered:", taggedRows.length);
  console.assert(taggedRows.length === 5, "tag filter should return 5");

  console.log("EMAIL", email);
})().catch((e) => {
  console.error("FAIL", e.message);
  process.exit(1);
});
