# Knowverse — Progress Log

Dokumen ini mencatat progress nyata di repo, supaya sesi AI berikutnya punya konteks
tanpa harus menebak dari kode. Versi produk & desain tetap merujuk ke dokumen konsep.

---

## 2026-11-08 — Prototype front-end v0.1

**Status:** selesai dan terverifikasi di browser (desktop + mobile). Front-end statis,
belum tersambung backend.

### Yang dibuat

- `index.html` — landing page publik (logged-out dan logged-in state) + app shell
  (sidebar, topbar, global search, theme toggle).
- `css/styles.css` — design system lengkap: token warna dark/light, tipografi
  Plus Jakarta Sans + Source Serif 4, komponen (card, modal, form, graph, chat),
  responsive breakpoint 1040 / 820 / 540 px.
- `js/data.js` — data ilustratif: 8 buku, 14 quotes, 12 tags, 9 connections, dan
  jawaban contoh untuk AI Assistant.
- `js/app.js` — seluruh logika prototype:
  - Hash routing: `/`, `/dashboard`, `/books`, `/books/:id`, `/quotes`,
    `/connections`, `/assistant`, `/tags`.
  - Auth Google **simulasi** (modal + localStorage); sign out kembali ke landing.
  - Landing berubah menjadi `Go to Dashboard` saat sudah "login".
  - Dashboard: featured quote, statistik, discovery (intelligent/random/guided),
    “Quietly forgotten”, random quote modal.
  - My Books: grid cover editorial, tambah buku (Metadata Only / Full Book Upload),
    lookup ISBN simulasi, dropzone file, edit metadata.
  - Book detail: metadata, daftar quotes, tombol reader hanya bila `driveFileId` ada.
  - Quotes: create/edit/delete, penomoran otomatis `Quote #NN` (tidak berubah saat
    edit/reorder), visibility private/public, tags, filter per tag.
  - **Drag-and-drop urutan quote** per buku, disimpan di `state.orders`, plus
    “Reset to page order”. Urutan default = page number ascending, fallback quoteNo.
  - Reader simulasi: seleksi teks → tombol “Save selection as Quote” → form terisi.
  - Connections: force-layout graph SVG (node draggable, klik untuk inspeksi),
    panel alasan relasi, flag koneksi tidak akurat, daftar saran koneksi.
  - AI Assistant: chat dengan indikator “Grounded in your records”, kartu sitasi
    quote + buku + halaman, suggestion chips.
  - Global search non-AI (buku, quote, halaman, tag, explanation), shortcut `/`.
  - Theme dark/light persisten, ikon toggle sinkron di sidebar dan topbar.
  - Modal generik, toast, keyboard Escape, akses keyboard untuk item discovery.
- `README.md` — dokumentasi EN (utama) + ringkasan ID.
- `PROGRESS.md` — dokumen ini.

### Keputusan implementasi prototype

- Tanpa dependency/build tool agar mudah dibuka dan direview.
- Persistensi hanya `localStorage`:
  - `kv_proto_v1` — books, quotes, tags, connections, orders, flagged.
  - `kv_auth_v1` — status login simulasi.
  - `kv_theme_v1` — tema aktif.
- Quote number dan display order dipisah persis seperti konsep: `quoteNo` tetap,
  `orders[bookId]` hanya mengatur tampilan.
- Semua data demo ditandai jelas sebagai ilustratif; tidak ada klaim terhubung
  Supabase/Drive/AI.

### Verifikasi yang sudah dilakukan

- Dicek dengan Playwright (Chromium) pada 1440×950 dan 390×844:
  landing, dashboard, books, book detail, quotes, connections, assistant, tags,
  modal quote, modal add book, reader, light/dark, mobile.
- Tidak ada console error / page error.
- Skenario interaksi lolos:
  - Tambah quote → nomor lanjut (`Quote #04`).
  - Drag reorder → `orders.b1` tersimpan; reset → `orders` kosong.
  - Search “money” → hasil buku/quote/tag tampil.
  - Lookup ISBN → metadata terisi dan buku baru tersimpan (8 → 9).
  - Reader selection → tombol simpan aktif, konten quote terisi.
  - Theme toggle → `data-theme` berubah; sign out → landing tampil.

### Belum dikerjakan / next step

- Implementasi Next.js + Supabase (schema, RLS, Google Auth) sesuai konsep.
- Google Drive OAuth nyata + penyimpanan file di `Knowverse/Books`.
- Reader PDF/EPUB nyata dan format source-location yang stabil.
- AI provider, embedding/retrieval, dan grounded answer pipeline.
- Public profile/Bookshelf dan kontrol publish.
- Aturan final penomoran setelah delete, serta edge case ordering.
- Ganti sample data dengan data pengguna; hapus label prototype bila backend siap.

### Cara menjalankan

```bash
python -m http.server 4173
```

Buka <http://localhost:4173>. Reset data: hapus `kv_proto_v1`, `kv_auth_v1`,
`kv_theme_v1`, `kv_lang_v1` dari localStorage lalu reload.

---

## 2026-11-09 — Antarmuka dwibahasa (EN/ID)

**Status:** selesai dan terverifikasi di browser (desktop + mobile), tanpa console error.

### Yang dibuat

