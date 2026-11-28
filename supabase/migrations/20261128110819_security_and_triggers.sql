-- =====================================================================
-- 003 · Role helpers, business-rule triggers, RLS policies, column grants
-- Admin and moderator writes go through trusted server code using the
-- service-role key (checked with requireRole + written to audit_logs).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Role helpers (security definer so they can be used inside policies
-- without recursive RLS checks)
-- ---------------------------------------------------------------------
create or replace function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid()) and status = 'active';
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_app_role() in ('moderator', 'admin'), false);
$$;

create or replace function public.is_dealer_member(p_dealer_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.dealer_members
    where dealer_id = p_dealer_id and user_id = (select auth.uid()) and status = 'active'
  );
$$;

create or replace function public.is_dealer_manager(p_dealer_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.dealer_members
    where dealer_id = p_dealer_id and user_id = (select auth.uid())
      and status = 'active' and staff_role in ('owner', 'manager')
  );
$$;

create or replace function public.shares_dealer_with(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.dealer_members me
    join public.dealer_members them on them.dealer_id = me.dealer_id
    where me.user_id = (select auth.uid()) and me.status = 'active'
      and them.user_id = p_user_id and them.status = 'active'
  );
$$;

revoke execute on function public.current_app_role() from public, anon;
revoke execute on function public.is_staff() from public, anon;
revoke execute on function public.is_dealer_member(uuid) from public, anon;
revoke execute on function public.is_dealer_manager(uuid) from public, anon;
revoke execute on function public.shares_dealer_with(uuid) from public, anon;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.is_dealer_member(uuid) to authenticated;
grant execute on function public.is_dealer_manager(uuid) to authenticated;
grant execute on function public.shares_dealer_with(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- New auth user -> profile row
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, language)
  values (
    new.id,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    case when new.raw_user_meta_data ->> 'language' = 'ar' then 'ar' else 'en' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Dealers: creator becomes the owner member; users can only submit
-- for verification, never verify themselves.
-- ---------------------------------------------------------------------
create or replace function public.dealers_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_service_role() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.owner_id := (select auth.uid());
    new.plan := 'free';
    new.verified_at := null;
    if new.verification_status not in ('unverified', 'submitted') then
      new.verification_status := 'unverified';
    end if;
  else
    new.owner_id := old.owner_id;
    new.plan := old.plan;
    new.verified_at := old.verified_at;
    if new.verification_status is distinct from old.verification_status
       and not (old.verification_status in ('unverified', 'rejected') and new.verification_status = 'submitted') then
      raise exception 'Dealers can only submit their profile for verification';
    end if;
  end if;
  new.slug := public.slugify(new.slug);
  return new;
end;
$$;

create trigger dealers_before_write
  before insert or update on public.dealers
  for each row execute function public.dealers_before_write();

create or replace function public.dealers_after_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.dealer_members (dealer_id, user_id, staff_role, status)
  values (new.id, new.owner_id, 'owner', 'active')
  on conflict (dealer_id, user_id) do nothing;
  return new;
end;
$$;

create trigger dealers_after_insert
  after insert on public.dealers
  for each row execute function public.dealers_after_insert();

-- ---------------------------------------------------------------------
-- Listings: slug, search vector and status-transition rules
-- ---------------------------------------------------------------------
create or replace function public.listings_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_make text;
  v_model text;
  v_location text;
begin
  select name into v_make from public.vehicle_makes where id = new.make_id;
  select name into v_model from public.vehicle_models where id = new.model_id and make_id = new.make_id;
  if v_model is null then
    raise exception 'Model % does not belong to make %', new.model_id, new.make_id;
  end if;
  select name into v_location from public.locations where id = new.location_id;

  -- Rules for sellers and dealers (service role is trusted and skips these)
  if not public.is_service_role() then
    if tg_op = 'INSERT' then
      new.seller_id := (select auth.uid());
      new.is_featured := false;
      new.featured_until := null;
      new.verification_status := 'unverified';
      new.view_count := 0;
      new.published_at := null;
      new.sold_at := null;
      new.expires_at := null;
      new.rejection_reason := null;
      if new.status not in ('draft', 'pending_review') then
        raise exception 'New listings must start as draft or pending_review';
      end if;
    else
      new.seller_id := old.seller_id;
      new.is_featured := old.is_featured;
      new.featured_until := old.featured_until;
      new.verification_status := old.verification_status;
      new.view_count := old.view_count;
      new.published_at := old.published_at;
      new.expires_at := old.expires_at;
      new.rejection_reason := old.rejection_reason;

      if new.status is distinct from old.status and not (
           (old.status in ('draft', 'rejected', 'expired') and new.status = 'pending_review')
        or (old.status = 'pending_review' and new.status = 'draft')
        or (old.status = 'published' and new.status in ('paused', 'sold'))
        or (old.status = 'paused' and new.status in ('published', 'sold') and old.published_at is not null)
        or (new.status = 'archived')
      ) then
        raise exception 'Status change from % to % is not allowed', old.status, new.status;
      end if;

      -- Changing the vehicle identity of a live listing sends it back to moderation.
      if old.status in ('published', 'paused') and new.status = old.status and (
           new.make_id is distinct from old.make_id
        or new.model_id is distinct from old.model_id
        or new.year is distinct from old.year
      ) then
        new.status := 'pending_review';
      end if;
    end if;

    if new.dealer_id is not null and not public.is_dealer_member(new.dealer_id) then
      raise exception 'You are not a member of this dealer';
    end if;
  end if;

  if new.status = 'pending_review' and (tg_op = 'INSERT' or old.status is distinct from 'pending_review') then
    new.submitted_at := now();
  end if;
  if new.status = 'sold' and (tg_op = 'INSERT' or old.status is distinct from 'sold') then
    new.sold_at := now();
  end if;

  if new.title is null or new.title = '' then
    new.title := concat_ws(' ', new.year::text, v_make, v_model, new.trim);
  end if;
  new.slug := public.slugify(concat_ws(' ', new.year::text, v_make, v_model, new.trim, v_location));

  new.search_vector :=
       setweight(to_tsvector('simple', coalesce(v_make, '') || ' ' || coalesce(v_model, '')), 'A')
    || setweight(to_tsvector('simple', coalesce(new.trim, '') || ' ' || coalesce(new.year::text, '')), 'B')
    || setweight(to_tsvector('english', coalesce(new.title, '')), 'B')
    || setweight(to_tsvector('simple', coalesce(v_location, '')), 'C')
    || setweight(to_tsvector('english', coalesce(new.description, '')), 'D');

  return new;
end;
$$;

create trigger listings_before_write
  before insert or update on public.listings
  for each row execute function public.listings_before_write();

-- ---------------------------------------------------------------------
-- Profiles: users can't change their own role or status
-- ---------------------------------------------------------------------
create or replace function public.profiles_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    new.role := old.role;
    new.status := old.status;
    new.phone_verified := old.phone_verified;
  end if;
  return new;
end;
$$;

create trigger profiles_before_update
  before update on public.profiles
  for each row execute function public.profiles_before_update();

-- ---------------------------------------------------------------------
-- Row Level Security: on for every table
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.locations enable row level security;
alter table public.vehicle_makes enable row level security;
alter table public.vehicle_models enable row level security;
alter table public.vehicle_features enable row level security;
alter table public.search_synonyms enable row level security;
alter table public.dealers enable row level security;
alter table public.dealer_members enable row level security;
alter table public.listings enable row level security;
alter table public.listing_private enable row level security;
alter table public.listing_images enable row level security;
alter table public.listing_features enable row level security;
alter table public.leads enable row level security;
alter table public.saved_listings enable row level security;
alter table public.search_alerts enable row level security;
alter table public.listing_reports enable row level security;
alter table public.redirects enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles
create policy "profiles: read own, colleagues, staff" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.shares_dealer_with(id) or public.is_staff());
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Reference data: public read of active rows; writes only via service role
create policy "locations: public read" on public.locations for select to anon, authenticated using (active);
create policy "makes: public read" on public.vehicle_makes for select to anon, authenticated using (active);
create policy "models: public read" on public.vehicle_models for select to anon, authenticated using (active);
create policy "features: public read" on public.vehicle_features for select to anon, authenticated using (true);
create policy "synonyms: public read" on public.search_synonyms for select to anon, authenticated using (true);
create policy "redirects: public read" on public.redirects for select to anon, authenticated using (true);

