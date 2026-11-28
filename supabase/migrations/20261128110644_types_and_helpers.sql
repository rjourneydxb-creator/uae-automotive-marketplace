-- =====================================================================
-- 001 · Extensions, enum types and shared helper functions
-- =====================================================================

create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

-- Roles (blueprint §13, simplified for MVP; content roles come with the CMS)
create type public.app_role as enum ('user', 'dealer_owner', 'dealer_staff', 'moderator', 'admin');
create type public.account_status as enum ('active', 'suspended', 'deleted');

-- Status values exactly as blueprint §5
create type public.listing_status as enum (
  'draft', 'pending_review', 'approved', 'published', 'rejected', 'paused', 'sold', 'expired', 'archived'
);
create type public.verification_status as enum ('unverified', 'submitted', 'in_review', 'verified', 'rejected');
create type public.lead_status as enum (
  'new', 'contacted', 'qualified', 'viewing_scheduled', 'negotiating', 'won', 'lost', 'spam'
);

-- Vehicle attributes
create type public.listing_condition as enum ('new', 'used');
create type public.body_type as enum (
  'sedan', 'suv', 'hatchback', 'coupe', 'convertible', 'pickup', 'van', 'wagon', 'crossover', 'sports', 'bus', 'truck', 'other'
);
create type public.fuel_type as enum ('petrol', 'diesel', 'hybrid', 'plug_in_hybrid', 'electric', 'other');
create type public.transmission_type as enum ('automatic', 'manual');
create type public.regional_spec as enum ('gcc', 'american', 'japanese', 'european', 'korean', 'chinese', 'canadian', 'other');
create type public.location_type as enum ('emirate', 'city', 'area');
create type public.dealer_member_role as enum ('owner', 'manager', 'sales');
create type public.member_status as enum ('invited', 'active', 'removed');
create type public.lead_source as enum ('form', 'call', 'whatsapp', 'other');
create type public.report_status as enum ('open', 'reviewing', 'actioned', 'dismissed');

-- ---------------------------------------------------------------------
-- Generic helpers
-- ---------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Lowercase, hyphenated, ASCII-only slug (blueprint §3 URL rules)
create or replace function public.slugify(value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select trim(both '-' from regexp_replace(lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(value, ''))), '[^a-z0-9]+', '-', 'g'));
$$;

-- True when the request runs with the service-role key (trusted server code).
create or replace function public.is_service_role()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(current_setting('request.jwt.claims', true)::jsonb ->> 'role', '') = 'service_role'
      or current_user in ('postgres', 'service_role', 'supabase_admin');
$$;
