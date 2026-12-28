import { expect, test } from "@playwright/test";

test("core flows: cm/ft-in, EN/HI 360px, dark mode, sick mode, low battery, swaps, snapshot & backup", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);

  // Onboarding bounds + cm <-> ft/in conversion
  await page.fill("#ob-age", "10");
  await expect(page.getByText(/between 13 and 100/i)).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeDisabled();

  await page.fill("#ob-age", "29");
  await page.fill("#ob-height-cm", "178");
  await page.getByRole("button", { name: "ft / in" }).click();
  await expect(page.locator("#ob-height-ft")).toHaveValue("5");
  await expect(page.locator("#ob-height-in")).toHaveValue("10");

  // Invalid inches = 12 caught calmly
  await page.fill("#ob-height-in", "12");
  await expect(page.getByText(/between 0 and 11/i)).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeDisabled();
  await page.fill("#ob-height-in", "10");

  // Toggle dark mode on onboarding + reload check (no white flash)
  await page.getByRole("button", { name: /Switch to dark mode/i }).click();
  expect(await page.evaluate(() => document.documentElement.dataset.mode)).toBe(
    "dark"
  );
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.dataset.mode)).toBe(
    "dark"
  );

  // Complete onboarding (Veg default)
  await page.fill("#ob-name", "Priya");
  for (let i = 0; i < 4; i += 1) {
    await page.click('button[type="submit"]');
  }
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: /Hey, Priya/i })).toBeVisible();

  // Check zero horizontal overflow at 360px EN
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true);

  // Low Battery preserves checked normal exercise ID
  const firstCheckbox = page.locator('input[type="checkbox"]').first();
  await firstCheckbox.click();
  await expect(firstCheckbox).toBeChecked();
  await page.getByRole("button", { name: "Low Battery" }).click();
  await expect(page.getByRole("button", { name: "Low Battery On" })).toBeVisible();
  await page.getByRole("button", { name: "Low Battery On" }).click();
  await expect(firstCheckbox).toBeChecked();

  // Sticky Sick Mode hides MoveCard only; Eat & Walk/Sleep stay visible
  await page.getByRole("button", { name: /Sick Mode/i }).click();
  await expect(page.getByText(/Rest Day — Take It Easy/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Eat" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Walk & Sleep" })).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Rest Day — Take It Easy/i)).toBeVisible();
  await page.getByRole("button", { name: /I'm feeling better/i }).click();

  // Sweets celebration + Whey -> strict egg-free veg Natural Swap (scaled for 2 scoops)
  await page.getByRole("button", { name: "Sweets" }).click();
  await page.getByRole("button", { name: /\+ Gujiya/i }).click();
  await expect(page.getByText(/Sweet/i).first()).toBeVisible();

  await page.getByRole("button", { name: "Popular" }).click();
  await page.getByRole("button", { name: /\+ Whey Protein Scoop/i }).click();
  await expect(page.getByText(/Natural Protein Swap \(~24g\)/i)).toBeVisible();
  const swapCard = page.getByRole("region", { name: "Natural Protein Swap" });
  await expect(swapCard).not.toContainText(/Egg|Chicken/i);
  await page.getByRole("button", { name: /\+ Whey Protein Scoop/i }).click();
  await expect(page.getByText(/Natural Protein Swap \(~48g\)/i)).toBeVisible();

  // Switch to Hindi & verify 360px zero overflow + Badminton pill single line
  await page.getByRole("button", { name: /Switch to Hindi/i }).click();
  await expect(page.getByRole("heading", { name: /हाय, Priya/i })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true);

  await page.goto("/my-stuff");
  const badmintonBtn = page.getByRole("button", { name: "बैडमिंटन" });
  const lineCount = await badmintonBtn.evaluate((el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    return r.getClientRects().length;
  });
  expect(lineCount).toBe(1);

  // Add XSS-like custom food, log on Today, delete custom food, confirm snapshot survives
  await page.getByRole("tab", { name: /मेरा कस्टम सामान/i }).click();
  await page.fill("#cf-name", "<b>TestDish</b>");
  await page.locator('form button[type="submit"]').first().click();
  await expect(page.getByText("<b>TestDish</b>")).toBeVisible();

  await page.goto("/");
  await page.getByRole("button", { name: /\+ <b>TestDish<\/b>/i }).click();
  await page.goto("/my-stuff");
  await page.getByRole("tab", { name: /मेरा कस्टम सामान/i }).click();
  await page.getByRole("button", { name: /हटाओ <b>TestDish<\/b>/i }).click();
  await page.goto("/");
  await expect(page.getByText("<b>TestDish</b>")).toBeVisible();

  // Backup Export -> Corrupted rejection -> Valid import confirmation cancel & restore
  await page.goto("/profile");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /JSON बैकअप डाउनलोड/i }).click();
  const download = await downloadPromise;
  const backupPath = await download.path();
  expect(backupPath).toBeTruthy();

  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles({
    name: "corrupt.json",
    mimeType: "application/json",
    buffer: Buffer.from("{bad json"),
  });
  await expect(page.getByText(/पुराना डेटा बिल्कुल सुरक्षित है/i)).toBeVisible();

  if (backupPath) {
    await fileInput.setInputFiles(backupPath);
    await expect(page.getByRole("region", { name: "Confirm restore" })).toBeVisible();
    await page.getByRole("button", { name: /रहने दो/i }).click();
    await expect(page.getByRole("region", { name: "Confirm restore" })).toBeHidden();

    // Re-selecting the exact same file works cleanly
    await fileInput.setInputFiles(backupPath);
    await page.getByRole("button", { name: /हाँ, रिस्टोर करो/i }).click();
    await expect(page.getByText(/बैकअप आराम से वापस आ गया/i)).toBeVisible();
  }

  expect(consoleErrors).toEqual([]);
});
