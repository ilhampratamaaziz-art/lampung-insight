import { expect, test } from "@playwright/test";
import { dismissOpeningWelcomeIfActive } from "../helpers/welcome";

const ROUTES = [
  { path: "/", expectedCharts: 0, expectMap: false },
  { path: "/kemiskinan/", expectedCharts: 3, expectMap: false },
  { path: "/pendidikan/", expectedCharts: 3, expectMap: false },
  { path: "/kesehatan/", expectedCharts: 3, expectMap: false },
  { path: "/peta-interaktif/", expectedCharts: 0, expectMap: true },
  { path: "/analisis-data/", expectedCharts: 9, expectMap: false },
  { path: "/metodologi/", expectedCharts: 0, expectMap: false },
] as const;

const RESPONSIVE_VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "laptop-1280", width: 1280, height: 800 },
  { name: "tablet-portrait-768", width: 768, height: 1024 },
  { name: "tablet-landscape-1024", width: 1024, height: 768 },
  { name: "mobile-360", width: 360, height: 780 },
  { name: "mobile-375", width: 375, height: 812 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-430", width: 430, height: 932 },
] as const;

const PUBLIC_DOWNLOADS = [
  "/data/lampung_insight_dataset.csv",
  "/data/metadata-public.json",
  "/data/sumber-dan-metodologi.md",
  "/geojson/lampung_indicators_2025.geojson",
  "/data/derived/lampung_kesenjangan_cv_gap_2021_2025.csv",
  "/data/derived/lampung_konvergensi_2021_2025.csv",
  "/data/derived/lampung_tipologi_wilayah_2025.csv",
  "/data/derived/lampung_derived_analytics_2021_2025.json",
] as const;

