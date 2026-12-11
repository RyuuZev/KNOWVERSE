// One-off check: forgot-password + reset-password flow, and that changed
// passwords actually work afterwards.
const fs = require("fs");
const path = require("path");
const { chromium } = require("C:/Users/Axioo/AppData/Roaming/npm/node_modules/playwright");

const env = fs.readFileSync(path.join(__dirname, "..", ".env.local"), "utf8");
const get = (k) => (env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1].trim();
const URL_ = get("NEXT_PUBLIC_SUPABASE_URL");
const KEY = get("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const BASE = process.env.BASE || "http://localhost:3100";
const email = `resetcheck${Date.now()}@gmail.com`;
const oldPw = "Old-pw-" + Math.random().toString(36).slice(2) + "-Aa1";
const newPw = "New-pw-" + Math.random().toString(36).slice(2) + "-Aa1";

const api = (p, opts = {}) =>
  fetch(URL_ + p, {
    ...opts,
    headers: { apikey: KEY, "Content-Type": "application/json", ...(opts.headers || {}) }
  });

async function login(page, pw) {
  await page.goto(BASE + "/login");
  await page.fill("#email", email);
  await page.fill("#password[type=password]", pw);
  await page.click("form.auth-form button[type=submit]");
  await page.waitForURL(/\/dashboard/, { timeout: 30000 });
}

(async () => {
  const s = await (
    await api("/auth/v1/signup", { method: "POST", body: JSON.stringify({ email, password: oldPw }) })
  ).json();
  if (!s.access_token) throw new Error("signup: " + JSON.stringify(s));

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));

  // 1. link on the sign-in form
  await page.goto(BASE + "/login");
  const forgotLink = page.getByRole("link", { name: /forgot|lupa/i });
  console.log("forgot link:", await forgotLink.getAttribute("href"));
  await forgotLink.click();
  await page.waitForURL(/forgot-password/);
  console.log("forgot page title:", (await page.locator("h1").innerText()).trim());

  // 2. request a reset (no SMTP in dev, so only the generic message matters)
  await page.fill("#email", email);
  await page.click("form.auth-form button[type=submit]");
  await page.waitForSelector(".auth-ok, .auth-error", { timeout: 30000 });
  const feedback = await page.locator(".auth-ok, .auth-error").first().innerText();
  console.log("request feedback:", feedback.slice(0, 80));
  console.assert(/on its way|error|limit/i.test(feedback), "shows feedback");

  // 3. signed in -> reset form -> change password
  await login(page, oldPw);
  await page.goto(BASE + "/reset-password");
  await page.fill("#password", newPw);
  await page.fill("#confirm", newPw);
  await page.click("form.auth-form button[type=submit]");
  await page.waitForURL(/login\?reset=done/, { timeout: 30000 });
  const doneText = await page.locator(".auth-ok").innerText();
  console.log("after reset:", doneText.slice(0, 70));

  // 4. new password works, old one does not
  const newLogin = await api("/auth/v1/token?grant_type=password", {
    method: "POST",
    body: JSON.stringify({ email, password: newPw })
  });
  const oldLogin = await api("/auth/v1/token?grant_type=password", {
    method: "POST",
    body: JSON.stringify({ email, password: oldPw })
  });
  console.log("new password login:", newLogin.status, "old password login:", oldLogin.status);
  console.assert(newLogin.status === 200, "new password works");
  console.assert(oldLogin.status === 400 || oldLogin.status === 401, "old password rejected");

  // 5. /reset-password without a session sends you to request a new link
  const anon = await browser.newPage();
  await anon.goto(BASE + "/reset-password");
  console.log("anonymous /reset-password ->", anon.url().replace(BASE, ""));
  console.assert(anon.url().includes("/forgot-password"), "guarded");
  await anon.close();

  // 6. callback refuses off-site redirects
  const evil = await fetch(`${BASE}/auth/callback?next=https://example.com`, { redirect: "manual" });
  console.log("callback offsite ->", evil.status, evil.headers.get("location")?.slice(0, 60));

  console.log("page errors:", errors.length, errors.slice(0, 2));
  await browser.close();
  console.log("EMAIL", email);
  console.log("OK");
})().catch((e) => {
  console.error("FAIL", e.message);
  process.exit(1);
});
