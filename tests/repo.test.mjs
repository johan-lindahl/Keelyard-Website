import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git" || name === ".superpowers" ||
        name === "test-results" || name === "playwright-report") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

const pages = () => walk(root).filter(p => p.endsWith(".html") && !relative(root, p).startsWith("tests/") && !relative(root, p).startsWith("docs/"));

test("nojekyll exists", () => {
  assert.ok(existsSync(join(root, ".nojekyll")));
});

test('CNAME is exactly "keelyard.dev"', () => {
  assert.equal(readFileSync(join(root, "CNAME"), "utf8").trim(), "keelyard.dev");
});

test("every page has data-release-state and data-brew on <html>", () => {
  for (const p of pages()) {
    const tag = readFileSync(p, "utf8").match(/<html[^>]*>/)?.[0] ?? "";
    assert.match(tag, /data-release-state="(soon|released)"/, `${relative(root, p)} release state`);
    assert.match(tag, /data-brew="(off|on)"/, `${relative(root, p)} brew`);
  }
});

test("no file except README.md mentions appcast.xml", () => {
  const offenders = walk(root).filter(p => {
    const r = relative(root, p);
    if (r === "README.md" || r === "appcast.xml" || r.startsWith("docs/") || r.startsWith("tests/")) return false;
    if (/\.(png|jpe?g|webp|avif|ico)$/.test(r)) return false;
    return readFileSync(p, "utf8").includes("appcast.xml");
  });
  assert.deepEqual(offenders.map(p => relative(root, p)), []);
});
