#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(WEB_ROOT, "..");

const CSV_PATH = path.join(REPO_ROOT, "data", "processed", "lampung_insight_dataset.csv");
const METADATA_PATH = path.join(REPO_ROOT, "data", "metadata.json");

const INDICATORS = [
  {
    id: "kemiskinan",
    varId: 36,
    officialName: "Persentase Penduduk Miskin",
    metaKey: "poverty_indicator_extraction",
    rawFiles: [
      path.join(REPO_ROOT, "data", "raw", "kemiskinan", "kemiskinan_2021_2023_raw.json"),
      path.join(REPO_ROOT, "data", "raw", "kemiskinan", "kemiskinan_2024_2025_raw.json"),
    ],
  },
  {
    id: "rls",
    varId: 243,
    officialName: "Rata-rata Lama Sekolah (Metode Baru)",
    metaKey: "rls_indicator_extraction",
    rawFiles: [
      path.join(REPO_ROOT, "data", "raw", "rls", "rls_2021_2023_raw.json"),
      path.join(REPO_ROOT, "data", "raw", "rls", "rls_2024_2025_raw.json"),
    ],
  },
  {
    id: "uhh",
    varId: 241,
    officialName: "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)",
    metaKey: "ahh_indicator_extraction",
    rawFiles: [
      path.join(REPO_ROOT, "data", "raw", "ahh", "ahh_2021_2023_raw.json"),
      path.join(REPO_ROOT, "data", "raw", "ahh", "ahh_2024_2025_raw.json"),
    ],
  },
];

const MANUAL_SAMPLES = [
  { region: "Lampung Utara", indicator: "Persentase Penduduk Miskin", year: 2021, metaKey: "poverty_indicator_extraction" },
  { region: "Lampung Utara", indicator: "Persentase Penduduk Miskin", year: 2025, metaKey: "poverty_indicator_extraction" },
  { region: "Mesuji", indicator: "Persentase Penduduk Miskin", year: 2021, metaKey: "poverty_indicator_extraction" },
  { region: "Mesuji", indicator: "Persentase Penduduk Miskin", year: 2025, metaKey: "poverty_indicator_extraction" },
  { region: "Metro", indicator: "Rata-rata Lama Sekolah (Metode Baru)", year: 2021, metaKey: "rls_indicator_extraction" },
  { region: "Metro", indicator: "Rata-rata Lama Sekolah (Metode Baru)", year: 2025, metaKey: "rls_indicator_extraction" },
  { region: "Mesuji", indicator: "Rata-rata Lama Sekolah (Metode Baru)", year: 2025, metaKey: "rls_indicator_extraction" },
  { region: "Bandar Lampung", indicator: "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)", year: 2021, metaKey: "ahh_indicator_extraction" },
  { region: "Bandar Lampung", indicator: "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)", year: 2025, metaKey: "ahh_indicator_extraction" },
  { region: "Mesuji", indicator: "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)", year: 2021, metaKey: "ahh_indicator_extraction" },
];

function parseCsvRow(line) {
  const parts = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      parts.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  parts.push(cur);
  return parts;
}

function loadCsvObservations() {
  const raw = fs.readFileSync(CSV_PATH, "utf8").replace(/^\uFEFF/, "");
  const lines = raw.trim().split(/\r?\n/);
  const headers = parseCsvRow(lines[0]).map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const vals = parseCsvRow(lines[i]);
    const rec = {};
    headers.forEach((h, idx) => {
      rec[h] = vals[idx];
    });
    rows.push({
      kabupaten_kota: rec.kabupaten_kota,
      tahun: Number(rec.tahun),
      indikator: rec.indikator,
      nilai: Number(rec.nilai),
      rawNilai: rec.nilai,
      satuan: rec.satuan,
      sumber: rec.sumber,
    });
  }
  return rows;
}

function extractBpsApiRecords(jsonPayload, varId, officialName) {
  const out = new Map();
  if (!jsonPayload || typeof jsonPayload !== "object" || jsonPayload.status !== "OK") {
    return out;
  }
  const turvarVal = String(jsonPayload.turvar?.[0]?.val ?? "0");
  const turtahunVal = String(jsonPayload.turtahun?.[0]?.val ?? "0");
  const datacontent = jsonPayload.datacontent ?? {};

  for (const reg of jsonPayload.vervar ?? []) {
    const code = String(reg.val);
    if (code === "1899") continue; // Skip aggregate Provinsi Lampung row
    const cleanRegion = String(reg.label ?? "").replace(/<[^>]+>/g, "").trim();
    for (const th of jsonPayload.tahun ?? []) {
      const year = Number(th.label);
      const key = `${code}${varId}${turvarVal}${th.val}${turtahunVal}`;
      if (Object.prototype.hasOwnProperty.call(datacontent, key)) {
        out.set(`${cleanRegion}|${year}|${officialName}`, Number(datacontent[key]));
      }
    }
  }
  return out;
}

