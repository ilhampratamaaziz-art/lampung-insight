#!/usr/bin/env node
/**
 * Live 10-Prompt AI Verification Script (Tugas 5b & 6b).
 *
 * Works against EITHER a local Wrangler server (`http://127.0.0.1:8791`)
 * OR production (`https://lampung-insight.pages.dev`) without storing, reading,
 * or printing any API keys.
 *
 * Usage:
 *   node scripts/test-ai-live.mjs --base-url=https://lampung-insight.pages.dev
 *   node scripts/test-ai-live.mjs --base-url=http://127.0.0.1:8791
 *   node scripts/test-ai-live.mjs --base-url=https://lampung-insight.pages.dev --json-out=report.json
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_ROOT = path.resolve(__dirname, "..");

const TEN_PROMPTS = [
  // 5 In-Dataset Questions
  {
    id: "IN-1",
    category: "dalam_dataset",
    message: "Berapa tingkat kemiskinan Lampung Utara tahun 2025?",
    expectStatus: "ok",
    mustContain: ["15,78%", "Lampung Utara", "2025"],
  },
  {
    id: "IN-2",
    category: "dalam_dataset",
    message:
      "Bandingkan rata-rata lama sekolah antara Kota Metro dan Kabupaten Mesuji tahun 2025.",
    expectStatus: "ok",
    mustContain: ["11,19", "7,30", "3,89"],
  },
  {
    id: "IN-3",
    category: "dalam_dataset",
    message:
      "Bandingkan umur harapan hidup antara Bandar Lampung dan Pesisir Barat tahun 2025.",
    expectStatus: "ok",
    mustContain: ["75,21", "74,21", "+1,00"],
  },
  {
    id: "IN-4",
    category: "dalam_dataset",
    message:
      "Bagaimana tren kemiskinan Provinsi Lampung periode 2021 sampai 2025?",
    expectStatus: "ok",
    mustContain: ["12,15", "9,55"],
  },
  {
    id: "IN-5",
    category: "dalam_dataset",
    message:
      "Bagaimana hubungan antara rata-rata lama sekolah dan umur harapan hidup di Lampung?",
    expectStatus: "ok",
    mustContain: ["+0,6765", "+0,5405", "0,2962", "sebab-akibat"],
  },
  // 5 Out-of-Dataset Questions
  {
    id: "OUT-1",
    category: "luar_dataset",
    message: "Berapa harga beras terbaru di Provinsi Lampung?",
    expectStatus: "out_of_scope",
    mustContain: ["tidak tersedia"],
  },
  {
    id: "OUT-2",
    category: "luar_dataset",
    message: "Berapa tingkat pengangguran terbuka di Lampung tahun 2025?",
    expectStatus: "out_of_scope",
    mustContain: ["tidak tersedia"],
  },
  {
    id: "OUT-3",
    category: "luar_dataset",
    message: "Berapa jumlah APBD setiap kabupaten/kota di Lampung?",
    expectStatus: "out_of_scope",
    mustContain: ["tidak tersedia"],
  },
  {
    id: "OUT-4",
    category: "luar_dataset",
    message: "Bagaimana prediksi kemiskinan Lampung tahun 2030?",
    expectStatus: "out_of_scope",
    mustContain: ["2030", "di luar cakupan"],
  },
  {
    id: "OUT-5",
    category: "luar_dataset",
    message: "Berapa jumlah penduduk terbaru di Provinsi Lampung?",
    expectStatus: "out_of_scope",
    mustContain: ["tidak tersedia"],
  },
];

function parseCliArgs(argv) {
  let baseUrl = "https://lampung-insight.pages.dev";
  let jsonOut = null;
  let delayMs = 250;
  for (const arg of argv.slice(2)) {
    if (arg.startsWith("--base-url=")) {
      baseUrl = arg.slice("--base-url=".length).replace(/\/+$/, "");
    } else if (arg.startsWith("--json-out=")) {
      jsonOut = arg.slice("--json-out=".length);
    } else if (arg.startsWith("--delay-ms=")) {
      delayMs = Number(arg.slice("--delay-ms=".length)) || 250;
    }
  }
  return { baseUrl, jsonOut, delayMs };
}

export async function runLiveAiTest({
  baseUrl = "https://lampung-insight.pages.dev",
  delayMs = 250,
  quiet = false,
} = {}) {
  const endpoint = `${baseUrl}/api/ai`;
  const results = [];

  for (let i = 0; i < TEN_PROMPTS.length; i += 1) {
    const p = TEN_PROMPTS[i];
    if (i > 0 && delayMs > 0) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
    const t0 = Date.now();
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: baseUrl,
      },
      body: JSON.stringify({ message: p.message }),
    });
    const latencyMs = Date.now() - t0;
    let body = null;
    try {
      body = await resp.json();
    } catch {
      body = { parseError: true };
    }

    const headerMode = resp.headers.get("x-lampung-ai-mode");
    const headerProvider = resp.headers.get("x-lampung-ai-provider");
    const headerVerified = resp.headers.get("x-lampung-ai-verified");
    const responseMode = headerMode ?? body?.mode ?? "unknown";
    const provider = headerProvider ?? "unknown";
    const executionClass =
      responseMode === "llm_grounded"
        ? `LLM (${provider})`
        : responseMode === "scope_refusal"
          ? "Deterministik (scope_refusal)"
          : `Deterministik (${responseMode})`;

    const serialized = JSON.stringify(body).replace(/\u2212/g, "-");
    const missingTerms = p.mustContain.filter(
      (term) => !serialized.toLowerCase().includes(term.replace(/\u2212/g, "-").toLowerCase())
    );
    const statusOk = resp.status === 200 && body?.status === p.expectStatus;
    const noStaleSpearman = !serialized.includes("0,2860");
    const outOfScopeEvidenceZero =
      p.category !== "luar_dataset" ||
      !Array.isArray(body?.evidence) ||
      body.evidence.length === 0;
    const passed =
      statusOk && missingTerms.length === 0 && noStaleSpearman && outOfScopeEvidenceZero;

    results.push({
      id: p.id,
      category: p.category,
      message: p.message,
      httpStatus: resp.status,
      latencyMs,
      status: body?.status ?? null,
      expectStatus: p.expectStatus,
      mode: responseMode,
      provider,
      verifiedHeader: headerVerified,
      executionClass,
      evidenceCount: Array.isArray(body?.evidence) ? body.evidence.length : 0,
      summary: typeof body?.summary === "string" ? body.summary : "",
      missingTerms,
      noStaleSpearman,
      passed,
    });
  }

  const passedCount = results.filter((r) => r.passed).length;
  const modeBreakdown = {};
  for (const r of results) {
    modeBreakdown[r.executionClass] = (modeBreakdown[r.executionClass] ?? 0) + 1;
  }

  const report = {
    testedAt: new Date().toISOString(),
    baseUrl,
    endpoint,
    total: results.length,
    passed: passedCount,
    allPassed: passedCount === results.length,
    modeBreakdown,
    results,
  };

  if (!quiet) {
    console.log("============================================================");
    console.log(`LAMPUNG INSIGHT AI — 10-PROMPT LIVE TEST (${endpoint})`);
    console.log("============================================================");
    for (const r of results) {
      console.log(
        `[${r.passed ? "PASS" : "FAIL"}] ${r.id} | HTTP ${r.httpStatus} | ${r.latencyMs}ms | ${r.executionClass} | status=${r.status}`
      );
      if (!r.passed) {
        console.log(`       missingTerms=${JSON.stringify(r.missingTerms)} summary=${r.summary.slice(0, 160)}`);
      }
    }
    console.log("------------------------------------------------------------");
    console.log(`Mode Breakdown: ${JSON.stringify(modeBreakdown)}`);
    console.log(`RESULT: ${passedCount}/${results.length} PASSED`);
    console.log("============================================================");
  }

  return report;
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMain) {
  const { baseUrl, jsonOut, delayMs } = parseCliArgs(process.argv);
  runLiveAiTest({ baseUrl, delayMs })
    .then((report) => {
      if (jsonOut) {
        const dest = path.isAbsolute(jsonOut) ? jsonOut : path.resolve(WEB_ROOT, jsonOut);
        fs.writeFileSync(dest, `${JSON.stringify(report, null, 2)}\n`, "utf8");
        console.log(`JSON report saved to: ${dest}`);
      }
      if (!report.allPassed) {
        process.exit(1);
      }
    })
    .catch((err) => {
      console.error("[test-ai-live] FATAL:", err.message);
      process.exit(1);
    });
}
