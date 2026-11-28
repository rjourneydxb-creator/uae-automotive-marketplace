-- =====================================================================
-- 006 · Trigger functions must not be callable through the API.
-- (Role helpers such as is_staff() stay callable by signed-in users on
-- purpose: policies need them, and they only describe the caller.)
-- =====================================================================
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.dealers_after_insert() from public, anon, authenticated;
revoke execute on function public.dealers_before_write() from public, anon, authenticated;
revoke execute on function public.listings_before_write() from public, anon, authenticated;
revoke execute on function public.profiles_before_update() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
