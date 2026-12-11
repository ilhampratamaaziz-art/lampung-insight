import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dismissOpeningWelcomeIfActive } from "../helpers/welcome";

const ALL_SEVEN_ROUTES = [
  "/",
  "/peta-interaktif/",
  "/analisis-data/",
  "/kemiskinan/",
  "/pendidikan/",
  "/kesehatan/",
  "/metodologi/",
] as const;

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

const MOCK_GROUNDED_RESPONSE = {
  status: "ok",
  capability: "insight_generator",
  mode: "llm_grounded",
  summary:
    "Sepanjang 2021–2025, rata-rata sederhana 15 kabupaten/kota untuk Persentase Penduduk Miskin membaik dari 12,15% menjadi 9,55% (−2,60 pp). Nilai ini bukan agregat provinsi berbobot penduduk.",
  keyFindings: [
    {
      title: "Perubahan Kumulatif 2021–2025",
      detail: "Penurunan rata-rata sebesar −2,60 poin persentase (pp).",
      classification: "descriptive_fact",
    },
  ],
  evidence: [
    {
      evidenceId: "trend_mean:kemiskinan:2025",
      indicatorId: "kemiskinan",
      indicatorOfficialName: "Persentase Penduduk Miskin",
      bpsVariableId: 36,
      regionCode: "MEAN_15",
      regionName: "Rata-rata Sederhana 15 Kab/Kota",
      period: "2025",
      numericValue: 9.546,
      formattedValue: "9,55%",
      unit: "%",
      calculationMethod: "Rata-rata aritmetika sederhana 15 kabupaten/kota",
      source: "BPS Provinsi Lampung",
    },
  ],
  comparisonTable: {
    caption: "Seri Tahunan Kemiskinan — Rata-rata Sederhana 15 Kab/Kota",
    columns: ["Tahun", "Nilai (%)", "YoY (pp)"],
    rows: [
      ["2021", "12,15%", "—"],
      ["2025", "9,55%", "−0,80 pp"],
    ],
  },
  provenance: {
    datasetVersion: "v1.0.0-bps2021_2025-geo2025_1",
    sourceCsvSha256: "fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe",
    sourceInstitution: "Badan Pusat Statistik (BPS) Provinsi Lampung (Domain 1800)",
    coveragePeriod: "2021–2025",
    regionCount: 15,
    methodologyNotes: ["Seri Maret"],
    limitations: [
      "Rata-rata aritmetika sederhana 15 kabupaten/kota, bukan agregat resmi berbobot penduduk.",
    ],
  },
  followUpSuggestions: ["Tampilkan peringkat Kemiskinan tahun 2025."],
};

