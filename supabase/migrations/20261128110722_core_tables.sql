-- =====================================================================
-- 002 · Core tables (blueprint §5)
-- =====================================================================

-- ---------------------------------------------------------------------
-- Profiles: one row per auth user (blueprint "users")
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  whatsapp text,
  avatar_path text,
  role public.app_role not null default 'user',
  language text not null default 'en' check (language in ('en', 'ar')),
  status public.account_status not null default 'active',
  phone_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Reference data
-- ---------------------------------------------------------------------
create table public.locations (
  id bigint generated always as identity primary key,
  parent_id bigint references public.locations (id) on delete restrict,
  type public.location_type not null,
  name text not null,
  name_ar text,
  slug text not null,
  lat numeric(9, 6),
  lng numeric(9, 6),
  sort_order int not null default 0,
  active boolean not null default true,
  unique (parent_id, slug)
);
create unique index locations_emirate_slug_key on public.locations (slug) where parent_id is null;

create table public.vehicle_makes (
  id bigint generated always as identity primary key,
  name text not null unique,
  name_ar text,
  slug text not null unique,
  logo_path text,
  country text,
  is_luxury boolean not null default false,
  is_popular boolean not null default false,
  active boolean not null default true,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now()
);

create table public.vehicle_models (
  id bigint generated always as identity primary key,
  make_id bigint not null references public.vehicle_makes (id) on delete cascade,
  name text not null,
  name_ar text,
  slug text not null,
  body_type public.body_type,
  generation text,
  year_from smallint,
  year_to smallint,
  image_path text,
  is_popular boolean not null default false,
  active boolean not null default true,
  seo_title text,
  seo_description text,
  unique (make_id, slug)
);

create table public.vehicle_features (
  id bigint generated always as identity primary key,
  name text not null,
  name_ar text,
  category text not null,
  slug text not null unique,
  sort_order int not null default 0
);

-- Search synonyms (blueprint §10), e.g. "lc300" -> "land cruiser"
create table public.search_synonyms (
  id bigint generated always as identity primary key,
  term text not null unique,
  canonical text not null
);

-- ---------------------------------------------------------------------
-- Dealers
-- ---------------------------------------------------------------------
create table public.dealers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete restrict,
  business_name text not null,
  slug text not null unique,
  description text,
  trade_licence_no text,
  trade_licence_expiry date,
  licence_doc_path text,
  logo_path text,
  address text,
  location_id bigint references public.locations (id),
  lat numeric(9, 6),
  lng numeric(9, 6),
  phone text,
  whatsapp text,
  email text,
  website text,
  verification_status public.verification_status not null default 'unverified',
  verified_at timestamptz,
  plan text not null default 'free',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.dealer_members (
  id uuid primary key default gen_random_uuid(),
  dealer_id uuid not null references public.dealers (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete cascade,
  invited_email text,
  staff_role public.dealer_member_role not null default 'sales',
  status public.member_status not null default 'invited',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (dealer_id, user_id),
  check (user_id is not null or invited_email is not null)
);

-- ---------------------------------------------------------------------
-- Listings
-- ---------------------------------------------------------------------
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  public_id bigint generated always as identity (start with 10001) unique,
  seller_id uuid not null references public.profiles (id) on delete cascade,
  dealer_id uuid references public.dealers (id) on delete set null,

  make_id bigint not null references public.vehicle_makes (id),
  model_id bigint not null references public.vehicle_models (id),
  trim text,
  title text not null,
  slug text not null,

  condition public.listing_condition not null default 'used',
  price_aed integer not null check (price_aed > 0 and price_aed < 100000000),
  price_negotiable boolean not null default false,
  year smallint not null check (year between 1950 and 2100),
  mileage_km integer not null default 0 check (mileage_km >= 0),
  body_type public.body_type,
  fuel public.fuel_type,
  transmission public.transmission_type,
  regional_spec public.regional_spec,
  exterior_colour text,
  interior_colour text,
  doors smallint check (doors between 1 and 8),
  seats smallint check (seats between 1 and 60),
  cylinders smallint check (cylinders between 0 and 16),
  engine_litres numeric(3, 1),
  horsepower smallint,
  warranty boolean,
  service_history boolean,
  accident_free boolean,
  description text,

  location_id bigint references public.locations (id),
  contact_name text,
  contact_phone text,
  contact_whatsapp text,

  status public.listing_status not null default 'draft',
  rejection_reason text,
  verification_status public.verification_status not null default 'unverified',
  is_featured boolean not null default false,
  featured_until timestamptz,

  view_count integer not null default 0,
  search_vector tsvector,

  submitted_at timestamptz,
  published_at timestamptz,
  expires_at timestamptz,
  sold_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Private listing data (VIN, internal notes) kept out of the public table.
create table public.listing_private (
  listing_id uuid primary key references public.listings (id) on delete cascade,
  vin text check (vin is null or vin ~ '^[A-HJ-NPR-Z0-9]{11,17}$'),
  internal_notes text,
  updated_at timestamptz not null default now()
);

create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  storage_path text not null unique,
  width int,
  height int,
  size_bytes int,
  sort_order smallint not null default 0,
  is_cover boolean not null default false,
  alt_text text,
  created_at timestamptz not null default now()
);
create unique index listing_images_one_cover on public.listing_images (listing_id) where is_cover;

