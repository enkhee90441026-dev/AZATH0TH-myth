-- AZATH0TH · Үе шат 2: портфолиод нийтлэх хүснэгтүүд
-- Supabase → SQL Editor дээр бүхэлд нь хуулж ажиллуулна. Дахин ажиллуулахад аюулгүй (idempotent).
-- Одоо байгаа ws хүснэгтэд хүрэхгүй.

create table if not exists public.public_items (
  id         text primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind       text not null,
  title      text not null default '',
  body       text not null default '',
  cover      text not null default '',
  created_at timestamptz not null default now(),
  sort       integer not null default 0
);

create table if not exists public.public_stats (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key     text not null,
  value   text not null default '',
  label   text not null default '',
  sort    integer not null default 0,
  primary key (user_id, key)
);

alter table public.public_items enable row level security;
alter table public.public_stats enable row level security;

-- Хэн ч (нэвтрээгүй зочин ч) уншиж болно
drop policy if exists "public_items read" on public.public_items;
create policy "public_items read" on public.public_items for select to anon, authenticated using (true);
drop policy if exists "public_stats read" on public.public_stats;
create policy "public_stats read" on public.public_stats for select to anon, authenticated using (true);

-- Зөвхөн эзэмшигч өөрийн мөрийг нэмэх, засах, устгах
drop policy if exists "public_items own write" on public.public_items;
create policy "public_items own write" on public.public_items for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "public_stats own write" on public.public_stats;
create policy "public_stats own write" on public.public_stats for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select on public.public_items, public.public_stats to anon;
grant select, insert, update, delete on public.public_items, public.public_stats to authenticated;
