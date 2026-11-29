-- AZATH0TH · Үе шат 3: Дурсамжийн медиа хадгалах Storage bucket-ууд. 2026-11-29-нд хэрэгжүүлсэн.
-- memories: хувийн (зөвхөн эзэмшигч өөрийн <user_id>/… хавтсанд хандана). public: портфолиогийн нийтийн зураг.
insert into storage.buckets (id, name, public, file_size_limit)
values ('memories', 'memories', false, 104857600)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('public', 'public', true, 10485760, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "memories own" on storage.objects;
create policy "memories own" on storage.objects for all to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'memories' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "public own write" on storage.objects;
create policy "public own write" on storage.objects for all to authenticated
  using (bucket_id = 'public' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'public' and (storage.foldername(name))[1] = (select auth.uid())::text);
