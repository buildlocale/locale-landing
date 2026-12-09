-- Adds the "worked with a consultant or agency before?" answer.
alter table leads add column if not exists past_experience text;
