import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { DMG_URL } from "../../assets/js/release.mjs";

const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const state = html.match(/data-release-state="(\w+)"/)?.[1];

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("download controls are visible and match the release state", async ({ page }) => {
    await page.goto("/");
    const buttons = page.locator(".btn-download");
    expect(await buttons.count()).toBeGreaterThanOrEqual(2);
    for (const b of await buttons.all()) {
      await expect(b).toBeVisible();
      if (state === "soon") {
        expect(await b.innerText()).toBe("Coming soon");
        await expect(b).toHaveAttribute("href", "#install");
      } else {
        expect(await b.innerText()).toBe("Download for Mac");
        await expect(b).toHaveAttribute("href", DMG_URL);
      }
      await expect(b).toHaveAttribute("data-dmg", DMG_URL);
    }
  });

  test("every section is in the page", async ({ page }) => {
    await page.goto("/");
    for (const id of ["top", "product", "features", "next", "install", "faq"]) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
  });
});

test("headline is the agreed draft", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Your coding agents, keeping watch.");
});

test("360px wide: no horizontal overflow, tappable buttons", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  for (const b of await page.locator(".btn-download").all()) {
    expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("shimmer and motif do not animate", async ({ page }) => {
    await page.goto("/");
    const names = await page.evaluate(() =>
      [...document.querySelectorAll(".shimmer, .motif, .motif *")].map(el => getComputedStyle(el).animationName));
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n).toBe("none");
  });
});

test("every img has alt text and every .shot a caption", async ({ page }) => {
  await page.goto("/");
  for (const img of await page.locator("img").all()) {
    expect(await img.getAttribute("alt")).not.toBeNull();
  }
  for (const img of await page.locator(".shot img, .mark img").all()) {
    expect((await img.getAttribute("alt"))?.trim()).toBeTruthy();
  }
  for (const shot of await page.locator(".shot").all()) {
    await expect(shot.locator("figcaption")).toHaveCount(1);
  }
});

test.describe("zoom without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("every feature screen links to its full-size image", async ({ page }) => {
    await page.goto("/");
    const shots = page.locator("#features .shot");
    expect(await shots.count()).toBeGreaterThanOrEqual(7);
    for (const shot of await shots.all()) {
      const link = shot.locator("a.zoom");
      await expect(link).toHaveCount(1);
      const href = await link.getAttribute("href");
      expect(href).toMatch(/^\/assets\/img\/.+\.(png|svg|jpg|webp)$/);
      const res = await page.request.get(href);
      expect(res.status()).toBe(200);
    }
  });
});

test("brew line is hidden while data-brew is off", async ({ page }) => {
  await page.goto("/");
  if (html.includes('data-brew="off"')) await expect(page.locator(".brew")).toBeHidden();
});

test("no request leaves localhost except api.github.com", async ({ page }) => {
  const hosts = new Set();
  page.on("request", r => hosts.add(new URL(r.url()).hostname));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  for (const h of hosts) expect(["localhost", "api.github.com"]).toContain(h);
});