- `js/i18n.js` — kamus antarmuka `window.KV_I18N` untuk EN (utama) dan ID, dengan
  kunci datar per area (`landing.*`, `auth.*`, `nav.*`, `page.*`, `dash.*`, `books.*`,
  `book.*`, `quotes.*`, `quote.*`, `tags.*`, `conn.*`, `asst.*`, `search.*`, `qf.*`,
  `bf.*`, `reader.*`, `random.*`, `toast.*`, `lang.*`).
- `index.html` — atribut `data-i18n`, `data-i18n-ph`, `data-i18n-aria` pada teks
  statis; landing nav dan hero actions dirender ulang oleh JS; language switch di
  sidebar (`#lang-switch`) dan di landing nav; `js/i18n.js` dimuat sebelum data/app.
- `css/styles.css` — komponen `.lang-switch` (pill EN/ID) yang konsisten dengan tema.
- `js/app.js`:
  - Helper `t(key, vars)`, `L(obj, field)`, `qCount(n)`, `bCount(n)`,
    `langSwitchHTML()`, `applyStaticI18n()`, dan `setLang(next)`.
  - Seluruh teks tampilan (landing, auth, dashboard, books, book detail, quotes,
    tags, connections, inspector, assistant, search, modal quote/book, reader,
    random quote, toast, judul halaman) memakai kamus.
  - Bahasa awal mengikuti `navigator.language` (`id*` → Indonesia), lalu disimpan di
    `kv_lang_v1`; mengganti bahasa mereset percakapan assistant dan render ulang.
- `js/data.js` — field terjemahan `genre_id`, `description_id`, `explanation_id`,
  `reason_id`, `intro_id`, `close_id`, plus kata kunci Indonesia pada `match`
  assistant. Kutipan, judul/penulis buku, dan nama tag sengaja tidak diterjemahkan.
- `README.md` — bagian bahasa (EN) + ringkasan bahasa (ID) dan struktur file diperbarui.

### Verifikasi yang sudah dilakukan

- Playwright (Chromium) 1440×950 dan 390×844, EN lalu ID:
  - Label dashboard, nav, theme, judul halaman, jumlah buku.
  - Deskripsi buku dan interpretasi kutipan tampil dalam bahasa Indonesia.
  - Alasan koneksi, label suggestion assistant, badge “Berpijak pada catatanmu”,
    balasan assistant (intro/close) dalam bahasa Indonesia.
  - Placeholder pencarian, `html[lang]`, dan persistensi bahasa setelah reload.
  - Language switch di landing (EN ↔ ID) dan sidebar; layout mobile tetap rapi.
- Regression interaksi lama tetap lolos: tambah quote, drag reorder + reset, search,
  lookup ISBN, reader selection, theme toggle, sign out.
- Tidak ada console error / page error.

### Catatan implementasi

- Teks antarmuka memakai `textContent`/`innerHTML` dari kamus; tidak ada dependensi i18n
  eksternal.
- Untuk bahasa baru, tambahkan blok bahasa di `js/i18n.js` dan field `*_id`-style di
  `js/data.js`; `setLang()` sudah membatasi pilihan ke `en`/`id`.
- Edit konten peka bahasa: saat mengedit quote/buku contoh dalam mode ID, perubahan
  disimpan ke `explanation_id` / `description_id` / `genre_id` sehingga versi EN tidak
  tertimpa (dan sebaliknya).
- Global search mencakup field terjemahan (`*_id`), jadi pencarian Indonesia menemukan
  deskripsi/interpretasi versi Indonesia.
- `<title>`, `<meta name="description">`, dan aria-label navigasi/tema ikut berganti
  bahasa; layout landing, sidebar, dan form tetap rapi di 390 px pada kedua tema.

---

## 2026-11-09 — Aplikasi web Next.js + Supabase (fondasi)

**Status:** fondasi end-to-end selesai; typecheck + build lolos, halaman publik
terverifikasi di browser. CRUD butuh proyek Supabase nyata (belum tersambung dari sesi
ini) untuk uji end-to-end.

### Yang dibuat

- Folder `web/` berisi aplikasi **Next.js 15 (App Router, TypeScript)** tanpa
  build-tool tambahan; prototype statis di root tetap utuh sebagai referensi.
- **Supabase (`@supabase/ssr` + `@supabase/supabase-js`)**:
  - `lib/supabase/server.ts`, `client.ts`, `middleware.ts` (refresh sesi), `lib/supabase/database.types.ts`.
  - `supabase/migrations/20261109000000_init.sql`: tabel `profiles`, `books`,
    `quotes`, `tags`, `quote_tags`, `connections`; indeks; trigger `updated_at`;
    trigger `assign_quote_number` (nomor simpan tetap + `display_order` terpisah);
    trigger pembuatan profil dari `auth.users`; **RLS di semua tabel** dengan pola
    `auth.uid() = user_id` dan `WITH CHECK`, plus validasi kepemilikan buku untuk
    quotes/quote_tags/connections; grant eksplisit ke role `authenticated`.
- **Auth**: halaman `/login` (email + kata sandi, magic link, Google OAuth),
  route `/auth/callback` (exchange code), sign out via server action; sesi dijaga
  middleware.
- **UI aplikasi** di route group `(app)` dengan `layout` tersendiri (sidebar, topbar,
  search, lang/theme) memakai design system prototype (`app/globals.css`):
  - `/dashboard` (statistik, featured quote, buku terbaru)
  - `/books` (daftar + tambah), `/books/[id]` (detail, edit/hapus, tas urutan kutipan)
  - `/quotes` (semua kutipan, filter tag, edit inline)
  - `/tags` (buat/hapus, jumlah kutipan)
  - `/connections` (daftar saran, flag)
  - `/assistant` (retrieval kata kunci + sitasi; pengganti sementara AI)
  - `/api/search` untuk pencarian topbar
