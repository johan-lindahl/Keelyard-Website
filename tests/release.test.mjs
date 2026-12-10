import { test } from "node:test";
import assert from "node:assert/strict";
import { DMG_URL, RELEASES_API, parseLatest, versionLine, fetchLatest } from "../assets/js/release.mjs";

const rel = { tag_name: "v1.2.0", published_at: "2026-12-10T09:00:00Z", draft: false, prerelease: false };
const res = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

test("constants match the release contract", () => {
  assert.equal(DMG_URL, "https://github.com/johan-lindahl/Keelyard-Website/releases/latest/download/Keelyard.dmg");
  assert.equal(RELEASES_API, "https://api.github.com/repos/johan-lindahl/Keelyard-Website/releases");
});

test("parseLatest reads a published release and strips the v", () => {
  const info = parseLatest(rel);
  assert.equal(info.version, "1.2.0");
  assert.equal(info.date.toISOString(), "2026-12-10T09:00:00.000Z");
});

test("parseLatest rejects drafts, prereleases and junk", () => {
  assert.equal(parseLatest({ ...rel, draft: true }), null);
  assert.equal(parseLatest({ ...rel, prerelease: true }), null);
  assert.equal(parseLatest({}), null);
  assert.equal(parseLatest("x"), null);
  assert.equal(parseLatest(null), null);
  assert.equal(parseLatest({ ...rel, published_at: "nonsense" }), null);
});

test("versionLine formats version and date", () => {
  assert.equal(versionLine(parseLatest(rel)), "Version 1.2.0 · 10 December 2026");
});

test("fetchLatest returns info on 200", async () => {
  let seen;
  const info = await fetchLatest(async (url, opts) => { seen = { url, opts }; return res(200, rel); });
  assert.equal(info.version, "1.2.0");
  assert.equal(seen.url, RELEASES_API + "/latest");
  assert.equal(seen.opts.headers.Accept, "application/vnd.github+json");
});

test("fetchLatest returns null on 403, 404, throw and timeout", async () => {
  assert.equal(await fetchLatest(async () => res(403, {})), null);
  assert.equal(await fetchLatest(async () => res(404, { message: "Not Found" })), null);
  assert.equal(await fetchLatest(async () => { throw new TypeError("offline"); }), null);
  const hang = (url, opts) => new Promise((_, reject) => opts.signal.addEventListener("abort", () => reject(opts.signal.reason)));
  assert.equal(await fetchLatest(hang, { timeoutMs: 50 }), null);
});
