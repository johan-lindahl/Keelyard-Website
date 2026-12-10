// Progressive enhancement only: once released, show which version the button downloads.
import { fetchLatest, versionLine } from "./release.mjs";

if (document.documentElement.dataset.releaseState === "released") {
  fetchLatest().then(info => {
    if (!info) return;
    const text = versionLine(info);
    for (const el of document.querySelectorAll("[data-version-line]")) el.textContent = text;
  });
}
