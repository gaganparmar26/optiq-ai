-- Optiq AI Supabase schema
-- Apply this script once in the Supabase SQL Editor for the project
-- you have explicitly selected for Optiq AI.
--
-- All public-schema tables have RLS enabled and direct anon/authenticated
-- access revoked. The Next.js server uses SUPABASE_SERVICE_ROLE_KEY only.
-- Never place the service role key in a NEXT_PUBLIC_* variable.

create extension if not exists pgcrypto;

create table if not exists public.optiq_daily_llm_budget (
  usage_day date primary key,
  actual_usd numeric(14, 8) not null default 0,
  reserved_usd numeric(14, 8) not null default 0,
  updated_at timestamptz not null default now(),
  constraint optiq_daily_llm_budget_nonnegative
    check (actual_usd >= 0 and reserved_usd >= 0)
);

create table if not exists public.optiq_llm_intake_requests (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  reserved_usd numeric(14, 8) not null,
  actual_usd numeric(14, 8) not null default 0,
  status text not null default 'reserved'
    check (status in ('reserved', 'settled')),
  created_at timestamptz not null default now(),
  settled_at timestamptz,
  constraint optiq_intake_costs_nonnegative
    check (reserved_usd >= 0 and actual_usd >= 0)
);

create index if not exists optiq_intake_ip_created_idx
  on public.optiq_llm_intake_requests (ip_hash, created_at desc);

create table if not exists public.optiq_ip_rate_limits (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  route_key text not null,
  created_at timestamptz not null default now()
);

create index if not exists optiq_ip_rate_limits_lookup_idx
  on public.optiq_ip_rate_limits (route_key, ip_hash, created_at desc);

create table if not exists public.optiq_reports (
  public_id uuid primary key default gen_random_uuid(),
  public_payload jsonb not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  constraint optiq_report_payload_object check (jsonb_typeof(public_payload) = 'object')
);

create index if not exists optiq_reports_created_idx
  on public.optiq_reports (created_at desc);

create table if not exists public.optiq_leads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.optiq_reports(public_id) on delete cascade,
  email text not null,
  company_name text,
  role text,
  monthly_spend_band text,
  lead_intent text not null default 'report'
    check (lead_intent in ('report', 'meterline_call', 'price_alert')),
  created_at timestamptz not null default now()
);

alter table public.optiq_leads
  add column if not exists lead_intent text not null default 'report';

do $
begin
  if not exists (
    select 1
      from pg_constraint
     where conname = 'optiq_leads_lead_intent_check'
       and conrelid = 'public.optiq_leads'::regclass
  ) then
    alter table public.optiq_leads
      add constraint optiq_leads_lead_intent_check
      check (lead_intent in ('report', 'meterline_call', 'price_alert'));
  end if;
end;
$;

create index if not exists optiq_leads_report_idx
  on public.optiq_leads (report_id, created_at desc);

-- Explicitly opt in the server role for the Supabase Data API. New table
-- exposure is no longer automatic on current Supabase projects.
grant usage on schema public to service_role;
grant select, insert, update, delete on
  public.optiq_daily_llm_budget,
  public.optiq_llm_intake_requests,
  public.optiq_ip_rate_limits,
  public.optiq_reports,
  public.optiq_leads
to service_role;

revoke all on
  public.optiq_daily_llm_budget,
  public.optiq_llm_intake_requests,
  public.optiq_ip_rate_limits,
  public.optiq_reports,
  public.optiq_leads
from anon, authenticated;

alter table public.optiq_daily_llm_budget enable row level security;
alter table public.optiq_llm_intake_requests enable row level security;
alter table public.optiq_ip_rate_limits enable row level security;
alter table public.optiq_reports enable row level security;
alter table public.optiq_leads enable row level security;

-- No anon/authenticated policies are created. Public reads happen only
-- through a server route that returns the sanitized public_payload.

