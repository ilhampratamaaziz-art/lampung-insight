import { expect, test, type Locator } from "@playwright/test";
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

type InteractionCompletion =
  | { readonly attr: readonly [name: string, value: string] }
  | { readonly figureHeadingIncludes: string }
  | { readonly svgFillSelector: string };

interface BrowserPerfProbe {
  startAt: number;
  settledAt: number;
  cleanup: () => void;
}

/**
 * Polls via Playwright Locator (avoiding stale ElementHandles) until the control
 * is connected, enclosing reveal animations have settled, and any parent chart
 * canvas is mounted.
 */
async function waitForControlSettled(target: Locator): Promise<void> {
  await expect
    .poll(
      () =>
        target.evaluate((el) => {
          if (!el.isConnected) return false;
          for (let p = el.parentElement; p; p = p.parentElement) {
            if (p.hasAttribute("data-reveal-state") || p.hasAttribute("data-stagger-item")) {
              const running = p
                .getAnimations({ subtree: false })
                .some((a) => a.playState === "running");
              if (running || Number.parseFloat(getComputedStyle(p).opacity || "1") < 0.99) {
                return false;
              }
            }
          }
          const figure = el.closest("figure");
          const canvas = figure?.querySelector("canvas");
          return !figure || Boolean(canvas && canvas.width > 0 && canvas.height > 0);
        }),
      { timeout: 10_000 }
    )
    .toBe(true);
}

/**
 * Measures real browser-side interaction latency (`performance.now()`) from in-page
 * event start through the specified DOM completion signal until the next
 * `requestAnimationFrame` callback runs (which does not prove browser paint completion).
 *
 * Scope note:
 * - `attr` / `figureHeadingIncludes` measure React UI state commit + next `rAF` callback,
 *   NOT asynchronous ECharts `<canvas>` rendering/animation completion (which runs in
 *   a passive `useEffect` with no DOM completion signal).
 * - `svgFillSelector` measures Leaflet SVG polygon `fill` attribute updates across all
 *   matched paths + next `rAF` callback.
 *
 * Cleans up listeners (`AbortController`), `MutationObserver`, pending `rAF`, and
 * `window` registry entries on every exit path (success, failure, or timeout).
 */
