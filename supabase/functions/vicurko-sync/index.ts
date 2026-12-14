import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const env = (k: string) => Deno.env.get(k) ?? "";
const url = env("SUPABASE_URL");
const service = env("SUPABASE_SERVICE_ROLE_KEY");
const token = env("DISCORD_TOKEN");
const trigger = env("SYNC_TRIGGER_SECRET");
const addChannel = "1026443101188935740";
const changeChannel = "1026235145017114684";
const channels = [addChannel, changeChannel];
const db = createClient(url, service, { auth: { persistSession: false } });
const startedAt = Date.now();
const MAX_RUNTIME = 120_000;
const api = "https://discord.com/api/v10";

async function discord(path: string): Promise<any> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const response = await fetch(api + path, {
      headers: { Authorization: "Bot " + token },
    });
    if (response.status === 429) {
      const body = await response.json().catch(() => ({}));
      const waitMs = Math.ceil(Number(body.retry_after ?? 2) * 1000) + 250;
      if (Date.now() - startedAt + waitMs > MAX_RUNTIME - 5000) {
        throw new Error("Discord rate limit: run again to continue; retry after " + body.retry_after + " seconds");
      }
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      continue;
    }
    if (response.status >= 500 && attempt < 4) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
      continue;
    }
    if (!response.ok) throw new Error("Discord " + response.status + ": " + await response.text());
    return response.status === 204 ? null : await response.json();
  }
  throw new Error("Discord request retries exhausted");
}

type Word = { norwegian: string; vicurko: string; pos: string | null };

function parseLine(line: string): Word | null {
  const match = line.match(/^\s*(.+?)\s*\/\s*(.+?)\s*$/);
  if (!match) return null;
  let vicurko = match[2].trim();
  const suffix = vicurko.match(/\s+([VSA])\s*$/i);
  const pos = suffix
    ? ({ V: "Verb", S: "Substantiv", A: "Adjektiv" } as Record<string, string>)[suffix[1].toUpperCase()]
    : null;
  if (suffix) vicurko = vicurko.slice(0, suffix.index).trim();
  return match[1].trim() && vicurko
    ? { norwegian: match[1].trim(), vicurko, pos }
    : null;
}

function parseAddition(content: string): Word | null {
  for (const line of content.split(/\r?\n/)) {
    const word = parseLine(line);
    if (word) return word;
  }
  return null;
}

function parseChange(content: string) {
  const words = content.split(/\r?\n/).map(parseLine).filter((word): word is Word => !!word);
  return words.length >= 2 ? { before: words[0], after: words[1] } : null;
}

function hasCheckmark(message: any): boolean {
  return (message.reactions ?? []).some((reaction: any) =>
    reaction.emoji?.name === "✅" || reaction.emoji?.name === "white_check_mark"
  );
}

async function hasTwoHumanApprovals(message: any): Promise<boolean> {
  if (!hasCheckmark(message)) return false;
  const users = await discord(
    "/channels/" + message.channel_id + "/messages/" + message.id +
    "/reactions/%E2%9C%85?limit=100"
  ) as any[];
  return Array.isArray(users) &&
    new Set(users.filter((user) => !user.bot).map((user) => user.id)).size >= 2;
}

