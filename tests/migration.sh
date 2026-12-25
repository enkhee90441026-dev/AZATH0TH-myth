#!/bin/bash
# 006_hardening.sql-ийг түр зуурын Postgres дээр туршина. Шаардлага: PostgreSQL 14+ (initdb, pg_ctl), postgres хэрэглэгчээр ажиллуулна.
#   sudo -u postgres PGBIN=/usr/lib/postgresql/16/bin bash tests/migration.sh
set -euo pipefail; export PGOPTIONS='-c client_min_messages=warning'
cd "$(dirname "$0")/.."; BIN=${PGBIN:-$(pg_config --bindir)}; D=$(mktemp -d); trap '"$BIN/pg_ctl" -D "$D/db" -m immediate stop >/dev/null 2>&1 || true; rm -r "$D"' EXIT
"$BIN/initdb" -D "$D/db" -A trust -U postgres >/dev/null; "$BIN/pg_ctl" -D "$D/db" -o "-k $D -c listen_addresses=''" -w start >/dev/null
q(){ psql -h "$D" -U postgres -v ON_ERROR_STOP=1 -qtA "$@"; }
q <<'SQL'
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create table auth.users(id uuid primary key, created_at timestamptz default now());
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true),'')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role; grant execute on function auth.uid() to anon, authenticated, service_role;
alter default privileges in schema public grant truncate, trigger, references on tables to anon, authenticated, service_role;
create schema storage; create table storage.objects(id serial primary key, bucket_id text, name text); alter table storage.objects enable row level security;
create function storage.foldername(n text) returns text[] language sql immutable as $$ select (string_to_array(n,'/'))[1:array_length(string_to_array(n,'/'),1)-1] $$;
create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
grant usage on schema storage to authenticated; grant all on storage.objects to authenticated; grant usage on all sequences in schema storage to authenticated;
insert into auth.users values ('00000000-0000-0000-0000-00000000000a', now() - interval '9 days'), ('00000000-0000-0000-0000-00000000000b', now());
SQL
q -f supabase/migrations/001_ws.sql; q -f supabase/migrations/002_public.sql; q -f supabase/migrations/003_storage.sql
sed -n '/create table if not exists public.push_subs/,/revoke all on public.app_secrets/p' supabase/migrations/004_push_reminders.sql | q
q -f supabase/migrations/005_service_role_grants.sql
F=0; ok(){ if [ "$2" = "$3" ]; then echo "✔ $1"; else echo "✖ $1 (гарсан: $2, хүлээсэн: $3)"; F=1; fi; }
as(){ local role=$1 uid=$2 sql=$3; q -c "set role $role; set request.uid='$uid'; $sql" 2>&1 | sed -n 's/^.*ERROR: *\(permission denied\|new row violates\).*$/DENY/p;t;p' | tail -1; }
A=00000000-0000-0000-0000-00000000000a; B=00000000-0000-0000-0000-00000000000b
echo "— 006-гийн өмнө"; ok "service_role public_items уншиж чадахгүй (алдаа батлагдав)" "$(as service_role '' 'select count(*) from public_items')" DENY
ok "2 дахь хэрэглэгч портфолиод нийтэлж чадна (алдаа батлагдав)" "$(as authenticated $B "insert into public_items(id,kind) values('x','page') returning id")" x
q -c "delete from public_items"; q -f supabase/migrations/006_hardening.sql; q -f supabase/migrations/006_hardening.sql
echo "— 006-гийн дараа"; ok "service_role уншина" "$(as service_role '' 'select count(*) from public_items')" 0
ok "эзэмшигч нийтэлнэ" "$(as authenticated $A "insert into public_items(id,kind) values('a','page') returning id")" a
ok "эзэмшигч засна (upsert)" "$(as authenticated $A "insert into public_items(id,kind) values('a','dream') on conflict (id) do update set kind=excluded.kind returning kind")" dream
ok "эзэмшигч тоо нийтэлнэ" "$(as authenticated $A "insert into public_stats(key,value) values('ww','5') on conflict (user_id,key) do update set value=excluded.value returning value")" 5
ok "2 дахь хэрэглэгч нийтэлж чадахгүй" "$(as authenticated $B "insert into public_items(id,kind) values('b','page') returning id")" DENY
ok "2 дахь хэрэглэгч эзэмшигчийнхийг устгаж чадахгүй" "$(as authenticated $B "with d as (delete from public_items returning 1) select count(*) from d")" 0
ok "2 дахь хэрэглэгч TRUNCATE хийж чадахгүй" "$(as authenticated $B 'truncate public_items')" DENY
ok "зочин уншина" "$(as anon '' 'select count(*) from public_items')" 1
ok "зочин бичиж чадахгүй" "$(as anon '' "insert into public_items(id,kind,user_id) values('c','page','$A')")" DENY
ok "зочин owner_id уншиж чадахгүй" "$(as anon '' 'select v from app_secrets')" DENY
ok "эзэмшигч өөрийн ws-ээ бичнэ" "$(as authenticated $A "insert into ws(data) values('{}') returning data")" "{}"
ok "2 дахь хэрэглэгч бусдын ws-г харахгүй" "$(as authenticated $B 'select count(*) from ws')" 0
ok "эзэмшигч зураг хадгална" "$(as authenticated $A "insert into storage.objects(bucket_id,name) values('memories','$A/m/1.webp') returning bucket_id")" memories
ok "2 дахь хэрэглэгч зураг хадгалж чадахгүй" "$(as authenticated $B "insert into storage.objects(bucket_id,name) values('memories','$B/m/1.webp') returning bucket_id")" DENY
ok "эзэмшигч устгана" "$(as authenticated $A "with d as (delete from public_items returning 1) select count(*) from d")" 1
exit $F
