# Knowverse

**Build your second mind.**

Knowverse is a personal universe of knowledge built from the books you read, the
passages you keep, the interpretations you write, and the connections between them.
It is not a book tracker and not a quote dump — it is a quiet place to preserve what
you understood and to find it again later.

> Core loop: **Read → Capture → Understand → Rediscover.**

---

## Status

**Interactive front-end prototype.** Everything runs client-side with illustrative
sample data. There is no backend, no real authentication, no Google Drive access,
no production reader, and no AI service.

The confirmed technology direction for the real product is **Next.js + Supabase**
(PostgreSQL, Auth, RLS) with full book files stored in each user's own Google Drive.
This prototype exists to settle the visual and interaction direction before that
implementation starts.

- Concept: [`knowverse-concept-v0.2.2.md`](knowverse-concept-v0.2.2.md)
- Design direction: [`knowverse-design-v0.2.1.md`](knowverse-design-v0.2.1.md)
- Conversation handoff: [`knowverse-conversation-summary-v0.2.1.md`](knowverse-conversation-summary-v0.2.1.md)
- Build log: [`PROGRESS.md`](PROGRESS.md)

---

## Web app (Next.js + Supabase)

A real application scaffold lives in [`web/`](web/). It implements the confirmed
technology direction: **Next.js (App Router) + Supabase** (PostgreSQL, Auth, RLS),
with the same design system as the prototype.

What the foundation already includes:

- **Auth:** email + password, email magic link, and Google OAuth (`@supabase/ssr`,
  server-side session refresh via middleware). Sign-out supported.
- **Schema + RLS:** `profiles`, `books`, `quotes`, `tags`, `quote_tags`, `connections`
  in [`web/supabase/migrations/20261109000000_init.sql`](web/supabase/migrations/20261109000000_init.sql).
  Every table has Row Level Security; users can only read and write their own rows.
- **Quote numbering:** an immutable save-order number per book (`quote_no`) is assigned
  by a trigger; display order (`display_order`) is separate and never changes the number.
- **Books:** list, create, edit, delete; metadata-only records.
- **Quotes:** create, edit, delete, manual reorder (move up/down) and reset to
  page order.
- **Tags:** create and reuse across quotes; quotes filter by tag.
- **Connections:** stored suggestions with flag/unflag.
- **Assistant (stub):** keyword retrieval over your own quotes with citations; no AI
  provider is connected yet.
- **Search:** topbar search plus `/api/search` (non-AI, over your own records).
- **Bilingual UI:** English and Indonesian, cookie-based (`kv_lang`), reusing the same
  dictionaries as the prototype.

### Run the web app

```bash
cd web
cp .env.example .env.local   # fill in your Supabase URL + publishable/anon key
npm install
npm run dev                  # http://localhost:3000
```

Apply the schema to your Supabase project with the SQL editor (paste the migration) or
the Supabase CLI (`supabase db push`). Enable Google as an auth provider in the
Supabase dashboard if you want the Google button to work; email/password and magic
links work without it.

Not implemented yet: Google Drive file storage, the real reader, and a grounded AI
answer pipeline.

---

## Features in this prototype

### Landing
- Public landing page with a central quotation, short explanation, and
  `Sign in` / `Create account`.
- After signing in (simulated), the landing page shows `Go to Dashboard`.

### Dashboard / Discovery
- Short hero (“Rediscover what you know.”), collection stats, and a featured quote.
- Hybrid discovery entry points kept intentionally calm: intelligent, random, guided.
- “Quietly forgotten” list of older saved passages.
- Random rediscovery modal.

### My Books
- Grid of books with editorial covers.
- Add a book as **Metadata Only** or **Full Book Upload** (simulated file drop).
- Simulated ISBN metadata lookup, fully editable before saving.
- Book detail page with metadata, quote list, and reader access when a file is linked.

### Quotes
- Capture a quote with book, page, explanation, tags, and visibility.
- Automatic, immutable quote numbers in save order (`Quote #01`, `Quote #02`, …).
- Default page-number ordering, plus **drag-and-drop custom order** that persists
  across reloads. A quote's number never changes when the display order changes.
- `Reset to page order` restores the default sort.
- Quote detail and edit modals; deletion keeps numbers from being reused.

