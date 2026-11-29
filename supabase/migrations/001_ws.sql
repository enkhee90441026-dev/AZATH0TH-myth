-- AZATH0TH · Workspace синк (S-ийг бүхэлд нь JSON-оор хадгална). 2026-11-29-нд Supabase дээр хэрэгжүүлсэн.
create table if not exists public.ws (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data       text not null default '{}',
  rev        text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.ws enable row level security;
drop policy if exists "ws own" on public.ws;
create policy "ws own" on public.ws for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.ws from anon;
grant select, insert, update, delete on public.ws to authenticated;
