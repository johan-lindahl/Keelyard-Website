// The latest Keelyard release, read from GitHub. Everything here is enhancement:
// the download links never depend on it, and every failure is a quiet null.

export const DMG_URL = "https://github.com/johan-lindahl/Keelyard-Website/releases/latest/download/Keelyard.dmg";
export const RELEASES_API = "https://api.github.com/repos/johan-lindahl/Keelyard-Website/releases";

export function parseLatest(json) {
  if (!json || typeof json !== "object") return null;
  if (json.draft || json.prerelease) return null;
  if (typeof json.tag_name !== "string" || !json.tag_name) return null;
  const date = new Date(json.published_at);
  if (Number.isNaN(date.getTime())) return null;
  return { version: json.tag_name.replace(/^v/, ""), date };
}

export function versionLine(info, locale = "en-GB") {
  const day = info.date.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return `Version ${info.version} · ${day}`;
}

export async function fetchLatest(fetchImpl = fetch, { timeoutMs = 4000 } = {}) {
  try {
    const r = await fetchImpl(`${RELEASES_API}/latest`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!r.ok) return null;
    return parseLatest(await r.json());
  } catch {
    return null;
  }
}