-- Dealers
create policy "dealers: public read verified" on public.dealers
  for select to anon, authenticated using (verification_status = 'verified');
create policy "dealers: members and staff read" on public.dealers
  for select to authenticated
  using (owner_id = (select auth.uid()) or public.is_dealer_member(id) or public.is_staff());
create policy "dealers: create own" on public.dealers
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "dealers: managers update" on public.dealers
  for update to authenticated using (public.is_dealer_manager(id)) with check (public.is_dealer_manager(id));

-- Dealer members
create policy "dealer_members: members read" on public.dealer_members
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_dealer_member(dealer_id) or public.is_staff());
create policy "dealer_members: managers insert" on public.dealer_members
  for insert to authenticated with check (public.is_dealer_manager(dealer_id) and staff_role <> 'owner');
create policy "dealer_members: managers update" on public.dealer_members
  for update to authenticated
  using (public.is_dealer_manager(dealer_id) and staff_role <> 'owner')
  with check (public.is_dealer_manager(dealer_id) and staff_role <> 'owner');
create policy "dealer_members: managers delete" on public.dealer_members
  for delete to authenticated using (public.is_dealer_manager(dealer_id) and staff_role <> 'owner');

-- Listings
create policy "listings: public read published" on public.listings
  for select to anon, authenticated using (status = 'published');