test.describe("Wave 4G E2E — 7 Routes, Security Headers, Downloads, Interactions & Responsive QA", () => {
  test("all 7 routes render cleanly under strict _headers CSP with 0 console/page errors and strict bundle isolation", async ({
    page,
  }) => {
    for (const route of ROUTES) {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      const externalRequests: string[] = [];
      const loadedScripts: string[] = [];

      const onConsole = (msg: { type: () => string; text: () => string }) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      };
      const onPageError = (err: Error) => pageErrors.push(err.message);
      const onRequest = (req: { url: () => string; resourceType: () => string }) => {
        const u = req.url();
        if (u.startsWith("http") && !u.startsWith("http://127.0.0.1")) {
          externalRequests.push(u);
        }
        if (req.resourceType() === "script") {
          loadedScripts.push(u);
        }
      };

      page.on("console", onConsole);
      page.on("pageerror", onPageError);
      page.on("request", onRequest);

      await page.setViewportSize({ width: 1440, height: 900 });
      const response = await page.goto(route.path, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
      await dismissOpeningWelcomeIfActive(page);

      // Verify security headers injected from web/out/_headers
      const headers = response?.headers() ?? {};
      expect(headers["x-content-type-options"]).toBe("nosniff");
      expect(headers["x-frame-options"]).toBe("DENY");
      expect(headers["strict-transport-security"]).toContain("max-age=31536000");
      expect(headers["content-security-policy"]).toContain("default-src 'self'");
      expect(headers["content-security-policy"]).not.toContain("unsafe-eval");

      // Single H1 and Indonesian lang attribute
      await expect(page.locator("html")).toHaveAttribute("lang", "id");
      await expect(page.locator("h1")).toHaveCount(1);

      if (route.expectedCharts > 0) {
        // Scroll through below-the-fold chart containers to trigger IntersectionObserver lazy hydration
        const sectionIds =
          route.path === "/analisis-data/"
            ? [
                "#kesenjangan-antarwilayah",
                "#analisis-konvergensi",
                "#visualisasi-analitik",
              ]
            : ["#visualisasi-tren"];
        for (const sectionId of sectionIds) {
          const section = page.locator(sectionId);
          await section.scrollIntoViewIfNeeded();
          const containers = section.locator("figure");
          const count = await containers.count();
          for (let i = 0; i < count; i += 1) {
            await containers.nth(i).scrollIntoViewIfNeeded();
          }
        }
        await expect
          .poll(async () =>
            page.evaluate(
              () =>
                Array.from(document.querySelectorAll("canvas")).filter(
                  (c) => c.width > 0 && c.height > 0
                ).length
            )
          )
          .toBe(route.expectedCharts);
      }

      if (route.expectMap) {
        await page.getByTestId("map-viewport").scrollIntoViewIfNeeded();
        await expect(page.locator("path[data-region-code]")).toHaveCount(15);
        await expect(page.locator(".leaflet-tile-pane img")).toHaveCount(0);
      }

      // Bundle isolation on /metodologi/ (zero ECharts & zero Leaflet chunks/globals)
      if (route.path === "/metodologi/") {
        const scriptBodies = await Promise.all(
          loadedScripts.map(async (u) => {
            const res = await page.request.get(u);
            return res.ok() ? await res.text() : "";
          })
        );
        const combined = scriptBodies.join("\n");
        expect(combined).not.toMatch(/\becharts\.init\b|leaflet-tile-pane/);
        expect(await page.locator("canvas").count()).toBe(0);
        expect(await page.locator(".leaflet-container").count()).toBe(0);
      }

      expect(externalRequests, `External requests on ${route.path}`).toEqual([]);
      expect(consoleErrors, `Console errors on ${route.path}`).toEqual([]);
      expect(pageErrors, `Page errors on ${route.path}`).toEqual([]);

      page.off("console", onConsole);
      page.off("pageerror", onPageError);
      page.off("request", onRequest);
    }
  });

  test("all 4 public downloads return HTTP 200 with valid Cache-Control and non-empty bodies", async ({
    request,
  }) => {
    for (const assetPath of PUBLIC_DOWNLOADS) {
      const resp = await request.get(assetPath);
      expect(resp.status(), `Download ${assetPath}`).toBe(200);
      const body = await resp.body();
      expect(body.length).toBeGreaterThan(500);
      expect(resp.headers()["cache-control"]).toContain("max-age=3600");
    }
  });

  test("interactive flows on Kemiskinan, Analisis Data, and Peta Interaktif work cleanly with fast interaction latency", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. /kemiskinan/ — year selector + accessible <details> table + Seri Maret methodology
    await page.goto("/kemiskinan/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await expect(page.getByText(/Seri Maret/i).first()).toBeVisible();
    await page.locator("#visualisasi-tren").scrollIntoViewIfNeeded();
    await expect(page.locator("details").first()).toBeVisible();
    const yearSelect = page
      .locator("select")
      .filter({ has: page.locator('option[value="2021"]') })
      .first();
    await expect(yearSelect).toBeVisible();
    await yearSelect.scrollIntoViewIfNeeded();
    const t0 = Date.now();
    await yearSelect.selectOption("2021");
    const yearSwitchMs = Date.now() - t0;
    expect(yearSwitchMs).toBeLessThan(200);
    await expect(yearSelect).toHaveValue("2021");

    // 2. /analisis-data/ — sensitivity numbers & non-causality warning & Spearman toggle
    await page.goto("/analisis-data/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await expect(page.getByText(/sebab-akibat|kausalitas/i).first()).toBeVisible();
    await expect(page.getByText(/\u22120,222/).first()).toBeVisible();
    await expect(page.getByText(/\+0,427/).first()).toBeVisible();
    await page.locator("#visualisasi-analitik").scrollIntoViewIfNeeded();
    const spearmanBtn = page.getByRole("button", { name: /Spearman/i });
    await expect(spearmanBtn).toBeVisible();
    await spearmanBtn.scrollIntoViewIfNeeded();
    const t1 = Date.now();
    await spearmanBtn.click();
    const toggleMs = Date.now() - t1;
    expect(toggleMs).toBeLessThan(200);
    await expect(spearmanBtn).toHaveAttribute("aria-pressed", "true");

    // 3. /peta-interaktif/ — 15 polygons, indicator switch, Metro quick-select, 2024 disabled notice, Wilkerstat disclaimer
    await page.goto("/peta-interaktif/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await page.getByTestId("map-viewport").scrollIntoViewIfNeeded();
    await expect(page.locator("path[data-region-code]")).toHaveCount(15);
    await expect(page.getByText(/Wilkerstat 2025 Periode 1/i).first()).toBeVisible();

    const rlsBtn = page.getByRole("button", { name: /Pendidikan — RLS/i });
    await rlsBtn.scrollIntoViewIfNeeded();
    const t2 = Date.now();
    await rlsBtn.click();
    const mapSwitchMs = Date.now() - t2;
    expect(mapSwitchMs).toBeLessThan(200);

    await page.getByRole("button", { name: "Metro", exact: true }).click();
    const detailPanel = page.locator('[aria-live="polite"]').first();
    await expect(detailPanel.getByText("BPS 1872")).toBeVisible();
    await expect(detailPanel.getByText("PUM 18.72")).toBeVisible();
    await expect(
      detailPanel.getByText("11,19 Tahun", { exact: true })
    ).toBeVisible();

    const year2024Btn = page.getByRole("button", { name: "2024", exact: true });
    await expect(year2024Btn).toHaveAttribute("aria-disabled", "true");
    await year2024Btn.click({ force: true });
    await expect(page.getByText(/tahun 2025 saja/i)).toBeVisible();

    // Invalid URL fallback
    await page.goto("/peta-interaktif/?wilayah=9999&indikator=bad", {
      waitUntil: "networkidle",
    });
    await dismissOpeningWelcomeIfActive(page);
    await page.getByTestId("map-viewport").scrollIntoViewIfNeeded();
    await expect(page.getByText(/tidak dikenali/i)).toBeVisible();
    await expect(page.locator("path[data-region-code]")).toHaveCount(15);

    // 4. Deep-links from /pendidikan/ and /kesehatan/ tables + 2-way URL sync + Browser Back/Forward
    await page.goto("/pendidikan/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await page.locator('#tabel-data a[href*="1872"]').first().click();
    await page.waitForURL(/\/peta-interaktif\/\?wilayah=1872&indikator=pendidikan/);
    await expect(page.locator("path[data-region-code]")).toHaveCount(15);
    await expect(page.getByRole("button", { name: /Pendidikan — RLS/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await expect(page.locator('[aria-live="polite"]').first().getByText("11,19 Tahun", { exact: true })).toBeVisible();

    // Switch indicator to Kesehatan -> updates URL; Back returns to Pendidikan; Forward returns to Kesehatan
    await page.getByRole("button", { name: /Kesehatan — UHH/i }).click();
    await expect(page).toHaveURL(/indikator=kesehatan/);
    await expect(page).toHaveURL(/wilayah=1872/);
    await page.goBack();
    await expect(page).toHaveURL(/indikator=pendidikan/);
    await expect(page.getByRole("button", { name: /Pendidikan — RLS/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await page.goForward();
    await expect(page).toHaveURL(/indikator=kesehatan/);
    await expect(page.getByRole("button", { name: /Kesehatan — UHH/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    // 5. RegionalComparator multi-region URL (?wilayah=1871,1872) + 2-way sync + Back/Forward + invalid query
    await page.goto("/analisis-data/?utm_test=1&wilayah=1871,1872#pembanding-wilayah", {
      waitUntil: "networkidle",
    });
    await dismissOpeningWelcomeIfActive(page);
    const compSec = page.locator("#pembanding-wilayah");
    await expect(compSec.getByText("Bandar Lampung").first()).toBeVisible();
    await expect(compSec.getByText("Metro").first()).toBeVisible();
    await compSec.getByRole("button", { name: "Koridor Barat & Pesisir" }).click();
    await expect(page).toHaveURL(/utm_test=1/);
    await expect(page).toHaveURL(/wilayah=1801(%2C|,)1802(%2C|,)1813/);
    await page.goBack();
    await expect(page).toHaveURL(/wilayah=1871(,|%2C)1872/);
    await expect(compSec.getByText("Bandar Lampung").first()).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/wilayah=1801(%2C|,)1802(%2C|,)1813/);
    await expect(compSec.getByText("Lampung Barat").first()).toBeVisible();

    await page.goto("/analisis-data/?wilayah=9999#pembanding-wilayah", {
      waitUntil: "networkidle",
    });
    await dismissOpeningWelcomeIfActive(page);
    await expect(compSec.getByText(/tidak dikenali/i)).toBeVisible();
    await expect(compSec.getByText("Metro").first()).toBeVisible();
  });

  test("simulated GeoJSON network failure shows graceful MapErrorState while keeping fallback table intact", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.route("**/geojson/lampung_indicators_2025.geojson", (route) =>
      route.abort("failed")
    );
    await page.goto("/peta-interaktif/", { waitUntil: "domcontentloaded" });
    await dismissOpeningWelcomeIfActive(page);
    await page.getByTestId("map-viewport").scrollIntoViewIfNeeded();
    await expect(
      page.getByRole("button", { name: /Muat Ulang Peta/i })
    ).toBeVisible({ timeout: 10_000 });
    // Accessible fallback table & downloads remain intact on the page
    await expect(page.locator("table").getByText("Lampung Utara").first()).toBeVisible();
    await expect(page.locator("table").getByText("15,78%").first()).toBeVisible();
  });

  test("responsive QA across all 6 required viewports (0px horizontal overflow + mobile drawer)", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    for (const vp of RESPONSIVE_VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ROUTES) {
        await page.goto(route.path, { waitUntil: "networkidle" });
        await dismissOpeningWelcomeIfActive(page);
        if (route.expectMap) {
          await page.getByTestId("map-viewport").scrollIntoViewIfNeeded();
          await expect(page.locator("path[data-region-code]")).toHaveCount(15);
        }
        const overflow = await page.evaluate(
          () => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
        );
        expect(
          overflow,
          `Horizontal overflow on ${route.path} at ${vp.name} (${vp.width}x${vp.height})`
        ).toBeLessThanOrEqual(1);
      }
    }

    // Verify Opening Welcome enters Homepage cleanly & Mobile Navigation Drawer open/Escape close at 375x812
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByTestId("opening-welcome-overlay")).toBeVisible();
    await dismissOpeningWelcomeIfActive(page, { clickButton: true });
    await expect(page.getByTestId("opening-welcome-overlay")).toHaveCount(0);
    const menuBtn = page.getByRole("button", { name: /Buka menu navigasi/i });
    await menuBtn.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});
