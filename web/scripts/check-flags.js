// One-off check: signup/Google flags hide their UI, and the closed-signup
// deployment still lets you sign in and use the app.
const fs = require("fs");
const path = require("path");
const { chromium } = require("C:/Users/Axioo/AppData/Roaming/npm/node_modules/playwright");

const env = fs.readFileSync(path.join(__dirname, "..", ".env.local"), "utf8");
const get = (k) => (env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1].trim();
const URL_ = get("NEXT_PUBLIC_SUPABASE_URL");
const KEY = get("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const BASE = process.env.BASE || "http://localhost:3100";
const expectSignup = process.env.EXPECT_SIGNUP === "1";
const email = `flagcheck${Date.now()}@gmail.com`;
const password = "Pw-" + Math.random().toString(36).slice(2) + "-Aa1";

const api = (p, opts = {}) =>
  fetch(URL_ + p, {
    ...opts,
    headers: { apikey: KEY, "Content-Type": "application/json", ...(opts.headers || {}) }
  });

(async () => {
  const s = await (
    await api("/auth/v1/signup", { method: "POST", body: JSON.stringify({ email, password }) })
  ).json();
  if (!s.access_token) throw new Error("signup: " + JSON.stringify(s));

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 150)));

  // landing
  await page.goto(BASE + "/");
  const landingSignup = await page.locator('a[href="/login?mode=signup"]').count();
  const landingSignin = await page.locator('a[href="/login?mode=signin"]').count();
  console.log("landing signup links:", landingSignup, "signin links:", landingSignin);

  // login page
  await page.goto(BASE + "/login?mode=signup");
  const heading = await page.locator("h1").innerText();
  const googleBtn = await page.locator("form.auth-google, .auth-google").count();
  const googleNote = await page
    .locator(".auth-sub")
    .last()
    .innerText()
    .catch(() => "");
  const switchRow = await page.locator(".auth-switch a[href*='mode=']").count();
  console.log("login heading:", heading.trim(), "| google button:", googleBtn, "| switch row:", switchRow);
  console.log("note:", googleNote.replace(/\s+/g, " ").slice(0, 90));

  if (expectSignup) {
    console.assert(landingSignup > 0, "signup links visible");
    console.assert(/Create your library/.test(heading), "signup heading");
  } else {
    console.assert(landingSignup === 0, "signup links hidden");
    console.assert(/Welcome back/.test(heading), "forced to sign in");
  }
  console.assert(googleBtn === 0, "google button hidden when flag off");

  // prototype wording gone
  const body = await page.locator("body").innerText();
  console.assert(!/prototype/i.test(body), "no 'prototype' copy on login");
  await page.goto(BASE + "/");
  const landingBody = await page.locator("body").innerText();
  console.assert(!/prototype|ilustratif|illustrative/i.test(landingBody), "no prototype copy on landing");

  // still usable
  await page.goto(BASE + "/login");
  await page.fill("#email", email);
  await page.fill("#password[type=password]", password);
  await page.click("form.auth-form button[type=submit]");
  await page.waitForURL(/\/dashboard/, { timeout: 30000 });
  await page.goto(BASE + "/books");
  console.log("books page:", (await page.locator("h2").first().innerText()).trim());

  await page.goto(BASE + "/assistant?q=test");
  const asstText = await page.locator("body").innerText();
  console.assert(!/grounded in your records/i.test(asstText), "assistant no longer overclaims");
  console.assert(/search|searching|keyword/i.test(asstText), "assistant describes itself as search");

  const robots = await page.evaluate(async () => (await fetch("/api/search?q=")).status);
  console.log("api search status (no q):", robots);
  console.log("errors:", errors.length, errors.slice(0, 2));
  await browser.close();
  console.log("EMAIL", email);
  console.log("OK");
})().catch((e) => {
  console.error("FAIL", e.message);
  process.exit(1);
});
