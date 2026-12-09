-- Knowverse — initial schema
-- Tables, ownership rules, quote numbering, and Row Level Security.
-- Apply with the Supabase CLI (`supabase db push`) or the SQL editor.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  locale text not null default 'en',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Create a profile automatically for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger functions are not meant to be called directly; remove the default
-- PUBLIC execute grant so they cannot be invoked through the Data API.
revoke execute on function public.handle_new_user() from public;
revoke execute on function public.set_updated_at() from public;

-- ---------------------------------------------------------------------------
-- books
-- ---------------------------------------------------------------------------
create table public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  author text not null,
  publisher text,
  year int,
  isbn text,
  genre text,
  description text,
  source_type text not null default 'metadata_only'
    check (source_type in ('metadata_only', 'full_book')),
  drive_file_id text,
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index books_user_id_idx on public.books (user_id);
create trigger books_set_updated_at before update on public.books
  for each row execute function public.set_updated_at();

alter table public.books enable row level security;

create policy "books_select_own" on public.books
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "books_insert_own" on public.books
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "books_update_own" on public.books
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "books_delete_own" on public.books
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- tags
-- ---------------------------------------------------------------------------
create table public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create index tags_user_id_idx on public.tags (user_id);
alter table public.tags enable row level security;

create policy "tags_select_own" on public.tags
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "tags_insert_own" on public.tags
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "tags_update_own" on public.tags
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "tags_delete_own" on public.tags
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- quotes
-- ---------------------------------------------------------------------------
create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  content text not null,
  page int,
  source_locator jsonb,
  explanation text,
  visibility text not null default 'private'
    check (visibility in ('private', 'public')),
  quote_no int not null,
  display_order numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (book_id, quote_no)
);

create index quotes_user_id_idx on public.quotes (user_id);
create index quotes_book_id_idx on public.quotes (book_id);
create trigger quotes_set_updated_at before update on public.quotes
  for each row execute function public.set_updated_at();

-- Assign an immutable save-order number per book, and append new quotes to the
-- display order. Changing display_order later never changes quote_no.
create or replace function public.assign_quote_number()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.quote_no is null or new.quote_no <= 0 then
    perform pg_advisory_xact_lock(hashtext(new.book_id::text));
    select coalesce(max(quote_no), 0) + 1 into new.quote_no
      from public.quotes where book_id = new.book_id;
  end if;
  if new.display_order is null or new.display_order = 0 then
    new.display_order = new.quote_no;
  end if;
  return new;
end;
$$;

create trigger quotes_assign_number before insert on public.quotes
  for each row execute function public.assign_quote_number();

revoke execute on function public.assign_quote_number() from public;

alter table public.quotes enable row level security;

create policy "quotes_select_own" on public.quotes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "quotes_insert_own" on public.quotes
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.books b where b.id = book_id and b.user_id = (select auth.uid()))
  );
create policy "quotes_update_own" on public.quotes
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.books b where b.id = book_id and b.user_id = (select auth.uid()))
  );
create policy "quotes_delete_own" on public.quotes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- quote_tags
-- ---------------------------------------------------------------------------
create table public.quote_tags (
  quote_id uuid not null references public.quotes (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (quote_id, tag_id)
);

create index quote_tags_user_id_idx on public.quote_tags (user_id);
create index quote_tags_tag_id_idx on public.quote_tags (tag_id);
alter table public.quote_tags enable row level security;

create policy "quote_tags_select_own" on public.quote_tags
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "quote_tags_insert_own" on public.quote_tags
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.quotes q where q.id = quote_id and q.user_id = (select auth.uid()))
    and exists (select 1 from public.tags t where t.id = tag_id and t.user_id = (select auth.uid()))
  );
create policy "quote_tags_delete_own" on public.quote_tags
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- connections
-- ---------------------------------------------------------------------------
create table public.connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  quote_a uuid not null references public.quotes (id) on delete cascade,
  quote_b uuid not null references public.quotes (id) on delete cascade,
  reason text,
  flagged boolean not null default false,
  created_at timestamptz not null default now(),
  unique (quote_a, quote_b),
  check (quote_a <> quote_b)
);

create index connections_user_id_idx on public.connections (user_id);
create index connections_quote_b_idx on public.connections (quote_b);
alter table public.connections enable row level security;

create policy "connections_select_own" on public.connections
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "connections_insert_own" on public.connections
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.quotes q where q.id = quote_a and q.user_id = (select auth.uid()))
    and exists (select 1 from public.quotes q where q.id = quote_b and q.user_id = (select auth.uid()))
  );
create policy "connections_update_own" on public.connections
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "connections_delete_own" on public.connections
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Data API grants (RLS still restricts row access)
-- ---------------------------------------------------------------------------
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.books to authenticated;
grant select, insert, update, delete on public.tags to authenticated;
grant select, insert, update, delete on public.quotes to authenticated;
grant select, insert, update, delete on public.quote_tags to authenticated;
grant select, insert, update, delete on public.connections to authenticated;