async function getState(channelId: string) {
  const { data, error } = await db.from("discord_sync_state")
    .select("last_message_id, backfill_cursor, backfill_complete")
    .eq("channel_id", channelId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function saveState(channelId: string, values: Record<string, unknown>) {
  const { error } = await db.from("discord_sync_state").upsert(
    { channel_id: channelId, updated_at: new Date().toISOString(), ...values },
    { onConflict: "channel_id" },
  );
  if (error) throw error;
}

async function deactivateSource(messageId: string) {
  const { data, error } = await db.from("words").select("*")
    .eq("source_message_id", messageId).maybeSingle();
  if (error) throw error;
  if (!data?.active) return;
  const { error: updateError } = await db.from("words").update({ active: false })
    .eq("source_message_id", messageId);
  if (updateError) throw updateError;
  if (data.change_from_norwegian && data.change_from_vicurko) {
    const { error: restoreError } = await db.from("words").update({ active: true })
      .ilike("norwegian", data.change_from_norwegian)
      .ilike("vicurko", data.change_from_vicurko);
    if (restoreError) throw restoreError;
  }
}

async function saveWord(message: any, word: Word, before?: Word) {
  if (before) {
    const { error } = await db.from("words").update({ active: false })
      .ilike("norwegian", before.norwegian)
      .ilike("vicurko", before.vicurko)
      .eq("active", true);
    if (error) throw error;
  }
  const { error } = await db.from("words").upsert({
    source_message_id: message.id,
    source_channel_id: message.channel_id,
    norwegian: word.norwegian,
    vicurko: word.vicurko,
    part_of_speech: word.pos ?? before?.pos ?? null,
    active: true,
    approved_at: message.timestamp ?? new Date().toISOString(),
    change_from_norwegian: before?.norwegian ?? null,
    change_from_vicurko: before?.vicurko ?? null,
  }, { onConflict: "source_message_id" });
  if (error) throw error;
}

async function processMessage(message: any) {
  if (message.author?.bot) return;
  if (!(await hasTwoHumanApprovals(message))) {
    await deactivateSource(message.id);
    return;
  }

  if (message.channel_id === addChannel) {
    const word = parseAddition(message.content ?? "");
    if (word) await saveWord(message, word);
    return;
  }

  const change = parseChange(message.content ?? "");
  if (!change) return;
  const { data, error } = await db.from("words").select("part_of_speech")
    .ilike("norwegian", change.before.norwegian)
    .ilike("vicurko", change.before.vicurko)
    .eq("active", true).maybeSingle();
  if (error) throw error;
  await saveWord(message, {
    ...change.after,
    pos: change.after.pos ?? data?.part_of_speech ?? null,
  }, change.before);
}

async function backfill(channelId: string) {
  const state = await getState(channelId);
  if (state?.backfill_complete) return { channel: channelId, backfill: "complete", processed: 0 };

  let after = state?.backfill_cursor ?? "0";
  let processed = 0;
  while (Date.now() - startedAt < MAX_RUNTIME - 12_000) {
    const page = await discord(
      "/channels/" + channelId + "/messages?after=" + after + "&limit=100"
    ) as any[];
    if (!page.length) {
      await saveState(channelId, {
        backfill_cursor: after,
        backfill_complete: true,
        last_message_id: after === "0" ? null : after,
      });
      return { channel: channelId, backfill: "complete", processed };
    }

    page.sort((a, b) => BigInt(a.id) < BigInt(b.id) ? -1 : BigInt(a.id) > BigInt(b.id) ? 1 : 0);
    for (const message of page) {
      if (Date.now() - startedAt >= MAX_RUNTIME - 12_000) break;
      await processMessage(message);
      after = message.id;
      processed++;
    }
    await saveState(channelId, {
      backfill_cursor: after,
      last_message_id: after,
      backfill_complete: false,
    });
    if (page.length < 100) {
      await saveState(channelId, {
        backfill_cursor: after,
        last_message_id: after,
        backfill_complete: true,
      });
      return { channel: channelId, backfill: "complete", processed };
    }
  }
  return { channel: channelId, backfill: "continuing", processed, nextAfter: after };
}

async function incremental(channelId: string) {
  const state = await getState(channelId);
  let after = state?.last_message_id ?? "0";
  let processed = 0;
  while (Date.now() - startedAt < MAX_RUNTIME - 12_000) {
    const page = await discord(
      "/channels/" + channelId + "/messages?after=" + after + "&limit=100"
    ) as any[];
    if (!page.length) break;
    page.sort((a, b) => BigInt(a.id) < BigInt(b.id) ? -1 : BigInt(a.id) > BigInt(b.id) ? 1 : 0);
    for (const message of page) {
      if (Date.now() - startedAt >= MAX_RUNTIME - 12_000) break;
      await processMessage(message);
      after = message.id;
      processed++;
      await saveState(channelId, { last_message_id: after });
    }
    if (page.length < 100) break;
  }
  return { channel: channelId, mode: "incremental", processed, cursor: after };
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!trigger || request.headers.get("x-sync-secret") !== trigger) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!url || !service || !token) {
    return Response.json({ error: "Missing server secrets" }, { status: 500 });
  }

  try {
    const results = [];
    for (const channelId of channels) {
      if (Date.now() - startedAt >= MAX_RUNTIME - 12_000) break;
      const state = await getState(channelId);
      if (!state?.backfill_complete) results.push(await backfill(channelId));
      else results.push(await incremental(channelId));
    }
    return Response.json({ ok: true, results, durationMs: Date.now() - startedAt });
  } catch (error) {
    console.error(error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
});
