-- =====================================================================
-- 009 · Dealer portal: rejection reason, team invites, listing views
-- =====================================================================

alter table public.dealers add column rejection_reason text;
create index dealers_verification_idx on public.dealers (verification_status);
create index dealer_members_invited_email_idx on public.dealer_members (lower(invited_email)) where user_id is null;

-- Dealers can't change their own rejection reason.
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
    new.rejection_reason := null;
    if new.verification_status not in ('unverified', 'submitted') then
      new.verification_status := 'unverified';
    end if;
  else
    new.owner_id := old.owner_id;
    new.plan := old.plan;
    new.verified_at := old.verified_at;
    new.rejection_reason := old.rejection_reason;
    if new.verification_status is distinct from old.verification_status
       and not (old.verification_status in ('unverified', 'rejected') and new.verification_status = 'submitted') then
      raise exception 'Dealers can only submit their profile for verification';
    end if;
    -- Editing the licence details of a verified dealer sends it back for checking.
    if old.verification_status = 'verified' and (
         new.trade_licence_no is distinct from old.trade_licence_no
      or new.licence_doc_path is distinct from old.licence_doc_path
      or new.business_name is distinct from old.business_name
    ) then
      new.verification_status := 'submitted';
    end if;
  end if;
  new.slug := public.slugify(new.slug);
  return new;
end;
$$;
revoke execute on function public.dealers_before_write() from public, anon, authenticated;

-- Accept pending team invitations sent to the signed-in user's email.
create or replace function public.claim_dealer_invites()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_email text;
  n integer;
begin
  if v_uid is null then
    return 0;
  end if;
  select lower(email) into v_email from auth.users where id = v_uid;
  if v_email is null then
    return 0;
  end if;

  update public.dealer_members m
     set user_id = v_uid, status = 'active', updated_at = now()
   where m.user_id is null
     and m.status = 'invited'
     and lower(m.invited_email) = v_email
     and not exists (select 1 from public.dealer_members x where x.dealer_id = m.dealer_id and x.user_id = v_uid);
  get diagnostics n = row_count;

  if n > 0 then
    update public.profiles set role = 'dealer_staff' where id = v_uid and role = 'user';
  end if;
  return n;
end;
$$;
revoke execute on function public.claim_dealer_invites() from public, anon;
grant execute on function public.claim_dealer_invites() to authenticated;

-- Count a page view on a published listing.
create or replace function public.increment_listing_view(p_listing_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.listings set view_count = view_count + 1
   where id = p_listing_id and status = 'published';
$$;
revoke execute on function public.increment_listing_view(uuid) from public;
grant execute on function public.increment_listing_view(uuid) to anon, authenticated;
