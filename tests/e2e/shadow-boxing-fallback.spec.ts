import { expect, test } from "@playwright/test";

test("ShadowBoxingModal falls back cleanly without speechSynthesis and restores focus on Escape", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: undefined,
      configurable: true,
    });
  });

  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  for (let i = 0; i < 4; i += 1) {
    await page.click('button[type="submit"]');
  }
  await expect(page).toHaveURL(/\/$/);

  const trigger = page.getByRole("button", { name: "Shadow Boxing" });
  await trigger.click();

  const dialog = page.locator("dialog[open]");
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByText(/Voice unavailable — visual cues active/i)
  ).toBeVisible();

  // Select Level 5 + 1-2-3 coach numbers & Start
  await dialog.getByRole("group", { name: "Level" }).getByRole("button", { name: /5/ }).click();
  await dialog.getByRole("group", { name: "Callouts" }).getByRole("button", { name: "1-2-3" }).click();
  await expect(dialog.getByText(/1 Jab · 2 Cross/i)).toBeVisible();
  await dialog.getByRole("button", { name: "Start" }).click();
  await page.waitForTimeout(300);

  // Escape closes cleanly and restores focus to trigger without ticking checklist
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.getByText(/Move \(0\//i)).toBeVisible();
});