const MOCK_LONG_WIDE_RESPONSE = {
  ...MOCK_GROUNDED_RESPONSE,
  capability: "regional_comparison",
  mode: "deterministic_fallback",
  summary:
    "Ringkasan panjang terverifikasi BPS 2025: 15 kabupaten/kota di Provinsi Lampung menunjukkan variasi kemiskinan dari 6,44% hingga 15,78%.",
  keyFindings: [
    {
      title: "Temuan Pertama — Rentang Kemiskinan 2025",
      detail:
        "Selisih antara wilayah terendah (Metro, 6,44%) dan tertinggi (Lampung Utara, 15,78%) mencapai 9,34 poin persentase.",
      classification: "descriptive_fact",
    },
    {
      title: "Temuan Kedua — Pola Perubahan Kumulatif 2021–2025",
      detail:
        "Rata-rata sederhana 15 kabupaten/kota membaik sebesar −2,60 poin persentase sepanjang periode 2021–2025.",
      classification: "descriptive_fact",
    },
    {
      title: "Temuan Ketiga — Sinyal Area Investigasi Prioritas",
      detail:
        "Lampung Utara dan Pesawaran secara konsisten membutuhkan verifikasi data mikro lintas sektor.",
      classification: "priority_signal",
    },
  ],
  comparisonTable: {
    caption: "Peringkat Lengkap Indikator Kemiskinan Provinsi Lampung (2021–2025)",
    columns: [
      "Peringkat",
      "Kabupaten / Kota",
      "Kategori Wilayah",
      "Kemiskinan 2025 (%)",
      "Perubahan 2021–2025 (pp)",
    ],
    rows: [
      ["#1", "Tulang Bawang Barat", "Kabupaten", "6,33%", "−1,62 pp"],
      ["#2", "Metro", "Kota", "6,44%", "−2,35 pp"],
      ["#3", "Mesuji", "Kabupaten", "6,46%", "−1,07 pp"],
      ["#4", "Bandar Lampung", "Kota", "6,79%", "−2,16 pp"],
      ["#5", "Pringsewu", "Kabupaten", "7,89%", "−2,18 pp"],
      ["#6", "Tulang Bawang", "Kabupaten", "7,93%", "−1,54 pp"],
      ["#7", "Lampung Tengah", "Kabupaten", "9,46%", "−2,58 pp"],
      ["#8", "Lampung Barat", "Kabupaten", "10,08%", "−2,77 pp"],
      ["#9", "Way Kanan", "Kabupaten", "10,16%", "−2,85 pp"],
      ["#10", "Lampung Utara", "Kabupaten", "15,78%", "−3,52 pp"],
    ],
  },
  recommendations: [
    {
      targetArea: "Prioritas Kemiskinan — Lampung Utara (15,78%)",
      evidenceBasis: "Persentase penduduk miskin tertinggi pada seri BPS 2021–2025.",
      suggestedInvestigation:
        "Lakukan pemetaan mikro tingkat kecamatan dan evaluasi akses pendidikan serta kesehatan dasar.",
      requiredExternalData: [
        "Data DTKS / Regsosek tingkat kecamatan",
        "Realisasi anggaran perlindungan sosial daerah",
      ],
    },
  ],
};