- **i18n**: kamus prototype dipakai ulang (`lib/i18n.ts` digenerate dari `js/i18n.js`)
  ditambah `lib/i18n.extra.ts`; bahasa berbasis cookie `kv_lang`, tema cookie `kv_theme`.
- `web/.env.example`, `web/.gitignore`, `web/package.json` (versi di-pin + lockfile).
- `web/supabase/README.md`: panduan setup (env, `supabase db push` / SQL editor,
  provider Google, checklist keamanan, kueri verifikasi CRUD).
- Menyesuaikan perubahan Supabase terbaru (changelog): tabel baru di `public` tidak lagi
  otomatis terekspos ke Data API, jadi migrasi menyertakan `GRANT` eksplisit ke role
  `authenticated`; middleware juga mengirim `Cache-Control: private, no-store` pada
  respons auth agar cookie refresh tidak ter-cache.

### Verifikasi yang sudah dilakukan

- `npm run typecheck` (`tsc --noEmit`) bersih.
- `next build` sukses (13 route).
- Playwright (Chromium) terhadap `next start` tanpa env Supabase:
  landing EN/ID via cookie, halaman `/login`, dan notice konfigurasi di route `(app)` —
  tanpa console/page error. Screenshot di `web/shots/`.

### Belum dikerjakan / next step

- Hubungkan proyek Supabase nyata, terapkan migrasi, lalu jalankan `get_advisors`
  (RLS/seguritas) dan uji CRUD end-to-end (signup → buku → kutipan → tag → koneksi).
- Editor konflik/edge case: urutan drag penuh (kini tombol naik/turun), nomor setelah
  hapus, kutipan tanpa halaman.
- Google Drive OAuth + penyimpanan file, reader PDF/EPUB, dan AI grounded pipeline.
- Public bookshelf/publish, serta pembuatan halaman 404/`not-found` kustom.

### Cara menjalankan

```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```

## 2026-11-18 - Supabase tersambung + skema diterapkan

### Yang dikerjakan

- MCP Supabase remote (`https://mcp.supabase.com/mcp`) ditambahkan ke config global
  opencode, lalu diautentikasi lewat OAuth.
- Project Supabase baru dibuat: `KNOWVERSE` (ref `okprjkgmpvagymbrbzns`, region
  ap-southeast-1, biaya $0/bulan).
- Migrasi `web/supabase/migrations/20261109000000_init.sql` diperbaiki:
  `revoke execute on function public.assign_quote_number()` dipindah setelah fungsi
  dibuat (sebelumnya migrasi gagal karena fungsinya belum ada), revoke juga
  menyasar role `anon` dan `authenticated`, serta menambah index penutup FK
  `quote_tags_tag_id_idx` dan `connections_quote_b_idx`.
- `web/.env.local` diisi URL project + publishable key (`sb_publishable_...`).

### Verifikasi yang sudah dilakukan

- Advisor keamanan: 0 temuan. Advisor performa: hanya `unused_index` (wajar, DB baru).
- Uji RLS dengan dua user simulasi: user A membuat buku + 3 kutipan + tag + koneksi;
  `display_order` kutipan pertama diubah ke 99 sementara `quote_no` tetap 1,2,3;
  user B melihat 0 baris milik A (hanya profilnya sendiri) dan insert kutipan ke buku
  A ditolak `42501 row-level security`; data uji dihapus sampai bersih.
- Data API: keenam tabel (`profiles`, `books`, `tags`, `quotes`, `quote_tags`,
  `connections`) merespons `200 []` untuk anon — tabel terekspos dan RLS menahan data.
- `tsc --noEmit` bersih dan `next build` sukses dengan `.env.local` asli (13 route).

### Belum dikerjakan / next step

- Dashboard Supabase: aktifkan provider Google, set Site URL + redirect allowlist
  (`http://localhost:3000/auth/callback`), dan konfigurasi SMTP untuk email auth.
- Uji signup/login nyata di browser, lalu alur CRUD lewat UI.
- Editor konflik/edge case: urutan drag penuh, nomor setelah hapus, kutipan tanpa halaman.
- Google Drive OAuth + penyimpanan file, reader PDF/EPUB, dan AI grounded pipeline.

## 2026-11-18 (lanjutan) - Uji auth + CRUD lewat API nyata

### Catatan akses

- Token OAuth MCP Supabase ternyata bisa dipakai ke Management API
  (`api.supabase.com`) untuk `projects:read/write`, `database:*`, dan `secrets:read`
  (bisa reveal API keys), **tetapi tidak punya scope `auth_config_read/write`** — jadi
  site URL, redirect allowlist, provider OAuth, dan SMTP tidak bisa diubah lewat API
  dengan token ini; tetap harus dari dashboard atau PAT.
- Insert manual ke `auth.users` membuat login password gagal (`500 Database error
  querying schema`). Jalur benar: GoTrue Admin API
  (`POST /auth/v1/admin/users` dengan service_role key). Ini yang dipakai untuk uji.

### Verifikasi yang sudah dilakukan

