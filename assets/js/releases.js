// Release notes from GitHub Releases. Without JS, or on any failure, the static fallback link stays.
import { RELEASES_API, parseLatest } from "./release.mjs";
import { renderMarkdown } from "./markdown.mjs";

const list = document.querySelector("[data-releases]");
const fallback = document.querySelector(".fallback");

async function load() {
  try {
    const r = await fetch(`${RELEASES_API}?per_page=30`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) return;
    const releases = (await r.json()).filter(x => parseLatest(x));
    if (!releases.length) return;
    for (const x of releases) {
      const info = parseLatest(x);
      const article = document.createElement("article");
      article.className = "release";
      const h2 = document.createElement("h2");
      h2.textContent = x.tag_name;
      const time = document.createElement("time");
      time.dateTime = info.date.toISOString();
      time.textContent = info.date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
      const body = document.createElement("div");
      body.className = "body";
      body.innerHTML = renderMarkdown(x.body ?? "");
      article.append(h2, time, body);
      list.append(article);
    }
    fallback.hidden = true;
  } catch {
    /* keep the fallback */
  }
}

load();
