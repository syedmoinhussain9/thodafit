import { expect, test } from "@playwright/test";

test("production security headers and /sw.js headers match locked contract", async ({
  request,
}) => {
  const home = await request.get("/");
  expect(home.status()).toBe(200);
  const csp = home.headers()["content-security-policy"] ?? "";
  expect(csp).toContain("default-src 'self'");
  expect(csp).not.toContain("unsafe-eval");
  expect(csp).not.toContain("ws:");
  expect(csp).not.toContain("wss:");

  const perms = home.headers()["permissions-policy"] ?? "";
  expect(perms).toContain("geolocation=()");
  expect(perms).toContain("camera=()");
  expect(perms).toContain("microphone=()");
  expect(perms).not.toContain("notifications");

  expect(home.headers()["x-content-type-options"]).toBe("nosniff");
  expect(home.headers()["referrer-policy"]).toBe(
    "strict-origin-when-cross-origin"
  );
  expect(home.headers()["x-frame-options"]).toBe("DENY");

  const sw = await request.get("/sw.js");
  expect(sw.status()).toBe(200);
  expect(sw.headers()["service-worker-allowed"]).toBe("/");
  expect(sw.headers()["cache-control"]).toContain("no-cache");
});

test("cold offline PWA launch across /, /my-stuff, /profile and precached /onboarding", async ({
  page,
  context,
}) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedRequests: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("requestfailed", (req) => failedRequests.push(req.url()));

  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);

  // Complete onboarding with a real name and athletics theme
  await page.fill("#ob-name", "Aarav");
  await page.click('button[type="submit"]');
  await page.click('button[type="submit"]');
  await page.click('button[type="submit"]');
  await page.getByRole("button", { name: /Athletics/i }).click();
  await page.click('button[type="submit"]');

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: /Hey, Aarav/i })).toBeVisible();

  // Wait for Serwist SW to activate and reload once so it controls the page.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  const isControlled = await page.evaluate(
    () => Boolean(navigator.serviceWorker.controller)
  );
  expect(isControlled).toBe(true);

  // Confirm /onboarding and font assets exist in Cache Storage.
  const cacheCheck = await page.evaluate(async () => {
    const onboardingMatch = await caches.match("/onboarding", {
      ignoreSearch: true,
    });
    const keys = await caches.keys();
    let hasWoff2 = false;
    for (const k of keys) {
      const c = await caches.open(k);
      const reqs = await c.keys();
      if (reqs.some((r) => r.url.includes(".woff2"))) hasWoff2 = true;
    }
    return {
      hasOnboarding: Boolean(onboardingMatch),
      hasWoff2,
    };
  });
  expect(cacheCheck.hasOnboarding).toBe(true);
  expect(cacheCheck.hasWoff2).toBe(true);

  // Go 100% OFFLINE and perform cold reloads across all tabs.
  await context.setOffline(true);

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /Hey, Aarav/i })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(
    "athletics"
  );

  await page.goto("/my-stuff", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("tab", { name: /Khel Ki Pathshala/i })
  ).toBeVisible();

  await page.goto("/profile", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#prof-name")).toHaveValue("Aarav");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("#prof-name")).toHaveValue("Aarav");

  // Confirm fonts are self-hosted (zero external failures) and zero runtime/CSP errors.
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(
    failedRequests.filter((url) => url.startsWith("http://127.0.0.1:3001"))
  ).toEqual([]);

  await context.setOffline(false);
});