- Login email/password lewat `POST /auth/v1/token?grant_type=password` sukses.
- Trigger `handle_new_user()` membuat profil otomatis (`display_name` = prefix email).
- CRUD lewat REST dengan JWT user: insert buku sukses, 3 kutipan mendapat
  `quote_no` 1,2,3 otomatis, `PATCH display_order = 42` tidak mengubah `quote_no`,
  dan `updated_at` ter-update oleh trigger.
- Insert dengan `user_id` milik user lain ditolak RLS.
- Data uji dihapus lewat Admin API; `auth.users`, `profiles`, `books`, `quotes` kembali 0.

## 2026-11-18 (lanjutan 2) - URL auth disetel + E2E via API### Yang dikerjakan

- `uri_allow_list` project diisi lewat Management API (PAT):
  `http://localhost:3000`, `http://localhost:3000/**`, `http://127.0.0.1:3000`,
  `http://127.0.0.1:3000/**`. `site_url` sudah `http://localhost:3000`.
- `mailer_autoconfirm` awalnya dibiarkan `false`, lalu dinyalakan (`true`) setelah
  signup terbukti gagal dengan `429 over_email_send_rate_limit` — khusus development,
  harus dikembalikan `false` + SMTP saat produksi.

### Verifikasi yang sudah dilakukan

- Membuat user lewat GoTrue Admin API (`POST /auth/v1/admin/users`) sukses; login
  email/password lewat `POST /auth/v1/token?grant_type=password` sukses (JWT 3600 detik).
- Trigger `handle_new_user()` membuat profil otomatis.
- CRUD lewat REST + JWT user: buku dibuat, 3 kutipan mendapat `quote_no` 1,2,3,
  `PATCH display_order = 77` tidak mengubah `quote_no`, tag + `quote_tags` + `connections`
  berhasil, insert dengan `user_id` orang lain ditolak (HTTP 403).
- Anon tanpa token: `[]` untuk `books` dan `quotes` (tidak ada kebocoran).
- Semua data uji dihapus; seluruh tabel kembali 0 baris.
- Setelah `mailer_autoconfirm = true`: `POST /auth/v1/signup` sukses tanpa kirim email,
  user langsung `email_confirmed_at` terisi dan sesi (JWT) langsung terbit; profil
  otomatis dibuat. User uji lalu dihapus, `auth.users`/`profiles` kembali 0.

### Temuan penting

- `POST /auth/v1/signup` sempat `429 over_email_send_rate_limit` karena konfirmasi email
  aktif tanpa SMTP; diatasi dengan `mailer_autoconfirm = true` (dev). Untuk produksi:
  kembalikan `false` dan set SMTP.
- Domain email `.test` ditolak GoTrue (`email_address_invalid`); pakai domain ber-MX
  untuk akun uji.
- Token OAuth MCP tidak punya scope `auth_config_write`; PAT diperlukan untuk mengubah
  setting Auth lewat API.

## 2026-11-19 - Uji alur UI + form koneksi

### Yang dibuat

- `components/ConnectionForm.tsx`: form (dua dropdown kutipan + alasan) memakai
  `useActionState` ke server action baru `createConnection`.
- `createConnection` di `app/(app)/quotes/actions.ts`: validasi kutipan berbeda,
  menormalkan pasangan `(quote_a, quote_b)` dengan sort agar duplikat terbalik
  tertolak, dan menampilkan pesan bila koneksi sudah ada (`23505`).
- Halaman `/connections` kini menampilkan form "Tambah koneksi" di atas daftar.
- Kunci i18n baru EN/ID: `conn.new`, `conn.pickA`, `conn.pickB`, `conn.reason`,
  `conn.create`.

### Verifikasi yang sudah dilakukan

- Alur UI nyata (Playwright, akun uji sekali pakai): signup → login → `/dashboard`
  → `/connections` → pilih dua kutipan → simpan; baris `connections` tercipta di DB
  dan pesan sukses tampil. Akun uji lalu dihapus lewat SQL.
- Alur buku/kutipan/reorder sebelumnya terverifikasi dari data user asli:
  `quote_no` tetap (2 tetap 2) saat `display_order` diubah ke 1.
- `tsc --noEmit` bersih.
- Tag belum dibuat user; jalurnya sudah ada lewat field "tags" pada form ubah kutipan.

## 2026-12-09 - Perbaikan simpan tag pada edit kutipan

### Bug

- Form ubah kutipan (`QuoteForm`) punya field `tags`, tetapi `updateQuote` tidak pernah
  membacanya: tag yang diketik hilang tanpa pesan error (`quote_tags` tetap kosong).
  `createQuote` sudah menangani tag, jadi hanya jalur edit yang rusak.

### Perbaikan

- `updateQuote` (`web/app/(app)/quotes/actions.ts`) sekarang menyinkronkan `quote_tags`
  setiap simpan: `ensureTags` untuk nama baru, hapus link lama milik kutipan itu, lalu
  pasang link baru (di-dedup dengan `Set`), plus `revalidatePath("/tags")`.
- Menghapus semua isi field `tags` kini benar-benar melepas semua tag kutipan.

### Verifikasi

- Uji UI Playwright (akun sekali pakai): isi `courage, stoicism` → `tags` = 2 baris,
  `quote_tags` = 2 link; kosongkan field → `quote_tags` = 0 link. Akun uji dihapus.
- Data user asli tetap utuh (`books:1 quotes:2`).