create policy "listings: owners and staff read" on public.listings
  for select to authenticated
  using (
    seller_id = (select auth.uid())
    or (dealer_id is not null and public.is_dealer_member(dealer_id))
    or public.is_staff()
  );
create policy "listings: create own" on public.listings
  for insert to authenticated
  with check (seller_id = (select auth.uid()) and (dealer_id is null or public.is_dealer_member(dealer_id)));
create policy "listings: owners update" on public.listings
  for update to authenticated
  using (seller_id = (select auth.uid()) or (dealer_id is not null and public.is_dealer_member(dealer_id)))
  with check (seller_id = (select auth.uid()) or (dealer_id is not null and public.is_dealer_member(dealer_id)));
create policy "listings: owners delete drafts" on public.listings
  for delete to authenticated
  using (status = 'draft' and (seller_id = (select auth.uid()) or (dealer_id is not null and public.is_dealer_manager(dealer_id))));

-- Helper used by child-table policies: can the current user edit this listing?
create or replace function public.can_edit_listing(p_listing_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.listings l
    where l.id = p_listing_id
      and (l.seller_id = (select auth.uid()) or (l.dealer_id is not null and public.is_dealer_member(l.dealer_id)))
  );
$$;
revoke execute on function public.can_edit_listing(uuid) from public, anon;
grant execute on function public.can_edit_listing(uuid) to authenticated;

-- Listing private data: owners and staff only
create policy "listing_private: owners read" on public.listing_private
  for select to authenticated using (public.can_edit_listing(listing_id) or public.is_staff());
create policy "listing_private: owners insert" on public.listing_private
  for insert to authenticated with check (public.can_edit_listing(listing_id));
create policy "listing_private: owners update" on public.listing_private
  for update to authenticated using (public.can_edit_listing(listing_id)) with check (public.can_edit_listing(listing_id));

-- Listing images and features follow the parent listing
create policy "listing_images: read if listing visible" on public.listing_images
  for select to anon, authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id));
create policy "listing_images: owners insert" on public.listing_images
  for insert to authenticated with check (public.can_edit_listing(listing_id));
create policy "listing_images: owners update" on public.listing_images
  for update to authenticated using (public.can_edit_listing(listing_id)) with check (public.can_edit_listing(listing_id));
create policy "listing_images: owners delete" on public.listing_images
  for delete to authenticated using (public.can_edit_listing(listing_id));

create policy "listing_features: read if listing visible" on public.listing_features
  for select to anon, authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id));
create policy "listing_features: owners insert" on public.listing_features
  for insert to authenticated with check (public.can_edit_listing(listing_id));
create policy "listing_features: owners delete" on public.listing_features
  for delete to authenticated using (public.can_edit_listing(listing_id));

-- Leads: created only by the server (rate-limited, spam-checked); read by
-- the seller, the dealer's team, the buyer who sent it, and staff.
create policy "leads: recipients, buyer and staff read" on public.leads
  for select to authenticated
  using (
    seller_id = (select auth.uid())
    or (dealer_id is not null and public.is_dealer_member(dealer_id))
    or buyer_id = (select auth.uid())
    or public.is_staff()
  );
create policy "leads: recipients update" on public.leads
  for update to authenticated
  using (seller_id = (select auth.uid()) or (dealer_id is not null and public.is_dealer_member(dealer_id)))
  with check (seller_id = (select auth.uid()) or (dealer_id is not null and public.is_dealer_member(dealer_id)));

-- Saved listings and search alerts: owner only
create policy "saved_listings: own" on public.saved_listings
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "search_alerts: own" on public.search_alerts
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Reports: signed-in users can file; staff read
create policy "listing_reports: create own" on public.listing_reports
  for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy "listing_reports: staff read" on public.listing_reports
  for select to authenticated using (public.is_staff());

-- Audit log: admins read; written only by the service role
create policy "audit_logs: admins read" on public.audit_logs
  for select to authenticated using (public.current_app_role() = 'admin');

-- ---------------------------------------------------------------------
-- Column-level grants (defence in depth on top of RLS)
-- ---------------------------------------------------------------------
revoke insert, update, delete on all tables in schema public from anon;
revoke insert, update, delete, truncate on
  public.locations, public.vehicle_makes, public.vehicle_models, public.vehicle_features,
  public.search_synonyms, public.redirects, public.audit_logs
from authenticated;

revoke insert, update, delete on public.profiles from authenticated;
grant update (full_name, phone, whatsapp, avatar_path, language) on public.profiles to authenticated;

revoke insert, update, delete on public.leads from authenticated;
grant update (status, assigned_to, follow_up_at, notes) on public.leads to authenticated;

revoke update on public.listing_reports from authenticated;
revoke delete on public.listing_reports from authenticated;
