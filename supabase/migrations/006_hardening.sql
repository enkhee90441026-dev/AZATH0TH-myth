-- AZATH0TH · Эрхийг чангатгах ба нөөцийн эрх. ХАРААХАН ХЭРЭГЖЭЭГҮЙ: Supabase → SQL Editor дээр ажиллуулна.
-- Дахин ажиллуулахад аюулгүй. Өгөгдөлд хүрэхгүй, зөвхөн эрх, дүрэм, индекс өөрчилнө.

begin;

-- 1) Автомат нөөц (service_role) портфолиогийн хүснэгтүүдийг уншиж чаддаггүй байсан
grant select on public.public_items, public.public_stats to service_role;

-- 2) Нэвтрээгүй зочин болон энгийн хэрэглэгчид хэрэггүй эрхийг авна (TRUNCATE нь RLS-ийг тойрдог)
revoke truncate, trigger, references on public.ws, public.public_items, public.public_stats, public.push_subs, public.reminders from anon, authenticated;
revoke all on public.push_subs, public.reminders from anon;
revoke insert, update, delete on public.public_items, public.public_stats from anon;

-- 3) Портфолиод зөвхөн эзэмшигч нийтэлнэ, AI туслахыг зөвхөн эзэмшигч ашиглана.
--    Эзэмшигч = хамгийн анх бүртгүүлсэн хэрэглэгч. Бүртгэл нээлттэй үлдсэн ч шинэ хүн юу ч нийтэлж чадахгүй.
--    ai-ask функц мөн энэ owner_id-г уншина.
insert into public.app_secrets (k, v)
  select 'owner_id', id::text from auth.users order by created_at, id limit 1
on conflict (k) do nothing;

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
create or replace function private.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.app_secrets where k = 'owner_id' and v = (select auth.uid())::text)
$$;
revoke all on function private.is_owner() from public, anon;
grant execute on function private.is_owner() to authenticated;

drop policy if exists "public_items own write" on public.public_items;
drop policy if exists "public_items owner insert" on public.public_items;
drop policy if exists "public_items owner update" on public.public_items;
drop policy if exists "public_items owner delete" on public.public_items;
create policy "public_items owner insert" on public.public_items for insert to authenticated
  with check ((select auth.uid()) = user_id and (select private.is_owner()));
create policy "public_items owner update" on public.public_items for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and (select private.is_owner()));
create policy "public_items owner delete" on public.public_items for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "public_stats own write" on public.public_stats;
drop policy if exists "public_stats owner insert" on public.public_stats;
drop policy if exists "public_stats owner update" on public.public_stats;
drop policy if exists "public_stats owner delete" on public.public_stats;
create policy "public_stats owner insert" on public.public_stats for insert to authenticated
  with check ((select auth.uid()) = user_id and (select private.is_owner()));
create policy "public_stats owner update" on public.public_stats for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and (select private.is_owner()));
create policy "public_stats owner delete" on public.public_stats for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 4) Зураг, дуу, видео хадгалах санд ч зөвхөн эзэмшигч бичнэ (үнэгүй багтаамжийг өөр хүн дүүргэхээс сэргийлнэ)
drop policy if exists "memories own" on storage.objects;
create policy "memories own" on storage.objects for all to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'memories' and (storage.foldername(name))[1] = (select auth.uid())::text and (select private.is_owner()));
drop policy if exists "public own write" on storage.objects;
create policy "public own write" on storage.objects for all to authenticated
  using (bucket_id = 'public' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'public' and (storage.foldername(name))[1] = (select auth.uid())::text and (select private.is_owner()));

-- 5) Гадаад түлхүүрийн индекс (хэрэглэгчээр хайх, устгахад)
create index if not exists public_items_user_id_idx on public.public_items (user_id);
create index if not exists push_subs_user_id_idx on public.push_subs (user_id);

commit;
