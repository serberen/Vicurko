-- Vicurko incremental Discord sync state
create table if not exists public.discord_sync_state (
  channel_id text primary key,
  last_message_id text,
  backfill_cursor text,
  backfill_complete boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Gjør oppsettet trygt å kjøre også dersom tabellen allerede finnes.
alter table public.discord_sync_state
  add column if not exists backfill_cursor text;

alter table public.discord_sync_state
  add column if not exists backfill_complete boolean not null default false;
alter table public.discord_sync_state enable row level security;
-- No public policies: only the server-side service-role key can read/write cursors.

-- Enable pg_cron, pg_net and supabase_vault in Database > Extensions first.
-- Then store secrets in Vault. Replace the placeholder with the SAME value
-- you configure as SYNC_TRIGGER_SECRET in Edge Function secrets.
select vault.create_secret(
  'https://sonvejvxwadicvrrbswx.supabase.co',
  'vicurko_project_url'
);
select vault.create_secret(
  'REPLACE_WITH_YOUR_LONG_RANDOM_SYNC_TRIGGER_SECRET',
  'vicurko_sync_trigger_secret'
);

-- 23:05 UTC = 00:05 Norway during winter time, 01:05 during summer time.
select cron.schedule(
  'vicurko-nightly-discord-sync',
  '5 23 * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'vicurko_project_url')
      || '/functions/v1/vicurko-sync',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-sync-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'vicurko_sync_trigger_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);
