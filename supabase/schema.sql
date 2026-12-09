-- Locale landing page leads. Run once in the Supabase SQL editor.

create table leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business_name text,
  email text not null,
  phone text not null,
  looking_for text[] not null default '{}',
  budget text,
  message text,
  past_experience text,
  score int not null default 0,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  referrer text,
  created_at timestamptz not null default now()
);

create index leads_created_at_idx on leads (created_at desc);
create index leads_score_idx on leads (score desc);

-- Row level security on with no policies: the public anon key can't read or write.
-- Only the server (service role key) can touch this table.
alter table leads enable row level security;
