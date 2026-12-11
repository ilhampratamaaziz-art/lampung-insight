#!/usr/bin/env node
/**
 * Post-Deploy Production Smoke Test for Lampung Insight (Tugas 6b).
 *
 * Verifies:
 * 1. All 7 routes return HTTP 200, 0 console/page errors, and key verified figures.
 * 2. All 8 public + derived downloads return HTTP 200 with non-empty payloads.
 * 3. Live 10-prompt AI verification (5 in-dataset + 5 out-of-dataset) reporting
 *    exact mode (LLM vs deterministic) and zero hallucinations.
 *
 * Usage (run ONLY after deployment completes):
 *   node scripts/smoke-test-prod.mjs --base-url=https://lampung-insight.pages.dev
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { runLiveAiTest } from "./test-ai-live.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_ROOT = path.resolve(__dirname, "..");
const require = createRequire(path.join(WEB_ROOT, "package.json"));
const { chromium } = require("playwright");

const ROUTES = [
  {
    path: "/",
    mustContain: [
      "SigerScope",
      "Satu Provinsi, 15 Realitas.",
      "Regional Development Intelligence",
      "Pertanyaan Analisis",
      "Mesuji 5,92%",
      "Lampung Utara 15,78%",
      "Mesuji 7,30 Tahun",
      "Metro 11,19 Tahun",
      "Mesuji 74,16 Tahun",
      "Metro 75,86 Tahun",
      "Gap lama sekolah tertinggi–terendah tetap 3,89 tahun, sementara selisih rata-rata kota dan kabupaten menyempit tipis (3,20 ke 3,01 tahun)",
      "Pesawaran",
      "Tanggamus",
    ],
  },
  {
    path: "/kemiskinan/",
    mustContain: [
      "Wilayah terendah: Mesuji",
      "5,92% (Mesuji)",
      "Wilayah tertinggi: Lampung Utara",
      "15,78% (Lampung Utara)",
      "9,55%",
    ],
  },
  {
    path: "/pendidikan/",
    mustContain: [
      "Wilayah terendah: Mesuji",
      "7,30 tahun (Mesuji)",
      "Wilayah tertinggi: Metro",
      "11,19 tahun (Kota Metro)",
      "8,54",
      "3,89",
      "Gap lama sekolah tertinggi–terendah tetap 3,89 tahun, sementara selisih rata-rata kota dan kabupaten menyempit tipis (3,20 ke 3,01 tahun)",
    ],
  },
  {
    path: "/kesehatan/",
    mustContain: [
      "Wilayah terendah: Mesuji",
      "74,16 tahun (Mesuji)",
      "Wilayah tertinggi: Metro",
      "75,86 tahun (Kota Metro)",
      "74,62",
    ],
  },
  {
    path: "/peta-interaktif/",
    mustContain: [
      "Wilkerstat 2025 Periode 1",
      "Tertinggi 2025: Lampung Utara (15,78%)",
      "Terendah: Mesuji (5,92%)",
      "gabungan data 5 tahun",
    ],
  },
  {
    path: "/analisis-data/",
    mustContain: [
      "0,2962",
      "0,1234",
      "+0,1541",
      "+0,5405",
      "Perubahan gap: 0,00 tahun.",
      "Pesawaran",
      "Tanggamus",
    ],
    mustNotContain: ["0,2860", "0,1321", "+0,1573"],
  },
  {
    path: "/metodologi/",
    mustContain: ["Glosarium", "midranks", "var_id", "Fisher-Jenks"],
  },
];

const DOWNLOADS = [
  "/data/lampung_insight_dataset.csv",
  "/data/metadata-public.json",
  "/data/sumber-dan-metodologi.md",
  "/geojson/lampung_indicators_2025.geojson",
  "/data/derived/lampung_kesenjangan_cv_gap_2021_2025.csv",
  "/data/derived/lampung_konvergensi_2021_2025.csv",
  "/data/derived/lampung_tipologi_wilayah_2025.csv",
  "/data/derived/lampung_derived_analytics_2021_2025.json",
];

function parseArgs(argv) {
  let baseUrl = "https://lampung-insight.pages.dev";
  let jsonOut = null;
  for (const a of argv.slice(2)) {
    if (a.startsWith("--base-url=")) baseUrl = a.slice("--base-url=".length).replace(/\/+$/, "");
    if (a.startsWith("--json-out=")) jsonOut = a.slice("--json-out=".length);
  }
  return { baseUrl, jsonOut };
}

async function main() {
  const { baseUrl, jsonOut } = parseArgs(process.argv);
  console.log(`=== PRODUCTION SMOKE TEST: ${baseUrl} ===`);

  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const browser = await chromium.launch({
    ...(fs.existsSync(chromePath) ? { executablePath: chromePath } : {}),
    headless: true,
  });

  const routeResults = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();

    for (const r of ROUTES) {
      const consoleErrors = [];
      const pageErrors = [];
      const onC = (m) => {
        if (m.type() === "error") consoleErrors.push(m.text());
      };
      const onP = (e) => pageErrors.push(e.message);
      page.on("console", onC);
      page.on("pageerror", onP);

      const resp = await page.goto(`${baseUrl}${r.path}`, { waitUntil: "networkidle" });
      const text = await page.evaluate(() => document.body.innerText ?? document.body.textContent ?? "");
      const norm = text.replace(/\u2212/g, "-").replace(/\s+/g, " ");

      const missing = r.mustContain.filter(
        (t) => !norm.includes(t.replace(/\u2212/g, "-").replace(/\s+/g, " "))
      );
      const forbidden = (r.mustNotContain ?? []).filter((t) =>
        norm.includes(t.replace(/\u2212/g, "-").replace(/\s+/g, " "))
      );
      const passed =
        resp?.status() === 200 &&
        consoleErrors.length === 0 &&
        pageErrors.length === 0 &&
        missing.length === 0 &&
        forbidden.length === 0;

      routeResults.push({
        route: r.path,
        httpStatus: resp?.status() ?? null,
        consoleErrors,
        pageErrors,
        verifiedChecks: r.mustContain,
        missing,
        forbidden,
        passed,
      });
      console.log(
        `[${passed ? "PASS" : "FAIL"}] Route ${r.path} | HTTP ${resp?.status()} | consoleErr=${consoleErrors.length} | pageErr=${pageErrors.length}`
      );

      page.off("console", onC);
      page.off("pageerror", onP);
    }
    await ctx.close();
  } finally {
    await browser.close();
  }

  const downloadResults = [];
  for (const d of DOWNLOADS) {
    const resp = await fetch(`${baseUrl}${d}`);
    const buf = Buffer.from(await resp.arrayBuffer());
    const passed = resp.status === 200 && buf.byteLength > 500;
    downloadResults.push({ path: d, httpStatus: resp.status, bytes: buf.byteLength, passed });
    console.log(`[${passed ? "PASS" : "FAIL"}] Download ${d} | HTTP ${resp.status} | ${buf.byteLength} B`);
  }

  const aiReport = await runLiveAiTest({ baseUrl, delayMs: 400 });

  const fullReport = {
    testedAt: new Date().toISOString(),
    baseUrl,
    allRoutesPassed: routeResults.every((r) => r.passed),
    allDownloadsPassed: downloadResults.every((d) => d.passed),
    allAiPassed: aiReport.allPassed,
    routeResults,
    downloadResults,
    aiReport,
  };

  if (jsonOut) {
    fs.writeFileSync(jsonOut, `${JSON.stringify(fullReport, null, 2)}\n`, "utf8");
  }

  if (
    !fullReport.allRoutesPassed ||
    !fullReport.allDownloadsPassed ||
    !fullReport.allAiPassed
  ) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("[smoke-test-prod] FATAL:", err);
  process.exit(1);
});
