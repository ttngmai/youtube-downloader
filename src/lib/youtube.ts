const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
]);

const URL_IN_TEXT = /https?:\/\/[^\s<>"'`]+/gi;

export function isYouTubeUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }

    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    return YOUTUBE_HOSTS.has(host);
  } catch {
    return false;
  }
}

export function youtubeVideoKey(input: string): string {
  const trimmed = input.trim();

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (id) {
        return `v:${id}`;
      }
    }

    if (host.endsWith("youtube.com")) {
      const fromQuery = parsed.searchParams.get("v");
      if (fromQuery) {
        return `v:${fromQuery}`;
      }

      const [marker, id] = parsed.pathname.split("/").filter(Boolean);
      if (id && (marker === "shorts" || marker === "live" || marker === "embed" || marker === "v")) {
        return `v:${id}`;
      }
    }
  } catch {
    return trimmed;
  }

  return trimmed;
}

export function extractYouTubeUrls(input: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();

  for (const match of input.matchAll(URL_IN_TEXT)) {
    const candidate = match[0].replace(/[),.;!?]+$/g, "");
    if (!isYouTubeUrl(candidate)) {
      continue;
    }

    const key = youtubeVideoKey(candidate);
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    found.push(candidate);
  }

  return found;
}
