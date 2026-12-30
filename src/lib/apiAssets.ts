import { staticFile } from "remotion";
import animeManifest from "../../public/assets/common/anime/manifest.json";
import creditsManifest from "../../public/assets/common/credits.json";

export interface CreditEntry {
  file: string;
  source: string;
  title?: string;
  creator?: string;
  license?: string;
  attribution?: string;
  url?: string;
  fetchedAt?: string;
}

export interface AnimeManifestEntry {
  file: string;
  title: string;
  score: number | null;
  year: number | null;
  episodes: number | null;
}

export interface ResolvedAnimeAsset extends AnimeManifestEntry {
  src: string;
}

const CREDITS = creditsManifest as CreditEntry[];

function requireCreditPath(filePrefix: string, label: string): string {
  const match = CREDITS.find((c) => c.file === filePrefix || c.file.startsWith(filePrefix));
  if (!match) {
    throw new Error(
      `[apiAssets] Missing "${label}" in credits.json. Run: node scripts/fetch-assets.mjs all`
    );
  }
  return `assets/${match.file}`;
}

/**
 * Strictly manifest-driven API assets (zero manual local paths).
 * Backed by public/assets/common/credits.json & anime/manifest.json
 * generated via scripts/fetch-assets.mjs.
 */
export const API_AVATARS = {
  chalchitra: staticFile(requireCreditPath("common/avatars/chalchitra.svg", "avatar:chalchitra")),
  otherOtt: staticFile(requireCreditPath("common/avatars/other_ott.svg", "avatar:other_ott")),
  viewer: staticFile(requireCreditPath("common/avatars/viewer.svg", "avatar:viewer")),
  host: staticFile(requireCreditPath("common/avatars/host.svg", "avatar:host")),
} as const;

export const API_ANIME: ResolvedAnimeAsset[] = (animeManifest as AnimeManifestEntry[]).map(
  (entry) => ({
    ...entry,
    src: staticFile(entry.file),
  })
);

export function getApiAnime(index: number): ResolvedAnimeAsset {
  const item = API_ANIME[index];
  if (!item) {
    throw new Error(
      `[apiAssets] Anime index ${index} missing in anime/manifest.json. Run: node scripts/fetch-assets.mjs anime`
    );
  }
  return item;
}

export const API_AUDIO_PATHS = {
  bgm: requireCreditPath("common/bgm/ov_bgm.", "bgm:ov_bgm"),
  sfx: {
    whoosh: requireCreditPath("common/sfx/ov_whoosh.", "sfx:ov_whoosh"),
    pop: requireCreditPath("common/sfx/ov_pop.", "sfx:ov_pop"),
    ding: requireCreditPath("common/sfx/ov_ding.", "sfx:ov_ding"),
  },
} as const;

/**
 * Returns a GIF staticFile URL only if fetched via API into credits.json.
 * Returns null safely when no GIF has been fetched yet (no manual fallback).
 */
export function getApiGif(slug: string): string | null {
  const match = CREDITS.find((c) => c.file.startsWith(`common/gifs/${slug}.`));
  return match ? staticFile(`assets/${match.file}`) : null;
}

export const API_CREDITS = CREDITS;
