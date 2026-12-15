require("dotenv").config();
const {
  Client,
  GatewayIntentBits,
  Partials,
} = require("discord.js");
const { createClient } = require("@supabase/supabase-js");

const {
  DISCORD_TOKEN,
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  ADD_WORDS_CHANNEL_ID = "1026443101188935740",
  CHANGE_WORDS_CHANNEL_ID = "1026235145017114684",
} = process.env;

if (!DISCORD_TOKEN || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("Mangler DISCORD_TOKEN, SUPABASE_URL eller SUPABASE_SERVICE_ROLE_KEY.");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const CHANNELS = new Set([ADD_WORDS_CHANNEL_ID, CHANGE_WORDS_CHANNEL_ID]);
const APPROVAL_EMOJI = "✅";
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

function normalize(value) {
  return String(value || "").trim().toLocaleLowerCase("no");
}

function parseWordLine(line) {
  const match = line.match(/^\s*(.+?)\s*\/\s*(.+?)\s*$/);
  if (!match) return null;
  const norwegian = match[1].trim();
  let right = match[2].trim();
  const typeMatch = right.match(/\s+([VSA])\s*$/i);
  const typeCode = typeMatch ? typeMatch[1].toUpperCase() : null;
  if (typeMatch) right = right.slice(0, typeMatch.index).trim();
  const pos = ({ V: "Verb", S: "Substantiv", A: "Adjektiv" })[typeCode] || null;
  if (!norwegian || !right) return null;
  return { norwegian, vicurko: right, pos };
}

function parseAddition(content) {
  const lines = String(content || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  for (const line of lines) {
    const parsed = parseWordLine(line);
    if (parsed) return parsed;
  }
  return null;
}

function parseChange(content) {
  const lines = String(content || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const candidates = lines.map(parseWordLine).filter(Boolean);
  if (candidates.length < 2) return null;
  return { before: candidates[0], after: candidates[1] };
}

async function approvedByTwo(message) {
  const reaction = message.reactions.cache.get(APPROVAL_EMOJI);
  if (!reaction) return false;
  try {
    const users = await reaction.users.fetch();
    return users.filter(user => !user.bot).size >= 2;
  } catch (error) {
    console.error("Kunne ikke hente reaksjoner:", error.message);
    return false;
  }
}

async function upsertApprovedWord(message, word, extra = {}) {
  const payload = {
    source_message_id: message.id,
    source_channel_id: message.channelId,
    norwegian: word.norwegian,
    vicurko: word.vicurko,
    part_of_speech: word.pos || extra.partOfSpeech || null,
    active: true,
    approved_at: new Date().toISOString(),
    change_from_norwegian: extra.before?.norwegian || null,
    change_from_vicurko: extra.before?.vicurko || null,
  };

  if (extra.before) {
    const { error: deactivateError } = await supabase
      .from("words")
      .update({ active: false })
      .ilike("norwegian", extra.before.norwegian)
      .ilike("vicurko", extra.before.vicurko)
      .eq("active", true);
    if (deactivateError) throw deactivateError;
  }

  const { error } = await supabase
    .from("words")
    .upsert(payload, { onConflict: "source_message_id" });
  if (error) throw error;
  console.log("Synkronisert:", payload.norwegian, "/", payload.vicurko);
}

async function deactivateUnapproved(message) {
  const { data: existing, error } = await supabase
    .from("words")
    .select("*")
    .eq("source_message_id", message.id)
    .maybeSingle();
  if (error) throw error;
  if (!existing || !existing.active) return;

  const { error: deactivateError } = await supabase
    .from("words")
    .update({ active: false })
    .eq("source_message_id", message.id);
  if (deactivateError) throw deactivateError;

  if (existing.change_from_norwegian && existing.change_from_vicurko) {
    const { error: restoreError } = await supabase
      .from("words")
      .update({ active: true })
      .ilike("norwegian", existing.change_from_norwegian)
      .ilike("vicurko", existing.change_from_vicurko);
    if (restoreError) throw restoreError;
  }
}

async function processMessage(message) {
  if (!message || message.author?.bot || !CHANNELS.has(message.channelId)) return;
  const isApproved = await approvedByTwo(message);
  if (!isApproved) {
    await deactivateUnapproved(message);
    return;
  }

  if (message.channelId === ADD_WORDS_CHANNEL_ID) {
    const word = parseAddition(message.content);
    if (word) await upsertApprovedWord(message, word);
    return;
  }

  if (message.channelId === CHANGE_WORDS_CHANNEL_ID) {
    const change = parseChange(message.content);
    if (!change) return;
    const { data: alreadySynced, error: existingError } = await supabase
      .from("words")
      .select("active, norwegian, vicurko")
      .eq("source_message_id", message.id)
      .maybeSingle();
    if (existingError) throw existingError;
    if (alreadySynced?.active &&
        normalize(alreadySynced.norwegian) === normalize(change.after.norwegian) &&
        normalize(alreadySynced.vicurko) === normalize(change.after.vicurko)) return;

    const { data: oldWord, error } = await supabase
      .from("words")
      .select("part_of_speech")
      .ilike("norwegian", change.before.norwegian)
      .ilike("vicurko", change.before.vicurko)
      .eq("active", true)
      .maybeSingle();
    if (error) throw error;
    await upsertApprovedWord(message, change.after, {
      before: change.before,
      partOfSpeech: oldWord?.part_of_speech || null,
    });
  }
}

async function safelyProcess(message) {
  try {
    await processMessage(message);
  } catch (error) {
    console.error("Feil ved behandling av melding", message?.id, error);
  }
}

async function syncChannelHistory(channelId) {
  const channel = await client.channels.fetch(channelId);
  if (!channel?.isTextBased() || !channel.messages) {
    console.warn("Kanalen kunne ikke leses:", channelId);
    return;
  }
  console.log("Leser kanalhistorikk:", channelId);
  let before;
  const allMessages = [];
  while (true) {
    const batch = await channel.messages.fetch({ limit: 100, ...(before ? { before } : {}) });
    if (!batch.size) break;
    allMessages.push(...batch.values());
    before = batch.last().id;
    if (batch.size < 100) break;
  }
  // Process oldest first so later approved changes always win during the initial import.
  allMessages.sort((a, b) => a.createdTimestamp - b.createdTimestamp);
  for (const message of allMessages) await safelyProcess(message);
  console.log("Historikk lest:", channelId, allMessages.length, "meldinger");
}

async function syncRecentChannelHistory(channelId) {
  const channel = await client.channels.fetch(channelId);
  if (!channel?.isTextBased() || !channel.messages) {
    console.warn("Kanalen kunne ikke leses ved timesjekk:", channelId);
    return;
  }
  // Timesjekk av de nyeste meldingene er en sikkerhetskopi for meldinger
  // botten eventuelt ikke fikk med seg mens den var frakoblet.
  const recent = await channel.messages.fetch({ limit: 100 });
  const messages = [...recent.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp);
  for (const message of messages) await safelyProcess(message);
  console.log("Timesjekk fullført:", channelId, messages.length, "meldinger");
}

let hourlySyncRunning = false;

client.once("ready", async () => {
  console.log(`Vicurko Bot er pålogget som ${client.user.tag}`);
  for (const channelId of CHANNELS) await syncChannelHistory(channelId);

  // Kontroller nye/godkjente meldinger i begge Vicurko-kanalene hver time.
  setInterval(async () => {
    if (hourlySyncRunning) return;
    hourlySyncRunning = true;
    try {
      for (const channelId of CHANNELS) await syncRecentChannelHistory(channelId);
    } catch (error) {
      console.error("Feil under timesynkronisering:", error);
    } finally {
      hourlySyncRunning = false;
    }
  }, 60 * 60 * 1000);
  console.log("Timesynkronisering aktivert (hver 60. minutt).");
});

client.on("messageCreate", safelyProcess);
client.on("messageReactionAdd", async (reaction) => {
  if (reaction.partial) {
    try { await reaction.fetch(); } catch { return; }
  }
  if (reaction.emoji.name === APPROVAL_EMOJI) {
    const message = reaction.message.partial ? await reaction.message.fetch() : reaction.message;
    await safelyProcess(message);
  }
});
client.on("messageReactionRemove", async (reaction) => {
  if (reaction.partial) {
    try { await reaction.fetch(); } catch { return; }
  }
  if (reaction.emoji.name === APPROVAL_EMOJI) {
    const message = reaction.message.partial ? await reaction.message.fetch() : reaction.message;
    await safelyProcess(message);
  }
});

client.login(DISCORD_TOKEN);
