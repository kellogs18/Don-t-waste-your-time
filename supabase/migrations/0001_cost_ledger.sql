-- M1: cost ledger + monthly total for the Gemini kill switch.
-- The full schema (profiles, scans, items, ebay_cache) arrives in later migrations.

create table if not exists cost_ledger (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  service text not null check (service in ('gemini', 'ebay')),
  est_cost_eur numeric(10, 6) not null,
  tokens_in int,
  tokens_out int,
  latency_ms int,
  user_id uuid,   -- filled from M4
  scan_id uuid,   -- filled from M4
  meta jsonb
);

create index if not exists cost_ledger_created_at_idx on cost_ledger (created_at);

-- Service role only: RLS on, no policies.
alter table cost_ledger enable row level security;

-- Spend in the current calendar month, Europe/Paris time.
create or replace function month_cost_eur()
returns numeric
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(sum(est_cost_eur), 0)
  from cost_ledger
  where created_at >= (date_trunc('month', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris');
$$;

revoke execute on function month_cost_eur() from public, anon, authenticated;
grant execute on function month_cost_eur() to service_role;