async function fetchLiveBps(varId, thRange, apiKey) {
  const url = `https://webapi.bps.go.id/v1/api/list/model/data/domain/1800/var/${varId}/th/${thRange}/key/${encodeURIComponent(apiKey)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15_000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} dari BPS Web API (var_id=${varId}, th=${thRange})`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const csvRows = loadCsvObservations();
  const metadata = JSON.parse(fs.readFileSync(METADATA_PATH, "utf8"));
  const csvMap = new Map();
  for (const r of csvRows) {
    csvMap.set(`${r.kabupaten_kota}|${r.tahun}|${r.indikator}`, r.nilai);
  }

  console.log("============================================================");
  console.log("SIGERSCOPE — VERIFIKASI DATASET TERHADAP SUMBER RESMI BPS");
  console.log("============================================================");
  console.log(`CSV sumber (read-only) : ${csvRows.length} observasi\n`);

  // 1. Cross-check all 225 values against archived BPS Web API raw JSON snapshots
  let rawMatched = 0;
  const rawMismatches = [];
  for (const ind of INDICATORS) {
    const mergedRaw = new Map();
    for (const filePath of ind.rawFiles) {
      const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
      for (const [k, v] of extractBpsApiRecords(json, ind.varId, ind.officialName)) {
        mergedRaw.set(k, v);
      }
    }
    for (const r of csvRows.filter((row) => row.indikator === ind.officialName)) {
      const k = `${r.kabupaten_kota}|${r.tahun}|${r.indikator}`;
      const rawVal = mergedRaw.get(k);
      if (rawVal === undefined || Math.abs(rawVal - r.nilai) > 1e-6) {
        rawMismatches.push({ key: k, csvVal: r.nilai, bpsVal: rawVal ?? null });
      } else {
        rawMatched += 1;
      }
    }
  }
  console.log(
    `[Snapshot Arsip BPS Web API] ${rawMatched}/${csvRows.length} observasi cocok (selisih: ${rawMismatches.length}).`
  );
  if (rawMismatches.length > 0) {
    console.table(rawMismatches);
  }

  // 2. Live BPS Web API verification if BPS_API_KEY is available
  const bpsApiKey = process.env.BPS_API_KEY?.trim();
  let liveFailed = false;
  if (bpsApiKey) {
    console.log("\n[BPS Web API Live] BPS_API_KEY terdeteksi. Mengambil 225 observasi langsung...");
    let liveMatched = 0;
    const liveMismatches = [];
    try {
      for (const ind of INDICATORS) {
        const mergedLive = new Map();
        for (const range of ["121:123", "124:125"]) {
          const payload = await fetchLiveBps(ind.varId, range, bpsApiKey);
          for (const [k, v] of extractBpsApiRecords(payload, ind.varId, ind.officialName)) {
            mergedLive.set(k, v);
          }
        }
        for (const r of csvRows.filter((row) => row.indikator === ind.officialName)) {
          const k = `${r.kabupaten_kota}|${r.tahun}|${r.indikator}`;
          const liveVal = mergedLive.get(k);
          if (liveVal === undefined || Math.abs(liveVal - r.nilai) > 1e-6) {
            liveMismatches.push({ key: k, csvVal: r.nilai, apiLiveVal: liveVal ?? null });
          } else {
            liveMatched += 1;
          }
        }
      }
      console.log(
        `[BPS Web API Live] ${liveMatched}/${csvRows.length} observasi cocok (selisih: ${liveMismatches.length}).`
      );
      if (liveMismatches.length > 0) {
        console.log("PERINGATAN: Ditemukan selisih. CSV tidak diubah otomatis; mohon konfirmasi:");
        console.table(liveMismatches);
        liveFailed = true;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menghubungi BPS Web API";
      console.error(`[BPS Web API Live] Gagal: ${msg}`);
      liveFailed = true;
    }
  } else {
    console.log(
      "\n[BPS Web API Live] BPS_API_KEY tidak tersedia di environment; melewati panggilan API langsung."
    );
    console.log("Jalankan dengan kunci API BPS: BPS_API_KEY=... npm run verify:bps");
  }

  // 3. Always emit 10-Sample Manual Verification Table with Official BPS URLs
  console.log("\n=== DAFTAR 10 NILAI SAMPEL UNTUK PENCOCOKAN MANUAL ===");
  const sampleRows = MANUAL_SAMPLES.map((s, idx) => {
    const extMeta = metadata[s.metaKey] ?? {};
    const val = csvMap.get(`${s.region}|${s.year}|${s.indicator}`);
    return {
      no: idx + 1,
      wilayah: s.region,
      indikator: s.indicator,
      tahun: s.year,
      nilaiCsv: val,
      tabelBps: extMeta.official_table_name ?? "-",
      urlBps: extMeta.official_comparison_table_url ?? "-",
    };
  });
  for (const row of sampleRows) {
    console.log(
      `${row.no}. ${row.wilayah} | ${row.indikator} (${row.tahun}) = ${row.nilaiCsv}\n   Tabel: ${row.tabelBps}\n   URL  : ${row.urlBps}`
    );
  }

  if (rawMismatches.length > 0 || liveFailed) {
    process.exitCode = 1;
  }
}

void main();
