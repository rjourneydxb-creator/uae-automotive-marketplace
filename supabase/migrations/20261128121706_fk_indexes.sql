-- Launch audit: cover foreign keys flagged by the Supabase performance advisor.
create index if not exists audit_logs_actor_idx on public.audit_logs (actor_id);
create index if not exists leads_assigned_to_idx on public.leads (assigned_to) where assigned_to is not null;
create index if not exists listing_reports_reporter_idx on public.listing_reports (reporter_id) where reporter_id is not null;
create index if not exists listings_model_idx on public.listings (model_id);