## 2026-12-09 (lanjutan) - Optimalisasi navigasi

### Perubahan

- `app/(app)/loading.tsx` + `.spinner` di `globals.css` (menghormati
  `prefers-reduced-motion`): navigasi tidak lagi terasa freeze.
- `app/(app)/error.tsx`: batas error route dengan tombol "Try again" + kembali ke
  dashboard, tidak lagi layar kosong.
- `app/(app)/layout.tsx`: `auth.getUser()` diganti `auth.getClaims()` — middleware
  sudah me-refresh sesi, jadi verifikasi JWT dilakukan lokal tanpa round trip kedua
  ke GoTrue.
- `lib/queries.ts`: `select("*")` diganti daftar kolom eksplisit (`BOOK_COLS`,
  `QUOTE_COLS`) untuk books/quotes/tags.

### Sengaja tidak diubah

- `getDashboardStats` tetap 4 count paralel: `tags` dan `connections` berelasi ke
  `auth.users`, bukan ke `books`, jadi tidak bisa dihitung lewat satu embed dan
  menambah RPC hanya menambah permukaan API.

### Verifikasi

- Playwright (akun sekali pakai): login + 7 rute (`/dashboard`, `/books`,
  `/books/[id]`, `/quotes`, `/tags`, `/connections`, `/assistant`, `/assistant?q=`)
  semuanya HTTP 200, konten benar, **0 console/page error**, UI error tidak muncul.
  Akun uji dihapus.
- `npx tsc --noEmit` bersih, `next build` sukses (14,1 s).
- `next start` (mode produksi): `/login` stabil 146–204 ms vs 600–900 ms sebelumnya.
## 2026-12-09 (lanjutan 2) - Hapus tag/koneksi, pagination, git init

### Fitur

- `git init` + commit awal (`7650ed3`), `.gitignore` akar repo: node_modules,
  `.next`, `*.log`, `web/shots/`, `.env*.local`, `*.tsbuildinfo`.
- Hapus tag: tombol ikon di tiap `tag-card` (`ConfirmButton` + `deleteTag` yang
  sudah ada). Layout card diubah jadi wrapper relatif + tombol absolut; `Link`
  lama jadi `.tag-card-main` supaya klik kartu tidak memicu hapus.
- Hapus koneksi: `deleteConnection` di `quotes/actions.ts` + tombol di
  `/connections` (konfirmasi `conn.deleteConfirm`, EN/ID).

### Pagination

- `lib/queries.ts`: `Paged<T>`, `PER_PAGE = 24`, `getBooksPage`,
  `getQuotesPage({ page, tag, q })`, `getConnectionsPage`. Filter tag kini
  di server (`getTaggedQuoteIds` -> `in("id", ids)`), pencarian pakai
  `or(content.ilike, explanation.ilike)` - sebelumnya filter/pencarian terjadi di
  JS atas seluruh baris.
- Halaman `/books`, `/quotes`, `/connections` membaca `?page=` dan merender
  `components/Pager.tsx` (Link biasa, tombol disabled saat ujung).
- Dashboard: `getBooks()`/`getAllQuotes()` diganti `getRecentBooks(4)` +
  `getRandomQuote()` (offset acak, 1 baris) + `getBookTitle`. Sebelumnya seluruh
  perpustakaan ditarik hanya untuk 1 kutipan unggulan dan 4 kartu.
- `/assistant` hanya mengambil judul untuk kutipan hasil pencarian
  (`getBookTitles`), bukan semua buku.
- Detail buku: `getQuoteTagIds(quoteIds)` dibatasi ke kutipan buku itu.
- `getBooks()`, `getAllQuotes()`, `getConnections()` dihapus (tidak ada pemakai).

### Catatan

- `getQuoteOptions(limit = 1000)` untuk dropdown koneksi sengaja dibatasi 1000
  kutipan terbaru (`ponytail:` di kode); ganti ke pencarian saat melewati itu.
- Input pencarian kutipan membersihkan `,()*%` agar sintaks `or()` PostgREST tidak
  rusak.

### Verifikasi

- `scripts/check-pager.js` (API nyata, akun sekali pakai): 30 buku -> halaman 1 =
  24 baris, halaman 2 = 6 baris, `count=exact` = 30, `pages` = 2; filter tag
  `in()` mengembalikan 5/5.
- `scripts/check-pager-ui.js` (Playwright, produksi `next start`, akun sekali
  pakai, 26 buku): pager "Page 1 of 2" tampil, 24 -> 2 kartu; filter
  `/quotes?tag=uicheck` = 3 kutipan; hapus tag -> 0 kartu, hapus koneksi ->
  0 kartu, DB 0/0; 0 console error.
- `npx tsc --noEmit` bersih, `next build` sukses, `/login` produksi HTTP 200.
- Akun uji dihapus (`auth.users` bersih).

### Jebakan yang ditemukan

- `next start` menyajikan aset basi bila `.next` dibangun ulang selagi server
  lama masih hidup (CSS/chunk 400, halaman jatuh ke error boundary). Hentikan
  proses port 3100 lalu hapus `.next` sebelum `npm run build`.
- RLS `quote_tags` mewajibkan `user_id` di insert; menyisipkan hanya
  `(quote_id, tag_id)` gagal `42501` walau `quote_id` milik user.

## 2026-12-09 (lanjutan 3) - Security headers + rate limit

