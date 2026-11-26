-- Allow Mistral as an identification provider in the cost ledger.
alter table cost_ledger drop constraint if exists cost_ledger_service_check;
alter table cost_ledger add constraint cost_ledger_service_check
  check (service in ('gemini', 'mistral', 'ebay'));
