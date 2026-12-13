-- Demo referrals are explicit, idempotent and advance only on a verified simulator acknowledgement.
alter table public.leads add column request_id uuid;
create unique index leads_user_request on public.leads(user_id, request_id) where request_id is not null;

create or replace function public.create_demo_referral(
  p_user uuid, p_request uuid, p_offer text, p_consent uuid, p_ref text, p_expected_path text, p_expected_partner text, p_path_lessons text[]
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  existing public.leads%rowtype;
  chosen public.offers%rowtype;
  permission public.consents%rowtype;
  result public.leads%rowtype;
  count_today integer;
begin
  -- Serialize creations per user, including rate-limit checks and request retries.
  perform 1 from public.user_stats where user_id = p_user for update;
  if not found then raise exception 'missing_user'; end if;
  select * into existing from public.leads where user_id = p_user and request_id = p_request;
  if found then
    if existing.offer_id <> p_offer then raise exception 'request_mismatch'; end if;
    return jsonb_build_object('leadId', existing.id, 'refCode', existing.ref_code,
      'redirectUrl', '/partner/' || existing.partner_id || '/' || existing.ref_code);
  end if;
  select o.* into chosen from public.offers o join public.partners p on p.id = o.partner_id
    where o.id = p_offer and o.path_id = p_expected_path and o.partner_id = p_expected_partner and o.active and p.active and p.is_fictional and o.product = 'investing';
  if not found then raise exception 'unavailable_offer'; end if;
  if not exists (select 1 from public.profiles p where p.id = p_user and p.is_adult and p.onboarded_at is not null and p.stage in ('first_job','experienced','self_employed')) then
    raise exception 'not_eligible';
  end if;
  select * into permission from public.consents where id = p_consent and user_id = p_user
    and partner_id = chosen.partner_id and purpose = 'partner_share' and notice_version = 'in-2026-12-v1'
    and not granted and cardinality(fields) = 0;
  if not found then raise exception 'invalid_permission'; end if;
  if permission.created_at < now() - interval '30 minutes' then raise exception 'stale_permission'; end if;
  if exists (select 1 from public.consents c where c.user_id = p_user and c.partner_id = chosen.partner_id
    and c.purpose = 'partner_share' and (c.created_at, c.id) > (permission.created_at, permission.id)) then
    raise exception 'stale_permission';
  end if;
  if cardinality(p_path_lessons) = 0 or exists (
    select 1 from unnest(p_path_lessons) as item(id)
    where not exists (select 1 from public.lesson_progress lp where lp.user_id = p_user and lp.lesson_id = item.id and lp.status = 'completed')
  ) then raise exception 'not_eligible'; end if;
  select count(*) into count_today from public.leads where user_id = p_user
    and (created_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date;
  if count_today >= 10 then raise exception 'rate_limited'; end if;
  insert into public.leads(ref_code, user_id, offer_id, partner_id, status, qualification, consent_id, shared_fields, request_id)
    values(p_ref, p_user, chosen.id, chosen.partner_id, 'created',
      jsonb_build_object('intent', chosen.product, 'path_completed', true), p_consent, '{}', p_request)
    returning * into result;
  insert into public.lead_events(lead_id, from_status, to_status, source) values (result.id, null, 'created', 'app');
  return jsonb_build_object('leadId', result.id, 'refCode', result.ref_code,
    'redirectUrl', '/partner/' || result.partner_id || '/' || result.ref_code);
end $$;
revoke all on function public.create_demo_referral(uuid, uuid, text, uuid, text, text, text, text[]) from public, anon, authenticated;
grant execute on function public.create_demo_referral(uuid, uuid, text, uuid, text, text, text, text[]) to service_role;

create or replace function public.transition_demo_referral(p_ref text, p_partner text, p_to text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare lead public.leads%rowtype; allowed boolean;
begin
  select l.* into lead from public.leads l join public.partners p on p.id = l.partner_id where l.ref_code = p_ref and l.partner_id = p_partner and p.is_fictional for update of l;
  if not found then raise exception 'not_found'; end if;
  allowed := case lead.status
    when 'created' then p_to = 'handed_off'
    when 'handed_off' then p_to = 'kyc_started'
    when 'kyc_started' then p_to in ('account_opened', 'rejected')
    when 'account_opened' then p_to = 'activated'
    else false end;
  if not allowed then return jsonb_build_object('status', lead.status, 'changed', false); end if;
  update public.leads set status = p_to where id = lead.id;
  insert into public.lead_events(lead_id, from_status, to_status, source) values (lead.id, lead.status, p_to, 'partner_postback');
  return jsonb_build_object('status', p_to, 'changed', true);
end $$;
revoke all on function public.transition_demo_referral(text, text, text) from public, anon, authenticated;
grant execute on function public.transition_demo_referral(text, text, text) to service_role;