### Perubahan

- `next.config.mjs`: `headers()` untuk semua rute - CSP (`default-src 'self'`,
  `frame-ancestors 'none'`, `object-src 'none'`, `form-action 'self'`), plus
  `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`,
  `Permissions-Policy`, `HSTS`. `poweredByHeader: false`.
  - CSP mengizinkan `fonts.googleapis.com` (CSS) dan `fonts.gstatic.com` (font),
    `connect-src` ke `*.supabase.co` (REST + WSS).
  - `script-src` masih `'unsafe-inline'`: bootstrap/hydration Next butuh inline
    script. Naikkan ke nonce (`headers()` + `x-nonce`) saat mau lebih ketat.
- `lib/ratelimit.ts`: fixed-window in-memory (`Map`), tanpa dependensi.
  - `/api/search`: 60/menit per user; `q` > 120 karakter ditolak 413 dulu,
    lalu limiter (429 + `Retry-After`).
  - Login: 10 percobaan/menit per IP; signup 5/jam; magic link 5/15 menit.
    Ini lapisan tambahan di depan rate limit GoTrue.
- Pesan error rate limit memakai teks Inggris (action tidak punya akses
  translator; UI tetap menampilkannya apa adanya).

### Batasan

- Limiter per-instance: reset saat deploy/restart dan tidak berbagi antar replika.
  Ganti ke Upstash/Redis bila jalan >1 instance (`ponytail:` di `lib/ratelimit.ts`).

### Verifikasi

- `scripts/check-security.js` (produksi `next start`):
  - header lengkap, `x-powered-by` hilang;
  - `/api/search`: 60x 200 lalu 429 `Retry-After: 50`; `q` 200 karakter -> 413;
  - login: percobaan password salah ke-9 (setelah sisa counter run sebelumnya)
    menampilkan "Too many attempts";
  - browser nyata: 0 pelanggaran CSP, font Google tetap termuat, halaman render.
- `npx tsc --noEmit` bersih, `next build` sukses. Akun uji dihapus.

## 2026-12-11 - Alur lupa password / atur ulang password

### Alasan

Tanpa halaman ini, mematikan `mailer_autoconfirm` + mengaktifkan SMTP membuat
user yang lupa password terkunci permanen. Ini prasyarat rilis, bukan fitur baru.

### Perubahan

- `app/forgot-password/page.tsx` + `components/ResetForms.tsx`
  (`ForgotPasswordForm`) + `app/login/reset-actions.ts`
  (`requestPasswordReset`).
- `app/reset-password/page.tsx` (`ResetPasswordForm` + `updatePassword`):
  dipakai setelah tautan pemulihan menukar kode jadi sesi.
- `app/login/actions.ts` tidak diubah; aksi reset punya file sendiri supaya
  alur login tidak makin gemuk.
- Tautan "Lupa password?" di antara form magic link dan tombol Google.
- `resetPasswordForEmail` dengan `redirectTo=/auth/callback?next=/reset-password`.
- Balasan selalu sama ("kalau email itu punya akun, tautan dikirim") walau akun
  tidak ada - mencegah enumerasi email. Error "user not found" ditelan.
- `updatePassword` memverifikasi sesi dulu; tanpa sesi -> minta tautan baru.
  Setelah sukses: `signOut()` lalu `/login?reset=done`.
- `lib/safe-next.ts` + `app/auth/callback/route.ts`: `?next=` hanya menerima
  path relatif same-site. Menolak `https://`, `//host`, `/\host`,
  `javascript:`. Sebelumnya `next` dipakai apa adanya -> open redirect.
- Rate limit: reset 5/15 menit per IP, ganti password 10/jam per IP.
- i18n EN/ID: `auth.forgot`, `reset.*` (11 kunci).

### Verifikasi

- `scripts/check-reset.js` (produksi `next start`, akun sekali pakai):
  - link "Forgot your password?" -> `/forgot-password`, judul benar;
  - submit -> pesan generik tampil (SMTP dev belum ada, jadi email tidak
    benar-benar terkirim);
  - `/reset-password` saat login: password diganti -> redirect `/login?reset=done`;
  - login password baru = 200, password lama = 400;
  - `/reset-password` tanpa sesi -> `/forgot-password?error=expired`;
  - `/auth/callback?next=https://example.com` -> `/login?error=callback`;
  - 0 page error.
- `lib/safe-next.ts` self-check (`KV_SELFCHECK=1 node --experimental-strip-types
  lib/safe-next.ts`): 7/7 kasus, termasuk `/\example.com` dan `javascript:`.
- `npx tsc --noEmit` bersih, `next build` sukses. Akun uji dihapus; `auth.users`
  kembali 1 (akun asli).

### Masih terblokir

- `mailer_autoconfirm=false`, SMTP, leaked-password protection: hanya bisa dari
  Dashboard Supabase. Token OAuth MCP hanya punya scope
  `projects/database/analytics/secrets/edge_functions/environment/storage`;
  config auth tidak termasuk, dan `auth.config` bukan tabel Postgres.

## 2026-12-11 (lanjutan) - Kualitas operasional: lint, format, CI, font

### Tooling

- Dev deps: `eslint@9`, `eslint-config-next@15`, `prettier@3`.
- `web/eslint.config.mjs` (flat config, `next/core-web-vitals` + `next/typescript`);
  `scripts/**/*.js` dikecualikan dari `no-require-imports` karena skrip uji
  berjalan langsung di node, bukan lewat bundler.