### Reader (prototype)
- Simulated PDF/EPUB reader modal for books with a linked file.
- Select any passage to save it directly as a Quote (prefilled).

### Tags
- Create tags manually; reuse across books.
- Tag cards show quote counts and relative usage.
- Click a tag to filter the Quotes view.

### Connections
- Interactive SVG graph of saved quotes with draggable nodes.
- Click a node to inspect the quote, book, page, explanation, and tags.
- Each edge explains why two ideas were linked; inaccurate links can be flagged.
- Suggested connection list synced with the graph.

### AI Assistant
- Separate from global search; conversational interface.
- Answers are grounded in sample saved quotes and always show book/page citations.
- Explicit “Grounded in your records” labelling; no invented sources.

### Search and appearance
- Non-AI global search across books, quotes, pages, tags, and explanations
  (`/` focuses the search field).
- Dark cosmic and light ivory themes with identical layout, persisted in storage.
- Bilingual interface: **English** (primary) and **Indonesian**, switchable from the
  landing page and the sidebar. The choice follows the browser language on first
  visit and is then remembered. Quotes, book titles/authors, and tag names stay in
  their original language; sample descriptions, explanations, connection reasons,
  and assistant replies are localized.
- Responsive layout with an off-canvas sidebar on narrow screens.

---

## Run locally

No build step or dependencies.

```bash
# from the project root
python -m http.server 4173
```

Open <http://localhost:4173>.

Any static file server works (`npx serve`, VS Code Live Server, etc.). Opening
`index.html` directly as a `file://` URL is not recommended because hash routing and
fonts behave more reliably over HTTP.

### Prototype controls

- Sign in uses a simulated Google flow — no real account is created.
- Sample data lives in `js/data.js`; interface strings live in `js/i18n.js`.
- Changes (added books/quotes, custom order, flags, theme, language, sign-in state) are saved in
  `localStorage`. To reset the prototype:

```js
localStorage.removeItem("kv_proto_v1");
localStorage.removeItem("kv_auth_v1");
localStorage.removeItem("kv_theme_v1");
localStorage.removeItem("kv_lang_v1");
location.reload();
```

---

## Project structure

```text
KNOWVERSE/
├── index.html                 # Prototype landing + app shell
├── css/                       # Prototype design system
├── js/                        # Prototype logic, i18n, sample data
├── web/                       # Next.js + Supabase application
│   ├── app/                   # App Router pages, actions, API routes
│   ├── components/            # UI components
│   ├── lib/                   # Supabase clients, i18n, queries, icons
│   └── supabase/migrations/   # SQL schema + RLS
├── knowverse-concept-v0.2.2.md
├── knowverse-design-v0.2.1.md
├── knowverse-conversation-summary-v0.2.1.md
├── PROGRESS.md
└── README.md
```

---

## Design direction

- Cosmic editorial: deep charcoal and muted purple in dark mode; ivory and soft
  white in light mode.
- **Plus Jakarta Sans** for interface text; **Source Serif 4** for quotes and
  longer reading.
- Restrained glow, hairline borders, generous spacing — calm rather than busy.
- Same layout and component hierarchy across themes.

---

## What this prototype is not

- Not connected to Supabase, Google Sign-in, Google Drive, or any AI provider.
- Not a production data model, migration, or RLS design.
- Not proof of reader fidelity (PDF/EPUB source-location handling is simulated).
- Sample counts, quotes, and assistant answers are illustrative only.

The product principle stays: *Knowverse is not about how many features it has. It is
about how meaningfully users can preserve and rediscover what they have learned.*

---

## Ringkasan Bahasa Indonesia

**Knowverse — “Build your second mind.”**

Knowverse adalah ruang pribadi untuk menyimpan kutipan bermakna dari buku, menulis
interpretasi sendiri, dan menemukannya kembali saat dibutuhkan. Alurnya sederhana:
**Baca → Simpan → Pahami → Temukan kembali.**

Repo ini berisi **prototype front-end interaktif** (HTML/CSS/JS, tanpa build step)
dengan data contoh. Belum terhubung ke Supabase, Google Drive, maupun layanan AI.

Fitur yang sudah ada di prototype:

- Landing page publik (Sign in / Create account; setelah masuk menjadi Go to Dashboard).
- Dashboard dengan featured quote, statistik, dan Discovery yang tenang
  (intelligent, random, guided).
