#!/usr/bin/env node
/**
 * VibeEdit's Free Media Asset Fetcher (Node 20+, zero extra npm deps)
 *
 * Pulls ready-to-use assets into public/assets/common/ with license credits:
 *   - Avatars (NO KEY):   DiceBear v9 SVG API
 *   - Anime (NO KEY):     Jikan v4 API (top anime posters + metadata)
 *   - SFX / BGM (NO KEY): Openverse Audio API (CC0 / CC-BY commercial-safe)
 *   - GIFs (FREE KEY):    GIPHY API (optional GIPHY_API_KEY in .env)
 *
 * Usage:
 *   node scripts/fetch-assets.mjs all
 *   node scripts/fetch-assets.mjs avatars
 *   node scripts/fetch-assets.mjs anime
 *   node scripts/fetch-assets.mjs audio --q "cinematic whoosh" --out whoosh
 *   node scripts/fetch-assets.mjs gif --q "mind blown" --out mind_blown
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const COMMON = path.join(ROOT, "public", "assets", "common");
const CREDITS_FILE = path.join(COMMON, "credits.json");

function loadEnv() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[k]) process.env[k] = v;
  }
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function readCredits() {
  if (!fs.existsSync(CREDITS_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(CREDITS_FILE, "utf8"));
  } catch {
    return [];
  }
}

function saveCredit(entry) {
  ensureDir(COMMON);
  const list = readCredits().filter((item) => item.file !== entry.file);
  list.push({ ...entry, fetchedAt: new Date().toISOString() });
  fs.writeFileSync(CREDITS_FILE, JSON.stringify(list, null, 2));
}

function parseArg(flag, fallback = "") {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) return process.argv[idx + 1];
  return fallback;
}

async function downloadFile(url, destPath) {
  const res = await fetch(url, {
    headers: { "User-Agent": "VibeEditAssetFetcher/1.0" },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  ensureDir(path.dirname(destPath));
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

async function fetchAvatars() {
  const dir = path.join(COMMON, "avatars");
  ensureDir(dir);
  const specs = [
    {
      name: "chalchitra.svg",
      style: "avataaars",
      query: "seed=ChalchitraHost&clothing=blazerAndShirt&clothingColor=262e33&accessories=round&top=shortRound&backgroundColor=1b2222",
    },
    {
      name: "other_ott.svg",
      style: "avataaars",
      query: "seed=PaidOttBoss&clothing=collarAndSweater&clothingColor=652126&accessories=wayfarers&top=shortFlat&eyebrows=angry&backgroundColor=241d1f",
    },
    {
      name: "viewer.svg",
      style: "avataaars",
      query: "seed=MovieViewer&clothing=hoodie&clothingColor=3c4f5c&top=shortWaved&backgroundColor=171a20",
    },
    {
      name: "host.svg",
      style: "notionists",
      query: "seed=VibeEditor&backgroundColor=1b1d24",
    },
  ];
  for (const s of specs) {
    const url = `https://api.dicebear.com/9.x/${s.style}/svg?${s.query}`;
    const dest = path.join(dir, s.name);
    const bytes = await downloadFile(url, dest);
    saveCredit({
      file: `common/avatars/${s.name}`,
      source: "DiceBear v9 API",
      license: "CC0 / DiceBear Free",
      url,
    });
    console.log(`[avatars] ${s.name} (${Math.round(bytes / 1024)} KB)`);
  }
}

async function fetchAnimeFromAniList() {
  const res = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": "VibeEditAssetFetcher/1.0",
    },
    body: JSON.stringify({
      query: `{ Page(page:1, perPage:6) { media(type:ANIME, sort:POPULARITY_DESC) { title { english romaji } averageScore seasonYear episodes siteUrl coverImage { extraLarge large } } } }`,
    }),
  });
  if (!res.ok) throw new Error(`AniList HTTP ${res.status}`);
  const data = await res.json();
  return (data?.data?.Page?.media || []).map((m) => ({
    title: m.title?.english || m.title?.romaji,
    score: m.averageScore ? m.averageScore / 10 : null,
    year: m.seasonYear || null,
    episodes: m.episodes || null,
    url: m.siteUrl,
    imgUrl: m.coverImage?.extraLarge || m.coverImage?.large,
    source: "AniList GraphQL API",
  }));
}

async function fetchAnime() {
  const dir = path.join(COMMON, "anime");
  ensureDir(dir);
  let items = [];
  try {
    const res = await fetch(
      "https://api.jikan.moe/v4/top/anime?filter=bypopularity&limit=6",
      { headers: { "User-Agent": "VibeEditAssetFetcher/1.0" } }
    );
    if (!res.ok) throw new Error(`Jikan HTTP ${res.status}`);
    const data = await res.json();
    items = (data.data || []).map((item) => ({
      title: item.title_english || item.title,
      score: item.score,
      year: item.year || null,
      episodes: item.episodes || null,
      url: item.url,
      imgUrl:
        item?.images?.jpg?.large_image_url || item?.images?.jpg?.image_url,
      source: "Jikan API v4 (MyAnimeList)",
    }));
  } catch (err) {
    console.warn(`[anime] Jikan failed (${err.message}); trying AniList...`);
    items = await fetchAnimeFromAniList();
  }

  const manifest = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item.imgUrl) continue;
    const filename = `anime_0${i + 1}.jpg`;
    const bytes = await downloadFile(item.imgUrl, path.join(dir, filename));
    manifest.push({
      file: `assets/common/anime/${filename}`,
      title: item.title,
      score: item.score,
      year: item.year,
      episodes: item.episodes,
    });
    saveCredit({
      file: `common/anime/${filename}`,
      source: item.source,
      title: item.title,
      url: item.url,
    });
    console.log(
      `[anime] ${filename} -> ${item.title} (${Math.round(bytes / 1024)} KB)`
    );
  }
  fs.writeFileSync(
    path.join(dir, "manifest.json"),
    JSON.stringify(manifest, null, 2)
  );
}

async function fetchOpenverseAudio(query, outName, kind = "sfx") {
  const dir = path.join(COMMON, kind === "bgm" ? "bgm" : "sfx");
  ensureDir(dir);
  const apiUrl = new URL("https://api.openverse.org/v1/audio/");
  apiUrl.searchParams.set("q", query);
  apiUrl.searchParams.set("license_type", "commercial");
  apiUrl.searchParams.set("page_size", "5");

  const res = await fetch(apiUrl, {
    headers: { "User-Agent": "VibeEditAssetFetcher/1.0" },
  });
  if (!res.ok) throw new Error(`Openverse HTTP ${res.status}`);
  const data = await res.json();
  const results = (data.results || []).filter(
    (r) => typeof r.url === "string" && /\.(mp3|wav|ogg)(\?|$)/i.test(r.url)
  );
  if (results.length === 0) {
    console.warn(`[audio] No direct mp3/wav/ogg result for "${query}"`);
    return;
  }
  const pick = results[0];
  const extMatch = pick.url.match(/\.(mp3|wav|ogg)(\?|$)/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : "mp3";
  const filename = `${outName}.${ext}`;
  const bytes = await downloadFile(pick.url, path.join(dir, filename));
  saveCredit({
    file: `common/${kind === "bgm" ? "bgm" : "sfx"}/${filename}`,
    source: `Openverse (${pick.source || "open"})`,
    title: pick.title,
    creator: pick.creator,
    license: pick.license,
    attribution: pick.attribution,
    url: pick.foreign_landing_url || pick.url,
  });
  console.log(
    `[audio:${kind}] ${filename} <- "${pick.title}" (${pick.license}, ${Math.round(bytes / 1024)} KB)`
  );
}

async function fetchGif(query, outName) {
  const key = process.env.GIPHY_API_KEY;
  if (!key) {
    console.log(
      `[gif] Skipped "${query}": set GIPHY_API_KEY in .env (free key at developers.giphy.com) or use KLIPY_API_KEY.`
    );
    return;
  }
  const dir = path.join(COMMON, "gifs");
  ensureDir(dir);
  const apiUrl = new URL("https://api.giphy.com/v1/gifs/search");
  apiUrl.searchParams.set("api_key", key);
  apiUrl.searchParams.set("q", query);
  apiUrl.searchParams.set("limit", "3");
  apiUrl.searchParams.set("rating", "pg-13");

  const res = await fetch(apiUrl);
  if (!res.ok) throw new Error(`GIPHY HTTP ${res.status}`);
  const data = await res.json();
  const gif = data?.data?.[0];
  const url = gif?.images?.downsized_medium?.url || gif?.images?.original?.url;
  if (!url) {
    console.warn(`[gif] No GIF found for "${query}"`);
    return;
  }
  const filename = `${outName}.gif`;
  const bytes = await downloadFile(url, path.join(dir, filename));
  saveCredit({
    file: `common/gifs/${filename}`,
    source: "GIPHY API",
    title: gif.title,
    url: gif.url,
  });
  console.log(`[gif] ${filename} (${Math.round(bytes / 1024)} KB)`);
}

async function safeRun(label, fn) {
  try {
    await fn();
  } catch (err) {
    console.warn(`[${label}] skipped (${err.message})`);
  }
}

async function main() {
  loadEnv();
  const cmd = process.argv[2] || "all";

  if (cmd === "avatars" || cmd === "all") {
    await safeRun("avatars", fetchAvatars);
  }
  if (cmd === "anime" || cmd === "all") {
    await safeRun("anime", fetchAnime);
  }
  if (cmd === "audio") {
    const q = parseArg("--q", "whoosh transition");
    const out = parseArg("--out", q.toLowerCase().replace(/[^a-z0-9]+/g, "_"));
    const kind = parseArg("--kind", "sfx");
    await safeRun("audio", () => fetchOpenverseAudio(q, out, kind));
  }
  if (cmd === "all") {
    await safeRun("audio:whoosh", () =>
      fetchOpenverseAudio("whoosh transition", "ov_whoosh", "sfx")
    );
    await safeRun("audio:pop", () =>
      fetchOpenverseAudio("ui pop click", "ov_pop", "sfx")
    );
    await safeRun("audio:ding", () =>
      fetchOpenverseAudio("bell chime ding", "ov_ding", "sfx")
    );
    await safeRun("audio:bgm", () =>
      fetchOpenverseAudio("ambient background music loop", "ov_bgm", "bgm")
    );
  }
  if (cmd === "gif") {
    const q = parseArg("--q", "shocked wow");
    const out = parseArg("--out", q.toLowerCase().replace(/[^a-z0-9]+/g, "_"));
    await safeRun("gif", () => fetchGif(q, out));
  }
  if (cmd === "all" && process.env.GIPHY_API_KEY) {
    await safeRun("gif", () => fetchGif("mind blown", "mind_blown"));
  } else if (cmd === "all") {
    console.log(
      "[gif] Optional: add GIPHY_API_KEY to .env to auto-fetch reaction GIFs."
    );
  }
}

main().catch((err) => {
  console.error("[fetch-assets] ERROR:", err.message);
  process.exit(1);
});
