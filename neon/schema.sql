-- Optiq AI Neon PostgreSQL schema
-- Apply once to the Optiq AI database using the Neon SQL Editor.
-- The application connects only from trusted Next.js server routes using DATABASE_URL.
-- Do not expose this connection string to browser code or NEXT_PUBLIC_* variables.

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

create index if not exists optiq_leads_report_idx
  on public.optiq_leads (report_id, created_at desc);

-- Reserve estimated Gemini spend atomically before making the provider request.
create or replace function public.optiq_reserve_ai_intake(
  p_ip_hash text,
  p_reserved_usd numeric,
  p_daily_cap_usd numeric default 5,
  p_ip_limit integer default 10,
  p_window_seconds integer default 60
)
returns jsonb
language plpgsql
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

  perform pg_advisory_xact_lock(hashtextextended(p_ip_hash, 0));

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

  insert into public.optiq_llm_intake_requests (ip_hash, reserved_usd, status)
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

-- Settle the reservation after Gemini responds. Missing usage metadata consumes
-- the full reservation; an overage remains reserved for manual reconciliation.
create or replace function public.optiq_settle_ai_intake(
  p_request_id uuid,
  p_actual_usd numeric
)
returns jsonb
language plpgsql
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

  if p_actual_usd is not null and p_actual_usd > v_request.reserved_usd then
    return jsonb_build_object(
      'settled', false,
      'reason', 'actual_exceeds_reservation',
      'reserved_usd', v_request.reserved_usd,
      'actual_usd', p_actual_usd
    );
  end if;

  v_final_actual := greatest(0, coalesce(p_actual_usd, v_request.reserved_usd));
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

  return jsonb_build_object('settled', true, 'actual_usd', v_final_actual);
end;
$$;

-- Persistent request throttling for report creation and other protected routes.
create or replace function public.optiq_check_ip_rate_limit(
  p_ip_hash text,
  p_route_key text,
  p_limit integer default 5,
  p_window_seconds integer default 3600
)
returns jsonb
language plpgsql
as $$
declare
  v_count integer;
begin
  if p_ip_hash is null or length(p_ip_hash) < 32
     or p_route_key is null or length(p_route_key) < 1
     or p_limit < 1 or p_window_seconds < 1 then
    return jsonb_build_object('allowed', false, 'reason', 'invalid_request');
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_route_key || ':' || p_ip_hash, 0));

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

-- Save public report data and private lead details as one database transaction.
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
as $$
declare
  v_public_id uuid;
begin
  if p_public_payload is null
     or jsonb_typeof(p_public_payload) <> 'object'
     or p_email is null
     or length(p_email) > 254
     or p_email !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
     or p_lead_intent not in ('report', 'meterline_call', 'price_alert') then
    raise exception 'Invalid report or lead payload';
  end if;

  insert into public.optiq_reports (public_payload)
  values (p_public_payload)
  returning public_id into v_public_id;

  insert into public.optiq_leads (
    report_id, email, company_name, role, monthly_spend_band, lead_intent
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
