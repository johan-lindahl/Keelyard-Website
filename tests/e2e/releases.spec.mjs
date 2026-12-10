import { test, expect } from "@playwright/test";

const API = "https://api.github.com/repos/johan-lindahl/Keelyard-Website/releases**";
const rel = (tag, body, extra = {}) => ({ tag_name: tag, name: tag, published_at: "2026-12-10T09:00:00Z", draft: false, prerelease: false, body, ...extra });
const serve = (page, status, json) => page.route(API, r => r.fulfill({ status, contentType: "application/json", body: JSON.stringify(json) }));

test("two releases render and the fallback hides", async ({ page }) => {
  await serve(page, 200, [rel("v1.1.0", "- Faster search"), rel("v1.0.0", "First release")]);
  await page.goto("/releases/");
  await expect(page.locator("article.release")).toHaveCount(2);
  await expect(page.locator("article.release h2").first()).toHaveText("v1.1.0");
  await expect(page.locator(".fallback")).toBeHidden();
});

test("drafts and prereleases are skipped", async ({ page }) => {
  await serve(page, 200, [rel("v2.0.0-beta", "x", { prerelease: true }), rel("v1.9.0", "x", { draft: true }), rel("v1.0.0", "ok")]);
  await page.goto("/releases/");
  await expect(page.locator("article.release")).toHaveCount(1);
});

test("403 keeps the fallback", async ({ page }) => {
  await serve(page, 403, { message: "rate limited" });
  await page.goto("/releases/");
  await expect(page.locator(".fallback")).toBeVisible();
  await expect(page.locator("article.release")).toHaveCount(0);
});

test("no releases yet keeps the fallback", async ({ page }) => {
  await serve(page, 200, []);
  await page.goto("/releases/");
  await expect(page.locator(".fallback")).toBeVisible();
});

test("a body with a script renders inert", async ({ page }) => {
  await serve(page, 200, [rel("v1.0.0", "<script>window.pwned=1</script> **ok**")]);
  await page.goto("/releases/");
  await expect(page.locator("article.release")).toHaveCount(1);
  await expect(page.locator(".release script")).toHaveCount(0);
  expect(await page.evaluate(() => window.pwned)).toBeUndefined();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("fallback is visible", async ({ page }) => {
    await page.goto("/releases/");
    await expect(page.locator(".fallback")).toBeVisible();
    await expect(page.locator(".fallback a")).toHaveAttribute("href", "https://github.com/johan-lindahl/Keelyard-Website/releases");
  });
});

test("404 page links back home", async ({ page }) => {
  await page.goto("/404.html");
  await expect(page.locator("main a[href='/']")).toHaveCount(1);
});
