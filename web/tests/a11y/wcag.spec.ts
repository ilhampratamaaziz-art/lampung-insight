import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dismissOpeningWelcomeIfActive } from "../helpers/welcome";

const ROUTES = [
  "/",
  "/kemiskinan/",
  "/pendidikan/",
  "/kesehatan/",
  "/peta-interaktif/",
  "/analisis-data/",
  "/metodologi/",
] as const;

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

test.describe("Wave 4G Accessibility — WCAG 2.2 AA (axe-core, Keyboard, Touch Targets & Reduced Motion)", () => {
  test("0 Critical and 0 Serious axe-core WCAG 2.2 AA violations across all 7 routes", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: "networkidle" });
      await dismissOpeningWelcomeIfActive(page);
      if (route === "/peta-interaktif/") {
        await page.locator("#kanvas-peta").scrollIntoViewIfNeeded();
        await expect(page.locator("path[data-region-code]")).toHaveCount(15);
      } else if (
        route === "/kemiskinan/" ||
        route === "/pendidikan/" ||
        route === "/kesehatan/"
      ) {
        const figures = page.locator("#visualisasi-tren figure");
        const count = await figures.count();
        for (let i = 0; i < count; i += 1) {
          await figures.nth(i).scrollIntoViewIfNeeded();
        }
        await expect(page.locator("canvas")).toHaveCount(3);
      } else if (route === "/analisis-data/") {
        for (const sectionId of [
          "#kesenjangan-antarwilayah",
          "#analisis-konvergensi",
          "#visualisasi-analitik",
        ]) {
          const figures = page.locator(`${sectionId} figure`);
          const count = await figures.count();
          for (let i = 0; i < count; i += 1) {
            await figures.nth(i).scrollIntoViewIfNeeded();
          }
        }
        await expect(page.locator("canvas")).toHaveCount(9);
      }

      // Wait for any active ScrollReveal CSS opacity transitions to reach 1 so axe checks settled contrast
      await expect
        .poll(async () =>
          page.evaluate(() =>
            Array.from(
              document.querySelectorAll('[data-reveal-state="visible"]')
            ).every((el) => Number(getComputedStyle(el).opacity) >= 0.99)
          )
        )
        .toBe(true);

      const results = await new AxeBuilder({ page })
        .withTags(WCAG_TAGS)
        .analyze();

      const blocking = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );
      if (blocking.length > 0) {
        console.error(
          `[A11Y BLOCKING on ${route}]`,
          JSON.stringify(
            blocking.map((v) => ({
              id: v.id,
              impact: v.impact,
              help: v.help,
              nodes: v.nodes.slice(0, 3).map((n) => ({
                target: n.target,
                summary: n.failureSummary,
              })),
            })),
            null,
            2
          )
        );
      }
      expect(
        blocking,
        `Critical/Serious axe violations on ${route}`
      ).toHaveLength(0);
    }
  });

  test("0 Critical/Serious axe violations on interactive states (Mobile Drawer & Selected Map Region)", async ({
    page,
  }) => {
    // 1. Mobile drawer open at 375x812
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await page.getByRole("button", { name: /Buka menu navigasi/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    // Wait until backdrop, drawer panel, and all staggered menu items finish fade-in & transforms
    await page.waitForFunction(() => {
      const dlg = document.querySelector('[role="dialog"]');
      if (!dlg) return false;
      const targets = [
        dlg,
        ...Array.from(dlg.querySelectorAll(":scope > div, nav li, nav a")),
      ];
      const allOpaque = targets.every(
        (el) => Number.parseFloat(getComputedStyle(el).opacity || "0") >= 0.99
      );
      const runningAnims =
        typeof dlg.getAnimations === "function"
          ? dlg
              .getAnimations({ subtree: true })
              .filter((anim) => anim.playState === "running")
          : [];
      return allOpaque && runningAnims.length === 0;
    });
    const drawerAxe = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();
    expect(
      drawerAxe.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      )
    ).toHaveLength(0);

    // 2. Selected region + Table tab on /peta-interaktif/
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/peta-interaktif/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await page.locator("#kanvas-peta").scrollIntoViewIfNeeded();
    await expect(page.locator("path[data-region-code]")).toHaveCount(15);
    await page.getByRole("button", { name: "Metro", exact: true }).click();
    await expect(page.getByText("BPS 1872")).toBeVisible();
    const mapSelectedAxe = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();
    expect(
      mapSelectedAxe.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      )
    ).toHaveLength(0);
  });

  test("full keyboard navigation (Skip Link, Escape reset), >=44px touch targets, reduced-motion, and no hover-only data", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });

    // Skip link keyboard test on Homepage
    await page.goto("/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await page.keyboard.press("Tab");
    const activeHref = await page.evaluate(
      () => document.activeElement?.getAttribute("href") ?? ""
    );
    expect(activeHref).toBe("#konten-utama");
    await page.keyboard.press("Enter");
    const mainFocused = await page.evaluate(
      () => document.activeElement?.id === "konten-utama" || location.hash === "#konten-utama"
    );
    expect(mainFocused).toBe(true);

    // Verify no hover-only chart data on /kemiskinan/ (3 charts -> 3 accessible <details> tables)
    await page.goto("/kemiskinan/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await page.locator("#visualisasi-tren").scrollIntoViewIfNeeded();
    await expect(page.locator("figure details table")).toHaveCount(3);

    // Verify map keyboard Escape resets region selection + map controls >= 44x44px
    await page.goto("/peta-interaktif/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await page.locator("#kanvas-peta").scrollIntoViewIfNeeded();
    await expect(page.locator("path[data-region-code]")).toHaveCount(15);
    await page.getByRole("button", { name: "Metro", exact: true }).click();
    await expect(page.getByText("BPS 1872")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByText(/Pilih Kabupaten\/Kota pada Peta/)).toBeVisible();

    const controlDims = await page.evaluate(() => {
      const labels = [
        "Perbesar peta",
        "Perkecil peta",
        "100% — Kembalikan tampilan penuh Provinsi Lampung",
      ];
      return labels.map((l) => {
        const el = document.querySelector(`button[aria-label="${l}"]`);
        const r = el?.getBoundingClientRect();
        return { label: l, width: r?.width ?? 0, height: r?.height ?? 0 };
      });
    });
    for (const d of controlDims) {
      expect(d.width, `${d.label} width`).toBeGreaterThanOrEqual(44);
      expect(d.height, `${d.label} height`).toBeGreaterThanOrEqual(44);
    }

    // Mobile 375px menu button >= 44x44px + strict Tab/Shift+Tab focus trap + Escape focus restore
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    const menuBtn = page.getByRole("button", { name: /Buka menu navigasi/i });
    const menuRect = await menuBtn.boundingBox();
    expect(menuRect?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(menuRect?.height ?? 0).toBeGreaterThanOrEqual(44);

    await menuBtn.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    // Tabbing repeatedly through all drawer items must never escape the open drawer
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press("Tab");
      const insideDrawer = await page.evaluate(() => {
        const d = document.querySelector('[role="dialog"]');
        return Boolean(d && document.activeElement && d.contains(document.activeElement));
      });
      expect(insideDrawer, `Tab #${i + 1} escaped mobile drawer`).toBe(true);
    }
    // Shift+Tab must also stay trapped inside the open drawer
    for (let i = 0; i < 4; i += 1) {
      await page.keyboard.press("Shift+Tab");
      const insideDrawer = await page.evaluate(() => {
        const d = document.querySelector('[role="dialog"]');
        return Boolean(d && document.activeElement && d.contains(document.activeElement));
      });
      expect(insideDrawer, `Shift+Tab #${i + 1} escaped mobile drawer`).toBe(true);
    }
    // Escape closes drawer and restores focus to trigger button
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    const returnedToTrigger = await page.evaluate(
      () => document.activeElement?.getAttribute("aria-label") === "Buka menu navigasi"
    );
    expect(returnedToTrigger).toBe(true);
  });
});