test.describe("Phase 2C — Global Floating AI Assistant (E2E, Responsive, A11y & Performance)", () => {
  test("launcher is visible on all 7 routes with >=44px target, 0 external calls, and /metodologi/ keeps 0 ECharts/Leaflet even when opened", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    for (const route of ALL_SEVEN_ROUTES) {
      const externalRequests: string[] = [];
      const loadedScripts: string[] = [];

      const onReq = (req: { url: () => string; resourceType: () => string }) => {
        const u = req.url();
        if (u.startsWith("http") && !u.startsWith("http://127.0.0.1")) {
          externalRequests.push(u);
        }
        if (req.resourceType() === "script") {
          loadedScripts.push(u);
        }
      };
      page.on("request", onReq);

      await page.goto(route, { waitUntil: "networkidle" });
      await dismissOpeningWelcomeIfActive(page);
      const launcher = page.getByTestId("ai-assistant-launcher");
      await expect(launcher, `Launcher visible on ${route}`).toBeVisible();

      const box = await launcher.boundingBox();
      expect(box?.width ?? 0, `Launcher width on ${route}`).toBeGreaterThanOrEqual(44);
      expect(box?.height ?? 0, `Launcher height on ${route}`).toBeGreaterThanOrEqual(44);

      if (route === "/metodologi/") {
        // Open AI assistant on /metodologi/ and verify still 0 ECharts & 0 Leaflet chunks loaded
        await launcher.click();
        await expect(page.getByTestId("ai-assistant-dialog")).toBeVisible();
        const bodies = await Promise.all(
          loadedScripts.map(async (u) => {
            const res = await page.request.get(u);
            return res.ok() ? await res.text() : "";
          })
        );
        expect(bodies.join("\n")).not.toMatch(/\becharts\.init\b|leaflet-tile-pane/);
        await page.keyboard.press("Escape");
        await expect(page.getByTestId("ai-assistant-dialog")).toHaveCount(0);
      }

      expect(externalRequests, `No external calls on ${route}`).toEqual([]);
      page.off("request", onReq);
    }
  });

  test("handles context-aware API requests, deterministic fallback, error retry, conversation persistence across navigation, and keyboard focus trap", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });

    let callCount = 0;
    const capturedBodies: unknown[] = [];

    await page.route("**/api/ai", async (route) => {
      callCount += 1;
      const postData = route.request().postDataJSON();
      capturedBodies.push(postData);

      if (callCount === 1) {
        // Simulate brief loading state then grounded response
        await new Promise((r) => setTimeout(r, 120));
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: {
            "X-Lampung-AI-Provider": "gemini",
            "X-Lampung-AI-Mode": "llm_grounded",
          },
          body: JSON.stringify(MOCK_GROUNDED_RESPONSE),
        });
        return;
      }

      if (callCount === 2) {
        // Simulate HTTP 429 rate-limit error to test error & retry flow
        await route.fulfill({
          status: 429,
          contentType: "application/json",
          headers: { "Retry-After": "30" },
          body: JSON.stringify({
            status: "error",
            error: {
              code: "RATE_LIMITED",
              message: "Terlalu banyak permintaan. Mohon tunggu 30 detik.",
            },
          }),
        });
        return;
      }

      // Retry succeeds with deterministic fallback mode
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: {
          "X-Lampung-AI-Provider": "deterministic",
          "X-Lampung-AI-Mode": "deterministic_fallback",
        },
        body: JSON.stringify({
          ...MOCK_GROUNDED_RESPONSE,
          mode: "deterministic_fallback",
        }),
      });
    });

    await page.goto("/kemiskinan/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    const urlBeforeOpen = page.url();

    // Verify BackToTopButton does not overlap launcher when scrolled down
    await page.evaluate(() => window.scrollTo(0, 1400));
    await page.waitForTimeout(150);
    const launcherBox = await page.getByTestId("ai-assistant-launcher").boundingBox();
    const backToTop = page.getByRole("button", {
      name: "Kembali ke bagian atas halaman",
    });
    if (await backToTop.isVisible()) {
      const bttBox = await backToTop.boundingBox();
      if (launcherBox && bttBox) {
        expect(bttBox.y + bttBox.height).toBeLessThanOrEqual(launcherBox.y);
      }
    }

    // Open panel — must NOT navigate away and welcome state must stay at scrollTop = 0 (QA-2C-01)
    await page.getByTestId("ai-assistant-launcher").click();
    expect(page.url()).toBe(urlBeforeOpen);
    const dialog = page.getByTestId("ai-assistant-dialog");
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByText("Sektor Kemiskinan", { exact: true })
    ).toBeVisible();

    const scrollContainer = dialog.getByTestId("ai-scroll-container");
    const welcomeScrollTop = await scrollContainer.evaluate((el) => el.scrollTop);
    expect(welcomeScrollTop).toBe(0);
    const containerBox = await scrollContainer.boundingBox();
    const taglineBox = await dialog
      .getByText("Understand the Data. Discover the Insight. Shape the Future.")
      .boundingBox();
    const welcomeHeadingBox = await dialog
      .getByText("Asisten Analisis Statistik Provinsi Lampung")
      .boundingBox();
    expect(containerBox).not.toBeNull();
    expect(taglineBox).not.toBeNull();
    expect(welcomeHeadingBox).not.toBeNull();
    expect(taglineBox!.y).toBeGreaterThanOrEqual(containerBox!.y - 1);
    expect(welcomeHeadingBox!.y).toBeGreaterThanOrEqual(containerBox!.y - 1);

    // Click starter prompt -> sends context-aware request -> shows verified table & badge
    await dialog
      .getByRole("button", {
        name: "Bagaimana perkembangan kemiskinan di Lampung?",
      })
      .click();
    await expect(
      dialog.getByText("Terhubung · Siap menganalisis", { exact: true })
    ).toBeVisible();
    await expect(
      dialog.getByText("Berdasarkan Data BPS", { exact: true })
    ).toBeVisible();
    await expect(dialog.getByText(/Gemini|Groq|Versi v1/i)).toHaveCount(0);
    await expect(dialog.getByText("9,55%").first()).toBeVisible();
    // Desktop table appearance remains unchanged: mobile-only hint and fade stay hidden
    await expect(dialog.getByTestId("ai-table-mobile-scroll-hint")).toBeHidden();
    await expect(dialog.getByTestId("ai-table-scroll-fade")).toBeHidden();
    expect(capturedBodies[0]).toMatchObject({
      message: "Bagaimana perkembangan kemiskinan di Lampung?",
      pageContext: {
        pathname: "/kemiskinan/",
        defaultIndicator: "kemiskinan",
      },
    });

    // Run WCAG 2.2 AA axe-core check on the open dialog with structured response
    const dialogAxe = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();
    expect(
      dialogAxe.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      )
    ).toHaveLength(0);

    // Send second question -> simulated 429 triggers automatic dataset-grounded fallback without showing raw error alert
    const textarea = dialog.getByLabel(/Tulis pertanyaan analisis data/i);
    await textarea.fill("Bagaimana tren RLS Metro?");
    await textarea.press("Enter");
    await expect(dialog.getByRole("alert")).toHaveCount(0);
    await expect(
      dialog.getByText("Jawaban otomatis dari data").first()
    ).toBeVisible();
    await expect(dialog.getByText(/10,97/).first()).toBeVisible();

    // Focus trap test: Tab & Shift+Tab stay inside dialog
    for (let i = 0; i < 10; i += 1) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => {
        const d = document.querySelector('[data-testid="ai-assistant-dialog"]');
        return Boolean(d && document.activeElement && d.contains(document.activeElement));
      });
      expect(inside, `Tab #${i + 1} escaped AI dialog`).toBe(true);
    }
    for (let i = 0; i < 4; i += 1) {
      await page.keyboard.press("Shift+Tab");
      const inside = await page.evaluate(() => {
        const d = document.querySelector('[data-testid="ai-assistant-dialog"]');
        return Boolean(d && document.activeElement && d.contains(document.activeElement));
      });
      expect(inside, `Shift+Tab #${i + 1} escaped AI dialog`).toBe(true);
    }

    // Escape closes dialog and restores focus to launcher
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    const focusRestored = await page.evaluate(
      () =>
        document.activeElement?.getAttribute("data-testid") ===
        "ai-assistant-launcher"
    );
    expect(focusRestored).toBe(true);

    // Navigate via client-side nav to /pendidikan/ -> conversation state persists & context updates!
    await page
      .getByRole("navigation", { name: "Navigasi utama" })
      .getByRole("link", { name: "Pendidikan" })
      .click();
    await page.waitForURL(/\/pendidikan\//);
    await page.getByTestId("ai-assistant-launcher").click();
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByText("Sektor Pendidikan (RLS)", { exact: true })
    ).toBeVisible();
    await expect(
      dialog.getByText("Bagaimana perkembangan kemiskinan di Lampung?")
    ).toBeVisible();
  });

  test("QA-2C-02: long assistant response scrolls to its beginning and manual upward scroll is preserved", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });

    let requestIndex = 0;
    await page.route("**/api/ai", async (route) => {
      requestIndex += 1;
      if (requestIndex === 2) {
        await new Promise((r) => setTimeout(r, 260));
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: {
          "X-Lampung-AI-Provider": "deterministic",
          "X-Lampung-AI-Mode": "deterministic_fallback",
        },
        body: JSON.stringify({
          ...MOCK_LONG_WIDE_RESPONSE,
          summary:
            requestIndex === 1
              ? MOCK_LONG_WIDE_RESPONSE.summary
              : "Respons kedua terverifikasi BPS setelah pengguna menggulir ke atas.",
        }),
      });
    });

    await page.goto("/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await page.getByTestId("ai-assistant-launcher").click();
    const dialog = page.getByTestId("ai-assistant-dialog");
    await expect(dialog).toBeVisible();

    const scrollContainer = dialog.getByTestId("ai-scroll-container");
    expect(await scrollContainer.evaluate((el) => el.scrollTop)).toBe(0);

    // Send first prompt -> long response with 10-row table & recommendations
    await dialog
      .getByRole("button", {
        name: "Bagaimana perkembangan kemiskinan di Lampung?",
      })
      .click();
    const firstSummary = dialog.getByText(MOCK_LONG_WIDE_RESPONSE.summary);
    await expect(firstSummary).toBeVisible();

    // Must scroll to the beginning of the assistant response so summary is inside viewport (not scrollHeight)
    const scrollMetrics = await scrollContainer.evaluate((el) => ({
      scrollTop: el.scrollTop,
      maxScrollTop: Math.max(0, el.scrollHeight - el.clientHeight),
    }));
    expect(scrollMetrics.maxScrollTop).toBeGreaterThan(200);
    expect(scrollMetrics.scrollTop).toBeLessThan(scrollMetrics.maxScrollTop - 100);

    const containerBox = await scrollContainer.boundingBox();
    const summaryBox = await firstSummary.boundingBox();
    expect(containerBox).not.toBeNull();
    expect(summaryBox).not.toBeNull();
    expect(summaryBox!.y).toBeGreaterThanOrEqual(containerBox!.y - 2);
    expect(summaryBox!.y + summaryBox!.height).toBeLessThanOrEqual(
      containerBox!.y + containerBox!.height + 2
    );

    // Desktop table must keep mobile hint hidden
    await expect(dialog.getByTestId("ai-table-mobile-scroll-hint")).toBeHidden();

    // Send second question, then scroll back up to read older messages while loading
    const textarea = dialog.getByLabel(/Tulis pertanyaan analisis data/i);
    await textarea.fill("Tampilkan perbandingan lanjut.");
    await textarea.press("Enter");
    await expect(dialog.getByRole("status")).toBeVisible();

    await scrollContainer.evaluate((el) => {
      el.scrollTop = 0;
      el.dispatchEvent(new Event("scroll"));
    });

    await expect(
      dialog.getByText(
        "Respons kedua terverifikasi BPS setelah pengguna menggulir ke atas."
      )
    ).toBeVisible();

    // Viewport must remain at top (older messages) and NOT unexpectedly jump
    const topAfterArrival = await scrollContainer.evaluate((el) => el.scrollTop);
    expect(topAfterArrival).toBeLessThanOrEqual(16);
  });

  test("mobile (375x812) opens near-full-screen with welcome at top, wide-table scroll hint, and 0px page overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });

    await page.route("**/api/ai", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: {
          "X-Lampung-AI-Provider": "deterministic",
          "X-Lampung-AI-Mode": "deterministic_fallback",
        },
        body: JSON.stringify(MOCK_LONG_WIDE_RESPONSE),
      });
    });

    await page.goto("/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);

    const launcher = page.getByTestId("ai-assistant-launcher");
    await expect(launcher).toBeVisible();
    const lBox = await launcher.boundingBox();
    expect(lBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(lBox?.height ?? 0).toBeGreaterThanOrEqual(44);

    await launcher.click();
    const dialog = page.getByTestId("ai-assistant-dialog");
    await expect(dialog).toBeVisible();

    // QA-2C-01 on mobile: welcome opens at scrollTop = 0 with heading visible
    const scrollContainer = dialog.getByTestId("ai-scroll-container");
    expect(await scrollContainer.evaluate((el) => el.scrollTop)).toBe(0);
    await expect(
      dialog.getByText("Asisten Analisis Statistik Provinsi Lampung")
    ).toBeVisible();

    // Trigger wide-table response and verify QA-2C-03 mobile scroll affordance
    await dialog
      .getByRole("button", {
        name: "Bagaimana perkembangan kemiskinan di Lampung?",
      })
      .click();
    await expect(
      dialog.getByText(MOCK_LONG_WIDE_RESPONSE.summary)
    ).toBeVisible();

    const mobileHint = dialog.getByTestId("ai-table-mobile-scroll-hint");
    await expect(mobileHint).toBeVisible();
    await expect(mobileHint).toContainText(
      "Geser tabel ke kanan untuk melihat kolom lainnya"
    );

    // Hint must sit cleanly above the table without obscuring table cells
    const tableScrollRegion = dialog.getByTestId("ai-table-scroll-region");
    const hintBox = await mobileHint.boundingBox();
    const tableBox = await tableScrollRegion.boundingBox();
    expect(hintBox).not.toBeNull();
    expect(tableBox).not.toBeNull();
    expect(hintBox!.y + hintBox!.height).toBeLessThanOrEqual(tableBox!.y + 2);

    // Table itself scrolls horizontally while page-level horizontal overflow stays 0px
    const tableScrollCheck = await tableScrollRegion.evaluate((el) => {
      const scrollable = el.scrollWidth > el.clientWidth;
      el.scrollLeft = 120;
      el.dispatchEvent(new Event("scroll"));
      return { scrollable, scrollLeft: el.scrollLeft };
    });
    expect(tableScrollCheck.scrollable).toBe(true);
    expect(tableScrollCheck.scrollLeft).toBeGreaterThan(0);

    const overflow = await page.evaluate(() =>
      Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
    );
    expect(overflow).toBeLessThanOrEqual(1);

    const closeBtn = dialog.getByRole("button", {
      name: "Tutup panel SigerScope AI",
    });
    const closeBox = await closeBtn.boundingBox();
    expect(closeBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(closeBox?.height ?? 0).toBeGreaterThanOrEqual(44);

    await closeBtn.click();
    await expect(dialog).toHaveCount(0);
  });

  test("Langkah 2 — otomatis memakai mode cadangan saat tanpa key/404, error 429, timeout >10 detik, dan menolak pertanyaan di luar cakupan", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1280, height: 800 });

    let mode: "missing" | "429" | "timeout" = "missing";
    await page.route("**/api/ai", async (route) => {
      if (mode === "missing") {
        await route.fulfill({ status: 404, body: "Not Found" });
        return;
      }
      if (mode === "429") {
        await route.fulfill({ status: 429, body: "Quota exceeded stack: fail" });
        return;
      }
      // Simulate >10 detik hang; client times out cleanly at 10_000ms and runs fallback
      await new Promise((r) => setTimeout(r, 11_000));
      await route.abort("timedout");
    });

    await page.goto("/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await page.getByTestId("ai-assistant-launcher").click();
    const dialog = page.getByTestId("ai-assistant-dialog");
    await expect(dialog).toBeVisible();

    // 1) Semua 4 contoh pertanyaan klikable terjawab oleh mode cadangan
    const starters = [
      "Bagaimana perkembangan kemiskinan di Lampung?",
      "Bandingkan RLS Kota Metro dan Kabupaten Mesuji tahun 2025.",
      "Wilayah mana yang memiliki angka harapan hidup tertinggi?",
      "Apa rekomendasi prioritas dari data kemiskinan, RLS, dan UHH 2021–2025?",
    ];
    for (const q of starters) {
      await dialog.getByRole("button", { name: q }).click();
      await expect(
        dialog.getByText("Jawaban otomatis dari data").last()
      ).toBeVisible();
      await expect(dialog.getByRole("alert")).toHaveCount(0);
      await dialog.getByRole("button", { name: "Mulai percakapan baru" }).click();
    }

    // 2) Simulasi error 429
    mode = "429";
    const textarea = dialog.getByLabel(/Tulis pertanyaan analisis data/i);
    await textarea.fill("Berapa kemiskinan Lampung Utara tahun 2025?");
    await textarea.press("Enter");
    await expect(
      dialog.getByText("Jawaban otomatis dari data").last()
    ).toBeVisible();
    await expect(dialog.getByText(/15,78%/).first()).toBeVisible();
    await expect(dialog.getByText(/stack|Quota exceeded/i)).toHaveCount(0);

    // 3) Simulasi timeout >10 detik
    mode = "timeout";
    await textarea.fill("Berapa UHH Metro tahun 2025?");
    await textarea.press("Enter");
    await expect(dialog.getByText(/75,86/).first()).toBeVisible({
      timeout: 16_000,
    });
    await expect(
      dialog.getByText("Jawaban otomatis dari data").last()
    ).toBeVisible();

    // 4) Pertanyaan di luar cakupan
    await textarea.fill("Siapa pemenang piala dunia tahun ini?");
    await textarea.press("Enter");
    await expect(dialog.getByText("Di Luar Cakupan Dataset").first()).toBeVisible();
  });

  test("Regression — sufiks Indonesia, sinonim indikator, pemisahan klarifikasi & mode LLM/cadangan lulus semua kasus uji", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1280, height: 800 });

    let mode: "llm" | "fallback" = "fallback";
    await page.route("**/api/ai", async (route) => {
      if (mode === "fallback") {
        await route.fulfill({ status: 404, body: "Not Found" });
        return;
      }
      const reqBody = route.request().postDataJSON() as { message?: string };
      const q = (reqBody?.message ?? "").toLowerCase();
      if (q.includes("piala dunia")) {
        await route.fulfill({
          status: 200,
          headers: { "Content-Type": "application/json", "X-Lampung-AI-Provider": "deterministic", "X-Lampung-AI-Mode": "scope_refusal" },
          body: JSON.stringify({
            status: "out_of_scope",
            capability: null,
            mode: "scope_refusal",
            summary: "Maaf, pertanyaan di luar cakupan SigerScope.",
            keyFindings: [],
            evidence: [],
            provenance: { datasetVersion: "v1.0.0", sourceCsvSha256: "abc", sourceInstitution: "BPS", coveragePeriod: "2021–2025", regionCount: 15, methodologyNotes: [], limitations: [] },
            followUpSuggestions: [],
          }),
        });
        return;
      }
      if (q === "wilayah mana yang paling tinggi?") {
        await route.fulfill({
          status: 200,
          headers: { "Content-Type": "application/json", "X-Lampung-AI-Provider": "deterministic", "X-Lampung-AI-Mode": "clarification" },
          body: JSON.stringify({
            status: "clarification_required",
            capability: "insight_generator",
            mode: "clarification",
            summary: "Indikator mana yang ingin Anda lihat dari data BPS Lampung (Kemiskinan, RLS, atau UHH)?",
            keyFindings: [],
            evidence: [],
            provenance: { datasetVersion: "v1.0.0", sourceCsvSha256: "abc", sourceInstitution: "BPS", coveragePeriod: "2021–2025", regionCount: 15, methodologyNotes: [], limitations: [] },
            followUpSuggestions: ["Kemiskinan", "RLS", "UHH"],
          }),
        });
        return;
      }
      const answerMap: [string, string][] = [
        ["kemiskinannya", "Pada 2025, Lampung Utara mencatat kemiskinan tertinggi sebesar 15,78%."],
        ["paling miskin", "Pada 2025, Lampung Utara mencatat penduduk miskin tertinggi sebesar 15,78%."],
        ["terendah", "Pada 2025, Mesuji mencatat kemiskinan terendah sebesar 5,92%."],
        ["lama sekolah", "Pada 2025, Metro mencatat Rata-rata Lama Sekolah tertinggi sebesar 11,19 tahun."],
        ["harapan hidup", "Pada 2025, Mesuji mencatat UHH terendah sebesar 74,16 tahun."],
        ["gap uhh", "Gap UHH melebar dari 1,33 tahun (2021) menjadi 1,70 tahun (2025)."],
      ];
      const summary = answerMap.find(([k]) => q.includes(k))?.[1] ?? "Lampung Utara 15,78%";
      await route.fulfill({
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "X-Lampung-AI-Provider": "gemini",
          "X-Lampung-AI-Mode": "llm_grounded",
          "X-Lampung-AI-Verified": "true",
        },
        body: JSON.stringify({
          status: "ok",
          capability: "insight_generator",
          mode: "llm_grounded",
          summary,
          keyFindings: [{ title: "Fakta Utama BPS", detail: summary, classification: "descriptive_fact" }],
          evidence: [],
          provenance: { datasetVersion: "v1.0.0", sourceCsvSha256: "abc", sourceInstitution: "BPS Provinsi Lampung", coveragePeriod: "2021–2025", regionCount: 15, methodologyNotes: [], limitations: ["Data bersifat deskriptif."] },
          followUpSuggestions: ["Bandingkan Metro dan Lampung Utara."],
        }),
      });
    });

    await page.goto("/", { waitUntil: "networkidle" });
    await dismissOpeningWelcomeIfActive(page);
    await page.getByTestId("ai-assistant-launcher").click();
    const dialog = page.getByTestId("ai-assistant-dialog");
    const textarea = dialog.getByLabel(/Tulis pertanyaan analisis data/i);

    const cases = [
      { q: "Wilayah mana yang kemiskinannya tertinggi tahun 2025?", expectRe: /Lampung Utara[\s\S]*15,78%/ },
      { q: "Daerah paling miskin 2025?", expectRe: /Lampung Utara[\s\S]*15,78%/ },
      { q: "Kemiskinan terendah 2025", expectRe: /Mesuji[\s\S]*5,92%/ },
      { q: "Lama sekolah tertingginya di mana?", expectRe: /Metro[\s\S]*11,19/ },
      { q: "Harapan hidup paling rendah 2025", expectRe: /Mesuji[\s\S]*74,16/ },
      { q: "Bagaimana gap UHH 2021 ke 2025?", expectRe: /1,33[\s\S]*1,70/ },
    ];

    for (const activeMode of ["fallback", "llm"] as const) {
      mode = activeMode;
      for (const tc of cases) {
        await textarea.fill(tc.q);
        await textarea.press("Enter");
        const assistantMsgs = dialog.locator('[data-message-role="assistant"]');
        await expect(assistantMsgs.last()).toContainText(tc.expectRe);
        await expect(assistantMsgs.last().getByText("Perlu Klarifikasi")).toHaveCount(0);
      }

      // Out-of-scope test
      await textarea.fill("Siapa juara Piala Dunia?");
      await textarea.press("Enter");
      await expect(dialog.locator('[data-message-role="assistant"]').last()).toContainText("Di Luar Cakupan Dataset");

      // Clarification without indicator -> no Temuan Utama / Batasan Metodologi, shows 3 indicator buttons
      await textarea.fill("Wilayah mana yang paling tinggi?");
      await textarea.press("Enter");
      const clarCard = dialog.locator('[data-message-role="assistant"]').last();
      await expect(clarCard).toContainText("Perlu Klarifikasi");
      await expect(clarCard.getByText("Temuan Utama")).toHaveCount(0);
      await expect(clarCard.getByText(/Batasan Metodologi/i)).toHaveCount(0);
      await expect(clarCard.getByTestId("ai-clarification-indicator-buttons")).toBeVisible();
      await expect(clarCard.getByRole("button", { name: "Kemiskinan", exact: true })).toBeVisible();
      await expect(clarCard.getByRole("button", { name: "RLS", exact: true })).toBeVisible();
      await expect(clarCard.getByRole("button", { name: "UHH", exact: true })).toBeVisible();

      // Clicking "Kemiskinan" resolves cleanly
      await clarCard.getByRole("button", { name: "Kemiskinan", exact: true }).click();
      await expect(dialog.locator('[data-message-role="assistant"]').last()).toContainText(/Lampung Utara[\s\S]*15,78%/);

      await dialog.getByRole("button", { name: "Mulai percakapan baru" }).click();
    }
  });
});
