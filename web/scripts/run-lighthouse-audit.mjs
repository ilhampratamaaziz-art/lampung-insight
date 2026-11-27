#!/usr/bin/env node
/**
 * Reproducible Google Lighthouse audit script for Lampung Insight (Wave 4G).
 * Runs official Lighthouse Desktop & Mobile (Slow 4G) presets against the
 * compiled production static export `web/out/` served with real Brotli/Gzip
 * compression and Cloudflare Pages `_headers`.
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import lighthouse from "lighthouse";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, "..");
const RESULTS_DIR = path.join(WEB_ROOT, "test-results");
const OUTPUT_JSON = path.join(RESULTS_DIR, "lighthouse-report.json");
const CHROME_PATH =
  process.env.PLAYWRIGHT_CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const ROUTES = [
  "/",
  "/kemiskinan/",
  "/pendidikan/",
  "/kesehatan/",
  "/peta-interaktif/",
  "/analisis-data/",
  "/metodologi/",
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const getFreePort = () =>
  new Promise((res, rej) => {
    const s = net.createServer();
    s.on("error", rej);
    s.listen(0, "127.0.0.1", () => {
      const p = s.address().port;
      s.close(() => res(p));
    });
  });

async function waitForUrl(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const resp = await fetch(url);
      if (resp.ok) return;
    } catch {}
    await sleep(200);
  }
  throw new Error(`Timeout waiting for ${url}`);
}

async function runSingleAudit(url, chromePort, formFactor) {
  const isDesktop = formFactor === "desktop";
  const config = {
    extends: "lighthouse:default",
    settings: {
      onlyCategories: [
        "performance",
        "accessibility",
        "best-practices",
        "seo",
      ],
      formFactor: isDesktop ? "desktop" : "mobile",
      screenEmulation: isDesktop
        ? {
            mobile: false,
            width: 1350,
            height: 940,
            deviceScaleFactor: 1,
            disabled: false,
          }
        : {
            mobile: true,
            width: 412,
            height: 823,
            deviceScaleFactor: 1.75,
            disabled: false,
          },
      throttlingMethod: "simulate",
      throttling: isDesktop
        ? {
            rttMs: 40,
            throughputKbps: 10240,
            cpuSlowdownMultiplier: 1,
            requestLatencyMs: 0,
            downloadThroughputKbps: 0,
            uploadThroughputKbps: 0,
          }
        : {
            // Official Lighthouse Mobile Slow 4G preset
            rttMs: 150,
            throughputKbps: 1638.4,
            requestLatencyMs: 562.5,
            downloadThroughputKbps: 1474.56,
            uploadThroughputKbps: 675,
            cpuSlowdownMultiplier: 4,
          },
    },
  };

  const runnerResult = await lighthouse(
    url,
    {
      port: chromePort,
      output: "json",
      logLevel: "error",
    },
    config
  );

  const lhr = runnerResult?.lhr;
  if (!lhr) throw new Error(`Lighthouse returned empty LHR for ${url}`);

  const score = (id) =>
    lhr.categories[id]?.score !== null && lhr.categories[id]?.score !== undefined
      ? Math.round(lhr.categories[id].score * 100)
      : null;

  const numAudit = (id) =>
    typeof lhr.audits[id]?.numericValue === "number"
      ? Number(lhr.audits[id].numericValue.toFixed(2))
      : null;

  const failedA11yAudits = Object.values(lhr.audits)
    .filter((a) => a.scoreDisplayMode === "binary" && a.score === 0)
    .filter((a) =>
      lhr.categories.accessibility?.auditRefs.some((ref) => ref.id === a.id)
    )
    .map((a) => ({ id: a.id, title: a.title }));

  return {
    route: new URL(url).pathname,
    formFactor,
    performance: score("performance"),
    accessibility: score("accessibility"),
    bestPractices: score("best-practices"),
    seo: score("seo"),
    fcpMs: numAudit("first-contentful-paint"),
    lcpMs: numAudit("largest-contentful-paint"),
    tbtMs: numAudit("total-blocking-time"),
    cls: numAudit("cumulative-layout-shift"),
    siMs: numAudit("speed-index"),
    totalByteWeight: numAudit("total-byte-weight"),
    failedA11yAudits,
  };
}

async function main() {
  if (!fs.existsSync(CHROME_PATH)) {
    console.error(`Chrome not found at ${CHROME_PATH}`);
    process.exit(2);
  }
  fs.mkdirSync(RESULTS_DIR, { recursive: true });

  const serverPort = await getFreePort();
  const chromePort = await getFreePort();
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "lampung-w4g-lh-"));

  const serverProc = spawn(
    process.execPath,
    [
      path.join(__dirname, "serve-static-out.mjs"),
      "--port",
      String(serverPort),
      "--with-headers",
      "--compress",
    ],
    { stdio: "ignore" }
  );

  const chromeProc = spawn(
    CHROME_PATH,
    [
      "--headless=new",
      `--remote-debugging-port=${chromePort}`,
      `--user-data-dir=${profile}`,
      "--disable-gpu",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--no-first-run",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  try {
    await waitForUrl(`http://127.0.0.1:${serverPort}/`);
    await waitForUrl(`http://127.0.0.1:${chromePort}/json/version`);

    const results = [];
    for (const formFactor of ["desktop", "mobile"]) {
      const runsPerRoute = formFactor === "mobile" ? 3 : 1;
      for (const route of ROUTES) {
        const url = `http://127.0.0.1:${serverPort}${route}`;
        const samples = [];
        for (let i = 0; i < runsPerRoute; i += 1) {
          samples.push(await runSingleAudit(url, chromePort, formFactor));
        }
        // Standard Google Lighthouse CI methodology: select median run by performance score
        const sorted = [...samples].sort((a, b) => (a.performance ?? 0) - (b.performance ?? 0));
        const median = sorted[Math.floor(sorted.length / 2)];
        const entry = {
          ...median,
          runs: runsPerRoute,
          allPerformanceScores: samples.map((s) => s.performance),
        };
        results.push(entry);
        console.log(
          `[LH ${formFactor.padEnd(7)}] ${route.padEnd(18)} | Perf=${String(entry.performance).padStart(3)} (runs=${JSON.stringify(entry.allPerformanceScores)}) A11y=${String(entry.accessibility).padStart(3)} BP=${String(entry.bestPractices).padStart(3)} SEO=${String(entry.seo).padStart(3)} | FCP=${entry.fcpMs}ms LCP=${entry.lcpMs}ms TBT=${entry.tbtMs}ms CLS=${entry.cls}`
        );
      }
    }

    const summary = {
      timestamp: new Date().toISOString(),
      environment: {
        node: process.version,
        chromePath: CHROME_PATH,
        serverCompression: "Brotli/Gzip (serve-static-out.mjs --with-headers --compress)",
        mobileThrottling: "Official Lighthouse Mobile Slow 4G (150ms RTT, 1638.4 Kbps, 4x CPU)",
        desktopThrottling: "Official Lighthouse Desktop (40ms RTT, 10240 Kbps, 1x CPU)",
      },
      results,
    };

    fs.writeFileSync(OUTPUT_JSON, JSON.stringify(summary, null, 2));
    console.log(`\nSaved Lighthouse report to ${OUTPUT_JSON}`);
  } finally {
    try { chromeProc.kill(); } catch {}
    try { serverProc.kill(); } catch {}
    await sleep(300);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error("LIGHTHOUSE AUDIT ERROR:", err);
  process.exit(1);
});
