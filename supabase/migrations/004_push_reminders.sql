-- AZATH0TH · Үе шат 5: Web Push сануулга. 2026-11-29-нд хэрэгжүүлсэн.
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

create table if not exists public.push_subs (
  endpoint   text primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  p256dh     text not null,
  auth       text not null,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
drop policy if exists "push_subs own" on public.push_subs;
create policy "push_subs own" on public.push_subs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.push_subs to authenticated;

create table if not exists public.reminders (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  tz         text not null default 'Asia/Seoul',
  prefs      jsonb not null default '{}'::jsonb,
  last_sent  jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.reminders enable row level security;
drop policy if exists "reminders own" on public.reminders;
create policy "reminders own" on public.reminders for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.reminders to authenticated;

-- Зөвхөн service role (Edge Function) болон cron уншина: RLS асаалттай, policy байхгүй.
-- VAPID түлхүүрүүдийг «push» функц анх дуудагдахдаа өөрөө үүсгэж энд хадгална.
create table if not exists public.app_secrets (k text primary key, v text not null);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;
insert into public.app_secrets (k, v) values ('cron_secret', encode(extensions.gen_random_bytes(24), 'hex'))
on conflict (k) do nothing;

select cron.unschedule('azath0th-push') where exists (select 1 from cron.job where jobname = 'azath0th-push');
select cron.schedule('azath0th-push', '*/15 * * * *', $$
  select net.http_post(
    url := 'https://ugumviodyzgtchxcwcbg.supabase.co/functions/v1/push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (select v from public.app_secrets where k = 'cron_secret')),
    body := '{"action":"cron"}'::jsonb,
    timeout_milliseconds := 25000
  );
$$);
