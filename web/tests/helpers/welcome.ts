import type { Page } from "@playwright/test";

/**
 * Dismisses the interactive Opening Welcome overlay on direct `page.goto()` visits
 * just like a real user pressing Escape or clicking "Lanjut ke Beranda", without
 * altering production welcome lifecycle behavior.
 */
export async function dismissOpeningWelcomeIfActive(
  page: Page,
  options: { readonly clickButton?: boolean } = {}
): Promise<void> {
  const isWelcomeActive = await page.evaluate(
    () =>
      document.documentElement.dataset.liWelcome === "active" ||
      document.documentElement.dataset.liWelcome === "exiting"
  );
  if (!isWelcomeActive) return;

  const enterBtn = page.getByRole("button", { name: /Lanjut ke Beranda/i });

  // Retry cleanly until React hydrates the overlay (important on `domcontentloaded` navigations)
  const deadline = Date.now() + 5_000;
  while (Date.now() < deadline) {
    const state = await page.evaluate(() => document.documentElement.dataset.liWelcome ?? "");
    if (!state || state === "exiting") break;

    if (options.clickButton) {
      await enterBtn.click({ timeout: 500 }).catch(() => {});
    } else {
      await page.keyboard.press("Escape");
    }

    const nextState = await page.evaluate(() => document.documentElement.dataset.liWelcome ?? "");
    if (!nextState || nextState === "exiting") break;
    await page.waitForTimeout(120);
  }

  await page.waitForFunction(
    () => !document.documentElement.dataset.liWelcome,
    null,
    { timeout: 5_000 }
  );

  // Wait for post-welcome hero entrance animations to reach settled opacity (1)
  // so accessibility contrast audits never sample elements mid-fade.
  await page.waitForFunction(
    () => {
      const candidates = document.querySelectorAll(
        ".li-hero-heading, .li-hero-card-0, .li-hero-card-1, .li-hero-card-2, .li-hero-card-3"
      );
      return Array.from(candidates).every(
        (el) => Number.parseFloat(getComputedStyle(el).opacity || "1") >= 0.99
      );
    },
    null,
    { timeout: 3_000 }
  );
}
