-- =====================================================================
-- 004 · Storage buckets and policies (plan: "Storage buckets")
-- Files live under a folder named after the uploader's user id:
--   listing-photos/{user_id}/{listing_id}/{file}
--   avatars/{user_id}/{file}
--   dealer-documents/{user_id}/{dealer_id}/{file}
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('listing-photos', 'listing-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('dealer-documents', 'dealer-documents', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public buckets serve files by URL; these policies cover API access.
create policy "listing-photos: public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'listing-photos');
create policy "listing-photos: owner upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "listing-photos: owner update" on storage.objects
  for update to authenticated
  using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "listing-photos: owner delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars: public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'avatars');
create policy "avatars: owner upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: owner update" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: owner delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Private: only the uploader and staff can read trade licences.
create policy "dealer-documents: owner or staff read" on storage.objects
  for select to authenticated
  using (bucket_id = 'dealer-documents' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_staff()));
create policy "dealer-documents: owner upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'dealer-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "dealer-documents: owner delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'dealer-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
