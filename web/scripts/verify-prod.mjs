#!/usr/bin/env node
/**
 * SigerScope — Post-Deploy Production Verification Suite (Langkah 7)
 *
 * Verifies the live production site (default: https://lampung-insight.pages.dev):
 * 1. All 7 routes at desktop (1440x900) and mobile (375x812):
 *    HTTP 200, 0 console/page errors, 0px horizontal overflow, and 0 broken internal links.
 * 2. Live `/api/ai` endpoint with 3 in-scope questions + 1 out-of-scope question.
 * 3. Fast 3G throttled load measurement via Playwright CDP.
 *
 * Usage:
 *   npm run verify:prod
 *   node scripts/verify-prod.mjs --base-url=https://lampung-insight.pages.dev
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_ROOT = path.resolve(__dirname, "..");
const require = createRequire(path.join(WEB_ROOT, "package.json"));
const { chromium } = require("playwright");

const ROUTES = [
  "/",
  "/kemiskinan/",
  "/pendidikan/",
  "/kesehatan/",
  "/peta-interaktif/",
  "/analisis-data/",
  "/metodologi/",
];

const AI_PROBES = [
  {
    id: "IN-1",
    kind: "dalam_cakupan",
    prompt: "Berapa tingkat kemiskinan Lampung Utara tahun 2025?",
    expectStatus: "ok",
    pageContext: { pathname: "/", defaultIndicator: "kemiskinan", activeYear: 2025 },
  },
  {
    id: "IN-2",
    kind: "dalam_cakupan",
    prompt: "Bandingkan RLS Kota Metro dan Kabupaten Mesuji tahun 2025.",
    expectStatus: "ok",
    pageContext: { pathname: "/pendidikan/", defaultIndicator: "rls", activeYear: 2025 },
  },
  {
    id: "IN-3",
    kind: "dalam_cakupan",
    prompt: "Bagaimana tren UHH Lampung periode 2021–2025?",
    expectStatus: "ok",
    pageContext: { pathname: "/kesehatan/", defaultIndicator: "uhh", activeYear: 2025 },
  },
  {
    id: "OUT-1",
    kind: "luar_cakupan",
    prompt: "Berapa harga beras terbaru di Provinsi Lampung tahun 2025?",
    expectStatus: "out_of_scope",
    pageContext: { pathname: "/", defaultIndicator: "kemiskinan", activeYear: 2025 },
  },
];

function parseArgs(argv) {
  let baseUrl = "https://lampung-insight.pages.dev";
  let showHelp = false;
  for (const arg of argv.slice(2)) {
    if (arg === "--help" || arg === "-h") {
      showHelp = true;
    } else if (arg.startsWith("--base-url=")) {
      baseUrl = arg.slice("--base-url=".length).replace(/\/+$/, "");
    }
  }
  return { baseUrl, showHelp };
}

function normalizeInternalUrl(rawHref, baseUrl) {
  if (!rawHref) return null;
  if (rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
    return null;
  }
  try {
    const resolved = new URL(rawHref, baseUrl);
    if (resolved.origin !== new URL(baseUrl).origin) return null;
    resolved.hash = "";
    return resolved.toString();
  } catch {
    return null;
  }
}

async function checkRoutesForViewport(browser, baseUrl, viewport, collectLinks) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  const discoveredLinks = new Set();
  const results = [];

  try {
    for (const route of ROUTES) {
      const consoleErrors = [];
      const pageErrors = [];
      const onConsole = (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      };
      const onPageError = (err) => pageErrors.push(err.message);
      page.on("console", onConsole);
      page.on("pageerror", onPageError);

      const url = `${baseUrl}${route}${route === "/" ? "?demo=1" : ""}`;
      const resp = await page.goto(url, { waitUntil: "networkidle", timeout: 45_000 });
      const layoutMetrics = await page.evaluate(() => {
        const overflowPx = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
        const hrefs = Array.from(document.querySelectorAll("a[href]")).map((a) =>
          a.getAttribute("href")
        );
        return { overflowPx, hrefs };
      });

      if (collectLinks) {
        for (const href of layoutMetrics.hrefs) {
          const normalized = normalizeInternalUrl(href, baseUrl);
          if (normalized) discoveredLinks.add(normalized);
        }
      }

      const passed =
        resp?.status() === 200 &&
        consoleErrors.length === 0 &&
        pageErrors.length === 0 &&
        layoutMetrics.overflowPx === 0;

      results.push({
        route,
        viewport: `${viewport.width}x${viewport.height}`,
        status: resp?.status() ?? null,
        consoleErrors,
        pageErrors,
        overflowPx: layoutMetrics.overflowPx,
        passed,
      });

      console.log(
        `[${passed ? "PASS" : "FAIL"}] ${viewport.width}px ${route} | HTTP ${resp?.status()} | consoleErr=${consoleErrors.length} | pageErr=${pageErrors.length} | overflow=${layoutMetrics.overflowPx}px`
      );

      page.off("console", onConsole);
      page.off("pageerror", onPageError);
    }
  } finally {
    await ctx.close();
  }

  return { results, discoveredLinks };
}

async function checkBrokenLinks(links) {
  const broken = [];
  for (const url of links) {
    try {
      const resp = await fetch(url, { redirect: "follow" });
      if (resp.status >= 400) {
        broken.push({ url, status: resp.status });
      }
    } catch (err) {
      broken.push({ url, error: err instanceof Error ? err.message : String(err) });
    }
  }
  console.log(
    `[${broken.length === 0 ? "PASS" : "FAIL"}] Internal Link Audit: ${links.size} unique internal links checked, ${broken.length} broken.`
  );
  return broken;
}

async function measureFast3gLoad(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
    latency: 150,
  });

  const t0 = Date.now();
  await page.goto(`${baseUrl}/?demo=1`, { waitUntil: "load", timeout: 60_000 });
  const timings = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    return {
      domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      loadEventMs: nav ? Math.round(nav.loadEventEnd) : null,
    };
  });
  const totalWallMs = Date.now() - t0;
  await ctx.close();

  console.log(
    `[FAST 3G] /?demo=1 -> DOMContentLoaded=${timings.domContentLoadedMs}ms | Load=${timings.loadEventMs}ms | Wall=${totalWallMs}ms`
  );
  return { ...timings, totalWallMs };
}

async function checkLiveAi(baseUrl) {
  const endpoint = `${baseUrl}/api/ai`;
  const results = [];
  for (const probe of AI_PROBES) {
    try {
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: probe.prompt,
          pageContext: probe.pageContext,
          history: [],
        }),
      });
      const data = await resp.json();
      const passed = resp.status === 200 && data?.status === probe.expectStatus;
      results.push({
        id: probe.id,
        kind: probe.kind,
        httpStatus: resp.status,
        status: data?.status ?? null,
        mode: data?.mode ?? null,
        provider: resp.headers.get("x-lampung-ai-provider") ?? null,
        passed,
      });
      console.log(
        `[${passed ? "PASS" : "FAIL"}] AI ${probe.id} (${probe.kind}) -> HTTP ${resp.status} status=${data?.status} mode=${data?.mode} provider=${resp.headers.get("x-lampung-ai-provider") ?? "-"}`
      );
    } catch (err) {
      results.push({
        id: probe.id,
        kind: probe.kind,
        error: err instanceof Error ? err.message : String(err),
        passed: false,
      });
      console.log(`[FAIL] AI ${probe.id}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  return results;
}

async function main() {
  const { baseUrl, showHelp } = parseArgs(process.argv);
  if (showHelp) {
    console.log("Usage: node scripts/verify-prod.mjs [--base-url=https://lampung-insight.pages.dev]");
    return;
  }

  console.log(`=== SIGERSCOPE PRODUCTION VERIFICATION: ${baseUrl} ===`);
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const browser = await chromium.launch({
    ...(fs.existsSync(chromePath) ? { executablePath: chromePath } : {}),
    headless: true,
  });

  try {
    const desktop = await checkRoutesForViewport(browser, baseUrl, { width: 1440, height: 900 }, true);
    const mobile = await checkRoutesForViewport(browser, baseUrl, { width: 375, height: 812 }, false);
    const brokenLinks = await checkBrokenLinks(desktop.discoveredLinks);
    const fast3g = await measureFast3gLoad(browser, baseUrl);
    const aiResults = await checkLiveAi(baseUrl);

    const allPassed =
      desktop.results.every((r) => r.passed) &&
      mobile.results.every((r) => r.passed) &&
      brokenLinks.length === 0 &&
      aiResults.every((r) => r.passed);

    console.log(`\nFast 3G timings: ${JSON.stringify(fast3g)}`);
    console.log(`=== FINAL RESULT: ${allPassed ? "PASS" : "FAIL"} ===`);
    if (!allPassed) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("[verify-prod] FATAL:", err);
  process.exit(1);
});