create table public.listing_features (
  listing_id uuid not null references public.listings (id) on delete cascade,
  feature_id bigint not null references public.vehicle_features (id) on delete cascade,
  primary key (listing_id, feature_id)
);

-- ---------------------------------------------------------------------
-- Leads, saved items, alerts, reports
-- ---------------------------------------------------------------------
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings (id) on delete set null,
  seller_id uuid references public.profiles (id) on delete set null,
  dealer_id uuid references public.dealers (id) on delete cascade,
  buyer_id uuid references public.profiles (id) on delete set null,
  name text not null,
  phone text,
  email text,
  message text,
  source public.lead_source not null default 'form',
  status public.lead_status not null default 'new',
  assigned_to uuid references public.profiles (id) on delete set null,
  follow_up_at timestamptz,
  notes text,
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (phone is not null or email is not null)
);

create table public.saved_listings (
  user_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table public.search_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text,
  filters jsonb not null default '{}'::jsonb,
  frequency text not null default 'daily' check (frequency in ('instant', 'daily', 'weekly')),
  active boolean not null default true,
  last_sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.listing_reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  reporter_id uuid references public.profiles (id) on delete set null,
  reason text not null check (reason in ('scam', 'wrong_info', 'sold', 'duplicate', 'offensive', 'other')),
  details text,
  status public.report_status not null default 'open',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Platform: redirects and audit log
-- ---------------------------------------------------------------------
create table public.redirects (
  id bigint generated always as identity primary key,
  from_path text not null unique check (from_path like '/%'),
  to_path text not null check (to_path like '/%'),
  status_code smallint not null default 301 check (status_code in (301, 302, 308)),
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  old_values jsonb,
  new_values jsonb,
  ip inet,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Indexes (blueprint §5 + search)
-- ---------------------------------------------------------------------
create index listings_status_idx on public.listings (status);
create index listings_price_idx on public.listings (price_aed);
create index listings_year_idx on public.listings (year);
create index listings_mileage_idx on public.listings (mileage_km);
create index listings_make_model_idx on public.listings (make_id, model_id);
create index listings_location_idx on public.listings (location_id);
create index listings_published_idx on public.listings (published_at desc);
create index listings_dealer_idx on public.listings (dealer_id);
create index listings_seller_idx on public.listings (seller_id);
create index listings_live_idx on public.listings (published_at desc) where status = 'published';
create index listings_search_idx on public.listings using gin (search_vector);
create index listings_title_trgm_idx on public.listings using gin (title extensions.gin_trgm_ops);
create index vehicle_makes_name_trgm_idx on public.vehicle_makes using gin (name extensions.gin_trgm_ops);
create index vehicle_models_name_trgm_idx on public.vehicle_models using gin (name extensions.gin_trgm_ops);
create index vehicle_models_make_idx on public.vehicle_models (make_id);
create index listing_images_listing_idx on public.listing_images (listing_id, sort_order);
create index listing_features_feature_idx on public.listing_features (feature_id);
create index leads_listing_idx on public.leads (listing_id);
create index leads_created_idx on public.leads (created_at desc);
create index leads_seller_idx on public.leads (seller_id);
create index leads_dealer_idx on public.leads (dealer_id);
create index leads_buyer_idx on public.leads (buyer_id);
create index dealer_members_user_idx on public.dealer_members (user_id);
create index dealers_owner_idx on public.dealers (owner_id);
create index dealers_location_idx on public.dealers (location_id);
create index saved_listings_listing_idx on public.saved_listings (listing_id);
create index search_alerts_user_idx on public.search_alerts (user_id);
create index listing_reports_listing_idx on public.listing_reports (listing_id);
create index audit_logs_entity_idx on public.audit_logs (entity, entity_id);
create index audit_logs_created_idx on public.audit_logs (created_at desc);
create index locations_parent_idx on public.locations (parent_id);

-- updated_at triggers
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger dealers_updated_at before update on public.dealers for each row execute function public.set_updated_at();
create trigger dealer_members_updated_at before update on public.dealer_members for each row execute function public.set_updated_at();
create trigger listings_updated_at before update on public.listings for each row execute function public.set_updated_at();
create trigger listing_private_updated_at before update on public.listing_private for each row execute function public.set_updated_at();
create trigger leads_updated_at before update on public.leads for each row execute function public.set_updated_at();
