-- =====================================================================
-- 008 · Anonymous listing reports (rate-limited by hashed IP) and a
-- function the daily cron calls to expire old listings.
-- =====================================================================

alter table public.listing_reports add column ip_hash text;
create index listing_reports_ip_recent_idx on public.listing_reports (ip_hash, created_at desc);
create index listing_reports_status_idx on public.listing_reports (status) where status in ('open', 'reviewing');
create index listings_expires_idx on public.listings (expires_at) where status = 'published';

-- Marks published listings past their expiry date as expired. Returns how many changed.
create or replace function public.expire_listings()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  update public.listings
     set status = 'expired'
   where status = 'published'
     and expires_at is not null
     and expires_at < now()
     and not is_demo;
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.expire_listings() from public, anon, authenticated;
grant execute on function public.expire_listings() to service_role;