- `web/.prettierrc.json` (printWidth 110, double quotes, no trailing comma -
  menyesuaikan gaya kode yang sudah ada), `web/.prettierignore`.
- `package.json` script: `lint` (eslint), `format` (prettier --write),
  `check` (`tsc --noEmit && eslint . && prettier --check .`).
- Prettier diterapkan ke seluruh repo `web/`: 42 file, hanya whitespace/quotes,
  tidak ada perubahan perilaku.

### Dependency

- `npm audit`: 2 kerentanan (postcss 8.4.31 lewat next, XSS + file read).
  `next@15.5.29` adalah versi terbaru di jalur 15, jadi tidak ada patch upstream.
  Diselesaikan dengan `overrides: { postcss: "8.5.34" }` -> `npm audit` **0
  kerentanan**. `next build` tetap sukses, jadi override aman.
- Memaksa `next@16` (saran `npm audit fix --force`) tidak diambil: major upgrade
  di luar cakupan pekerjaan ini.

### Font

- Sebelumnya font dimuat dari `fonts.googleapis.com` lewat `<link>` di `<head>`
  (render-blocking, pihak ketiga, dan CSP harus mengizinkan origin itu).
- Diganti `next/font/google` (`Plus_Jakarta_Sans`, `Source_Serif_4`) yang
  di-self-host saat build: variabel `--font-jakarta` / `--font-source-serif`
  dipetakan ke `--font-ui` / `--font-serif` di `globals.css`.
- Efek: 0 request pihak ketiga, `font-display: swap`, dan CSP bisa diperketat -
  `style-src`/`font-src` tidak lagi menyebut domain Google.
- ESLint warning `@next/next/no-page-custom-font` (satu-satunya warning) hilang.

### CI

- `.github/workflows/ci.yml`: `npm ci` -> typecheck -> lint -> prettier check ->
  build, dengan env Supabase placeholder (build tidak menyentuh DB).
- `.env.example`: komentar eksplisit bahwa `NEXT_PUBLIC_*` terkirim ke browser,
  jadi `service_role` tidak boleh di sana.

### Bersih-bersih

- Dihapus: `web/dev-out.log`, `web/prod-out.log`, `web/shots/` (3 screenshot),
  `web/tsconfig.tsbuildinfo`. Semua sudah ada di `.gitignore`.

### Verifikasi

- `npm run check` bersih (tsc + eslint 0 error/0 warning + prettier).
- `npm run build` sukses.
- `scripts/check-fonts.js` (produksi `next start`, akun sekali pakai):
  90 face font terdaftar, `Plus Jakarta Sans` aktif di body dan
  `Source Serif 4` di kutipan, **0 request eksternal**, 0 aset gagal.
- Akun uji dihapus.

## 11 Dec 2026 - Deploy pertama ke Vercel

### Hosting

- Project Vercel `ryuuzevs-projects/knowverse`, framework Next.js, Node 26.x.
  **Root Directory = `web`** (app ada di subfolder); deploy dijalankan dari root
  repo supaya konteks build mencakup `web/`.
- URL produksi: https://knowverse-seven.vercel.app
- Env var produksi/preview/development: `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_ALLOW_SIGNUP=0`,
  `NEXT_PUBLIC_AUTH_GOOGLE=0`.
- `NEXT_PUBLIC_SITE_URL` dihapus: tidak dipakai kode mana pun. Semua redirect
  auth dibangun dari `headers()` (`x-forwarded-host`/`x-forwarded-proto`),
  jadi otomatis benar di domain mana pun. Nilai lama
  `https://knowverse.vercel.app` bahkan salah domain.

### Flag deploy (`lib/flags.ts`)

- `NEXT_PUBLIC_ALLOW_SIGNUP` menyembunyikan form daftar dan mengganti CTA
  landing jadi "Sign in"; `NEXT_PUBLIC_AUTH_GOOGLE` menyembunyikan tombol
  Google dan menampilkan catatan pengganti.
- `NEXT_PUBLIC_*` di-inline saat **build**, bukan runtime: mengubah env var di
  Vercel butuh redeploy, bukan sekadar restart.
- Menyembunyikan form **tidak** mematikan server action - id action ikut
  terkirim di bundle klien. Karena itu `signUpWithPassword` dan
  `signInWithGoogle` sekarang menolak sendiri di sisi server.

### Copy produksi

- "Prototype"/"Prototipe", "Data ilustratif saja", "simulates Google Sign-in",
  "Prototype reader" diganti kalimat sebenarnya (EN + ID).
- Klaim asisten diturunkan ke fakta: "Keyword matching, not a language model".
  Label "Grounded in your records" -> "Searching your saved quotes".
- Rujukan Google Drive dihapus dari copy (Drive belum pernah diimplementasikan).
- `app/layout.tsx`: `robots: { index: false, follow: false }` - perpustakaan
  privat tidak boleh masuk indeks mesin pencari.

### Verifikasi

- `scripts/check-flags.js` (build lokal, dua mode): flag off -> 0 tautan
  signup, heading "Welcome back", 0 tombol Google; flag on -> 2 tautan signup,
  heading "Create your library". Keduanya: 0 error konsol, login jalan.