- My Books: tambah buku **Metadata Only** atau **Full Book Upload**, lookup ISBN
  simulasi, halaman detail buku.
- Quotes: penomoran otomatis tetap (`Quote #01`, `Quote #02`, …), urutan default
  berdasarkan halaman, **drag-and-drop urutan manual yang tersimpan**, reset ke
  urutan halaman.
- Reader simulasi: seleksi teks lalu simpan langsung sebagai Quote.
- Tags manual yang bisa dipakai lintas buku.
- Connections: graph interaktif (node bisa digeser), inspeksi kutipan, alasan
  hubungan, dan flag untuk koneksi yang tidak akurat.
- AI Assistant: jawaban berbasis kutipan tersimpan, selalu menampilkan sumber
  buku/halaman.
- Global search non-AI, mode gelap/terang, dan layout responsif.
- Antarmuka **dwibahasa (Inggris dan Indonesia)** yang bisa diganti dari landing page
  atau sidebar. Bahasa mengikuti pengaturan browser saat pertama dibuka, lalu diingat.
  Kutipan, judul/penulis buku, dan nama tag tetap dalam bahasa aslinya; deskripsi buku,
  interpretasi, alasan koneksi, dan jawaban asisten contoh ikut diterjemahkan.

**Menjalankan:**

```bash
python -m http.server 4173
```

Lalu buka <http://localhost:4173>. Data contoh ada di `js/data.js`, teks antarmuka di
`js/i18n.js`. Perubahan prototype tersimpan di `localStorage` (kunci `kv_proto_v1`,
`kv_auth_v1`, `kv_theme_v1`, `kv_lang_v1`) dan bisa dihapus untuk mengulang dari awal.

### Aplikasi web (Next.js + Supabase)

Aplikasi nyata ada di folder [`web/`](web/) dan memakai arah teknologi yang sudah
dikonfirmasi: **Next.js (App Router) + Supabase** (PostgreSQL, Auth, RLS), dengan
design system yang sama seperti prototype.

Yang sudah ada di fondasi ini:

- **Auth:** email + kata sandi, tautan ajaib email, dan Google OAuth (sesi
  di-refresh di server lewat middleware), plus sign out.
- **Schema + RLS:** tabel `profiles`, `books`, `quotes`, `tags`, `quote_tags`,
  `connections` pada
  [`web/supabase/migrations/20261109000000_init.sql`](web/supabase/migrations/20261109000000_init.sql).
  Semua tabel ber-Row Level Security; pengguna hanya bisa mengakses barisnya sendiri.
- **Penomoran kutipan:** nomor urut simpan per buku (`quote_no`) bersifat tetap dan
  diisi trigger; urutan tampilan (`display_order`) terpisah dan tidak mengubah nomor.
- **Buku:** daftar, tambah, ubah, hapus; boleh metadata saja.
- **Kutipan:** tambah, ubah, hapus, atur ulang urutan (naik/turun) dan reset ke
  urutan halaman.
- **Tag:** dibuat manual, dipakai lintas buku, dan memfilter halaman Kutipan.
- **Koneksi:** daftar saran tersimpan dengan tanda/lepas tanda.
- **Asisten (stub):** pengambilan berbasis kata kunci dari kutipanmu sendiri beserta
  sitasi; belum ada penyedia AI.
- **Pencarian:** search di topbar dan `/api/search` (non-AI, hanya catatanmu).
- **Antarmuka dwibahasa:** Inggris dan Indonesia berbasis cookie (`kv_lang`), memakai
  kamus yang sama dengan prototype.

**Menjalankan aplikasi web:**

```bash
cd web
cp .env.example .env.local   # isi URL Supabase dan publishable/anon key
npm install
npm run dev                  # http://localhost:3000
```

Terapkan schema ke proyek Supabase lewat SQL editor (tempel migrasi) atau Supabase CLI
(`supabase db push`). Aktifkan provider Google di dashboard Supabase bila ingin tombol
Google berfungsi; email/kata sandi dan tautan ajaib tetap bisa dipakai tanpa itu.

Belum dikerjakan: penyimpanan file Google Drive, reader nyata, dan pipeline jawaban AI
yang benar-benar grounded.
