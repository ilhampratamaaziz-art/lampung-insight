#!/usr/bin/env node
/**
 * Cross-Page Built HTML Numeric Consistency Audit for Lampung Insight (Tugas 4).
 *
 * Independently parses `../data/processed/lampung_insight_dataset.csv`, recomputes
 * EVERY statistical figure from scratch (means, min/max, gaps, Population SD, CV,
 * RLS city-vs-regency mean gap, all Pearson & exact-midrank Spearman correlations,
 * IQR sensitivity, convergence n=15, 2025 medians, typology counts & median deltas,
 * and all 225 regional observations), then extracts actual visible text and HTML
 * `<table>` cells from ALL 7 built static HTML pages under `web/out/` and fails
 * non-zero if ANY mismatch or stale figure is detected.
 *
 * Wired directly into `npm run build` and `npm run test:all`.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_ROOT = path.resolve(__dirname, "..");
const DATA_ROOT = path.resolve(WEB_ROOT, "..", "data");
const OUT_DIR = path.join(WEB_ROOT, "out");

const EXPECTED_CSV_SHA256 =
  "fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe";

const YEARS = [2021, 2022, 2023, 2024, 2025];
const IND_MAP = new Map([
  ["Persentase Penduduk Miskin", "kemiskinan"],
  ["Rata-rata Lama Sekolah (Metode Baru)", "rls"],
  ["Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)", "uhh"],
]);
const CITIES = new Set(["Bandar Lampung", "Metro"]);

function roundTo(val, decimals = 6) {
  const f = 10 ** decimals;
  return Math.round((val + Number.EPSILON) * f) / f;
}

function fmtId(val, decimals = 2) {
  return Math.abs(val).toFixed(decimals).replace(".", ",");
}

function fmtSigned(val, decimals = 4) {
  const abs = fmtId(val, decimals);
  if (val > 1e-9) return `+${abs}`;
  if (val < -1e-9) return `\u2212${abs}`;
  return abs;
}

function parseCsv(text) {
  const clean = text.startsWith("\uFEFF") ? text.slice(1) : text;
  const rows = [];
  let row = [];
  let field = "";
  let inQ = false;
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQ) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQ = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && clean[i + 1] === "\n") i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const nonEmpty = rows.filter((r) => r.length > 1 || (r[0] ?? "").trim() !== "");
  const headers = nonEmpty[0].map((h) => h.trim());
  return nonEmpty.slice(1).map((cells) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = (cells[idx] ?? "").trim();
    });
    return obj;
  });
}

function pearson(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let cov = 0;
  let vx = 0;
  let vy = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    cov += dx * dy;
    vx += dx * dx;
    vy += dy * dy;
  }
  return cov / Math.sqrt(vx * vy);
}

function midranks(vals) {
  const idx = vals.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const r = new Array(vals.length).fill(0);
  for (let i = 0; i < idx.length; ) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1].v === idx[i].v) j += 1;
    const avg = (i + j) / 2 + 1;
    for (let k = i; k <= j; k += 1) r[idx[k].i] = avg;
    i = j + 1;
  }
  return r;
}

function spearman(xs, ys) {
  return pearson(midranks(xs), midranks(ys));
}

function quantileR7(vals, p) {
  const s = [...vals].sort((a, b) => a - b);
  const pos = p * (s.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (pos - lo) * (s[hi] - s[lo]);
}

function median(vals) {
  const s = [...vals].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function decodeHtmlEntities(s) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&ndash;|&#8211;/g, "\u2013")
    .replace(/&mdash;|&#8212;/g, "\u2014")
    .replace(/&minus;|&#8722;/g, "\u2212");
}

function stripVisibleText(html) {
  const noScript = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, "");
  return decodeHtmlEntities(noScript.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function extractTables(html) {
  const tables = [];
  const tableRe = /<table\b[^>]*>([\s\S]*?)<\/table>/gi;
  let tm;
  while ((tm = tableRe.exec(html)) !== null) {
    const tableHtml = tm[1];
    const capMatch = /<caption\b[^>]*>([\s\S]*?)<\/caption>/i.exec(tableHtml);
    const caption = capMatch ? stripVisibleText(capMatch[1]) : "";
    const rows = [];
    const rowRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
    let rm;
    while ((rm = rowRe.exec(tableHtml)) !== null) {
      const cells = [];
      const cellRe = /<(?:th|td)\b[^>]*>([\s\S]*?)<\/(?:th|td)>/gi;
      let cm;
      while ((cm = cellRe.exec(rm[1])) !== null) {
        cells.push(stripVisibleText(cm[1]));
      }
      if (cells.length > 0) rows.push(cells);
    }
    tables.push({ caption, rows });
  }
  return tables;
}

function normalizeMinus(str) {
  return str.replace(/[\u2212\u2013\u2014]/g, "-");
}

function readBuiltHtml(routePath) {
  const rel =
    routePath === "/"
      ? "index.html"
      : path.join(routePath.replace(/^\/|\/$/g, ""), "index.html");
  const full = path.join(OUT_DIR, rel);
  if (!fs.existsSync(full)) {
    throw new Error(`Built HTML tidak ditemukan: ${full}. Jalankan next build terlebih dahulu.`);
  }
  return fs.readFileSync(full, "utf8");
}

export function runHtmlConsistencyAudit({ quiet = false } = {}) {
  const csvPath = path.join(DATA_ROOT, "processed", "lampung_insight_dataset.csv");
  const csvBuf = fs.readFileSync(csvPath);
  const actualSha = crypto.createHash("sha256").update(csvBuf).digest("hex");

  const mismatches = [];
  let checksPassed = 0;

  const assertCheck = (route, metric, expected, actual, ok) => {
    if (ok) {
      checksPassed += 1;
    } else {
      mismatches.push({ route, metric, expected, actual });
    }
  };

  assertCheck(
    "CSV",
    "SHA-256 baseline",
    EXPECTED_CSV_SHA256,
    actualSha,
    actualSha === EXPECTED_CSV_SHA256
  );

  const rawRows = parseCsv(csvBuf.toString("utf8"));
  assertCheck("CSV", "Jumlah observasi", 225, rawRows.length, rawRows.length === 225);

  const obs = new Map();
  const regionSet = new Set();
  for (const r of rawRows) {
    const ind = IND_MAP.get(r.indikator);
    if (!ind) continue;
    const yr = Number(r.tahun);
    const val = Number(r.nilai);
    regionSet.add(r.kabupaten_kota);
    obs.set(`${r.kabupaten_kota}||${ind}||${yr}`, val);
  }
  const regions = [...regionSet].sort((a, b) => a.localeCompare(b, "id-ID"));

  // Compute all ground-truth statistics directly from CSV
  const annualStats = {};
  for (const ind of ["kemiskinan", "rls", "uhh"]) {
    annualStats[ind] = {};
    for (const yr of YEARS) {
      const vals = regions.map((r) => obs.get(`${r}||${ind}||${yr}`));
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const sdPop = Math.sqrt(
        vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / vals.length
      );
      const cv = (sdPop / mean) * 100;
      const min = Math.min(...vals);
      const max = Math.max(...vals);
      const gap = roundTo(max - min, 4);
      annualStats[ind][yr] = { mean, sdPop, cv, min, max, gap };
    }
  }

  // RLS city vs regency average gap
  const rlsCityGap = {};
  for (const yr of [2021, 2025]) {
    const cVals = regions.filter((r) => CITIES.has(r)).map((r) => obs.get(`${r}||rls||${yr}`));
    const kVals = regions.filter((r) => !CITIES.has(r)).map((r) => obs.get(`${r}||rls||${yr}`));
    rlsCityGap[yr] = roundTo(
      cVals.reduce((a, b) => a + b, 0) / cVals.length -
        kVals.reduce((a, b) => a + b, 0) / kVals.length,
      4
    );
  }

  // Correlations (pooled, annual, change, IQR sensitivity) & convergence
  const iqrFlags = {};
  for (const ind of ["kemiskinan", "rls", "uhh"]) {
    const allV = YEARS.flatMap((y) => regions.map((r) => obs.get(`${r}||${ind}||${y}`)));
    const q1 = quantileR7(allV, 0.25);
    const q3 = quantileR7(allV, 0.75);
    const lo = q1 - 1.5 * (q3 - q1);
    const hi = q3 + 1.5 * (q3 - q1);
    iqrFlags[ind] = new Set(
      YEARS.flatMap((y) =>
        regions
          .filter((r) => {
            const v = obs.get(`${r}||${ind}||${y}`);
            return v < lo || v > hi;
          })
          .map((r) => `${r}||${y}`)
      )
    );
  }

  const pairSpecs = [
    { label: "Kemiskinan – UHH (LF SP2020)", a: "kemiskinan", b: "uhh" },
    { label: "RLS (Metode Baru) – UHH (LF SP2020)", a: "rls", b: "uhh" },
    { label: "Kemiskinan – RLS (Metode Baru)", a: "kemiskinan", b: "rls" },
  ];
  const pairTruth = pairSpecs.map((sp) => {
    const pX = [];
    const pY = [];
    const sX = [];
    const sY = [];
    const aPr = [];
    const aSr = [];
    for (const y of YEARS) {
      const yX = regions.map((r) => obs.get(`${r}||${sp.a}||${y}`));
      const yY = regions.map((r) => obs.get(`${r}||${sp.b}||${y}`));
      aPr.push(pearson(yX, yY));
      aSr.push(spearman(yX, yY));
      regions.forEach((r, i) => {
        pX.push(yX[i]);
        pY.push(yY[i]);
        if (!iqrFlags[sp.a].has(`${r}||${y}`) && !iqrFlags[sp.b].has(`${r}||${y}`)) {
          sX.push(yX[i]);
          sY.push(yY[i]);
        }
      });
    }
    const dX = regions.map((r) =>
      roundTo(obs.get(`${r}||${sp.a}||2025`) - obs.get(`${r}||${sp.a}||2021`), 6)
    );
    const dY = regions.map((r) =>
      roundTo(obs.get(`${r}||${sp.b}||2025`) - obs.get(`${r}||${sp.b}||2021`), 6)
    );
    return {
      ...sp,
      pooledR: roundTo(pearson(pX, pY), 4),
      pooledRho: roundTo(spearman(pX, pY), 4),
      annualRMin: roundTo(Math.min(...aPr), 4),
      annualRMax: roundTo(Math.max(...aPr), 4),
      annualRhoMin: roundTo(Math.min(...aSr), 4),
      annualRhoMax: roundTo(Math.max(...aSr), 4),
      changeR: roundTo(pearson(dX, dY), 4),
      changeRho: roundTo(spearman(dX, dY), 4),
      sensN: sX.length,
      sensR: roundTo(pearson(sX, sY), 4),
      sensRho: roundTo(spearman(sX, sY), 4),
    };
  });

  const convTruth = {};
  for (const ind of ["kemiskinan", "rls", "uhh"]) {
    const x21 = regions.map((r) => obs.get(`${r}||${ind}||2021`));
    const dy = regions.map((r) =>
      roundTo(obs.get(`${r}||${ind}||2025`) - obs.get(`${r}||${ind}||2021`), 6)
    );
    convTruth[ind] = {
      r: roundTo(pearson(x21, dy), 4),
      rho: roundTo(spearman(x21, dy), 4),
    };
  }

  const medians2025 = {
    kemiskinan: median(regions.map((r) => obs.get(`${r}||kemiskinan||2025`))),
    rls: median(regions.map((r) => obs.get(`${r}||rls||2025`))),
    uhh: median(regions.map((r) => obs.get(`${r}||uhh||2025`))),
  };

  // -------------------------------------------------------------------------
  // 1. Global stale-number / banned-text scan across ALL 7 routes
  // -------------------------------------------------------------------------
  const allRoutes = [
    "/",
    "/kemiskinan/",
    "/pendidikan/",
    "/kesehatan/",
    "/peta-interaktif/",
    "/analisis-data/",
    "/metodologi/",
  ];

  const stalePatterns = [
    { label: "Stale IEEE-754 Spearman RLS-UHH (-0,2860)", re: /[−-]0,2860/ },
    { label: "Stale IEEE-754 Spearman Kemiskinan-RLS (-0,1321)", re: /[−-]0,1321/ },
    { label: "Stale IEEE-754 Spearman Kemiskinan-UHH (+0,1573)", re: /\+0,1573/ },
    { label: "Double-rounded Spearman RLS-UHH (+0,541)", re: /\+0,541(?!\d)/ },
    { label: "Outdated Insight 2 title (belum berubah)", re: /Kesenjangan lama sekolah antara wilayah kota dan kabupaten belum berubah selama 2021/ },
    { label: "Outdated phrase (Kembali ke 3,89)", re: /kembali ke 3,89/i },
    { label: "Outdated phrase ((0,00 Tahun))", re: /\(0,00 Tahun\)/ },
    {
      label: "Outdated count (5 kabupaten RLS <8)",
      re: /\b5 kabupaten\b[^.]{0,60}(?:lama sekolah|<8|di bawah 8)/i,
    },
    { label: "Prescriptive phrase (Pemerintah harus)", re: /Pemerintah harus/i },
  ];

  const htmlByRoute = {};
  const textByRoute = {};
  const tablesByRoute = {};

  for (const r of allRoutes) {
    const html = readBuiltHtml(r);
    const vis = stripVisibleText(html);
    htmlByRoute[r] = html;
    textByRoute[r] = vis;
    tablesByRoute[r] = extractTables(html);

    for (const st of stalePatterns) {
      const hit = st.re.exec(vis);
      assertCheck(r, `Zero stale: ${st.label}`, "tidak ditemukan", hit ? hit[0] : "tidak ditemukan", !hit);
    }
  }

  // -------------------------------------------------------------------------
  // 2. Beranda (/) — means, CV, gap, RLS city-regency gap, Insight 2, typology
  // -------------------------------------------------------------------------
  const homeVis = textByRoute["/"];
  const expectedInsight2 =
    "Gap lama sekolah tertinggi–terendah tetap 3,89 tahun, sementara selisih rata-rata kota dan kabupaten menyempit tipis (3,20 ke 3,01 tahun)";

  assertCheck("/", "Insight 2 judul seragam", expectedInsight2, homeVis.includes(expectedInsight2) ? "cocok" : "tidak cocok", homeVis.includes(expectedInsight2));
  assertCheck("/", "Rata-rata 2025 Kemiskinan", `${fmtId(annualStats.kemiskinan[2025].mean, 2)}%`, homeVis.includes(`${fmtId(annualStats.kemiskinan[2025].mean, 2)}%`) ? "cocok" : "hilang", homeVis.includes(`${fmtId(annualStats.kemiskinan[2025].mean, 2)}%`));
  assertCheck("/", "Rata-rata 2025 RLS", fmtId(annualStats.rls[2025].mean, 2), homeVis.includes(fmtId(annualStats.rls[2025].mean, 2)) ? "cocok" : "hilang", homeVis.includes(fmtId(annualStats.rls[2025].mean, 2)));
  assertCheck("/", "Rata-rata 2025 UHH", fmtId(annualStats.uhh[2025].mean, 2), homeVis.includes(fmtId(annualStats.uhh[2025].mean, 2)) ? "cocok" : "hilang", homeVis.includes(fmtId(annualStats.uhh[2025].mean, 2)));
  assertCheck("/", "RLS selisih kota-kabupaten 2021 & 2025", `${fmtId(rlsCityGap[2021], 2)} & ${fmtId(rlsCityGap[2025], 2)}`, homeVis.includes(fmtId(rlsCityGap[2021], 2)) && homeVis.includes(fmtId(rlsCityGap[2025], 2)) ? "cocok" : "hilang", homeVis.includes(fmtId(rlsCityGap[2021], 2)) && homeVis.includes(fmtId(rlsCityGap[2025], 2)));
  assertCheck("/", "Rekomendasi Pesawaran & Tanggamus", "Pesawaran & Tanggamus + delta median", homeVis.includes("Pesawaran") && homeVis.includes("Tanggamus") && homeVis.includes("+1,34 pp") && homeVis.includes("0,16 thn") ? "cocok" : "hilang", homeVis.includes("Pesawaran") && homeVis.includes("Tanggamus") && homeVis.includes("+1,34 pp") && homeVis.includes("0,16 thn"));

  // -------------------------------------------------------------------------
  // 3. Sector Pages (/kemiskinan/, /pendidikan/, /kesehatan/) — ALL 225 CSV cells!
  // -------------------------------------------------------------------------
  const sectorRoutes = [
    { route: "/kemiskinan/", ind: "kemiskinan", unit: "%" },
    { route: "/pendidikan/", ind: "rls", unit: "tahun" },
    { route: "/kesehatan/", ind: "uhh", unit: "tahun" },
  ];

  for (const sec of sectorRoutes) {
    const tables = tablesByRoute[sec.route];
    // Find the full 15-region x 5-year table (contains header "2021" and "2025" and 15 region rows)
    const fullTable = tables.find(
      (t) =>
        t.rows.length >= 16 &&
        t.rows[0].some((c) => c.includes("2021")) &&
        t.rows[0].some((c) => c.includes("2025"))
    );
    assertCheck(sec.route, "Tabel lengkap 15 wilayah × 5 tahun ditemukan", "ada", fullTable ? "ada" : "tidak ada", Boolean(fullTable));
    if (fullTable) {
      for (const reg of regions) {
        const regRow = fullTable.rows.find((row) =>
          row[0] === reg || row[0].includes(reg)
        );
        assertCheck(sec.route, `Baris wilayah ${reg}`, "ada", regRow ? "ada" : "hilang", Boolean(regRow));
        if (regRow) {
          const joined = normalizeMinus(regRow.join(" | "));
          for (const yr of YEARS) {
            const expectedVal = fmtId(obs.get(`${reg}||${sec.ind}||${yr}`), 2);
            assertCheck(sec.route, `${reg} ${yr}`, expectedVal, joined.includes(expectedVal) ? expectedVal : joined, joined.includes(expectedVal));
          }
          const delta = roundTo(obs.get(`${reg}||${sec.ind}||2025`) - obs.get(`${reg}||${sec.ind}||2021`), 2);
          const expectedDelta = fmtId(delta, 2);
          assertCheck(sec.route, `${reg} Δ 2021-2025`, expectedDelta, joined.includes(expectedDelta) ? expectedDelta : joined, joined.includes(expectedDelta));
        }
      }
    }
    if (sec.route === "/pendidikan/") {
      assertCheck("/pendidikan/", "Insight 2 judul seragam", expectedInsight2, textByRoute["/pendidikan/"].includes(expectedInsight2) ? "cocok" : "hilang", textByRoute["/pendidikan/"].includes(expectedInsight2));
    }
  }

  // -------------------------------------------------------------------------
  // 4. Peta Interaktif (/peta-interaktif/) — ALL 45 region-indicator 2025 values
  // -------------------------------------------------------------------------
  const mapTable = tablesByRoute["/peta-interaktif/"].find((t) => t.rows.length >= 16);
  assertCheck("/peta-interaktif/", "Tabel SSR 15 wilayah tahun 2025", "ada", mapTable ? "ada" : "hilang", Boolean(mapTable));
  if (mapTable) {
    for (const reg of regions) {
      const regRow = mapTable.rows.find((row) => row.some((c) => c.includes(reg)));
      assertCheck("/peta-interaktif/", `Baris peta ${reg}`, "ada", regRow ? "ada" : "hilang", Boolean(regRow));
      if (regRow) {
        const joined = regRow.join(" | ");
        for (const ind of ["kemiskinan", "rls", "uhh"]) {
          const v = fmtId(obs.get(`${reg}||${ind}||2025`), 2);
          assertCheck("/peta-interaktif/", `${reg} ${ind} 2025`, v, joined.includes(v) ? v : joined, joined.includes(v));
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 5. Analisis Data (/analisis-data/) — Correlations, IQR Sensitivity, Disparity CV/Gap, Convergence, Typology
  // -------------------------------------------------------------------------
  const analisisVis = textByRoute["/analisis-data/"];
  const analisisTables = tablesByRoute["/analisis-data/"];

  assertCheck("/analisis-data/", "Insight 2 judul seragam", expectedInsight2, analisisVis.includes(expectedInsight2) ? "cocok" : "hilang", analisisVis.includes(expectedInsight2));

  // 5a. Correlation table (exact match on every cell: pooled, annual min/max, change Pearson & exact Spearman!)
  const corrTable = analisisTables.find((t) =>
    t.caption.includes("Ringkasan Korelasi Antarindikator")
  );
  assertCheck("/analisis-data/", "Tabel Ringkasan Korelasi ditemukan", "ada", corrTable ? "ada" : "hilang", Boolean(corrTable));
  if (corrTable) {
    for (const pt of pairTruth) {
      const row = corrTable.rows.find((r) => r[0].includes(pt.label));
      assertCheck("/analisis-data/", `Baris korelasi ${pt.label}`, "ada", row ? "ada" : "hilang", Boolean(row));
      if (row) {
        const norm = (s) => normalizeMinus(s);
        assertCheck("/analisis-data/", `${pt.label} Pearson Pooled`, fmtSigned(pt.pooledR, 4), row[1], norm(row[1]).includes(norm(fmtSigned(pt.pooledR, 4))));
        assertCheck("/analisis-data/", `${pt.label} Spearman Pooled`, fmtSigned(pt.pooledRho, 4), row[2], norm(row[2]).includes(norm(fmtSigned(pt.pooledRho, 4))));
        assertCheck("/analisis-data/", `${pt.label} Annual Pearson Range`, `${fmtSigned(pt.annualRMin, 4)}..${fmtSigned(pt.annualRMax, 4)}`, row[3], norm(row[3]).includes(norm(fmtSigned(pt.annualRMin, 4))) && norm(row[3]).includes(norm(fmtSigned(pt.annualRMax, 4))));
        assertCheck("/analisis-data/", `${pt.label} Annual Spearman Range`, `${fmtSigned(pt.annualRhoMin, 4)}..${fmtSigned(pt.annualRhoMax, 4)}`, row[3], norm(row[3]).includes(norm(fmtSigned(pt.annualRhoMin, 4))) && norm(row[3]).includes(norm(fmtSigned(pt.annualRhoMax, 4))));
        assertCheck("/analisis-data/", `${pt.label} Change Pearson (n=15)`, fmtSigned(pt.changeR, 4), row[4], norm(row[4]).includes(norm(fmtSigned(pt.changeR, 4))));
        assertCheck("/analisis-data/", `${pt.label} Change Spearman (n=15)`, fmtSigned(pt.changeRho, 4), row[4], norm(row[4]).includes(norm(fmtSigned(pt.changeRho, 4))));
      }
    }
  }

  // 5b. IQR Sensitivity table
  const sensTable = analisisTables.find(
    (t) => t.rows[0] && t.rows[0].some((c) => c.includes("Pearson Penuh"))
  );
  assertCheck("/analisis-data/", "Tabel Uji Sensitivitas IQR ditemukan", "ada", sensTable ? "ada" : "hilang", Boolean(sensTable));
  if (sensTable) {
    for (const pt of pairTruth) {
      const row = sensTable.rows.find((r) => r[0].includes(pt.label));
      assertCheck("/analisis-data/", `Baris sensitivitas ${pt.label}`, "ada", row ? "ada" : "hilang", Boolean(row));
      if (row) {
        const norm = (s) => normalizeMinus(s);
        assertCheck("/analisis-data/", `${pt.label} Sensitivitas n`, String(pt.sensN), row[1], row[1].includes(String(pt.sensN)));
        assertCheck("/analisis-data/", `${pt.label} Sensitivitas Pearson`, fmtSigned(pt.sensR, 4), row[2], norm(row[2]).includes(norm(fmtSigned(pt.sensR, 4))));
        assertCheck("/analisis-data/", `${pt.label} Sensitivitas Spearman`, fmtSigned(pt.sensRho, 4), row[3], norm(row[3]).includes(norm(fmtSigned(pt.sensRho, 4))));
      }
    }
  }

  // 5c. Disparity CV & Gap table (15 rows = 3 indicators x 5 years)
  const dispTable = analisisTables.find(
    (t) => t.rows[0] && t.rows[0].some((c) => c.includes("CV (%)"))
  );
  assertCheck("/analisis-data/", "Tabel CV & Gap 2021-2025 ditemukan", "ada", dispTable ? "ada" : "hilang", Boolean(dispTable));
  if (dispTable) {
    const labelMap = {
      kemiskinan: "Penduduk miskin (%)",
      rls: "Rata-rata lama sekolah (tahun)",
      uhh: "Umur harapan hidup (tahun)",
    };
    for (const ind of ["kemiskinan", "rls", "uhh"]) {
      for (const yr of YEARS) {
        const st = annualStats[ind][yr];
        const row = dispTable.rows.find(
          (r) => r[0] === labelMap[ind] && r[1] === String(yr)
        );
        assertCheck("/analisis-data/", `Disparity ${ind} ${yr} row`, "ada", row ? "ada" : "hilang", Boolean(row));
        if (row) {
          assertCheck("/analisis-data/", `Disparity ${ind} ${yr} Mean`, fmtId(st.mean, 2), row[2], row[2] === fmtId(st.mean, 2));
          assertCheck("/analisis-data/", `Disparity ${ind} ${yr} SD`, fmtId(st.sdPop, 3), row[3], row[3] === fmtId(st.sdPop, 3));
          assertCheck("/analisis-data/", `Disparity ${ind} ${yr} CV`, `${fmtId(st.cv, 2)}%`, row[4], row[4] === `${fmtId(st.cv, 2)}%`);
          assertCheck("/analisis-data/", `Disparity ${ind} ${yr} Min`, fmtId(st.min, 2), row[5], row[5] === fmtId(st.min, 2));
          assertCheck("/analisis-data/", `Disparity ${ind} ${yr} Max`, fmtId(st.max, 2), row[6], row[6] === fmtId(st.max, 2));
          assertCheck("/analisis-data/", `Disparity ${ind} ${yr} Gap`, fmtId(st.gap, 2), row[7], row[7].includes(fmtId(st.gap, 2)));
        }
      }
    }
  }

  // 5d. Convergence Pearson & Spearman badges
  for (const ind of ["kemiskinan", "rls", "uhh"]) {
    const c = convTruth[ind];
    const rTok = normalizeMinus(fmtSigned(c.r, 4));
    const rhoTok = normalizeMinus(fmtSigned(c.rho, 4));
    const normAnalisis = normalizeMinus(analisisVis);
    assertCheck("/analisis-data/", `Konvergensi ${ind} Pearson`, rTok, normAnalisis.includes(rTok) ? rTok : "hilang", normAnalisis.includes(rTok));
    assertCheck("/analisis-data/", `Konvergensi ${ind} Spearman`, rhoTok, normAnalisis.includes(rhoTok) ? rhoTok : "hilang", normAnalisis.includes(rhoTok));
  }

  // 5e. Typology 2025 table (all 15 regions + exact medians + deltas)
  const typoTable = analisisTables.find((t) =>
    t.caption.includes("Matriks Tipologi Tiga Dimensi")
  );
  assertCheck("/analisis-data/", "Tabel Tipologi 2025 ditemukan", "ada", typoTable ? "ada" : "hilang", Boolean(typoTable));
  if (typoTable) {
    assertCheck("/analisis-data/", "Tipologi median 2025 di caption", `${fmtId(medians2025.kemiskinan, 2)}%, ${fmtId(medians2025.rls, 2)}, ${fmtId(medians2025.uhh, 2)}`, typoTable.caption, typoTable.caption.includes(fmtId(medians2025.kemiskinan, 2)) && typoTable.caption.includes(fmtId(medians2025.rls, 2)) && typoTable.caption.includes(fmtId(medians2025.uhh, 2)));
    for (const reg of regions) {
      const row = typoTable.rows.find((r) => r[0].startsWith(reg));
      assertCheck("/analisis-data/", `Tipologi baris ${reg}`, "ada", row ? "ada" : "hilang", Boolean(row));
      if (row) {
        const kVal = obs.get(`${reg}||kemiskinan||2025`);
        const rVal = obs.get(`${reg}||rls||2025`);
        const uVal = obs.get(`${reg}||uhh||2025`);
        const kDelta = roundTo(kVal - medians2025.kemiskinan, 2);
        const rDelta = roundTo(rVal - medians2025.rls, 2);
        const uDelta = roundTo(uVal - medians2025.uhh, 2);
        assertCheck("/analisis-data/", `Tipologi ${reg} Kemiskinan & Δ`, `${fmtId(kVal, 2)}% (${fmtId(kDelta, 2)})`, row[1], row[1].includes(`${fmtId(kVal, 2)}%`) && row[1].includes(fmtId(kDelta, 2)));
        assertCheck("/analisis-data/", `Tipologi ${reg} RLS & Δ`, `${fmtId(rVal, 2)} (${fmtId(rDelta, 2)})`, row[2], row[2].includes(fmtId(rVal, 2)) && row[2].includes(fmtId(rDelta, 2)));
        assertCheck("/analisis-data/", `Tipologi ${reg} UHH & Δ`, `${fmtId(uVal, 2)} (${fmtId(uDelta, 2)})`, row[3], row[3].includes(fmtId(uVal, 2)) && row[3].includes(fmtId(uDelta, 2)));
      }
    }
  }

  // -------------------------------------------------------------------------
  // 6. Metodologi (/metodologi/) — medians, glossary, Spearman tie explanation
  // -------------------------------------------------------------------------
  const metVis = textByRoute["/metodologi/"];
  assertCheck("/metodologi/", "Median 2025 terdokumentasi", "9,59% / 8,17 / 74,54", metVis.includes("9,59%") && metVis.includes("8,17 tahun") && metVis.includes("74,54 tahun") ? "cocok" : "hilang", metVis.includes("9,59%") && metVis.includes("8,17 tahun") && metVis.includes("74,54 tahun"));
  assertCheck("/metodologi/", "Penjelasan tie-handling Spearman", "fractional average ranks / midranks", metVis.includes("midranks") ? "cocok" : "hilang", metVis.includes("midranks"));

  const result = {
    passed: mismatches.length === 0,
    checksPassed,
    mismatchCount: mismatches.length,
    mismatches,
  };

  if (!quiet) {
    console.log("============================================================");
    console.log("LAMPUNG INSIGHT — CROSS-PAGE HTML NUMERIC CONSISTENCY AUDIT");
    console.log("============================================================");
    console.log(`Source CSV SHA-256 : ${actualSha}`);
    console.log(`Total Checks Passed: ${checksPassed}`);
    console.log(`Mismatches Found   : ${mismatches.length}`);
    if (mismatches.length > 0) {
      for (const m of mismatches.slice(0, 30)) {
        console.error(
          `  [FAIL] ${m.route} | ${m.metric} | expected=${JSON.stringify(m.expected)} | actual=${JSON.stringify(m.actual)}`
        );
      }
    } else {
      console.log("RESULT: LOLOS (0 ketidakcocokan lintas 7 halaman HTML vs CSV sumber)");
    }
    console.log("============================================================");
  }

  return result;
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMain) {
  const res = runHtmlConsistencyAudit();
  if (!res.passed) {
    process.exit(1);
  }
}
