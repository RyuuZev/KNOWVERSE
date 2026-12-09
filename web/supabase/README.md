# Supabase setup

The app expects a Supabase project with the schema in
[`migrations/20261109000000_init.sql`](migrations/20261109000000_init.sql).

## 1. Configure env

Copy `web/.env.example` to `web/.env.local` and set:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-or-anon-key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

The publishable/anon key is safe in the browser (`NEXT_PUBLIC_*`). Never put the
`service_role`/secret key in a `NEXT_PUBLIC_` variable.

## 2. Apply the migration

Option A — Supabase CLI:

```bash
cd web
supabase link --project-ref <ref>
supabase db push
```

Option B — Dashboard SQL editor: paste the contents of
`migrations/20261109000000_init.sql` and run it.

Option C — OpenCode: after `/supabase` login and Supabase MCP setup, ask the agent to
apply the migration and run advisors.

## 3. Providers

- Email/password and email magic link work out of the box.
- Google OAuth: enable the Google provider in **Authentication → Providers** and add
  `http://localhost:3000/auth/callback` (and your production URL) to the redirect
  allowlist.
- For magic links and confirmations, add the same URL under **Authentication → URL
  configuration**.

## 4. Security checklist

- [ ] RLS enabled on every table (`profiles`, `books`, `quotes`, `tags`, `quote_tags`,
      `connections`) — see `enable row level security` statements in the migration.
- [ ] Each table exposes only the owner's rows (`auth.uid() = user_id`), with both
      `USING` and `WITH CHECK` on UPDATE.
- [ ] Tables are granted to `authenticated` only (Postgres no longer exposes new
      `public` tables to the Data API automatically).
- [ ] `handle_new_user()` is `security definer` with `set search_path = public` and
      `EXECUTE` revoked from `public`.
- [ ] Run **Advisors** (Dashboard → Database → Advisors, or `supabase db advisors`) and
      fix anything reported.

## 5. Verify CRUD

After applying, exercise one full loop and confirm each step persists:

```sql
-- as the signed-in user (RLS applies)
select count(*) from books;
select count(*) from quotes;
select id, book_id, quote_no, display_order from quotes order by display_order;
```

Expected: `quote_no` is assigned per book in save order and never changes when
`display_order` is edited (move up/down or reset to page order).
