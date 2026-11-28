-- RLS and business-rule tests. Runs inside one transaction and rolls back.
-- Usage: psql "$DB_URL" -v ON_ERROR_STOP=1 -f tests/rls/rls_test.sql
-- Any failed assertion raises an exception and stops the run.
\set QUIET on
\pset tuples_only on
begin;

-- Fixtures (as the database owner) ------------------------------------
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'seller@test.local', '{"full_name":"Seller A"}'),
  ('00000000-0000-0000-0000-00000000000b', 'other@test.local',  '{"full_name":"Other B"}'),
  ('00000000-0000-0000-0000-00000000000c', 'admin@test.local',  '{"full_name":"Admin C"}');
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000c';

do $$ begin
  assert (select count(*) from public.profiles where id in (
    '00000000-0000-0000-0000-00000000000a','00000000-0000-0000-0000-00000000000b')) = 2,
    'new auth users get a profile';
  assert (select full_name from public.profiles where id = '00000000-0000-0000-0000-00000000000a') = 'Seller A',
    'profile copies full_name';
end $$;

create temp table ids (k text primary key, v text);
grant all on ids to anon, authenticated, service_role;
insert into ids select 'make', id::text from public.vehicle_makes where slug = 'toyota';
insert into ids select 'model', m.id::text from public.vehicle_models m join public.vehicle_makes k on k.id = m.make_id where k.slug = 'toyota' and m.slug = 'land-cruiser';
insert into ids select 'wrong_model', m.id::text from public.vehicle_models m join public.vehicle_makes k on k.id = m.make_id where k.slug = 'nissan' and m.slug = 'patrol';
insert into ids select 'dubai', id::text from public.locations where slug = 'dubai' and parent_id is null;

-- Seller A ------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

-- cannot promote self
update public.profiles set full_name = 'Seller A2' where id = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  begin
    update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000a';
    raise exception 'FAIL: seller changed own role';
  exception when insufficient_privilege then null;
  end;
end $$;

-- create a draft listing
insert into public.listings (seller_id, make_id, model_id, trim, title, slug, price_aed, year, mileage_km, location_id, status, is_featured)
select '00000000-0000-0000-0000-00000000000a', (select v::bigint from ids where k='make'), (select v::bigint from ids where k='model'),
       'VXR', '', 'x', 245000, 2022, 28000, (select v::bigint from ids where k='dubai'), 'draft', true;

do $$
declare r record;
begin
  select * into r from public.listings where not is_demo limit 1;
  assert r.slug = '2022-toyota-land-cruiser-vxr-dubai', 'slug built from vehicle data: ' || r.slug;
  assert r.title = '2022 Toyota Land Cruiser VXR', 'title defaulted: ' || r.title;
  assert r.is_featured = false, 'seller cannot self-feature';
  assert r.search_vector @@ to_tsquery('simple', 'cruiser'), 'search vector populated';
  insert into ids values ('listing', r.id::text);
end $$;

-- cannot create a published listing directly
do $$ begin
  begin
    insert into public.listings (seller_id, make_id, model_id, title, slug, price_aed, year, status)
    select '00000000-0000-0000-0000-00000000000a', (select v::bigint from ids where k='make'), (select v::bigint from ids where k='model'), '', 'x', 1000, 2020, 'published';
    raise exception 'FAIL: published listing inserted by seller';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;
end $$;

-- model must belong to make
do $$ begin
  begin
    insert into public.listings (seller_id, make_id, model_id, title, slug, price_aed, year)
    select '00000000-0000-0000-0000-00000000000a', (select v::bigint from ids where k='make'), (select v::bigint from ids where k='wrong_model'), '', 'x', 1000, 2020;
    raise exception 'FAIL: mismatched make/model accepted';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;
end $$;

insert into public.listing_private (listing_id, vin) select v::uuid, 'JTMHV05J604123456' from ids where k='listing';

-- submit for review is allowed, publishing is not
update public.listings set status = 'pending_review' where id = (select v::uuid from ids where k='listing');
do $$ begin
  begin
    update public.listings set status = 'published' where id = (select v::uuid from ids where k='listing');
    raise exception 'FAIL: seller published own listing';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;
end $$;

-- direct lead insert is blocked for clients
do $$ begin
  begin
    insert into public.leads (listing_id, name, phone) select v::uuid, 'x', '050' from ids where k='listing';
    raise exception 'FAIL: client inserted a lead';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Other user B ---------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
do $$ begin
  assert (select count(*) from public.listings where not is_demo) = 0, 'B cannot see A''s unpublished listing';
  assert (select count(*) from public.listing_private) = 0, 'B cannot see A''s VIN';
  assert (select count(*) from public.profiles) = 1, 'B sees only own profile';
end $$;
update public.listings set price_aed = 1 where id = (select v::uuid from ids where k='listing');
do $$ begin
  assert (select count(*) from public.listings where price_aed = 1) = 0, 'B cannot edit A''s listing';
end $$;