create or replace function public.optiq_reserve_ai_intake(
  p_ip_hash text,
  p_reserved_usd numeric,
  p_daily_cap_usd numeric default 5,
  p_ip_limit integer default 10,
  p_window_seconds integer default 60
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_usage_day date := timezone('Asia/Kolkata', now())::date;
  v_actual numeric(14, 8);
  v_reserved numeric(14, 8);
  v_recent_count integer;
  v_request_id uuid;
begin
  if p_ip_hash is null or length(p_ip_hash) < 32
     or p_reserved_usd is null or p_reserved_usd <= 0
     or p_daily_cap_usd <= 0
     or p_ip_limit < 1 or p_window_seconds < 1 then
    return jsonb_build_object('allowed', false, 'reason', 'invalid_reservation');
  end if;

  -- Serialize requests from one IP for the rate limit check, then lock the
  -- daily budget row so concurrent IPs cannot reserve more than the cap.
  perform pg_advisory_xact_lock(hashtext(p_ip_hash));

  select count(*)::integer
    into v_recent_count
    from public.optiq_llm_intake_requests
   where ip_hash = p_ip_hash
     and created_at > now() - make_interval(secs => p_window_seconds);

  if v_recent_count >= p_ip_limit then
    return jsonb_build_object('allowed', false, 'reason', 'rate_limited');
  end if;

  insert into public.optiq_daily_llm_budget (usage_day)
  values (v_usage_day)
  on conflict (usage_day) do nothing;

  select actual_usd, reserved_usd
    into v_actual, v_reserved
    from public.optiq_daily_llm_budget
   where usage_day = v_usage_day
   for update;

  if v_actual + v_reserved + p_reserved_usd > p_daily_cap_usd then
    return jsonb_build_object(
      'allowed', false,
      'reason', 'daily_budget_exceeded',
      'daily_cap_usd', p_daily_cap_usd,
      'actual_usd', v_actual,
      'reserved_usd', v_reserved
    );
  end if;

  insert into public.optiq_llm_intake_requests (
    ip_hash, reserved_usd, status
  )
  values (p_ip_hash, p_reserved_usd, 'reserved')
  returning id into v_request_id;

  update public.optiq_daily_llm_budget
     set reserved_usd = reserved_usd + p_reserved_usd,
         updated_at = now()
   where usage_day = v_usage_day;

  return jsonb_build_object(
    'allowed', true,
    'request_id', v_request_id,
    'daily_cap_usd', p_daily_cap_usd,
    'actual_usd', v_actual,
    'reserved_usd', v_reserved + p_reserved_usd
  );
end;
$$;

create or replace function public.optiq_settle_ai_intake(
  p_request_id uuid,
  p_actual_usd numeric
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_request public.optiq_llm_intake_requests%rowtype;
  v_usage_day date;
  v_final_actual numeric(14, 8);
begin
  select *
    into v_request
    from public.optiq_llm_intake_requests
   where id = p_request_id
   for update;

  if not found then
    return jsonb_build_object('settled', false, 'reason', 'not_found');
  end if;

  if v_request.status <> 'reserved' then
    return jsonb_build_object('settled', false, 'reason', 'already_settled');
  end if;

  -- If measured usage is above the reservation, keep the reservation
  -- locked for manual reconciliation instead of releasing budget early.
  if p_actual_usd is not null and p_actual_usd > v_request.reserved_usd then
    return jsonb_build_object(
      'settled', false,
      'reason', 'actual_exceeds_reservation',
      'reserved_usd', v_request.reserved_usd,
      'actual_usd', p_actual_usd
    );
  end if;

  -- Missing usage metadata consumes the full reservation conservatively.
  v_final_actual := greatest(
    0,
    coalesce(p_actual_usd, v_request.reserved_usd)
  );
  v_usage_day := timezone('Asia/Kolkata', v_request.created_at)::date;

  update public.optiq_daily_llm_budget
     set reserved_usd = greatest(0, reserved_usd - v_request.reserved_usd),
         actual_usd = actual_usd + v_final_actual,
         updated_at = now()
   where usage_day = v_usage_day;

  update public.optiq_llm_intake_requests
     set actual_usd = v_final_actual,
         status = 'settled',
         settled_at = now()
   where id = p_request_id;

  return jsonb_build_object(
    'settled', true,
    'actual_usd', v_final_actual
  );
end;
$$;

create or replace function public.optiq_check_ip_rate_limit(
  p_ip_hash text,
  p_route_key text,
  p_limit integer default 5,
  p_window_seconds integer default 3600
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_count integer;
begin
  if p_ip_hash is null or length(p_ip_hash) < 32
     or p_route_key is null or length(p_route_key) < 1
     or p_limit < 1 or p_window_seconds < 1 then
    return jsonb_build_object('allowed', false, 'reason', 'invalid_request');
  end if;

  perform pg_advisory_xact_lock(hashtext(p_route_key || ':' || p_ip_hash));

  select count(*)::integer
    into v_count
    from public.optiq_ip_rate_limits
   where ip_hash = p_ip_hash
     and route_key = p_route_key
     and created_at > now() - make_interval(secs => p_window_seconds);

  if v_count >= p_limit then
    return jsonb_build_object('allowed', false, 'reason', 'rate_limited');
  end if;

  insert into public.optiq_ip_rate_limits (ip_hash, route_key)
  values (p_ip_hash, p_route_key);

  return jsonb_build_object('allowed', true, 'remaining', p_limit - v_count - 1);
end;
$$;

revoke all on function public.optiq_reserve_ai_intake(text, numeric, numeric, integer, integer) from public, anon, authenticated;
revoke all on function public.optiq_settle_ai_intake(uuid, numeric) from public, anon, authenticated;
revoke all on function public.optiq_check_ip_rate_limit(text, text, integer, integer) from public, anon, authenticated;

grant execute on function public.optiq_reserve_ai_intake(text, numeric, numeric, integer, integer) to service_role;
grant execute on function public.optiq_settle_ai_intake(uuid, numeric) to service_role;
grant execute on function public.optiq_check_ip_rate_limit(text, text, integer, integer) to service_role;

-- Review the schema and run Supabase Advisors after applying it.


-- Create the report and its private lead row in one transaction. The public
-- payload is supplied by the server after recomputing costs; it must never
-- contain the lead's email, company name, or role.
create or replace function public.optiq_create_report_and_lead(
  p_public_payload jsonb,
  p_email text,
  p_company_name text default null,
  p_role text default null,
  p_monthly_spend_band text default null,
  p_lead_intent text default 'report'
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_public_id uuid;
begin
  if p_public_payload is null
     or jsonb_typeof(p_public_payload) <> 'object'
     or p_email is null
     or length(p_email) > 254
     or p_email !~* '^[^@[:space:]]+@[^@[:space:]]+\\.[^@[:space:]]+$'
     or p_lead_intent not in ('report', 'meterline_call', 'price_alert') then
    raise exception 'Invalid report or lead payload';
  end if;

  insert into public.optiq_reports (public_payload)
  values (p_public_payload)
  returning public_id into v_public_id;

  insert into public.optiq_leads (
    report_id,
    email,
    company_name,
    role,
    monthly_spend_band,
    lead_intent
  )
  values (
    v_public_id,
    lower(trim(p_email)),
    nullif(trim(p_company_name), ''),
    nullif(trim(p_role), ''),
    nullif(trim(p_monthly_spend_band), ''),
    p_lead_intent
  );

  return v_public_id;
end;
$$;

revoke all on function public.optiq_create_report_and_lead(jsonb, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.optiq_create_report_and_lead(jsonb, text, text, text, text, text)
  to service_role;
