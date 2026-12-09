-- Adds ad tracking to an existing leads table (skip if you ran the newer schema.sql).
alter table leads
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text,
  add column if not exists utm_content text,
  add column if not exists referrer text;

create index if not exists leads_utm_source_idx on leads (utm_source);
