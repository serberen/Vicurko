-- Vicurko: database for approved Norwegian <-> Vicurko words.
-- Run this script in the Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.words (
  id uuid primary key default gen_random_uuid(),
  source_message_id text not null unique,
  source_channel_id text not null,
  norwegian text not null,
  vicurko text not null,
  part_of_speech text check (part_of_speech in ('Verb', 'Substantiv', 'Adjektiv') or part_of_speech is null),
  active boolean not null default true,
  approved_at timestamptz not null default now(),
  change_from_norwegian text,
  change_from_vicurko text,
  created_at timestamptz not null default now()
);

create index if not exists words_active_norwegian_idx
  on public.words (lower(norwegian)) where active = true;
create index if not exists words_active_vicurko_idx
  on public.words (lower(vicurko)) where active = true;

alter table public.words enable row level security;

-- Public website can read active dictionary entries only.
drop policy if exists "Public can read active Vicurko words" on public.words;
create policy "Public can read active Vicurko words"
  on public.words for select
  to anon, authenticated
  using (active = true);

-- The bot uses the service-role key on its private server process.
-- Never put the service-role key in website JavaScript or GitHub.
