-- Enable resumable historical Discord backfill.
alter table public.discord_sync_state
  add column if not exists backfill_cursor text,
  add column if not exists backfill_complete boolean not null default false;

-- Start historical import from the beginning of each channel.
update public.discord_sync_state
set backfill_cursor = null,
    backfill_complete = false,
    updated_at = now();
