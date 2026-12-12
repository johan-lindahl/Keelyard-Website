import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { execFileSync } from "node:child_process";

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

test("icon files exist", () => {
  for (const f of ["favicon.ico", "assets/img/favicon-32.png", "assets/img/apple-touch-icon.png", "assets/img/icon-512.png", "assets/img/icon-1024.png"]) {
    assert.ok(existsSync(join(root, f)), f);
  }
});

test("every page links favicon and apple-touch-icon", () => {
  for (const p of pages()) {
    const s = readFileSync(p, "utf8");
    assert.match(s, /<link rel="icon"[^>]*href="\/assets\/img\/favicon-32\.png"/, `${relative(root, p)} icon`);
    assert.match(s, /<link rel="apple-touch-icon"[^>]*href="\/assets\/img\/apple-touch-icon\.png"/, `${relative(root, p)} touch`);
  }
});

// Only files git tracks ship to the site; git-ignored scratch (.assets-src/, logs) does not count.
const shipped = () => execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: root, encoding: "utf8" })
  .split("\n").filter(Boolean).filter(r => existsSync(join(root, r)));

test("no file except README.md mentions appcast.xml", () => {
  const offenders = shipped().map(r => join(root, r)).filter(p => {
    const r = relative(root, p);
    if (r === "README.md" || r === "appcast.xml" || r.startsWith("docs/") || r.startsWith("tests/")) return false;
    if (/\.(png|jpe?g|webp|avif|ico)$/.test(r)) return false;
    return readFileSync(p, "utf8").includes("appcast.xml");
  });
  assert.deepEqual(offenders.map(p => relative(root, p)), []);
});

test("the site names no company: Keelyard is a personal project", () => {
  for (const p of pages()) {
    assert.doesNotMatch(readFileSync(p, "utf8"), /snojken/i, `${relative(root, p)} names Snojken`);
  }
});

test("the site doesn't advertise an iPhone app before work on it starts", () => {
  for (const p of pages()) {
    assert.doesNotMatch(readFileSync(p, "utf8"), /iphone/i, `${relative(root, p)} mentions iPhone`);
  }
});