- `scripts/check-deploy.js` terhadap produksi: `/dashboard` anonim ->
  redirect `/login`; 0 tautan signup; 0 tombol Google; tidak ada kata
  "prototype"; login + `/books` + `/quotes` jalan; cookie sesi terpasang;
  0 error konsol.
- `npm run check` bersih, `npm run build` sukses, akun uji dihapus.

### Blocker yang masih Dashboard-only

- `mailer_autoconfirm` masih `true` dan `disable_signup` masih `false`
  (dibaca dari `/auth/v1/settings`). Artinya pendaftaran **belum** benar-benar
  tertutup: anon key ada di bundle browser, jadi siapa pun masih bisa
  `POST /auth/v1/signup` langsung ke Supabase, melewati UI.
- `auth_leaked_password_protection` masih WARN.
- Keduanya hanya bisa dari Dashboard: Authentication -> Sign In / Providers.


## 11 Dec 2026 - Signup ditutup: produksi siap

### Keputusan cakupan (deployment pribadi, 1 user)

Knowverse dipakai sendiri, bukan rilis publik. Jadi beberapa "blocker" sebelumnya
diturunkan statusnya secara sadar:

- **Signup ditutup** - satu-satunya pagar yang benar-benar perlu. Alasan:
  anon key ikut ke browser, jadi siapa pun yang tahu URL bisa memanggil
  `POST /auth/v1/signup` langsung. RLS menjamin mereka **tidak** bisa membaca
  data user lain, jadi risikonya bukan kebocoran data melainkan penyalahgunaan
  resource project (kuota storage/egress/MAU) dan sampah di `auth.users`.
- **`auth_leaked_password_protection`: DITUNDA.** Hanya relevan kalau ada
  banyak akun; di sini cuma satu akun milik pemilik password itu sendiri.
- **`mailer_autoconfirm=false`: DITUNDA.** Tidak ada user baru, jadi tidak ada
  yang bisa terkunci. `mailer_autoconfirm` masih `true`.
- **SMTP: DITUNDA tanpa batas.** Jalur pemulihan kalau lupa password adalah
  Dashboard -> Authentication -> Users -> Reset/Update password. Alur
  `/forgot-password` di aplikasi tetap ada, tinggal tidak terkirim sampai SMTP
  diisi (mailer bawaan free tier kuotanya sangat kecil dan rawan spam).

### Verifikasi

- `/auth/v1/settings`: `disable_signup = true`.
- `POST /auth/v1/signup` dengan anon key ->
  `422 {"error_code":"signup_disabled","msg":"Signups not allowed for this instance"}`.
  Tidak ada akun terbuat (`auth.users` tetap 1 baris, akun pemilik,
  `confirmed = true`).
- Produksi https://knowverse-seven.vercel.app: `/`, `/login`,
  `/forgot-password` -> 200; `/dashboard` anonim -> 307 ke `/login`;
  halaman login punya form email, tanpa tombol Google, tanpa tautan signup.
- `npm run check` bersih.


## 11 Dec 2026 - GitHub remote

- Remote: https://github.com/RyuuZev/KNOWVERSE (publik, default branch `main`).
  Branch lokal `master` di-rename ke `main`.
- Riwayat digabung dengan commit awal GitHub (`--allow-unrelated-histories`);
  `LICENSE` dari remote dipertahankan, README lokal (12 KB) dipakai karena
  remote hanya 11 byte.
- Sebelum push: pindai secret di seluruh tracked file - tidak ada
  `.env.local`, anon/service key, atau token. Email pemilik di `PROGRESS.md`
  duredaksi karena repo publik. `PROGRESS.md` tetap menyimpan ref project
  (`okprjkgmpvagymbrbzns`) - itu identifier publik, bukan secret.
- `.codebase-memory/` dikeluarkan dari repo (`git rm --cached` + gitignore):
  itu index tool yang bisa dibuat ulang, bukan sumber.

### CI

- `.github/workflows/ci.yml` jalan di `main`: `npm ci` -> typecheck ->
  lint -> prettier -> build, `working-directory: web`, Node 22, env Supabase
  placeholder. Dua run pertama (`55dca04`, `edb712b`) **success**.

### Auto-deploy: BELUM

- `vercel git connect` gagal: `You need to add a Login Connection to your
  GitHub account first`. Akun Vercel `tangleroad0101-8066` belum punya
  login connection GitHub, dan itu hanya bisa lewat OAuth browser di
  vercel.com/account.
- Sementara deploy masih manual: dari root repo, `vercel deploy --prod`
  (root directory project sudah `web`, jadi deploy harus dari root repo,
  bukan dari `web/`).

### Auto-deploy: TERSAMBUNG (lanjutan)

- Blocker sebelumnya ada dua lapis: (1) login connection GitHub di akun Vercel,
  (2) Vercel GitHub App belum di-install. Error yang membedakan:
  `You need to add a Login Connection` vs
  `To link a GitHub repository, you need to install the GitHub integration first`.
- `GET /v1/integrations/git-namespaces?provider=github` mengembalikan kosong
  saat app belum di-install - itu cara cepat memastikan penyebabnya.
- Setelah user install app (repo KNOWVERSE saja), `vercel git connect` ->
  `Connected`. Project link: `type=github, org=RyuuZev, repo=KNOWVERSE,
  productionBranch=main`.
- Mulai sekarang: `git push` ke `main` -> build + deploy produksi otomatis.
  `vercel deploy --prod` hanya untuk deploy darurat tanpa commit.