-- B registers a dealer and cannot verify it
insert into public.dealers (owner_id, business_name, slug, verification_status)
values ('00000000-0000-0000-0000-00000000000b', 'Desert Motors', 'Desert Motors LLC', 'verified');
do $$
declare d record;
begin
  select * into d from public.dealers;
  assert d.verification_status = 'unverified', 'dealer cannot self-verify on insert';
  assert d.slug = 'desert-motors-llc', 'dealer slug normalised';
  assert public.is_dealer_member(d.id), 'creator becomes active owner member';
  insert into ids values ('dealer', d.id::text);
end $$;
update public.dealers set verification_status = 'submitted';
do $$ begin
  begin
    update public.dealers set verification_status = 'verified';
    raise exception 'FAIL: dealer verified itself';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;
end $$;

-- B (dealer owner) invites A by email; B cannot set a rejection reason
insert into public.dealer_members (dealer_id, invited_email, staff_role, status)
values ((select v::uuid from ids where k='dealer'), 'SELLER@test.local', 'sales', 'invited');
update public.dealers set rejection_reason = 'self-cleared';
do $$ begin
  assert (select rejection_reason from public.dealers) is null, 'dealer cannot set its own rejection reason';
end $$;

-- A claims the invitation
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
do $$ begin
  assert public.claim_dealer_invites() = 1, 'invite claimed by matching email (case-insensitive)';
  assert public.is_dealer_member((select v::uuid from ids where k='dealer')), 'A is now an active dealer member';
  assert (select role from public.profiles where id = '00000000-0000-0000-0000-00000000000a') = 'dealer_staff', 'A becomes dealer_staff';
  assert public.claim_dealer_invites() = 0, 'claiming twice does nothing';
  begin
    update public.dealer_members set staff_role = 'manager' where user_id = '00000000-0000-0000-0000-00000000000a';
    if found then raise exception 'FAIL: sales member promoted self'; end if;
  end;
end $$;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);

-- Anonymous visitor ------------------------------------------------------
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
do $$ begin
  assert (select count(*) from public.listings where not is_demo) = 0, 'anon cannot see pending listing';
  assert (select count(*) from public.dealers) = 0, 'anon cannot see unverified dealer';
  assert (select count(*) from public.vehicle_makes) > 50, 'anon can read makes';
end $$;

-- Service role (server): approve + publish, create a lead ----------------
set local role service_role;
select set_config('request.jwt.claims', '{"role":"service_role"}', true);
update public.listings set status = 'published', published_at = now(), expires_at = now() + interval '60 days'
where id = (select v::uuid from ids where k='listing');
insert into public.leads (listing_id, seller_id, name, phone, message)
select v::uuid, '00000000-0000-0000-0000-00000000000a', 'Buyer', '+971500000000', 'Is it available?' from ids where k='listing';

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
do $$ begin
  assert (select count(*) from public.listings where not is_demo) = 1, 'anon sees published listing';
  assert (select count(*) from public.leads) = 0, 'anon cannot read leads';
end $$;

-- Seller A manages the lead and the live listing ------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
update public.leads set status = 'contacted', notes = 'Called back';
do $$ begin
  assert (select status from public.leads limit 1) = 'contacted', 'seller updates lead status';
  begin
    update public.leads set name = 'Changed';
    raise exception 'FAIL: seller edited lead contact details';
  exception when insufficient_privilege then null;
  end;
end $$;
update public.listings set status = 'sold' where id = (select v::uuid from ids where k='listing');
do $$ begin
  assert (select sold_at is not null from public.listings where not is_demo limit 1), 'sold_at set when sold';
end $$;

-- B cannot read A's lead
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
do $$ begin
  assert (select count(*) from public.leads) = 0, 'B cannot read A''s leads';
end $$;

-- Admin C can read everything relevant
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', true);
do $$ begin
  assert public.is_staff(), 'admin is staff';
  assert (select count(*) from public.leads) = 1, 'admin reads leads';
  assert (select count(*) from public.dealers) = 1, 'admin reads unverified dealer';
end $$;

do $$ begin
  assert (select count(*) from public.contact_messages) = 0, 'admin reads contact messages (none yet)';
  begin
    perform public.expire_listings();
    raise exception 'FAIL: signed-in user ran expire_listings';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Expiry job (service role) -------------------------------------------
reset role;
insert into public.listings (seller_id, make_id, model_id, title, slug, price_aed, year, status, published_at, expires_at)
select '00000000-0000-0000-0000-00000000000b', (select v::bigint from ids where k='make'), (select v::bigint from ids where k='model'),
       '', 'x', 50000, 2020, 'published', now() - interval '70 days', now() - interval '1 day';
set local role service_role;
select set_config('request.jwt.claims', '{"role":"service_role"}', true);
do $$ begin
  assert public.expire_listings() = 1, 'expire_listings expires exactly the overdue listing (not demo cars)';
  assert (select count(*) from public.listings where seller_id = '00000000-0000-0000-0000-00000000000b' and status = 'expired') = 1, 'overdue listing is expired';
  assert (select count(*) from public.listings where is_demo and status = 'published') > 0, 'demo cars stay published';
end $$;

reset role;
\echo 'All RLS tests passed'
rollback;