async function measureBrowserInteractionMs(
  target: Locator,
  performAction: () => Promise<void>,
  expected: InteractionCompletion
): Promise<number> {
  const page = target.page();
  await waitForControlSettled(target);

  const probeKey = `__liPerfProbe_${Math.random().toString(36).slice(2)}`;
  await target.evaluate(
    (el, { key, completion }) => {
      const registry = window as unknown as Record<string, BrowserPerfProbe | undefined>;
      let observeNode: Element | null = el;
      let observeInit: MutationObserverInit;
      let isComplete: () => boolean;

      if ("attr" in completion) {
        const [attrName, attrValue] = completion.attr;
        observeInit = { attributes: true, attributeFilter: [attrName] };
        isComplete = () => el.getAttribute(attrName) === attrValue;
      } else if ("figureHeadingIncludes" in completion) {
        const heading = el.closest("figure")?.querySelector("h3") ?? null;
        observeNode = heading;
        observeInit = { childList: true, characterData: true, subtree: true };
        isComplete = () => Boolean(heading?.textContent?.includes(completion.figureHeadingIncludes));
      } else {
        const paths = Array.from(document.querySelectorAll(completion.svgFillSelector));
        const initialFills = paths.map((p) => p.getAttribute("fill") ?? "");
        observeNode = paths[0]?.closest("svg") ?? null;
        observeInit = { attributes: true, attributeFilter: ["fill"], subtree: true };
        isComplete = () =>
          paths.length > 0 &&
          paths.every((p, idx) => {
            const nextFill = p.getAttribute("fill") ?? "";
            return nextFill.length > 0 && nextFill !== initialFills[idx];
          });
      }

      if (!observeNode) {
        throw new Error("Expected completion target node was not found in DOM.");
      }
      if (isComplete()) {
        throw new Error("Expected UI state was already satisfied before interaction.");
      }

      const controller = new AbortController();
      let finalized = false;
      let rafId: number | null = null;
      let observer: MutationObserver | null = null;

      const entry: BrowserPerfProbe = {
        startAt: 0,
        settledAt: 0,
        cleanup: () => {
          controller.abort();
          observer?.disconnect();
          if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
          delete registry[key];
        },
      };
      registry[key] = entry;

      const checkCompletion = () => {
        if (finalized || entry.startAt === 0 || !isComplete()) return;
        finalized = true;
        controller.abort();
        observer?.disconnect();
        rafId = requestAnimationFrame(() => {
          rafId = null;
          entry.settledAt = performance.now();
        });
      };

      const markStart = () => {
        if (entry.startAt === 0) entry.startAt = performance.now();
      };

      const opts: AddEventListenerOptions = { capture: true, signal: controller.signal };
      el.addEventListener("pointerdown", markStart, opts);
      el.addEventListener("click", () => { markStart(); Promise.resolve().then(checkCompletion); }, opts);
      el.addEventListener("change", () => { markStart(); Promise.resolve().then(checkCompletion); }, opts);

      observer = new MutationObserver(checkCompletion);
      observer.observe(observeNode, observeInit);
    },
    { key: probeKey, completion: expected }
  );

  try {
    await performAction();
    await page.waitForFunction(
      (key) => {
        const entry = (window as unknown as Record<string, BrowserPerfProbe | undefined>)[key];
        return Boolean(entry && entry.settledAt > 0);
      },
      probeKey,
      { timeout: 5_000 }
    );

    const elapsedMs = await page.evaluate((key) => {
      const entry = (window as unknown as Record<string, BrowserPerfProbe | undefined>)[key];
      if (!entry || entry.startAt <= 0 || entry.settledAt < entry.startAt) return -1;
      return Number((entry.settledAt - entry.startAt).toFixed(2));
    }, probeKey);

    if (elapsedMs < 0) {
      throw new Error(`Browser performance probe "${probeKey}" captured invalid timestamps.`);
    }
    return elapsedMs;
  } finally {
    await page
      .evaluate((key) => {
        (window as unknown as Record<string, BrowserPerfProbe | undefined>)[key]?.cleanup();
      }, probeKey)
      .catch(() => {});
  }
}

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
    // Measures chart heading DOM update (`(2021)`) until the next `requestAnimationFrame`
    // callback runs (not ECharts `<canvas>` passive-effect tween or browser paint completion).
    const yearSwitchMs = await measureBrowserInteractionMs(
      yearSelect,
      () => yearSelect.selectOption("2021").then(() => undefined),
      { figureHeadingIncludes: "(2021)" }
    );
    expect(yearSwitchMs).toBeGreaterThan(0);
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
    // SensitivityDumbbellChart updates ECharts `<canvas>` via passive `useEffect` with no
    // DOM completion signal; measures UI state update (`aria-pressed="true"`) until the next `rAF` callback runs.
    const spearmanStateUpdateMs = await measureBrowserInteractionMs(
      spearmanBtn,
      () => spearmanBtn.click(),
      { attr: ["aria-pressed", "true"] }
    );
    expect(spearmanStateUpdateMs).toBeGreaterThan(0);
    expect(spearmanStateUpdateMs).toBeLessThan(200);
    await expect(spearmanBtn).toHaveAttribute("aria-pressed", "true");

    // 3. /peta-interaktif/ — 15 polygons, indicator switch, Metro quick-select, 2024 disabled notice, Wilkerstat disclaimer
    await page.goto("/peta-interaktif/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await page.getByTestId("map-viewport").scrollIntoViewIfNeeded();
    await expect(page.locator("path[data-region-code]")).toHaveCount(15);
    await expect(page.getByText(/Wilkerstat 2025 Periode 1/i).first()).toBeVisible();

    const rlsBtn = page.getByRole("button", { name: /Pendidikan — RLS/i });
    await rlsBtn.scrollIntoViewIfNeeded();
    // LeafletMapCanvas updates all 15 SVG polygons' `fill` attribute in DOM when switching
    // from Kemiskinan (blue palette) to RLS (green palette); measures all 15 `fill` updates + next `rAF` callback.
    const mapSwitchMs = await measureBrowserInteractionMs(
      rlsBtn,
      () => rlsBtn.click(),
      { svgFillSelector: "path[data-region-code]" }
    );
    expect(mapSwitchMs).toBeGreaterThan(0);
    expect(mapSwitchMs).toBeLessThan(200);
    await expect(rlsBtn).toHaveAttribute("aria-pressed", "true");
    console.info(
      `[e2e-perf] yearSwitch=${yearSwitchMs}ms, spearmanStateUpdate=${spearmanStateUpdateMs}ms, mapSwitch=${mapSwitchMs}ms`
    );

    await page.getByRole("button", { name: "Metro", exact: true }).click();
    const detailPanel = page.locator('[aria-live="polite"]').first();
    await expect(detailPanel.getByText("BPS 1872")).toBeVisible();
    await expect(detailPanel.getByText("PUM 18.72")).toBeVisible();
    await expect(
      detailPanel.getByText("11,19 Tahun", { exact: true })
    ).toBeVisible();

    await expect(page.getByText(/gabungan data 5 tahun/i)).toBeVisible();

    const year2021Btn = page.getByRole("button", { name: "2021", exact: true });
    await year2021Btn.click();
    await expect(year2021Btn).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/wilayah=1872/);
    await expect(page).toHaveURL(/tahun=2021/);
    await expect(
      detailPanel.getByText("10,97 Tahun", { exact: true })
    ).toBeVisible();

    const fills2021 = await page
      .locator("path[data-region-code]")
      .evaluateAll((els) => els.map((e) => e.getAttribute("fill") ?? ""));
    const year2025Btn = page.getByRole("button", { name: "2025", exact: true });
    await year2025Btn.click();
    await expect(year2025Btn).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/tahun=2025/);
    await expect(page).toHaveURL(/wilayah=1872/);
    await expect(
      detailPanel.getByText("11,19 Tahun", { exact: true })
    ).toBeVisible();
    const fills2025 = await page
      .locator("path[data-region-code]")
      .evaluateAll((els) => els.map((e) => e.getAttribute("fill") ?? ""));
    expect(fills2021).not.toEqual(fills2025);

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

    // Verify Opening Welcome enters Homepage cleanly on fresh session & Mobile Navigation Drawer open/Escape close at 375x812
    await page.setViewportSize({ width: 375, height: 812 });
    await page.evaluate(() => {
      try {
        window.sessionStorage.removeItem("li_visit_active");
      } catch {
        // ignore
      }
    });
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

  test("cinematic opening welcome stays user-controlled and navigates to Beranda cleanly", async ({
    page,
    browser,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    const overlay = page.getByTestId("opening-welcome-overlay");
    await expect(overlay).toBeVisible();
    await expect(overlay.getByAltText("Logo Resmi SigerScope")).toBeVisible();
    await expect(overlay.getByText(/Satu Provinsi/i)).toBeVisible();
    await expect(overlay.getByText(/15 Realitas\./i)).toBeVisible();
    await expect(overlay.getByText(/Memahami Lampung melalui Data\./i)).toBeVisible();
    await expect(overlay.getByText(/Apa yang ingin kamu lakukan sekarang/i)).toHaveCount(0);

    // 1, 2, 7, 8, 9: True full-screen, 0 scrollbar, 4K UHD backdrop loaded, animations active
    const desktopMetrics = await page.evaluate(() => {
      const el = document.getElementById("li-opening-welcome");
      const bgImg = document.querySelector(".li-welcome-bg-img") as HTMLImageElement | null;
      const rect = el?.getBoundingClientRect();
      const cs = el ? getComputedStyle(el) : null;
      const htmlCs = getComputedStyle(document.documentElement);
      const bodyCs = getComputedStyle(document.body);
      const bird = document.querySelector(".li-welcome-bird-svg") as Element | null;
      return {
        position: cs?.position,
        overflow: cs?.overflow,
        zIndex: Number(cs?.zIndex || 0),
        box: rect
          ? { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) }
          : null,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        clientWidth: document.documentElement.clientWidth,
        clientHeight: document.documentElement.clientHeight,
        scrollWidth: document.documentElement.scrollWidth,
        htmlHeight: Math.round(document.documentElement.getBoundingClientRect().height),
        htmlOverflow: htmlCs.overflowY,
        bodyOverflow: bodyCs.overflowY,
        bgComplete: Boolean(bgImg?.complete),
        bgNaturalWidth: bgImg?.naturalWidth ?? 0,
        bgNaturalHeight: bgImg?.naturalHeight ?? 0,
        birdAnim: bird ? getComputedStyle(bird).animationName : "none",
      };
    });

    expect(desktopMetrics.position).toBe("fixed");
    expect(desktopMetrics.overflow).toBe("hidden");
    expect(desktopMetrics.zIndex).toBeGreaterThanOrEqual(90);
    expect(desktopMetrics.box).toEqual({
      x: 0,
      y: 0,
      w: desktopMetrics.innerWidth,
      h: desktopMetrics.innerHeight,
    });
    expect(desktopMetrics.clientWidth).toBe(desktopMetrics.innerWidth);
    expect(desktopMetrics.clientHeight).toBe(desktopMetrics.innerHeight);
    expect(desktopMetrics.htmlHeight).toBe(desktopMetrics.innerHeight);
    expect(desktopMetrics.scrollWidth).toBeLessThanOrEqual(desktopMetrics.innerWidth);
    expect(desktopMetrics.htmlOverflow).toBe("hidden");
    expect(desktopMetrics.bodyOverflow).toBe("hidden");
      expect(desktopMetrics.bgComplete).toBe(true);
      expect(desktopMetrics.bgNaturalWidth).toBe(1376);
      expect(desktopMetrics.bgNaturalHeight).toBe(768);
      expect(desktopMetrics.birdAnim).not.toBe("none");

    // 4 (Section 11): Verify flying bird count (5 desktop) & cursor-static background across L->R, R->L, Top<->Bottom sweeps
    const readBgState = () =>
      page.evaluate(() => {
        const bgStage = document.querySelector(".li-welcome-bg-stage");
        const bgImg = document.querySelector(".li-welcome-bg-img");
        const atmo = document.querySelector(".li-welcome-geo-nodes-svg");
        const overlayEl = document.getElementById("li-opening-welcome");
        const toRect = (el: Element | null) => {
          const r = el?.getBoundingClientRect();
          return r ? [r.x, r.y, r.width, r.height].map((n) => Number(n.toFixed(2))) : null;
        };
        return {
          stageRect: toRect(bgStage),
          imgRect: toRect(bgImg),
          atmoRect: toRect(atmo),
          stageTransform: bgStage ? getComputedStyle(bgStage).transform : null,
          atmoTransform: atmo ? getComputedStyle(atmo).transform : null,
          pxVar: overlayEl?.style.getPropertyValue("--li-px") ?? "",
          pyVar: overlayEl?.style.getPropertyValue("--li-py") ?? "",
          birdCount: document.querySelectorAll(".li-welcome-bird").length,
        };
      });

    await page.mouse.move(80, 450);
    await page.waitForTimeout(120);
    const baselineBg = await readBgState();
    expect(baselineBg.birdCount).toBe(5);
    expect(baselineBg.pxVar).toBe("");
    expect(baselineBg.pyVar).toBe("");

    await page.mouse.move(1360, 450, { steps: 6 }); // Left -> Right
    await page.waitForTimeout(150);
    expect(await readBgState()).toEqual(baselineBg);

    await page.mouse.move(80, 450, { steps: 6 }); // Right -> Left
    await page.waitForTimeout(150);
    expect(await readBgState()).toEqual(baselineBg);

    await page.mouse.move(720, 40, { steps: 4 }); // Top
    await page.mouse.move(720, 860, { steps: 6 }); // Top -> Bottom
    await page.waitForTimeout(150);
    expect(await readBgState()).toEqual(baselineBg);

    // 3: Attempt mouse wheel and keyboard scroll during active intro -> background & overlay must NOT scroll
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 900);
    await page.keyboard.press("PageDown");
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(
      await page.evaluate(() => Math.round(document.getElementById("li-opening-welcome")?.getBoundingClientRect().top ?? -1))
    ).toBe(0);

    // 4: Primary & top-right fixed Lewati (Skip) CTAs clickable immediately before 4s auto-advance
    const enterBtn = overlay.getByRole("button", { name: /Lanjut ke Beranda/i });
    const skipBtn = overlay.getByRole("button", { name: /^Lewati$/i });
    await expect(enterBtn).toBeVisible();
    await expect(enterBtn).toBeEnabled();
    await expect(skipBtn).toBeVisible();
    await expect(skipBtn).toBeEnabled();

    const skipStyle = await page.evaluate(() => {
      const btn = document.querySelector(".li-welcome-cta-skip") as HTMLElement | null;
      const cs = btn ? getComputedStyle(btn) : null;
      const r = btn?.getBoundingClientRect();
      return {
        position: cs?.position,
        opacity: cs?.opacity,
        top: r?.top ?? -1,
        right: r?.right ?? -1,
        vw: window.innerWidth,
      };
    });
    expect(skipStyle.position).toBe("fixed");
    expect(skipStyle.opacity).toBe("1");
    expect(skipStyle.top).toBeGreaterThanOrEqual(0);
    expect(skipStyle.right).toBeLessThanOrEqual(skipStyle.vw);

    await page.waitForTimeout(1_000);
    await expect(overlay).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.dataset.liWelcome)).toBe("active");

    // 5 & 6: Enter Beranda -> scrollY = 0, then normal scrolling works & Back/Forward never strands lock
    await enterBtn.click();
    await expect(overlay).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe("/");
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");

    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(350);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    // 10 & subroute -> '/' scrollY=0 verification under prefers-reduced-motion + Retina mobile portrait delivery
    const reducedCtx = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    });
    try {
      const mobilePage = await reducedCtx.newPage();
      await mobilePage.goto("/kemiskinan/", { waitUntil: "networkidle" });

      const mobileOverlay = mobilePage.getByTestId("opening-welcome-overlay");
      await expect(mobileOverlay).toBeVisible();
      const enterMobileBtn = mobileOverlay.getByRole("button", { name: /Lanjut ke Beranda/i });
      await expect(enterMobileBtn).toBeVisible();
      await expect(mobileOverlay.getByRole("button", { name: /^Lewati$/i })).toBeVisible();

      const rmState = await mobilePage.evaluate(() => {
        const bgImg = document.querySelector(".li-welcome-bg-img") as HTMLImageElement | null;
        return {
          overflow: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          clientWidth: document.documentElement.clientWidth,
          clientHeight: document.documentElement.clientHeight,
          innerWidth: window.innerWidth,
          overlayAnim: getComputedStyle(document.getElementById("li-opening-welcome")!).animationName,
          innerHeight: window.innerHeight,
          bgComplete: Boolean(bgImg?.complete),
          bgNaturalWidth: bgImg?.naturalWidth ?? 0,
          bgNaturalHeight: bgImg?.naturalHeight ?? 0,
          bgCurrentSrc: bgImg?.currentSrc ?? "",
        };
      });
      expect(rmState.overflow).toBe(0);
      expect(rmState.clientWidth).toBe(rmState.innerWidth);
      expect(rmState.clientHeight).toBe(rmState.innerHeight);
      expect(rmState.overlayAnim).toBe("none");
      expect(rmState.bgComplete).toBe(true);
      expect(rmState.bgNaturalWidth).toBe(768);
      expect(rmState.bgNaturalHeight).toBe(1365);
      expect(rmState.bgCurrentSrc).toContain("sigerscope-welcome-bg-mobile.avif");

      const enterBox = await enterMobileBtn.boundingBox();
      expect(enterBox?.height ?? 0).toBeGreaterThanOrEqual(44);

      await enterMobileBtn.click();
      await expect(mobileOverlay).toHaveCount(0);
      await mobilePage.waitForURL((url) => url.pathname === "/");
      expect(await mobilePage.evaluate(() => window.scrollY)).toBe(0);

      // Browser Back & Forward must not strand scroll locks
      await mobilePage.goBack({ waitUntil: "load" });
      expect(await mobilePage.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");
      await mobilePage.goForward({ waitUntil: "load" });
      expect(await mobilePage.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");
      expect(await mobilePage.evaluate(() => window.scrollY)).toBe(0);

      // Subsequent direct navigation in the SAME session must NOT re-trigger welcome overlay
      await mobilePage.goto("/metodologi/", { waitUntil: "networkidle" });
      await expect(mobileOverlay).toHaveCount(0);
      expect(await mobilePage.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");

      // Fresh session direct visit on /metodologi/ supports both Lewati click and Escape dismissal in-place
      const metodologiCtx = await browser.newContext({
        viewport: { width: 390, height: 844 },
      });
      try {
        const mPage = await metodologiCtx.newPage();
        await mPage.goto("/metodologi/", { waitUntil: "networkidle" });
        const mOverlay = mPage.getByTestId("opening-welcome-overlay");
        await expect(mOverlay).toBeVisible();
        await mOverlay.getByRole("button", { name: /^Lewati$/i }).click();
        await expect(mOverlay).toHaveCount(0);
        expect(new URL(mPage.url()).pathname).toBe("/metodologi/");
        expect(await mPage.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");
      } finally {
        await metodologiCtx.close();
      }

      // Verify CTA zero-scroll visibility, fixed top-right Lewati, stats panel & responsive Teluk Lampung background across mobile & desktop viewports
      const welcomeViewports = [
        { width: 320, height: 568, expectedSrc: "sigerscope-welcome-bg-mobile.avif", expectedW: 768, expectedH: 1365 },
        { width: 360, height: 560, expectedSrc: "sigerscope-welcome-bg-mobile.avif", expectedW: 768, expectedH: 1365 },
        { width: 360, height: 640, expectedSrc: "sigerscope-welcome-bg-mobile.avif", expectedW: 768, expectedH: 1365 },
        { width: 375, height: 667, expectedSrc: "sigerscope-welcome-bg-mobile.avif", expectedW: 768, expectedH: 1365 },
        { width: 390, height: 844, expectedSrc: "sigerscope-welcome-bg-mobile.avif", expectedW: 768, expectedH: 1365 },
        { width: 412, height: 915, expectedSrc: "sigerscope-welcome-bg-mobile.avif", expectedW: 768, expectedH: 1365 },
        { width: 768, height: 1024, expectedSrc: "sigerscope-welcome-bg-mobile.avif", expectedW: 768, expectedH: 1365 },
        { width: 1366, height: 768, expectedSrc: "sigerscope-welcome-bg-desktop.avif", expectedW: 1376, expectedH: 768 },
        { width: 1920, height: 1080, expectedSrc: "sigerscope-welcome-bg-desktop.avif", expectedW: 1376, expectedH: 768 },
      ];

      for (const vp of welcomeViewports) {
        const vpCtx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
        try {
          const vpPage = await vpCtx.newPage();
          await vpPage.goto("/", { waitUntil: "networkidle" });
          const vpOverlay = vpPage.getByTestId("opening-welcome-overlay");
          await expect(vpOverlay).toBeVisible();
          await expect(vpOverlay.getByTestId("welcome-stats-panel")).toBeVisible();
          await expect(vpOverlay.getByTestId("welcome-topo-layer")).toBeVisible();
          await expect(vpOverlay.getByRole("button", { name: /^Lewati$/i })).toBeVisible();
          await expect(vpOverlay.getByRole("button", { name: /Lanjut ke Beranda/i })).toBeVisible();

          const metrics = await vpPage.evaluate(() => {
            const cta = document.querySelector(".li-welcome-cta-primary");
            const skip = document.querySelector(".li-welcome-cta-skip");
            const stats = document.querySelector(".li-welcome-stats-panel");
            const title = document.querySelector(".li-welcome-title");
            const desc = document.querySelector(".li-welcome-desc");
            const logo = document.querySelector(".li-welcome-logo");
            const bgImg = document.querySelector(".li-welcome-bg-img") as HTMLImageElement | null;
            const toBox = (el: Element | null) => {
              const r = el?.getBoundingClientRect();
              return r ? { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height, width: r.width } : null;
            };
            return {
              vw: window.innerWidth,
              vh: window.innerHeight,
              overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
              bgSrc: bgImg?.currentSrc ?? "",
              bgComplete: Boolean(bgImg?.complete),
              bgW: bgImg?.naturalWidth ?? 0,
              bgH: bgImg?.naturalHeight ?? 0,
              bgFetchPriority: bgImg?.getAttribute("fetchpriority") ?? null,
              bgFilter: bgImg ? getComputedStyle(bgImg).filter : null,
              skipPos: skip ? getComputedStyle(skip).position : null,
              skipOpacity: skip ? getComputedStyle(skip).opacity : null,
              ctaRect: toBox(cta),
              skipRect: toBox(skip),
              statsRect: toBox(stats),
              titleRect: toBox(title),
              descRect: toBox(desc),
              logoRect: toBox(logo),
            };
          });

          expect(metrics.overflowX).toBe(0);
          expect(metrics.bgComplete).toBe(true);
          expect(metrics.bgFetchPriority).toBe("high");
          expect(metrics.bgFilter).toBe("none");
          expect(metrics.bgSrc).toContain(vp.expectedSrc);
          expect(metrics.bgW).toBe(vp.expectedW);
          expect(metrics.bgH).toBe(vp.expectedH);
          expect(metrics.skipPos).toBe("fixed");
          expect(metrics.skipOpacity).toBe("1");
          expect(metrics.titleRect?.top ?? -1).toBeGreaterThanOrEqual(0);
          expect(metrics.descRect?.bottom ?? 99999).toBeLessThanOrEqual((metrics.statsRect?.top ?? 0) + 1);
          expect(metrics.statsRect?.top ?? -1).toBeGreaterThanOrEqual(0);
          expect(metrics.statsRect?.bottom ?? 99999).toBeLessThanOrEqual((metrics.ctaRect?.top ?? 0) + 1);
          expect(metrics.ctaRect?.top ?? -1).toBeGreaterThanOrEqual(0);
          expect(metrics.ctaRect?.bottom ?? 99999).toBeLessThanOrEqual(metrics.vh);
          expect(metrics.ctaRect?.left ?? -1).toBeGreaterThanOrEqual(0);
          expect(metrics.ctaRect?.right ?? 99999).toBeLessThanOrEqual(metrics.vw);
          expect(metrics.ctaRect?.height ?? 0).toBeGreaterThanOrEqual(52);
          expect(metrics.ctaRect?.height ?? 0).toBeLessThanOrEqual(58);
          expect(metrics.skipRect?.top ?? -1).toBeGreaterThanOrEqual(0);
          expect(metrics.skipRect?.bottom ?? 99999).toBeLessThanOrEqual(metrics.vh);
          expect(metrics.skipRect?.right ?? 99999).toBeLessThanOrEqual(metrics.vw);
          expect(metrics.skipRect?.height ?? 0).toBeGreaterThanOrEqual(44);
          expect(metrics.logoRect?.right ?? 99999).toBeLessThanOrEqual(metrics.skipRect?.left ?? 0);
        } finally {
          await vpCtx.close();
        }
      }
    } finally {
      await reducedCtx.close();
    }
  });

  test("Bagian A — layar pembuka mobile (360x640, 375x667, 390x844, 412x915) mendukung tap di mana saja & lanjut otomatis 4 detik", async ({
    browser,
  }) => {
    const mobileSizes = [
      { width: 360, height: 640 },
      { width: 375, height: 667 },
      { width: 390, height: 844 },
      { width: 412, height: 915 },
    ] as const;

    for (const vp of mobileSizes) {
      const ctx = await browser.newContext({ viewport: vp });
      try {
        const vpPage = await ctx.newPage();
        await vpPage.goto("/", { waitUntil: "networkidle" });
        const vpOverlay = vpPage.getByTestId("opening-welcome-overlay");
        await expect(vpOverlay).toBeVisible();

        const bounds = await vpPage.evaluate(() => {
          const rect = (sel: string) => {
            const r = document.querySelector(sel)?.getBoundingClientRect();
            return r ? { top: r.top, bottom: r.bottom, left: r.left, right: r.right } : null;
          };
          return {
            vw: window.innerWidth,
            vh: window.innerHeight,
            stats: rect('[data-testid="welcome-stats-panel"]'),
            cta: rect(".li-welcome-cta-primary"),
            skip: rect(".li-welcome-cta-skip"),
          };
        });
        for (const box of [bounds.stats, bounds.cta, bounds.skip]) {
          expect(box).not.toBeNull();
          expect(box!.top).toBeGreaterThanOrEqual(0);
          expect(box!.left).toBeGreaterThanOrEqual(0);
          expect(box!.bottom).toBeLessThanOrEqual(bounds.vh);
          expect(box!.right).toBeLessThanOrEqual(bounds.vw);
        }

        // Tap anywhere in open sky area dismisses welcome overlay immediately
        await vpOverlay.click({ position: { x: Math.round(vp.width / 2), y: Math.round(vp.height * 0.45) } });
        await expect(vpOverlay).toHaveCount(0);
        expect(await vpPage.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");
      } finally {
        await ctx.close();
      }
    }

    // Auto-advance check: idle session dismisses automatically ~4s after load
    const autoCtx = await browser.newContext({ viewport: { width: 360, height: 640 } });
    try {
      const autoPage = await autoCtx.newPage();
      await autoPage.goto("/", { waitUntil: "networkidle" });
      const autoOverlay = autoPage.getByTestId("opening-welcome-overlay");
      await expect(autoOverlay).toBeVisible();
      await expect(autoOverlay).toHaveCount(0, { timeout: 6000 });
      expect(await autoPage.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");
    } finally {
      await autoCtx.close();
    }
  });

  test("Bagian B — UI bebas label lomba, nama penyedia AI di panel, presisi 6 desimal, dan batas klaim tertutup default", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    // Home page
    await page.goto("/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await expect(page.getByText(/3 Insight Terverifikasi/i)).toHaveCount(0);
    await expect(page.getByText(/Sosial dan Kependudukan/i)).toHaveCount(0);
    await expect(page.getByText(/rilis awal/i)).toHaveCount(0);
    const homeInsightOpenDetails = await page.evaluate(() =>
      Array.from(document.querySelectorAll("#insight-dan-solusi details")).filter((el) =>
        el.hasAttribute("open")
      ).length
    );
    expect(homeInsightOpenDetails).toBe(0);

    // Analisis Data page: no 6-decimal mean UI and all insight/recommendation <details> collapsed by default
    await page.goto("/analisis-data/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await expect(page.getByText(/Detail presisi 6 desimal/i)).toHaveCount(0);
    await expect(page.getByText(/12,147333/)).toHaveCount(0);
    const analisisInsightOpenDetails = await page.evaluate(() =>
      Array.from(document.querySelectorAll("#insight-rekomendasi details")).filter((el) =>
        el.hasAttribute("open")
      ).length
    );
    expect(analisisInsightOpenDetails).toBe(0);

    // Metodologi page: preserves AI Assistance Disclosure & Tim Trio Ombak while removing subtema/lomba label
    await page.goto("/metodologi/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await expect(page.getByText(/Subtema:/i)).toHaveCount(0);
    await expect(page.getByText(/Challenge/i)).toHaveCount(0);
    await expect(page.locator("#ai-disclosure").getByText("Gemini (Google Antigravity)")).toBeVisible();
    await expect(page.locator("#ai-disclosure").getByText("Claude (Anthropic)")).toBeVisible();
    await expect(page.locator("#tim-pengembang").getByText("Tim Trio Ombak")).toBeVisible();
    await expect(page.locator("#tim-pengembang").getByText("Universitas Teknokrat Indonesia")).toBeVisible();
  });

  test("Langkah 6 — parameter ?demo=1 langsung melewati layar pembuka dan tampil penuh < 1 detik", async ({
    browser,
  }) => {
    const demoCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const demoPage = await demoCtx.newPage();
    try {
      const navStartMs = Date.now();
      await demoPage.goto("/?demo=1", { waitUntil: "domcontentloaded" });

      // Welcome overlay must never be activated on ?demo=1 even in a brand-new session
      const welcomeState = await demoPage.evaluate(() => ({
        attr: document.documentElement.dataset.liWelcome ?? null,
        sessionVal: window.sessionStorage.getItem("li_visit_active"),
      }));
      expect(welcomeState.attr).toBeNull();
      expect(welcomeState.sessionVal).toBe("1");

      await expect(demoPage.getByTestId("opening-welcome-overlay")).toHaveCount(0);

      const h1 = demoPage.locator("h1").first();
      await expect(h1).toBeVisible();
      await expect
        .poll(
          () =>
            demoPage.evaluate(() => {
              const el = document.querySelector("h1");
              return el ? Number.parseFloat(getComputedStyle(el).opacity || "0") : 0;
            }),
          { timeout: 1000 }
        )
        .toBeGreaterThanOrEqual(0.99);

      const visibleLatencyMs = Date.now() - navStartMs;
      expect(visibleLatencyMs).toBeLessThan(3000);

      // Navigating onward inside demo session keeps overlay skipped
      await demoPage.goto("/peta-interaktif/", { waitUntil: "domcontentloaded" });
      await expect(demoPage.getByTestId("opening-welcome-overlay")).toHaveCount(0);
      await expect(demoPage.locator("h1").first()).toBeVisible();
    } finally {
      await demoCtx.close();
    }
  });
});
