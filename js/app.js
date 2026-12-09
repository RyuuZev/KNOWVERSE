/* Knowverse — interactive prototype
   Client-side only. Data lives in localStorage. No Supabase, Drive, or AI service. */

(function () {
  "use strict";

  const KV = window.KV;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const STORE_KEY = "kv_proto_v1";
  const AUTH_KEY = "kv_auth_v1";
  const THEME_KEY = "kv_theme_v1";

  /* ---------------------------------------------------------
     state
     --------------------------------------------------------- */
  const clone = (v) => JSON.parse(JSON.stringify(v));

  const defaults = () => ({
    books: clone(KV.books),
    quotes: clone(KV.quotes),
    tags: clone(KV.tags),
    connections: clone(KV.connections),
    orders: {},
    flagged: [],
    chat: [],
    tagFilter: null,
    featuredId: null
  });

  let state = defaults();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      state = Object.assign(defaults(), saved);
      state.chat = [];
      state.tagFilter = null;
    } catch (e) {
      state = defaults();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORE_KEY,
        JSON.stringify({
          books: state.books,
          quotes: state.quotes,
          tags: state.tags,
          connections: state.connections,
          orders: state.orders,
          flagged: state.flagged
        })
      );
    } catch (e) {
      /* storage may be unavailable; prototype keeps working in memory */
    }
  }

  let authed = false;
  try {
    authed = localStorage.getItem(AUTH_KEY) === "1";
  } catch (e) {
    authed = false;
  }

  /* ---------------------------------------------------------
     utils
     --------------------------------------------------------- */
  const pad = (n) => String(n).padStart(2, "0");

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  const getBook = (id) => state.books.find((b) => b.id === id);
  const getQuote = (id) => state.quotes.find((q) => q.id === id);

  function bookShort(title) {
    return title
      .replace(/^(The|A|An)\s+/i, "")
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  }

  function tagsOfQuote(q) {
    return q.tags || [];
  }

  function tagCount(name) {
    return state.quotes.filter((q) => tagsOfQuote(q).includes(name)).length;
  }

  function orderedQuotes(bookId) {
    const arr = state.quotes.filter((q) => q.bookId === bookId);
    const ord = state.orders[bookId];
    if (ord && ord.length) {
      const map = new Map(arr.map((q) => [q.id, q]));
      const out = ord.map((id) => map.get(id)).filter(Boolean);
      arr.forEach((q) => {
        if (!ord.includes(q.id)) out.push(q);
      });
      return out;
    }
    return arr
      .slice()
      .sort((a, b) => (a.page == null ? 9999 : a.page) - (b.page == null ? 9999 : b.page) || a.quoteNo - b.quoteNo);
  }

  function nextQuoteNo(bookId) {
    const arr = state.quotes.filter((q) => q.bookId === bookId);
    return arr.reduce((m, q) => Math.max(m, q.quoteNo || 0), 0) + 1;
  }

  let toastTimer = null;
  function toast(message) {
    const root = $("#toast-root");
    root.innerHTML = `<div class="toast">${esc(message)}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      root.innerHTML = "";
    }, 2600);
  }

  /* ---------------------------------------------------------
     i18n
     --------------------------------------------------------- */
  const LANG_KEY = "kv_lang_v1";
  let lang = "en";
  try {
    const saved = localStorage.getItem(LANG_KEY);
    const navLang = (navigator.language || "en").toLowerCase();
    lang = saved === "en" || saved === "id" ? saved : navLang.indexOf("id") === 0 ? "id" : "en";
  } catch (e) {
    lang = "en";
  }

  function t(key, vars) {
    const dict = (window.KV_I18N && window.KV_I18N[lang]) || {};
    const base = (window.KV_I18N && window.KV_I18N.en) || {};
    let out = dict[key] != null ? dict[key] : base[key] != null ? base[key] : key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        out = out.split("{" + k + "}").join(vars[k]);
      });
    }
    return out;
  }

  function L(obj, field) {
    if (!obj) return "";
    return (lang === "id" && obj[field + "_id"]) || obj[field] || "";
  }

  function qCount(n) {
    return lang === "id" ? `${n} kutipan` : `${n} quote${n === 1 ? "" : "s"}`;
  }

  function bCount(n) {
    return lang === "id" ? `${n} buku` : `${n} book${n === 1 ? "" : "s"}`;
  }

  function langSwitchHTML() {
    return `<div class="lang-switch" role="group" aria-label="${t("lang.label")}">
      <button type="button" data-lang="en" class="${lang === "en" ? "on" : ""}">${t("lang.en")}</button>
      <button type="button" data-lang="id" class="${lang === "id" ? "on" : ""}">${t("lang.id")}</button>
    </div>`;
  }

  function applyStaticI18n() {
    document.documentElement.lang = lang;
    document.title = t("doc.title");
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t("doc.description"));
    $$("[data-i18n]").forEach((el) => {
      el.innerHTML = t(el.getAttribute("data-i18n"));
    });
    $$("[data-i18n-ph]").forEach((el) => {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph")));
    });
    $$("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });
    $$("[data-lang]").forEach((b) => {
      b.classList.toggle("on", b.getAttribute("data-lang") === lang);
    });
    const signout = $("#signout");
    if (signout) signout.setAttribute("title", t("nav.signout"));
  }

  function setLang(next) {
    lang = next === "id" ? "id" : "en";
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (e) {}
    state.chat = [];
    applyStaticI18n();
    updateLanding();
    updateThemeUI();
    render();
  }

  /* ---------------------------------------------------------
     icons
     --------------------------------------------------------- */
  const ICONS = {
    compass:
      '<circle cx="12" cy="12" r="9"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/>',
    book:
      '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    quote:
      '<path d="M10 11H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v8a4 4 0 0 1-4 4"/><path d="M20 11h-4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v8a4 4 0 0 1-4 4"/>',
    nodes:
      '<circle cx="5" cy="6" r="2.4"/><circle cx="19" cy="6" r="2.4"/><circle cx="12" cy="19" r="2.4"/><path d="M7.1 7.4 10.7 16.7M16.9 7.4 13.3 16.7M7.4 6h9.2"/>',
    spark:
      '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9-1.9 5.1-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    tag:
      '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.2" fill="currentColor" stroke="none"/>',
    sun:
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    logout:
      '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    shield:
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    upload:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    shuffle:
      '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="m4 4 5 5"/>',
    layers:
      '<path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    grip:
      '<circle cx="9" cy="6" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.1" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.1" fill="currentColor" stroke="none"/>',
    edit:
      '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z"/>',
    trash:
      '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    eye:
      '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    globe:
      '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18z"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    flag:
      '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    send: '<path d="M22 2 11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    library:
      '<path d="M4 4h4v16H4zM10 4h4v16h-4zM17 5l3 .8-3 14.2-3-.8z"/>'
  };

  function icon(name) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;
  }

  function injectIcons(root) {
    $$("[data-icon]", root || document).forEach((el) => {
      el.innerHTML = icon(el.getAttribute("data-icon"));
    });
  }

  /* ---------------------------------------------------------
     theme
     --------------------------------------------------------- */
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") || "dark";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
    updateThemeUI();
  }

  function updateThemeUI() {
    const dark = currentTheme() === "dark";
    const label = $("#theme-label");
    if (label) label.textContent = dark ? t("nav.appearance.light") : t("nav.appearance.dark");
    const sideIco = $("#theme-toggle .ico");
    if (sideIco) {
      sideIco.setAttribute("data-icon", dark ? "sun" : "moon");
      sideIco.innerHTML = icon(dark ? "sun" : "moon");
    }
    const topBtn = $("#theme-toggle-2");
    if (topBtn) {
      topBtn.setAttribute("data-icon", dark ? "sun" : "moon");
      topBtn.innerHTML = icon(dark ? "sun" : "moon");
    }
  }

  function toggleTheme() {
    applyTheme(currentTheme() === "dark" ? "light" : "dark");
  }

  /* ---------------------------------------------------------
     landing + auth
     --------------------------------------------------------- */
  function updateLanding() {
    const nav = $("#landing .landing-nav");
    if (nav) {
      nav.innerHTML =
        '<a href="#how" class="nav-quiet">' + t("landing.how") + "</a>" +
        langSwitchHTML() +
        (authed
          ? '<a class="btn btn-primary" href="#/dashboard">' + t("landing.goDashboard") + "</a>"
          : '<button class="btn btn-ghost" data-auth="signin">' + t("landing.signin") + '</button><button class="btn btn-primary" data-auth="signup">' + t("landing.signup") + "</button>");
    }
    const actions = $("#landing .hero-actions");
    if (actions) {
      actions.innerHTML = authed
        ? '<a class="btn btn-primary btn-lg" href="#/dashboard">' + t("landing.goDashboard") + '</a><button class="btn btn-outline btn-lg" data-act="random-quote">' + t("landing.rediscover") + "</button>"
        : '<button class="btn btn-primary btn-lg" data-auth="signup">' + t("landing.start") + '</button><button class="btn btn-outline btn-lg" data-auth="signin">' + t("landing.signinGoogle") + "</button>";
    }
  }

  function openAuthModal(mode) {
    const isSignup = mode !== "signin";
    const { modal } = openModal({
      title: isSignup ? t("auth.signup.title") : t("auth.signin.title"),
      sub: t("auth.sub"),
      body: `
        <div class="privacy-note" style="margin-top:0">
          <span data-icon="shield"></span>
          <span>${esc(t("auth.note"))}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px">
          <button class="btn btn-primary" id="fake-google" style="width:100%;padding:12px">
            ${isSignup ? t("auth.signupBtn") : t("auth.signinBtn")}
          </button>
          <p class="hint" style="text-align:center">${esc(t("auth.hint"))}</p>
        </div>`
    });
    injectIcons(modal);
    $("#fake-google", modal).addEventListener("click", () => {
      authed = true;
      try {
        localStorage.setItem(AUTH_KEY, "1");
      } catch (e) {}
      closeModal();
      updateLanding();
      toast(isSignup ? t("auth.createdToast") : t("auth.signedToast"));
      location.hash = "#/dashboard";
      if (location.hash === "#/dashboard") render();
    });
  }

  function signOut() {
    authed = false;
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch (e) {}
    closeModal();
    updateLanding();
    location.hash = "#/";
    render();
    toast(t("auth.signoutToast"));
  }

  /* ---------------------------------------------------------
     router
     --------------------------------------------------------- */
  function parseRoute() {
    const raw = (location.hash || "#/").replace(/^#/, "");
    const clean = raw.split("?")[0] || "/";
    return clean === "" ? "/" : clean;
  }

  const TITLES = {
    "/dashboard": "dashboard",
    "/books": "books",
    "/quotes": "quotes",
    "/connections": "connections",
    "/assistant": "assistant",
    "/tags": "tags"
  };

  function render() {
    const route = parseRoute();
    const landing = $("#landing");
    const app = $("#app");

    if (route === "/" || route === "how") {
      landing.hidden = false;
      app.hidden = true;
      updateLanding();
      if (route === "how") {
        const how = $("#how");
        if (how) setTimeout(() => how.scrollIntoView({ behavior: "smooth" }), 30);
      }
      return;
    }

    if (!authed) {
      location.hash = "#/";
      return;
    }

    landing.hidden = true;
    app.hidden = false;

    const parts = route.split("/").filter(Boolean); // e.g. ["books","b1"]
    const base = "/" + parts[0];
    const metaKey = TITLES[base] || "dashboard";
    $("#page-title").textContent = t("page." + metaKey + ".title");
    $("#page-sub").textContent = t("page." + metaKey + ".sub");

    $$(".side-link[data-route]").forEach((a) => {
      a.classList.toggle("active", a.getAttribute("data-route") === parts[0]);
    });

    const view = $("#view");
    let html = "";

    if (parts[0] === "dashboard") html = viewDashboard();
    else if (parts[0] === "books" && parts[1]) html = viewBookDetail(parts[1]);
    else if (parts[0] === "books") html = viewBooks();
    else if (parts[0] === "quotes") html = viewQuotes();
    else if (parts[0] === "connections") html = viewConnections();
    else if (parts[0] === "assistant") html = viewAssistant();
    else if (parts[0] === "tags") html = viewTags();
    else {
      location.hash = "#/dashboard";
      return;
    }

    view.innerHTML = html;
    injectIcons(view);
    view.scrollTop = 0;
    window.scrollTo(0, 0);

    if (parts[0] === "assistant") bindAssistant();
    if (parts[0] === "connections") mountGraph();
    if (parts[0] === "books" && parts[1]) bindBookDetail(parts[1]);
    if (parts[0] === "tags") bindTags();
    if (parts[0] === "dashboard") bindDashboard();
    if (parts[0] === "quotes") bindQuotesView();
    if (parts[0] === "books" && !parts[1]) bindBooksView();

    $("#app").classList.remove("nav-open");
  }

  /* ---------------------------------------------------------
     shared renderers
     --------------------------------------------------------- */
  function bookCover(book, cls) {
    const [a, b, accent] = [book.tint[0], book.tint[1], book.accent || "var(--text-2)"];
    return `<div class="${cls || "book-cover"}">
      <div class="cover-tint" style="background:linear-gradient(155deg, ${a} 0%, ${b} 78%)"></div>
      <div class="cover-inner">
        <span class="cover-genre" style="color:${accent}">${esc(L(book, "genre") || "Library")}</span>
        <span class="cover-title">${esc(book.title)}</span>
        <span class="cover-author">${esc(book.author)}</span>
      </div>
    </div>`;
  }

  function tagPills(tags, max) {
    const list = (tags || []).slice(0, max || 99);
    return list.map((t) => `<span class="pill">${esc(t)}</span>`).join("");
  }

  function visibilityPill(v) {
    return v === "public"
      ? `<span class="pill pill-ok"><span data-icon="globe" style="display:inline-flex"></span>${t("common.public")}</span>`
      : `<span class="pill"><span data-icon="shield" style="display:inline-flex"></span>${t("common.private")}</span>`;
  }

  function quoteCard(q, opts) {
    opts = opts || {};
    const book = getBook(q.bookId);
    return `<article class="quote-card" ${opts.drag ? 'draggable="true" data-qid="' + q.id + '"' : ""}>
      <div class="qc-head">
        <span class="qno-badge">${t("quote.badge", { n: pad(q.quoteNo) })}</span>
        ${q.page != null ? `<span class="qc-page">${t("common.page")} ${q.page}</span>` : ""}
        ${opts.showBook ? `<span class="quote-src">— <em>${esc(book ? book.title : "")}</em></span>` : ""}
        ${opts.drag ? `<span class="qc-grip" data-icon="grip" title="${t("quote.drag")}"></span>` : ""}
      </div>
      <div class="qc-text">${esc(q.content)}</div>
      ${q.explanation ? `<div class="qc-expl"><span class="expl-label">${t("quote.explanation")}</span>${esc(L(q, "explanation"))}</div>` : ""}
      <div class="qc-foot">
        <div class="tag-row">${tagPills(q.tags, 3)}</div>
        ${visibilityPill(q.visibility)}
        <div class="qc-actions">
          <button class="icon-btn" data-quote-open="${q.id}" title="${t("quote.open")}" data-icon="eye"></button>
          <button class="icon-btn" data-quote-edit="${q.id}" title="${t("quote.edit")}" data-icon="edit"></button>
        </div>
      </div>
    </article>`;
  }

  /* ---------------------------------------------------------
     dashboard
     --------------------------------------------------------- */
  function pickFeatured() {
    if (state.featuredId) {
      const q = getQuote(state.featuredId);
      if (q) return q;
    }
    return state.quotes[0];
  }

  function viewDashboard() {
    const featured = pickFeatured();
    const featuredBook = featured ? getBook(featured.bookId) : null;
    const totalConn = state.connections.length;
    const oldest = state.quotes
      .slice()
      .sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""))
      .slice(0, 3);
    const recentTag = state.tags[0];
    const randomQuote = state.quotes[Math.floor(Math.random() * state.quotes.length)];

    return `
      <section class="dash-hero">
        <div class="dash-hero-copy">
          <p class="eyebrow">${t("dash.eyebrow")}</p>
          <h2>${t("dash.title")}</h2>
          <p>${t("dash.lede", { q: state.quotes.length, b: state.books.length })}</p>
          <div class="dash-hero-actions">
            <button class="btn btn-primary" data-act="random-quote"><span data-icon="shuffle" style="display:inline-flex"></span>${t("dash.rediscover")}</button>
            <a class="btn btn-outline" href="#/assistant"><span data-icon="spark" style="display:inline-flex"></span>${t("dash.ask")}</a>
          </div>
        </div>
        <div class="orbit-deco" aria-hidden="true"><span class="core"></span><span class="sat"></span></div>
      </section>

      <div class="stat-row">
        <div class="stat"><b>${state.books.length}</b><span>${t("dash.books")}</span></div>
        <div class="stat"><b>${state.quotes.length}</b><span>${t("dash.quotes")}</span></div>
        <div class="stat"><b>${state.tags.length}</b><span>${t("dash.tags")}</span></div>
        <div class="stat"><b>${totalConn}</b><span>${t("dash.connections")}</span></div>
      </div>

      <div class="dash-grid">
        <div>
          <div class="section-head">
            <div><h2>${t("dash.worth")}</h2><div class="sub">${t("dash.worthSub")}</div></div>
            <button class="link-quiet" data-act="random-quote">${t("dash.shuffle")}</button>
          </div>
          ${
            featured
              ? `<div class="featured-quote">
                  <div class="fq-label"><span data-icon="spark" style="display:inline-flex"></span>${t("dash.featured")}</div>
                  <blockquote>${esc(featured.content)}</blockquote>
                  <div class="fq-source">${esc(featuredBook ? featuredBook.author : "")} · <em>${esc(featuredBook ? featuredBook.title : "")}</em>${featured.page != null ? ` · ${t("common.page")} ${featured.page}` : ""}</div>
                  ${featured.explanation ? `<div class="fq-expl">${esc(L(featured, "explanation"))}</div>` : ""}
                  <div class="fq-foot">
                    <div class="tag-row">${tagPills(featured.tags)}</div>
                    <button class="btn btn-sm btn-outline" data-quote-open="${featured.id}">${t("quote.open")}</button>
                  </div>
                </div>`
              : `<div class="empty"><h3>${t("dash.emptyTitle")}</h3><p>${t("dash.emptyText")}</p></div>`
          }

          <div class="section-head" style="margin-top:26px">
            <div><h2>${t("dash.forgotten")}</h2><div class="sub">${t("dash.forgottenSub")}</div></div>
          </div>
          <div class="disc-list">
            ${oldest
              .map(
                (q) => `<div class="mini-quote" role="button" tabindex="0" data-quote-open="${q.id}">
                  <span class="qno">#${pad(q.quoteNo)}</span>
                  <span class="mq-body">
                    <span class="mq-text">${esc(q.content)}</span>
                    <span class="mq-src">${esc((getBook(q.bookId) || {}).title || "")}${q.page != null ? " · " + t("common.page") + " " + q.page : ""}</span>
                  </span>
                </div>`
              )
              .join("")}
          </div>
        </div>

        <div>
          <div class="section-head"><div><h2>${t("dash.ways")}</h2><div class="sub">${t("dash.waysSub")}</div></div></div>
          <div class="disc-list">
            <button class="disc-card" data-act="goto" data-href="#/connections">
              <span class="disc-ico" data-icon="nodes"></span>
              <span class="disc-body"><strong>${t("dash.intel.t")}</strong><span>${t("dash.intel.d")}</span></span>
            </button>
            <button class="disc-card" data-act="random-quote">
              <span class="disc-ico" data-icon="shuffle"></span>
              <span class="disc-body"><strong>${t("dash.random.t")}</strong><span>${t("dash.random.d")}</span></span>
            </button>
            <button class="disc-card" data-act="goto" data-href="#/tags">
              <span class="disc-ico" data-icon="tag"></span>
              <span class="disc-body"><strong>${t("dash.guided.t")}</strong><span>${t("dash.guided.d", { tag: esc(recentTag || "Stoicism") })}</span></span>
            </button>
          </div>

          <div class="section-head" style="margin-top:26px"><div><h2>${t("dash.today")}</h2><div class="sub">${t("dash.todaySub")}</div></div></div>
          ${
            randomQuote
              ? `<div class="mini-quote" role="button" tabindex="0" data-quote-open="${randomQuote.id}">
                  <span class="qno">#${pad(randomQuote.quoteNo)}</span>
                  <span class="mq-body">
                    <span class="mq-text">${esc(randomQuote.content)}</span>
                    <span class="mq-src">${esc((getBook(randomQuote.bookId) || {}).title || "")}</span>
                  </span>
                </div>`
              : ""
          }
        </div>
      </div>`;
  }

  function bindDashboard() {
    /* interactions handled by the global delegated handler */
  }

  /* ---------------------------------------------------------
     books
     --------------------------------------------------------- */
  function viewBooks() {
    return `
      <div class="section-head">
        <div><h2>${t("books.count", { n: state.books.length })}</h2><div class="sub">${t("books.sub")}</div></div>
        <button class="btn btn-primary" data-act="add-book"><span data-icon="plus" style="display:inline-flex"></span>${t("books.add")}</button>
      </div>
      <div class="book-grid">
        ${state.books
          .map((b) => {
            const n = state.quotes.filter((q) => q.bookId === b.id).length;
            return `<button class="book-card" data-href="#/books/${b.id}">
              ${bookCover(b)}
              <div class="book-meta">
                <h3>${esc(b.title)}</h3>
                <div class="author">${esc(b.author)} · ${b.year}</div>
              </div>
              <div class="book-foot">
                <span class="qcount">${qCount(n)}</span>
                <span class="pill">${b.sourceType === "full_book" ? t("common.fileLinked") : t("common.metadataOnly")}</span>
              </div>
            </button>`;
          })
          .join("")}
        <button class="book-card add-card" data-act="add-book">
          <span class="add-plus">+</span>
          <strong style="font-size:13.5px">${t("books.addCard.t")}</strong>
          <span style="font-size:11.5px">${t("books.addCard.d")}</span>
        </button>
      </div>`;
  }

  function bindBooksView() {}

  function viewBookDetail(bookId) {
    const book = getBook(bookId);
    if (!book) return `<div class="empty"><h3>${t("book.notFoundTitle")}</h3><p><a class="link-quiet" href="#/books">${t("book.notFoundLink")}</a></p></div>`;
    const qs = orderedQuotes(bookId);
    const custom = !!state.orders[bookId];

    return `
      <button class="link-quiet" data-act="goto" data-href="#/books" style="margin-bottom:20px"><span data-icon="back" style="display:inline-flex"></span>${t("book.all")}</button>
      <div class="detail-head">
        ${bookCover(book, "detail-cover")}
        <div class="detail-info">
          <h2>${esc(book.title)}</h2>
          <div class="byline">${esc(book.author)}${book.year ? " · " + book.year : ""}${book.publisher ? " · " + esc(book.publisher) : ""}</div>
          <div class="detail-metas">
            ${L(book, "genre") ? `<span class="pill pill-accent">${esc(L(book, "genre"))}</span>` : ""}
            <span class="pill">${book.sourceType === "full_book" ? t("common.fullBook") : t("common.metadataOnly")}</span>
            ${book.isbn ? `<span class="pill">ISBN ${esc(book.isbn)}</span>` : ""}
            <span class="pill">${qCount(qs.length)}</span>
          </div>
          <p class="detail-desc">${esc(L(book, "description"))}</p>
          <div class="detail-actions">
            <button class="btn btn-primary" data-act="add-quote" data-book="${book.id}"><span data-icon="plus" style="display:inline-flex"></span>${t("book.addQuote")}</button>
            ${
              book.driveFileId
                ? `<button class="btn btn-outline" data-act="open-reader" data-book="${book.id}"><span data-icon="book" style="display:inline-flex"></span>${t("book.openReader")}</button>`
                : `<span class="pill">${t("common.noFile")}</span>`
            }
            <button class="btn btn-ghost" data-act="edit-book" data-book="${book.id}"><span data-icon="edit" style="display:inline-flex"></span>${t("book.editMeta")}</button>
          </div>
        </div>
      </div>

      <div class="section-head">
        <div><h2>${t("book.quotesHead")}</h2><div class="sub">${custom ? t("book.orderCustom") : t("book.orderPage")}</div></div>
        <div style="display:flex;gap:8px;align-items:center" id="order-tools">
          ${custom ? `<button class="link-quiet" data-act="reset-order" data-book="${book.id}">${t("book.resetOrder")}</button>` : ""}
          <button class="btn btn-sm btn-outline" data-act="add-quote" data-book="${book.id}">${t("book.addQuote")}</button>
        </div>
      </div>
      <div id="book-quotes" class="quote-list" data-book="${book.id}">
        ${paintBookQuotes(bookId)}
      </div>`;
  }

  function paintBookQuotes(bookId) {
    const qs = orderedQuotes(bookId);
    if (!qs.length) {
      return `<div class="empty"><h3>${t("book.emptyTitle")}</h3><p>${t("book.emptyText")}</p></div>`;
    }
    return qs.map((q) => quoteCard(q, { drag: true })).join("");
  }

  function bindBookDetail(bookId) {
    const list = $("#book-quotes");
    if (!list) return;
    injectIcons(list);
    bindDragReorder(list, bookId);
  }

  function bindDragReorder(list, bookId) {
    let dragged = null;

    list.addEventListener("dragstart", (e) => {
      const card = e.target.closest(".quote-card");
      if (!card) return;
      dragged = card;
      card.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      try {
        e.dataTransfer.setData("text/plain", card.getAttribute("data-qid"));
      } catch (err) {}
    });

    list.addEventListener("dragend", () => {
      if (dragged) dragged.classList.remove("dragging");
      $$(".quote-card", list).forEach((c) => c.classList.remove("drag-over"));
      dragged = null;
    });

    list.addEventListener("dragover", (e) => {
      if (!dragged) return;
      e.preventDefault();
      const over = e.target.closest(".quote-card");
      $$(".quote-card", list).forEach((c) => c.classList.remove("drag-over"));
      if (over && over !== dragged) over.classList.add("drag-over");
    });

    list.addEventListener("drop", (e) => {
      if (!dragged) return;
      e.preventDefault();
      const over = e.target.closest(".quote-card");
      if (!over || over === dragged) return;
      const rect = over.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      if (after) over.after(dragged);
      else over.before(dragged);

      const ids = $$(".quote-card", list).map((c) => c.getAttribute("data-qid"));
      state.orders[bookId] = ids;
      saveState();
      list.innerHTML = paintBookQuotes(bookId);
      injectIcons(list);
      bindDragReorder(list, bookId);
      const sub = $(".section-head .sub");
      if (sub) sub.textContent = t("book.orderCustom");
      const tools = $("#order-tools");
      if (tools && !$('[data-act="reset-order"]', tools)) {
        const btn = document.createElement("button");
        btn.className = "link-quiet";
        btn.setAttribute("data-act", "reset-order");
        btn.setAttribute("data-book", bookId);
        btn.textContent = t("book.resetOrder");
        tools.insertBefore(btn, tools.firstChild);
      }
      toast(t("toast.orderSaved"));
    });
  }

  /* ---------------------------------------------------------
     quotes view
     --------------------------------------------------------- */
  function viewQuotes() {
    const active = state.tagFilter;
    const list = active ? state.quotes.filter((q) => tagsOfQuote(q).includes(active)) : state.quotes;
    return `
      <div class="section-head">
        <div><h2>${qCount(list.length)}${active ? " " + t("quotes.tagged", { tag: esc(active) }) : ""}</h2><div class="sub">${t("quotes.sub")}</div></div>
        <button class="btn btn-primary" data-act="add-quote"><span data-icon="plus" style="display:inline-flex"></span>${t("book.addQuote")}</button>
      </div>
      <div class="tag-row" style="margin-bottom:20px">
        <button class="chip ${!active ? "on" : ""}" data-act="filter-tag" data-tag="">${t("common.all")}</button>
        ${state.tags.map((t) => `<button class="chip ${active === t ? "on" : ""}" data-act="filter-tag" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}
      </div>
      ${
        list.length
          ? `<div class="quote-grid">${list.map((q) => quoteCard(q, { showBook: true })).join("")}</div>`
          : `<div class="empty"><h3>${t("quotes.emptyTitle")}</h3><p>${t("quotes.emptyText")}</p></div>`
      }`;
  }

  function bindQuotesView() {}

  /* ---------------------------------------------------------
     tags
     --------------------------------------------------------- */
  function viewTags() {
    const max = Math.max(1, ...state.tags.map((t) => tagCount(t)));
    return `
      <div class="section-head">
        <div><h2>${t("tags.count", { n: state.tags.length })}</h2><div class="sub">${t("tags.sub")}</div></div>
      </div>
      <form class="tag-create" id="tag-form">
        <input class="inp" id="tag-input" placeholder="${t("tags.placeholder")}" maxlength="32" />
        <button class="btn btn-primary" type="submit">${t("tags.create")}</button>
      </form>
      <div class="tag-grid">
        ${state.tags
          .map((tag) => {
            const c = tagCount(tag);
            const b = new Set(state.quotes.filter((q) => tagsOfQuote(q).includes(tag)).map((q) => q.bookId)).size;
            return `<button class="tag-card" data-act="filter-tag" data-tag="${esc(tag)}">
              <div class="tag-name"><span class="hash">#</span>${esc(tag)}</div>
              <div class="tag-count">${t("tags.usage", { q: qCount(c), b: bCount(b) })}</div>
              <div class="tag-bar"><span style="width:${Math.round((c / max) * 100)}%"></span></div>
            </button>`;
          })
          .join("")}
      </div>`;
  }

  function bindTags() {
    const form = $("#tag-form");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#tag-input");
      const name = input.value.trim();
      if (!name) return;
      if (state.tags.some((tag) => tag.toLowerCase() === name.toLowerCase())) {
        toast(t("tags.exists"));
        return;
      }
      state.tags.push(name);
      saveState();
      toast(t("tags.created", { name: name }));
      render();
    });
  }

  /* ---------------------------------------------------------
     connections — graph
     --------------------------------------------------------- */
  let graphModel = null;
  let selectedNode = null;

  function viewConnections() {
    return `
      <div class="section-head">
        <div><h2>${t("conn.title")}</h2><div class="sub">${t("conn.sub")}</div></div>
        <span class="pill pill-accent"><span data-icon="spark" style="display:inline-flex"></span>${t("conn.hybrid")}</span>
      </div>
      <div class="conn-layout">
        <div class="graph-wrap">
          <svg id="graph" viewBox="0 0 640 560" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${t("conn.title")}"></svg>
          <div class="graph-hint">${t("conn.hint")}</div>
          <div class="graph-legend"><span><i style="background:var(--accent)"></i>${t("conn.legendQuote")}</span><span><i style="background:var(--border-strong)"></i>${t("conn.legendConnection")}</span></div>
        </div>
        <div class="conn-panel graph-inspector-col">
          <div class="inspector" id="inspector">
            <div class="ins-empty">${t("conn.inspectorEmpty")}</div>
          </div>
        </div>
      </div>
      <div class="section-head" style="margin-top:26px"><div><h2>${t("conn.suggested")}</h2><div class="sub">${t("conn.candidates", { n: state.connections.length })}</div></div></div>
      <div class="conn-panel" id="conn-list">
        ${state.connections
          .map((c) => {
            const qa = getQuote(c.a);
            const qb = getQuote(c.b);
            if (!qa || !qb) return "";
            const ba = getBook(qa.bookId) || { title: "?" };
            const bb = getBook(qb.bookId) || { title: "?" };
            const flagged = state.flagged.includes(c.id);
            return `<div class="conn-card" data-act="select-conn" data-conn="${c.id}">
              <div class="conn-pair"><span class="dot"></span>${esc(ba.title)} #${pad(qa.quoteNo)} <span style="color:var(--faint)">↔</span> ${esc(bb.title)} #${pad(qb.quoteNo)} ${flagged ? '<span class="pill">' + t("conn.flagged") + "</span>" : ""}</div>
              <div class="conn-why">${esc(L(c, "reason"))}</div>
              <button class="link-quiet conn-flag" data-act="flag-conn" data-conn="${c.id}"><span data-icon="flag" style="display:inline-flex"></span>${flagged ? t("conn.unflag") : t("conn.flag")}</button>
            </div>`;
          })
          .join("")}
      </div>`;
  }

  function buildGraphModel() {
    const W = 640;
    const H = 560;
    const nodes = state.quotes.map((q, i) => {
      const angle = (i / state.quotes.length) * Math.PI * 2;
      return {
        id: q.id,
        q,
        x: W / 2 + Math.cos(angle) * 170 + (i % 3) * 6,
        y: H / 2 + Math.sin(angle) * 150 + (i % 4) * 5,
        vx: 0,
        vy: 0,
        deg: 0
      };
    });
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const edges = state.connections
      .map((c) => ({ ...c, an: byId.get(c.a), bn: byId.get(c.b) }))
      .filter((e) => e.an && e.bn);
    edges.forEach((e) => {
      e.an.deg++;
      e.bn.deg++;
    });

    // deterministic jitter for a natural seed
    let seed = 7;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    nodes.forEach((n) => {
      n.x += (rnd() - 0.5) * 30;
      n.y += (rnd() - 0.5) * 30;
    });

    // small force layout
    for (let iter = 0; iter < 260; iter++) {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let d2 = dx * dx + dy * dy;
          if (d2 < 1) d2 = 1;
          const d = Math.sqrt(d2);
          const f = 3400 / d2;
          const ux = dx / d;
          const uy = dy / d;
          a.vx -= ux * f;
          a.vy -= uy * f;
          b.vx += ux * f;
          b.vy += uy * f;
        }
      }
      edges.forEach((e) => {
        let dx = e.bn.x - e.an.x;
        let dy = e.bn.y - e.an.y;
        const d = Math.max(1, Math.sqrt(dx * dx + dy * dy));
        const f = (d - 118) * 0.018;
        const ux = dx / d;
        const uy = dy / d;
        e.an.vx += ux * f;
        e.an.vy += uy * f;
        e.bn.vx -= ux * f;
        e.bn.vy -= uy * f;
      });
      nodes.forEach((n) => {
        n.vx += (W / 2 - n.x) * 0.003;
        n.vy += (H / 2 - n.y) * 0.003;
        n.vx *= 0.86;
        n.vy *= 0.86;
        n.x += n.vx;
        n.y += n.vy;
        n.x = Math.max(46, Math.min(W - 46, n.x));
        n.y = Math.max(46, Math.min(H - 52, n.y));
      });
    }

    return { nodes, edges, byId, W, H };
  }

  function mountGraph() {
    const svg = $("#graph");
    if (!svg) return;
    graphModel = buildGraphModel();
    selectedNode = null;
    paintGraph();
    bindGraphEvents(svg);
    paintInspector(null);
  }

  function nodeR(n) {
    return Math.min(17, 8.5 + n.deg * 1.7);
  }

  function paintGraph() {
    const svg = $("#graph");
    if (!svg || !graphModel) return;
    const sel = selectedNode;
    const edgeSvg = graphModel.edges
      .map((e) => {
        const hot = sel && (e.a === sel || e.b === sel);
        return `<line data-edge="${e.id}" x1="${e.an.x.toFixed(1)}" y1="${e.an.y.toFixed(1)}" x2="${e.bn.x.toFixed(1)}" y2="${e.bn.y.toFixed(1)}"
          stroke="${hot ? "var(--accent)" : "var(--border-strong)"}" stroke-width="${hot ? 1.6 : 1}" opacity="${hot ? 0.9 : 0.55}"/>`;
      })
      .join("");

    const nodeSvg = graphModel.nodes
      .map((n) => {
        const book = getBook(n.q.bookId) || {};
        const hot = sel === n.id;
        const dim = sel && !hot && !graphModel.edges.some((e) => (e.a === sel && e.b === n.id) || (e.b === sel && e.a === n.id));
        return `<g class="gnode" data-node="${n.id}" transform="translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})" style="cursor:pointer;opacity:${dim ? 0.34 : 1}">
          <circle r="${nodeR(n) + 6}" fill="${book.accent || "#b9a6ff"}" opacity="${hot ? 0.2 : 0}"/>
          <circle r="${nodeR(n)}" fill="${book.accent || "#b9a6ff"}" fill-opacity="0.18" stroke="${hot ? "var(--accent)" : (book.accent || "#b9a6ff")}" stroke-width="${hot ? 2.4 : 1.3}"/>
          <text y="${nodeR(n) + 13}" text-anchor="middle" font-size="9.5" fill="var(--muted)" font-family="Plus Jakarta Sans, sans-serif" style="pointer-events:none;user-select:none">${esc(bookShort(book.title || "?"))} · ${pad(n.q.quoteNo)}</text>
        </g>`;
      })
      .join("");

    svg.innerHTML = `<g class="g-edges">${edgeSvg}</g><g class="g-nodes">${nodeSvg}</g>`;
  }

  function refreshEdgePositions() {
    if (!graphModel) return;
    graphModel.edges.forEach((e) => {
      const line = document.querySelector(`[data-edge="${e.id}"]`);
      if (!line) return;
      line.setAttribute("x1", e.an.x.toFixed(1));
      line.setAttribute("y1", e.an.y.toFixed(1));
      line.setAttribute("x2", e.bn.x.toFixed(1));
      line.setAttribute("y2", e.bn.y.toFixed(1));
    });
    graphModel.nodes.forEach((n) => {
      const g = document.querySelector(`[data-node="${n.id}"]`);
      if (g) g.setAttribute("transform", `translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})`);
    });
  }

  function bindGraphEvents(svg) {
    let dragNode = null;
    let start = null;
    let moved = 0;

    const toLocal = (clientX, clientY) => {
      const rect = svg.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * graphModel.W,
        y: ((clientY - rect.top) / rect.height) * graphModel.H
      };
    };

    svg.addEventListener("pointerdown", (e) => {
      const g = e.target.closest("[data-node]");
      if (!g) return;
      const id = g.getAttribute("data-node");
      dragNode = graphModel.byId.get(id);
      start = toLocal(e.clientX, e.clientY);
      moved = 0;
      svg.setPointerCapture(e.pointerId);
    });

    svg.addEventListener("pointermove", (e) => {
      if (!dragNode) return;
      const p = toLocal(e.clientX, e.clientY);
      moved += Math.abs(p.x - dragNode.x) + Math.abs(p.y - dragNode.y);
      dragNode.x = Math.max(40, Math.min(graphModel.W - 40, p.x));
      dragNode.y = Math.max(40, Math.min(graphModel.H - 46, p.y));
      refreshEdgePositions();
    });

    svg.addEventListener("pointerup", (e) => {
      if (!dragNode) return;
      const id = dragNode.id;
      const wasDrag = moved > 8;
      dragNode = null;
      if (!wasDrag) {
        selectedNode = selectedNode === id ? null : id;
        paintGraph();
        paintInspector(selectedNode);
      }
      try {
        svg.releasePointerCapture(e.pointerId);
      } catch (err) {}
    });

    svg.addEventListener("pointercancel", () => {
      dragNode = null;
    });
  }

  function paintInspector(id) {
    const box = $("#inspector");
    if (!box) return;
    if (!id || !graphModel) {
      box.innerHTML = `<div class="ins-empty">${t("conn.inspectorEmpty")}</div>`;
      return;
    }
    const node = graphModel.byId.get(id);
    if (!node) return;
    const q = node.q;
    const book = getBook(q.bookId) || {};
    const rel = graphModel.edges.filter((e) => e.a === id || e.b === id);

    box.innerHTML = `
      <div class="qno-badge">${t("quote.badge", { n: pad(q.quoteNo) })}</div>
      <blockquote>${esc(q.content)}</blockquote>
      <div class="ins-src">${esc(book.author || "")} · <em>${esc(book.title || "")}</em>${q.page != null ? ` · ${t("common.page")} ${q.page}` : ""}</div>
      ${q.explanation ? `<div class="ins-expl">${esc(L(q, "explanation"))}</div>` : ""}
      <div class="tag-row" style="margin-top:12px">${tagPills(q.tags)}</div>
      <div class="ins-edges">
        ${rel
          .map((e) => {
            const otherId = e.a === id ? e.b : e.a;
            const other = graphModel.byId.get(otherId);
            const ob = other ? getBook(other.q.bookId) : null;
            const flagged = state.flagged.includes(e.id);
            return `<div class="ins-edge">
              <span style="flex:1"><b>${esc(ob ? ob.title : "")}</b> — ${esc(L(e, "reason"))}${flagged ? ' <span class="pill">' + t("conn.flagged") + "</span>" : ""}</span>
              <button class="icon-btn" data-act="flag-conn" data-conn="${e.id}" title="${flagged ? t("conn.unflag") : t("conn.flag")}" data-icon="flag" style="flex:0 0 auto"></button>
            </div>`;
          })
          .join("") || `<div class="ins-edge">${t("conn.noStored")}</div>`}
      </div>
      <div class="ins-actions">
        <button class="btn btn-sm btn-primary" data-quote-open="${q.id}">${t("quote.open")}</button>
        <button class="btn btn-sm btn-outline" data-act="goto" data-href="#/books/${q.bookId}">${t("book.openBook")}</button>
      </div>`;
    injectIcons(box);
  }

  /* ---------------------------------------------------------
     assistant
     --------------------------------------------------------- */
  function viewAssistant() {
    return `
      <div class="assistant-wrap">
        <div class="panel" style="display:flex;gap:14px;align-items:flex-start">
          <span class="disc-ico" data-icon="spark" style="flex:0 0 34px"></span>
          <div>
            <strong style="font-size:13.5px">${t("asst.cardTitle")}</strong>
            <p style="font-size:12.5px;color:var(--muted);margin-top:4px;line-height:1.6">
              ${t("asst.cardText")}
            </p>
          </div>
          <span class="pill" style="margin-left:auto">${t("common.prototype")}</span>
        </div>
        <div class="suggestions" id="suggestions">
          <button class="sugg" data-sugg="control">${t("asst.sugg1")}</button>
          <button class="sugg" data-sugg="money">${t("asst.sugg2")}</button>
          <button class="sugg" data-sugg="focus">${t("asst.sugg3")}</button>
          <button class="sugg" data-sugg="meaning">${t("asst.sugg4")}</button>
        </div>
        <div class="chat-stream" id="chat-stream"></div>
        <div class="composer">
          <textarea id="chat-input" rows="1" placeholder="${t("asst.placeholder")}" aria-label="${t("asst.inputAria")}"></textarea>
          <button class="send-btn" id="chat-send" title="${t("asst.send")}" data-icon="send"></button>
        </div>
      </div>`;
  }

  function bindAssistant() {
    injectIcons($("#view"));
    if (!state.chat.length) {
      state.chat.push({
        role: "ai",
        intro: t("asst.greeting"),
        cite: [],
        close: ""
      });
    }
    paintChat();
    const input = $("#chat-input");
    const send = $("#chat-send");
    input.addEventListener("input", () => {
      input.style.height = "auto";
      input.style.height = Math.min(120, input.scrollHeight) + "px";
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendChat();
      }
    });
    send.addEventListener("click", sendChat);
    $$("#suggestions [data-sugg]").forEach((b) =>
      b.addEventListener("click", () => {
        input.value = b.textContent.trim();
        sendChat();
      })
    );
  }

  function sendChat() {
    const input = $("#chat-input");
    if (!input) return;
    const text = input.value.trim();
    if (!text || state.chat.typing) return;
    state.chat.push({ role: "user", text });
    input.value = "";
    input.style.height = "auto";
    state.chat.typing = true;
    paintChat();

    setTimeout(() => {
      const reply = pickReply(text);
      state.chat.push({ role: "ai", intro: L(reply, "intro"), cite: reply.cite, close: L(reply, "close") });
      state.chat.typing = false;
      paintChat();
      const stream = $("#chat-stream");
      if (stream) stream.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 820);
  }

  function pickReply(text) {
    const t = text.toLowerCase();
    for (const r of KV.assistantReplies) {
      if (r.match.some((m) => t.includes(m))) return r;
    }
    return KV.fallbackReply;
  }

  function paintChat() {
    const stream = $("#chat-stream");
    if (!stream) return;
    let html = "";
    state.chat.forEach((m) => {
      if (m.role === "user") {
        html += `<div class="msg user"><div class="msg-avatar">R</div><div class="msg-body"><p>${esc(m.text)}</p></div></div>`;
      } else {
        html += `<div class="msg ai">
          <div class="msg-avatar" data-icon="spark"></div>
          <div class="msg-body">
            <span class="msg-ground"><span data-icon="check" style="display:inline-flex"></span>${t("asst.grounded")}</span>
            <p>${esc(m.intro)}</p>
            <div class="cited">
              ${(m.cite || [])
                .map((id) => {
                  const q = getQuote(id);
                  if (!q) return "";
                  const b = getBook(q.bookId) || {};
                  return `<div class="cited-card" data-quote-open="${q.id}">
                    <blockquote>${esc(q.content)}</blockquote>
                    <div class="cite-src"><em>${esc(b.title || "")}</em>${b.author ? " · " + esc(b.author) : ""}${q.page != null ? " · " + t("common.page") + " " + q.page : ""} · ${t("quote.badge", { n: pad(q.quoteNo) })}</div>
                  </div>`;
                })
                .join("")}
            </div>
            ${m.close ? `<p style="margin-top:12px">${esc(m.close)}</p>` : ""}
          </div>
        </div>`;
      }
    });
    if (state.chat.typing) {
      html += `<div class="msg ai"><div class="msg-avatar" data-icon="spark"></div><div class="msg-body"><span class="typing"><i></i><i></i><i></i></span></div></div>`;
    }
    stream.innerHTML = html;
    injectIcons(stream);
  }

  /* ---------------------------------------------------------
     global search
     --------------------------------------------------------- */
  function bindSearch() {
    const input = $("#search-input");
    const box = $("#search-results");
    if (!input || !box) return;
    let timer = null;

    input.addEventListener("input", () => {
      clearTimeout(timer);
      const q = input.value.trim().toLowerCase();
      if (!q) {
        box.hidden = true;
        box.innerHTML = "";
        return;
      }
      timer = setTimeout(() => paintSearch(q), 110);
    });

    input.addEventListener("focus", () => {
      if (input.value.trim()) paintSearch(input.value.trim().toLowerCase());
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#search-box")) box.hidden = true;
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
        e.preventDefault();
        input.focus();
      }
      if (e.key === "Escape") {
        box.hidden = true;
        input.blur();
      }
    });

    box.addEventListener("click", (e) => {
      const item = e.target.closest("[data-href], [data-quote-open]");
      if (!item) return;
      box.hidden = true;
      if (item.hasAttribute("data-href")) {
        location.hash = item.getAttribute("data-href");
      } else {
        openQuoteModal(item.getAttribute("data-quote-open"));
      }
    });
  }

  function paintSearch(q) {
    const box = $("#search-results");
    if (!box) return;
    const books = state.books
      .filter((b) => (b.title + " " + b.author + " " + (b.genre || "") + " " + (b.genre_id || "") + " " + (b.description || "") + " " + (b.description_id || "")).toLowerCase().includes(q))
      .slice(0, 4);
    const quotes = state.quotes
      .filter((x) => {
        const book = getBook(x.bookId) || {};
        return (x.content + " " + (x.explanation || "") + " " + (x.explanation_id || "") + " " + (x.tags || []).join(" ") + " " + (x.page == null ? "" : x.page) + " " + book.title + " " + book.author)
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 5);
    const tags = state.tags.filter((t) => t.toLowerCase().includes(q)).slice(0, 4);

    let html = "";
    if (books.length) {
      html += `<div class="sr-group">${t("search.books")}</div>` +
        books.map((b) => `<div class="sr-item" data-href="#/books/${b.id}"><strong>${esc(b.title)}</strong><span>${esc(b.author)} · ${b.year}</span></div>`).join("");
    }
    if (quotes.length) {
      html += `<div class="sr-group">${t("search.quotes")}</div>` +
        quotes.map((x) => {
          const b = getBook(x.bookId) || {};
          return `<div class="sr-item" data-quote-open="${x.id}"><strong>${esc(x.content.slice(0, 84))}${x.content.length > 84 ? "…" : ""}</strong><span>${esc(b.title || "")} · ${t("quote.badge", { n: pad(x.quoteNo) })}${x.page != null ? " · " + t("common.page") + " " + x.page : ""}</span></div>`;
        }).join("");
    }
    if (tags.length) {
      html += `<div class="sr-group">${t("search.tags")}</div>` +
        tags.map((tag) => `<div class="sr-item" data-href="#/quotes"><strong>#${esc(tag)}</strong><span>${qCount(tagCount(tag))}</span></div>`).join("");
    }
    if (!html) html = `<div class="sr-empty">${t("search.empty", { q: esc(q) })}</div>`;
    box.innerHTML = html;
    box.hidden = false;
  }

  /* ---------------------------------------------------------
     modal
     --------------------------------------------------------- */
  function openModal(opts) {
    const root = $("#modal-root");
    root.hidden = false;
    root.innerHTML = `
      <div class="modal-backdrop" data-close="1"></div>
      <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(opts.title || "Dialog")}">
        <div class="modal-head">
          <div><h2>${esc(opts.title || "")}</h2>${opts.sub ? `<p>${esc(opts.sub)}</p>` : ""}</div>
          <button class="icon-btn" data-close="1" aria-label="Close" data-icon="x"></button>
        </div>
        <div class="modal-body">${opts.body || ""}</div>
      </div>`;
    injectIcons(root);
    root.addEventListener("click", modalClick, true);
    return { root, modal: $(".modal", root) };
  }

  function modalClick(e) {
    if (e.target.closest("[data-close]")) closeModal();
  }

  function closeModal() {
    const root = $("#modal-root");
    root.hidden = true;
    root.innerHTML = "";
    root.removeEventListener("click", modalClick, true);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#modal-root").hidden) closeModal();
    if ((e.key === "Enter" || e.key === " ") && document.activeElement && document.activeElement.matches('[role="button"][data-quote-open]')) {
      e.preventDefault();
      openQuoteModal(document.activeElement.getAttribute("data-quote-open"));
    }
  });

  /* ---------------------------------------------------------
     quote modals
     --------------------------------------------------------- */
  function openQuoteModal(id) {
    const q = getQuote(id);
    if (!q) return;
    const book = getBook(q.bookId) || {};
    const { modal } = openModal({
      title: t("quote.badge", { n: pad(q.quoteNo) }),
      sub: `${book.author || ""} · ${book.title || ""}${q.page != null ? " · " + t("common.page") + " " + q.page : ""}`,
      body: `
        <blockquote style="font-family:var(--font-serif);font-size:19px;line-height:1.55;margin-bottom:16px">${esc(q.content)}</blockquote>
        ${q.explanation ? `<div class="qc-expl" style="margin-top:0"><span class="expl-label">${t("quote.explanation")}</span>${esc(L(q, "explanation"))}</div>` : `<p style="font-size:12.5px;color:var(--muted)">${t("modal.quote.explanationEmpty")}</p>`}
        <div class="tag-row" style="margin-top:16px">${tagPills(q.tags)} ${visibilityPill(q.visibility)}</div>
        <div class="modal-foot">
          <button class="btn btn-outline" data-act="goto" data-href="#/books/${book.id}">${t("book.openBook")}</button>
          <button class="btn btn-primary" data-quote-edit="${q.id}">${t("quote.edit")}</button>
        </div>`
    });
    modal.addEventListener("click", (e) => {
      const edit = e.target.closest("[data-quote-edit]");
      if (edit) {
        e.preventDefault();
        closeModal();
        openQuoteForm({ quoteId: q.id });
      }
      const go = e.target.closest("[data-act='goto']");
      if (go) {
        closeModal();
        location.hash = go.getAttribute("data-href");
      }
    });
  }

  function openQuoteForm(opts) {
    opts = opts || {};
    const editing = opts.quoteId ? getQuote(opts.quoteId) : null;
    const presetBook = opts.bookId || (editing ? editing.bookId : state.books[0] && state.books[0].id);
    const selectedTags = new Set(editing ? editing.tags || [] : []);
    const bookOptions = state.books
      .map((b) => `<option value="${b.id}" ${b.id === presetBook ? "selected" : ""}>${esc(b.title)} — ${esc(b.author)}</option>`)
      .join("");

    const { modal } = openModal({
      title: editing ? t("qf.editTitle") : t("qf.newTitle"),
      sub: editing ? t("qf.editSub") : t("qf.newSub"),
      body: `
        <form id="quote-form">
          <div class="field">
            <label>${t("qf.book")}</label>
            <select name="bookId" ${editing ? "disabled" : ""}>${bookOptions}</select>
          </div>
          <div class="field">
            <label>${t("qf.text")}</label>
            <textarea name="content" required placeholder="${t("qf.textPh")}">${editing ? esc(editing.content) : esc(opts.content || "")}</textarea>
          </div>
          <div class="field-row">
            <div class="field">
              <label>${t("qf.page")}</label>
              <input name="page" type="number" min="1" placeholder="${t("qf.pagePh")}" value="${editing && editing.page != null ? editing.page : ""}" />
            </div>
            <div class="field">
              <label>${t("qf.visibility")}</label>
              <select name="visibility">
                <option value="private" ${!editing || editing.visibility === "private" ? "selected" : ""}>${t("qf.visPrivate")}</option>
                <option value="public" ${editing && editing.visibility === "public" ? "selected" : ""}>${t("common.public")}</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label>${t("qf.explanation")}</label>
            <textarea name="explanation" placeholder="${t("qf.explanationPh")}">${editing ? esc(L(editing, "explanation")) : esc(opts.explanation || "")}</textarea>
            <div class="hint">${t("qf.explanationHint")}</div>
          </div>
          <div class="field">
            <label>${t("qf.tags")}</label>
            <div class="chip-select" id="tag-chips">
              ${state.tags.map((tag) => `<button type="button" class="chip ${selectedTags.has(tag) ? "on" : ""}" data-tag="${esc(tag)}">${esc(tag)}</button>`).join("")}
            </div>
            <input class="inp" id="new-tag" placeholder="${t("qf.newTag")}" style="margin-top:8px" />
          </div>
          <div class="modal-foot">
            ${editing ? `<button type="button" class="btn btn-danger" id="delete-quote" style="margin-right:auto"><span data-icon="trash" style="display:inline-flex"></span>${t("common.delete")}</button>` : ""}
            <button type="button" class="btn btn-ghost" data-close="1">${t("common.cancel")}</button>
            <button type="submit" class="btn btn-primary">${editing ? t("common.saveChanges") : t("qf.saveBtn")}</button>
          </div>
        </form>`
    });
    injectIcons(modal);

    $("#tag-chips", modal).addEventListener("click", (e) => {
      const chip = e.target.closest("[data-tag]");
      if (!chip) return;
      const tag = chip.getAttribute("data-tag");
      if (selectedTags.has(tag)) {
        selectedTags.delete(tag);
        chip.classList.remove("on");
      } else {
        selectedTags.add(tag);
        chip.classList.add("on");
      }
    });

    $("#quote-form", modal).addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const content = f.content.value.trim();
      if (!content) return;
      const pageVal = f.page.value.trim();
      const explanation = f.explanation.value.trim();
      const visibility = f.visibility.value;
      const newTag = $("#new-tag", modal).value.trim();
      if (newTag) {
        newTag.split(",").map((t) => t.trim()).filter(Boolean).forEach((t) => {
          if (!state.tags.some((x) => x.toLowerCase() === t.toLowerCase())) state.tags.push(t);
          selectedTags.add(t);
        });
      }

      if (editing) {
        editing.content = content;
        editing.page = pageVal ? Number(pageVal) : null;
        if (lang === "id" && editing.explanation_id != null) editing.explanation_id = explanation;
        else editing.explanation = explanation;
        editing.visibility = visibility;
        editing.tags = Array.from(selectedTags);
        saveState();
        closeModal();
        toast(t("qf.updated"));
        render();
      } else {
        const bookId = f.bookId.value;
        const q = {
          id: "q" + Date.now(),
          bookId,
          quoteNo: nextQuoteNo(bookId),
          page: pageVal ? Number(pageVal) : null,
          content,
          explanation,
          tags: Array.from(selectedTags),
          visibility,
          createdAt: new Date().toISOString().slice(0, 10)
        };
        state.quotes.push(q);
        saveState();
        closeModal();
        toast(t("qf.saved", { n: pad(q.quoteNo) }));
        if (parseRoute().indexOf("/books/") === 0) render();
        else location.hash = "#/books/" + bookId;
      }
    });

    const del = $("#delete-quote", modal);
    if (del) {
      del.addEventListener("click", () => {
        if (!confirm(t("qf.deleteConfirm"))) return;
        state.quotes = state.quotes.filter((x) => x.id !== editing.id);
        Object.keys(state.orders).forEach((bid) => {
          state.orders[bid] = state.orders[bid].filter((id) => id !== editing.id);
        });
        state.connections = state.connections.filter((c) => c.a !== editing.id && c.b !== editing.id);
        saveState();
        closeModal();
        toast(t("qf.deleted"));
        render();
      });
    }
  }

  /* ---------------------------------------------------------
     book modal
     --------------------------------------------------------- */
  const LOOKUP = {
    "9780140449334": { title: "Meditations", author: "Marcus Aurelius", publisher: "Penguin Classics", year: 180, genre: "Philosophy" },
    "9780374533557": { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", publisher: "Farrar, Straus and Giroux", year: 2011, genre: "Psychology" }
  };

  function openBookForm(bookId) {
    const editing = bookId ? getBook(bookId) : null;
    const { modal } = openModal({
      title: editing ? t("bf.editTitle") : t("bf.newTitle"),
      sub: editing ? t("bf.editSub") : t("bf.newSub"),
      body: `
        <div class="tabs" id="book-tabs">
          <button type="button" class="tab ${!editing || editing.sourceType === "metadata_only" ? "active" : ""}" data-mode="metadata_only">${t("bf.tabMeta")}</button>
          <button type="button" class="tab ${editing && editing.sourceType === "full_book" ? "active" : ""}" data-mode="full_book">${t("bf.tabFull")}</button>
        </div>
        <form id="book-form">
          <div class="field">
            <label>${t("bf.isbn")}</label>
            <div class="isbn-row">
              <input class="inp" name="isbn" placeholder="9780140449334" value="${editing ? esc(editing.isbn || "") : ""}" />
              <button type="button" class="btn btn-outline" id="lookup-btn">${t("common.lookUp")}</button>
            </div>
            <div class="hint">${t("bf.lookupHint")}</div>
          </div>
          <div class="field"><label>${t("bf.title")}</label><input name="title" required value="${editing ? esc(editing.title) : ""}" /></div>
          <div class="field-row">
            <div class="field"><label>${t("bf.author")}</label><input name="author" required value="${editing ? esc(editing.author) : ""}" /></div>
            <div class="field"><label>${t("bf.year")}</label><input name="year" type="number" value="${editing ? editing.year : ""}" /></div>
          </div>
          <div class="field-row">
            <div class="field"><label>${t("bf.publisher")}</label><input name="publisher" value="${editing ? esc(editing.publisher || "") : ""}" /></div>
            <div class="field"><label>${t("bf.genre")}</label><input name="genre" value="${editing ? esc(L(editing, "genre")) : ""}" /></div>
          </div>
          <div class="field"><label>${t("bf.description")}</label><textarea name="description" placeholder="${t("bf.descPh")}">${editing ? esc(L(editing, "description")) : ""}</textarea></div>

          <div id="upload-pane" ${editing && editing.sourceType === "full_book" ? "" : "hidden"}>
            <div class="dropzone" id="dropzone">
              <strong>${t("bf.dropTitle")}</strong>
              ${t("bf.dropText")}
            </div>
            <input type="file" id="file-input" accept=".pdf,.epub" hidden />
            <div class="upload-badge" id="file-badge" ${editing && editing.driveFileId ? "" : "hidden"}>
              <span class="pill pill-ok"><span data-icon="check" style="display:inline-flex"></span>${editing && editing.driveFileId ? t("bf.fileLinked") : t("bf.fileSelected")}</span>
            </div>
            <div class="privacy-note">
              <span data-icon="shield"></span>
              <span>${t("bf.privacy")}</span>
            </div>
          </div>

          <div class="modal-foot">
            <button type="button" class="btn btn-ghost" data-close="1">${t("common.cancel")}</button>
            <button type="submit" class="btn btn-primary">${editing ? t("common.saveChanges") : t("bf.addBtn")}</button>
          </div>
        </form>`
    });
    injectIcons(modal);

    let mode = editing ? editing.sourceType : "metadata_only";
    let fileName = editing && editing.driveFileId ? "linked-file" : null;

    const tabs = $("#book-tabs", modal);
    tabs.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-mode]");
      if (!tab) return;
      mode = tab.getAttribute("data-mode");
      $$(".tab", tabs).forEach((t) => t.classList.toggle("active", t === tab));
      $("#upload-pane", modal).hidden = mode !== "full_book";
    });

    $("#lookup-btn", modal).addEventListener("click", () => {
      const isbn = $("input[name=isbn]", modal).value.trim();
      const btn = $("#lookup-btn", modal);
      btn.disabled = true;
      btn.textContent = t("bf.lookingUp");
      setTimeout(() => {
        const data = LOOKUP[isbn] || {
          title: "The Order of Time",
          author: "Carlo Rovelli",
          publisher: "Riverhead Books",
          year: 2018,
          genre: "Science"
        };
        $("input[name=title]", modal).value = data.title;
        $("input[name=author]", modal).value = data.author;
        $("input[name=publisher]", modal).value = data.publisher;
        $("input[name=year]", modal).value = data.year;
        $("input[name=genre]", modal).value = data.genre;
        btn.disabled = false;
        btn.textContent = t("common.lookUp");
        toast(t("bf.lookedUp"));
      }, 620);
    });

    const dz = $("#dropzone", modal);
    const fi = $("#file-input", modal);
    dz.addEventListener("click", () => fi.click());
    dz.addEventListener("dragover", (e) => {
      e.preventDefault();
      dz.classList.add("over");
    });
    dz.addEventListener("dragleave", () => dz.classList.remove("over"));
    dz.addEventListener("drop", (e) => {
      e.preventDefault();
      dz.classList.remove("over");
      const file = e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) setFile(file.name);
    });
    fi.addEventListener("change", () => {
      if (fi.files && fi.files[0]) setFile(fi.files[0].name);
    });
    function setFile(name) {
      fileName = name;
      mode = "full_book";
      $("#file-badge", modal).hidden = false;
      $("#file-badge", modal).innerHTML = `<span class="pill pill-ok"><span data-icon="check" style="display:inline-flex"></span>${esc(name)}</span>`;
      injectIcons($("#file-badge", modal));
      const t = $('[data-mode="full_book"]', modal);
      if (t) t.click();
    }

    $("#book-form", modal).addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const title = f.title.value.trim();
      const author = f.author.value.trim();
      if (!title || !author) return;
      const payload = {
        title,
        author,
        isbn: f.isbn.value.trim(),
        publisher: f.publisher.value.trim(),
        year: f.year.value ? Number(f.year.value) : null,
        genre: f.genre.value.trim(),
        description: f.description.value.trim(),
        sourceType: mode,
        driveFileId: mode === "full_book" ? (editing && editing.driveFileId) || "drv_" + Date.now().toString(36) : null
      };
      if (editing) {
        const patch = Object.assign({}, payload);
        if (lang === "id") {
          if (editing.genre_id != null) {
            patch.genre_id = payload.genre;
            delete patch.genre;
          }
          if (editing.description_id != null) {
            patch.description_id = payload.description;
            delete patch.description;
          }
        }
        Object.assign(editing, patch);
        saveState();
        closeModal();
        toast(t("bf.updated"));
        render();
      } else {
        const id = "b" + Date.now();
        const palette = [
          ["#3b2f63", "#12101b", "#b9a6ff"],
          ["#1f3b52", "#0c1218", "#86b8d8"],
          ["#2c4636", "#0e1412", "#9ccfae"],
          ["#5a3a2a", "#161009", "#e0b48a"]
        ];
        const p = palette[state.books.length % palette.length];
        const book = Object.assign(
          { id, tint: [p[0], p[1]], accent: p[2] },
          payload
        );
        state.books.push(book);
        saveState();
        closeModal();
        toast(t("bf.added", { title: book.title }));
        location.hash = "#/books/" + id;
        if (parseRoute() === "/books/" + id) render();
      }
    });
  }

  /* ---------------------------------------------------------
     reader
     --------------------------------------------------------- */
  function openReader(bookId) {
    const book = getBook(bookId);
    if (!book) return;
    const qs = orderedQuotes(bookId);
    const paras = [
      t("reader.intro"),
      ...qs.map((q) => q.content),
      t("reader.outro"),
      t("reader.last")
    ];

    const { modal } = openModal({
      title: book.title,
      sub: t("book.readerSub", { author: book.author }),
      body: `
        <div class="reader-shell">
          <div class="reader-page" id="reader-page">
            <span class="sel-hint">${t("reader.hint")}</span>
            ${paras.map((p) => `<p>${esc(p)}</p>`).join("")}
          </div>
          <div class="modal-foot" style="padding-top:16px">
            <button class="btn btn-ghost" data-close="1">${t("common.close")}</button>
            <button class="btn btn-primary" id="save-selection" disabled>${t("reader.save")}</button>
          </div>
        </div>`
    });

    const page = $("#reader-page", modal);
    const saveBtn = $("#save-selection", modal);
    let selected = "";

    const readSelection = () => {
      const sel = window.getSelection();
      const text = sel ? sel.toString().trim() : "";
      if (text.length > 12 && page.contains(sel.anchorNode)) {
        selected = text;
        saveBtn.disabled = false;
      } else if (!text) {
        saveBtn.disabled = true;
      }
    };
    page.addEventListener("mouseup", readSelection);
    page.addEventListener("keyup", readSelection);

    saveBtn.addEventListener("click", () => {
      const text = selected || "";
      closeModal();
      openQuoteForm({ bookId, content: text });
    });
  }

  /* ---------------------------------------------------------
     random discovery
     --------------------------------------------------------- */
  function openRandomQuote() {
    if (!state.quotes.length) {
      if (!authed) {
        openAuthModal("signup");
        return;
      }
      toast(t("toast.addQuoteFirst"));
      return;
    }
    if (!authed) {
      openAuthModal("signup");
      return;
    }
    const q = state.quotes[Math.floor(Math.random() * state.quotes.length)];
    state.featuredId = q.id;
    const book = getBook(q.bookId) || {};
    const { modal } = openModal({
      title: t("random.title"),
      sub: t("random.sub"),
      body: `
        <blockquote style="font-family:var(--font-serif);font-size:21px;line-height:1.5;margin:8px 0 14px">${esc(q.content)}</blockquote>
        <div style="font-size:12.5px;color:var(--muted)">${esc(book.author || "")} · <em style="font-family:var(--font-serif)">${esc(book.title || "")}</em>${q.page != null ? " · " + t("common.page") + " " + q.page : ""} · ${t("quote.badge", { n: pad(q.quoteNo) })}</div>
        <div class="modal-foot">
          <button class="btn btn-ghost" data-close="1">${t("common.notNow")}</button>
          <button class="btn btn-primary" data-quote-open="${q.id}">${t("quote.open")}</button>
        </div>`
    });
    modal.addEventListener("click", (e) => {
      const open = e.target.closest("[data-quote-open]");
      if (open) {
        e.preventDefault();
        closeModal();
        openQuoteModal(open.getAttribute("data-quote-open"));
      }
    });
  }

  /* ---------------------------------------------------------
     delegated actions
     --------------------------------------------------------- */
  document.addEventListener("click", (e) => {
    const auth = e.target.closest("[data-auth]");
    if (auth) {
      e.preventDefault();
      openAuthModal(auth.getAttribute("data-auth"));
      return;
    }

    if (e.target.closest("#theme-toggle") || e.target.closest("#theme-toggle-2")) {
      toggleTheme();
      return;
    }

    const langBtn = e.target.closest("[data-lang]");
    if (langBtn) {
      e.preventDefault();
      setLang(langBtn.getAttribute("data-lang"));
      return;
    }

    if (e.target.closest("#menu-btn")) {
      $("#app").classList.toggle("nav-open");
      return;
    }
    if (e.target.closest("#scrim")) {
      $("#app").classList.remove("nav-open");
      return;
    }
    if (e.target.closest("#signout")) {
      signOut();
      return;
    }

    const quoteOpen = e.target.closest("[data-quote-open]");
    if (quoteOpen) {
      e.preventDefault();
      openQuoteModal(quoteOpen.getAttribute("data-quote-open"));
      return;
    }
    const quoteEdit = e.target.closest("[data-quote-edit]");
    if (quoteEdit) {
      e.preventDefault();
      openQuoteForm({ quoteId: quoteEdit.getAttribute("data-quote-edit") });
      return;
    }

    const actEl = e.target.closest("[data-act]");
    if (!actEl) return;
    const act = actEl.getAttribute("data-act");

    if (act === "goto") {
      e.preventDefault();
      location.hash = actEl.getAttribute("data-href");
      return;
    }
    if (act === "random-quote") {
      e.preventDefault();
      openRandomQuote();
      return;
    }
    if (act === "add-book") {
      e.preventDefault();
      openBookForm();
      return;
    }
    if (act === "edit-book") {
      e.preventDefault();
      openBookForm(actEl.getAttribute("data-book"));
      return;
    }
    if (act === "add-quote") {
      e.preventDefault();
      if (!state.books.length) {
        toast(t("bf.addBookFirst"));
        openBookForm();
        return;
      }
      openQuoteForm({ bookId: actEl.getAttribute("data-book") || undefined });
      return;
    }
    if (act === "open-reader") {
      e.preventDefault();
      openReader(actEl.getAttribute("data-book"));
      return;
    }
    if (act === "reset-order") {
      e.preventDefault();
      const b = actEl.getAttribute("data-book");
      delete state.orders[b];
      saveState();
      toast(t("toast.resetOrder"));
      render();
      return;
    }
    if (act === "filter-tag") {
      e.preventDefault();
      state.tagFilter = actEl.getAttribute("data-tag") || null;
      if (parseRoute() !== "/quotes") location.hash = "#/quotes";
      else render();
      return;
    }
    if (act === "select-conn") {
      e.preventDefault();
      const c = state.connections.find((x) => x.id === actEl.getAttribute("data-conn"));
      if (!c) return;
      selectedNode = c.a;
      paintGraph();
      paintInspector(c.a);
      const target = window.innerWidth < 821 ? $("#inspector") : $(".graph-wrap");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (act === "flag-conn") {
      e.preventDefault();
      e.stopPropagation();
      const id = actEl.getAttribute("data-conn");
      if (state.flagged.includes(id)) {
        state.flagged = state.flagged.filter((x) => x !== id);
        toast(t("conn.flagOff"));
      } else {
        state.flagged.push(id);
        toast(t("conn.flagOn"));
      }
      saveState();
      render();
      return;
    }
  });

  /* ---------------------------------------------------------
     init
     --------------------------------------------------------- */
  function init() {
    loadState();

    let theme = "dark";
    try {
      theme = localStorage.getItem(THEME_KEY) || "dark";
    } catch (e) {}
    document.documentElement.setAttribute("data-theme", theme);

    injectIcons(document);
    applyStaticI18n();
    updateThemeUI();
    updateLanding();
    bindSearch();

    window.addEventListener("hashchange", render);
    render();
  }

  init();
})();

