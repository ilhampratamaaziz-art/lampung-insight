#!/usr/bin/env node
/**
 * Deterministic Derived Development Analytics Compiler for Lampung Insight.
 *
 * Computes reproducible, verified regional development intelligence directly from
 * the authoritative 225-observation BPS CSV (`../data/processed/lampung_insight_dataset.csv`)
 * without ever mutating, adding to, or deleting source observations:
 *   A. Regional Disparity Analysis (2021–2025): Mean, Population SD (sigma, N=15),
 *      Coefficient of Variation (CV = SD / Mean * 100%), Min, Max, Max-Min Gap.
 *   B. Regional Convergence Analysis (2021 vs 2025-2021, n=15): Pearson r,
 *      Spearman rho (with fractional midranks), scatter pairs, direction-aware interpretation.
 *   C. 2025 Three-Dimension Median Typology (n=15): exact 2025 medians, strict
 *      threshold classification across Poverty (> median), RLS (< median), UHH (< median).
 *
 * Attribution rule:
 *   "Dihitung oleh Lampung Insight dari data BPS, bukan rilis resmi BPS."
 *
 * Reproducibility:
 *   Zero timestamps or random values -> 100% byte-for-byte deterministic output.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_WEB_ROOT = path.resolve(__dirname, "..");
const DEFAULT_DATA_ROOT = path.resolve(DEFAULT_WEB_ROOT, "..", "data");

export const SOURCE_CSV_SHA256_BASELINE =
  "fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe";
export const DERIVED_ATTRIBUTION_LABEL =
  "Dihitung oleh Lampung Insight dari data BPS, bukan rilis resmi BPS.";
export const DERIVED_DOWNLOAD_LABEL =
  "Data Turunan — Hasil Perhitungan Lampung Insight dari Data BPS.";
export const CONVERGENCE_WARNING =
  "Analisis ini bersifat deskriptif dengan 15 wilayah. Hasilnya tidak membuktikan hubungan sebab-akibat dan tidak dapat langsung digeneralisasikan.";
export const DATASET_VERSION = "v1.0.0-bps2021_2025-geo2025_1";

const APPROVED_YEARS = [2021, 2022, 2023, 2024, 2025];

const INDICATOR_SPECS = [
  {
    id: "kemiskinan",
    officialName: "Persentase Penduduk Miskin",
    plainLabel: "Penduduk miskin (%)",
    shortLabel: "Kemiskinan",
    bpsVariableId: 36,
    unit: "%",
    changeUnit: "pp",
    sourceUnit: "persen",
    preferredDirection: "lower",
  },
  {
    id: "rls",
    officialName: "Rata-rata Lama Sekolah (Metode Baru)",
    plainLabel: "Rata-rata lama sekolah (tahun)",
    shortLabel: "Rata-rata Lama Sekolah (RLS)",
    bpsVariableId: 243,
    unit: "tahun",
    changeUnit: "tahun",
    sourceUnit: "tahun",
    preferredDirection: "higher",
  },
  {
    id: "uhh",
    officialName: "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)",
    plainLabel: "Umur harapan hidup (tahun)",
    shortLabel: "Umur Harapan Hidup (UHH)",
    bpsVariableId: 241,
    unit: "tahun",
    changeUnit: "tahun",
    sourceUnit: "tahun",
    preferredDirection: "higher",
  },
];

const REGION_META = new Map([
  ["Lampung Barat", { bpsCode: "1801", category: "Kabupaten" }],
  ["Tanggamus", { bpsCode: "1802", category: "Kabupaten" }],
  ["Lampung Selatan", { bpsCode: "1803", category: "Kabupaten" }],
  ["Lampung Timur", { bpsCode: "1804", category: "Kabupaten" }],
  ["Lampung Tengah", { bpsCode: "1805", category: "Kabupaten" }],
  ["Lampung Utara", { bpsCode: "1806", category: "Kabupaten" }],
  ["Way Kanan", { bpsCode: "1807", category: "Kabupaten" }],
  ["Tulang Bawang", { bpsCode: "1808", category: "Kabupaten" }],
  ["Pesawaran", { bpsCode: "1809", category: "Kabupaten" }],
  ["Pringsewu", { bpsCode: "1810", category: "Kabupaten" }],
  ["Mesuji", { bpsCode: "1811", category: "Kabupaten" }],
  ["Tulang Bawang Barat", { bpsCode: "1812", category: "Kabupaten" }],
  ["Pesisir Barat", { bpsCode: "1813", category: "Kabupaten" }],
  ["Bandar Lampung", { bpsCode: "1871", category: "Kota" }],
  ["Metro", { bpsCode: "1872", category: "Kota" }],
]);

function roundTo(val, decimals = 6) {
  const factor = 10 ** decimals;
  return Math.round((val + Number.EPSILON) * factor) / factor;
}

function sha256Buffer(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function parseCsvText(csvText) {
  const content = csvText.startsWith("\uFEFF") ? csvText.slice(1) : csvText;
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < content.length; i += 1) {
    const ch = content[i];
    if (inQuotes) {
      if (ch === '"') {
        if (content[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      if (content[i + 1] === "\n") i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch === "\n") {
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
  const nonEmpty = rows.filter(
    (cells) => cells.length > 1 || (cells[0] ?? "").trim() !== ""
  );
  if (nonEmpty.length < 2) {
    throw new Error("CSV sumber tidak memiliki header dan baris observasi.");
  }
  const headers = nonEmpty[0].map((h) => h.trim());
  return nonEmpty.slice(1).map((cells, idx) => {
    const rec = {};
    headers.forEach((h, colIdx) => {
      rec[h] = (cells[colIdx] ?? "").trim();
    });
    rec.__line = idx + 2;
    return rec;
  });
}

function computeMedian(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  if (n === 0) throw new Error("Tidak dapat menghitung median dari array kosong.");
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function computePopulationStdDev(values, mean) {
  const sumSq = values.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  return Math.sqrt(sumSq / values.length);
}

function computePearson(xs, ys) {
  const n = xs.length;
  if (n !== ys.length || n < 2) {
    throw new Error("Input korelasi Pearson tidak valid.");
  }
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < n; i += 1) {
    const a = xs[i] - mx;
    const b = ys[i] - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  const denom = Math.sqrt(dx * dy);
  if (denom === 0) {
    throw new Error("Penyebut korelasi Pearson bernilai nol.");
  }
  return num / denom;
}

function computeMidranks(values) {
  const indexed = values
    .map((value, idx) => ({ value, idx }))
    .sort((a, b) => a.value - b.value);
  const ranks = new Array(values.length).fill(0);
  let i = 0;
  while (i < indexed.length) {
    let j = i;
    while (j + 1 < indexed.length && indexed[j + 1].value === indexed[i].value) {
      j += 1;
    }
    const avgRank = (i + 1 + j + 1) / 2;
    for (let k = i; k <= j; k += 1) {
      ranks[indexed[k].idx] = avgRank;
    }
    i = j + 1;
  }
  return ranks;
}

function computeSpearman(xs, ys) {
  return computePearson(computeMidranks(xs), computeMidranks(ys));
}

function computeQuantileR7(sortedValues, p) {
  const n = sortedValues.length;
  if (n === 0) throw new Error("Array kosong untuk kuartil R-7.");
  const pos = p * (n - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  const frac = pos - lo;
  return sortedValues[lo] + frac * (sortedValues[hi] - sortedValues[lo]);
}

function csvEscape(value) {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(headers, rows) {
  const lines = [headers.map(csvEscape).join(",")];
  for (const row of rows) {
    lines.push(row.map(csvEscape).join(","));
  }
  return `${lines.join("\n")}\n`;
}

function describeDisparityDirection(indicatorId, cv2021, cv2025, gap2021, gap2025) {
  const cvDelta = roundTo(cv2025 - cv2021, 2);
  const gapDelta = roundTo(gap2025 - gap2021, 2);

  if (indicatorId === "kemiskinan") {
    return {
      cvTrend: cvDelta > 0 ? "widened" : cvDelta < 0 ? "narrowed" : "unchanged",
      gapTrend: gapDelta < 0 ? "narrowed" : gapDelta > 0 ? "widened" : "unchanged",
      plainLanguageSummary:
        "Selisih angka kemiskinan antara wilayah tertinggi dan terendah mengecil, tetapi perbedaan relatif terhadap rata-rata justru sedikit melebar.",
      technicalSummary: `Gap maksimum–minimum menyempit dari ${gap2021.toFixed(2).replace(".", ",")} pp (2021) menjadi ${gap2025.toFixed(2).replace(".", ",")} pp (2025), sedangkan koefisien variasi (CV) meningkat dari ${cv2021.toFixed(2).replace(".", ",")}% menjadi ${cv2025.toFixed(2).replace(".", ",")}% karena rata-rata kemiskinan turun lebih cepat daripada simpangan bakunya.`,
    };
  }
  if (indicatorId === "rls") {
    return {
      cvTrend: cvDelta < 0 ? "narrowed" : cvDelta > 0 ? "widened" : "unchanged",
      gapTrend: gapDelta === 0 ? "unchanged" : gapDelta < 0 ? "narrowed" : "widened",
      plainLanguageSummary:
        "Sebaran lama sekolah secara umum sedikit lebih rapat dibanding 2021, tetapi jarak antara wilayah tertinggi dan terendah belum berubah.",
      technicalSummary: `Koefisien variasi (CV) turun bertahap dari ${cv2021.toFixed(2).replace(".", ",")}% (2021) menjadi ${cv2025.toFixed(2).replace(".", ",")}% (2025), sementara gap maksimum–minimum tercatat sama pada ${gap2021.toFixed(2).replace(".", ",")} tahun (2021) dan ${gap2025.toFixed(2).replace(".", ",")} tahun (2025; perubahan gap: 0,00 tahun).`,
    };
  }
  return {
    cvTrend: cvDelta > 0 ? "widened" : cvDelta < 0 ? "narrowed" : "unchanged",
    gapTrend: gapDelta > 0 ? "widened" : gapDelta < 0 ? "narrowed" : "unchanged",
    plainLanguageSummary:
      "Meskipun umur harapan hidup naik di seluruh kabupaten/kota, jarak antarwilayah melebar secara konsisten setiap tahun.",
    technicalSummary: `Baik gap maksimum–minimum (${gap2021.toFixed(2).replace(".", ",")} → ${gap2025.toFixed(2).replace(".", ",")} tahun, +${Math.abs(gapDelta).toFixed(2).replace(".", ",")} tahun) maupun koefisien variasi (${cv2021.toFixed(2).replace(".", ",")}% → ${cv2025.toFixed(2).replace(".", ",")}% ) meningkat setiap tahun sepanjang 2021–2025.`,
  };
}

function describeConvergence(indicatorId, pearsonR, spearmanRho) {
  if (indicatorId === "kemiskinan") {
    return {
      patternLabel: "Indikasi pengejaran absolut (konvergensi deskriptif)",
      directionExplanation:
        "Untuk kemiskinan, penurunan nilai (perubahan negatif) berarti perbaikan. Korelasi negatif kuat antara tingkat kemiskinan 2021 dan perubahan 2021–2025 menunjukkan wilayah dengan kemiskinan awal lebih tinggi cenderung mengalami penurunan poin persentase yang lebih besar.",
      plainLanguageSummary:
        "Wilayah yang awalnya memiliki tingkat kemiskinan lebih tinggi pada 2021 cenderung mencatat penurunan poin persentase yang lebih besar hingga 2025, meski beban relatif wilayah tertinggi masih jauh di atas rata-rata.",
      cautionNote:
        "Penurunan poin persentase absolut lebih besar di wilayah awal tinggi belum berarti ketimpangan relatif hilang; CV kemiskinan pada 2025 justru tercatat 27,89% (naik dari 26,19% pada 2021).",
    };
  }
  if (indicatorId === "rls") {
    return {
      patternLabel: "Hubungan lemah / belum konklusif",
      directionExplanation:
        "Untuk Rata-rata Lama Sekolah, kenaikan nilai (perubahan positif) berarti perbaikan. Korelasi negatif lemah antara RLS 2021 dan kenaikan 2021–2025 tidak cukup kuat untuk menyimpulkan adanya pengejaran yang seragam di seluruh kabupaten/kota.",
      plainLanguageSummary:
        "Belum terlihat pola pengejaran lama sekolah yang kuat dan merata: kecepatan kenaikan pendidikan di kabupaten bervariasi sehingga jarak dengan dua kota belum banyak berubah.",
      cautionNote: `Pearson (${pearsonR.toFixed(4).replace(".", ",")}) dan Spearman (${spearmanRho.toFixed(4).replace(".", ",")}) bernilai negatif lemah pada n = 15, sehingga hasilnya bersifat deskriptif dan tidak konklusif.`,
    };
  }
  return {
    patternLabel: "Indikasi pelebaran jarak (divergensi deskriptif)",
    directionExplanation:
      "Untuk Umur Harapan Hidup, kenaikan nilai (perubahan positif) berarti perbaikan. Korelasi positif kuat antara UHH 2021 dan kenaikan 2021–2025 menunjukkan wilayah yang sudah memiliki UHH lebih tinggi pada 2021 justru memperoleh tambahan tahun hidup yang lebih besar.",
    plainLanguageSummary:
      "Wilayah dengan umur harapan hidup yang sudah tinggi pada 2021 justru bertambah lebih cepat dibanding wilayah dengan capaian awal rendah, sehingga kesenjangan kesehatan antarwilayah makin melebar.",
    cautionNote: `Baik Pearson (+${pearsonR.toFixed(4).replace(".", ",")}) maupun Spearman (+${spearmanRho.toFixed(4).replace(".", ",")}) sejalan dengan melebarnya gap UHH dari 1,33 tahun (2021) menjadi 1,70 tahun (2025).`,
  };
}

/**
 * Pure computation engine (testable in isolation with custom dataRoot/webRoot).
 */
export function computeDerivedAnalytics({
  dataRoot = DEFAULT_DATA_ROOT,
  webRoot = DEFAULT_WEB_ROOT,
  writeOutputs = true,
  quiet = false,
} = {}) {
  const csvPath = path.join(dataRoot, "processed", "lampung_insight_dataset.csv");
  if (!fs.existsSync(csvPath)) {
    throw new Error(`CSV sumber otoritatif tidak ditemukan: ${csvPath}`);
  }

  const csvBuf = fs.readFileSync(csvPath);
  const actualCsvSha256 = sha256Buffer(csvBuf);
  if (actualCsvSha256 !== SOURCE_CSV_SHA256_BASELINE) {
    throw new Error(
      `Checksum CSV sumber tidak cocok baseline. Expected=${SOURCE_CSV_SHA256_BASELINE}, Actual=${actualCsvSha256}`
    );
  }

  const rawRows = parseCsvText(csvBuf.toString("utf8"));

  // Strict observation & missing value validation
  if (rawRows.length !== 225) {
    throw new Error(
      `Jumlah observasi CSV sumber = ${rawRows.length}, wajib tepat 225 (15 wilayah × 5 tahun × 3 indikator).`
    );
  }

  const observations = [];
  const seenKeys = new Set();
  for (const row of rawRows) {
    const region = row.kabupaten_kota;
    const year = Number(row.tahun);
    const indicatorName = row.indikator;
    const rawValue = row.nilai;
    const value = Number(rawValue);

    if (!REGION_META.has(region)) {
      throw new Error(`Wilayah tidak dikenal pada baris ${row.__line}: '${region}'`);
    }
    if (!Number.isInteger(year) || !APPROVED_YEARS.includes(year)) {
      throw new Error(`Tahun tidak valid pada baris ${row.__line}: '${row.tahun}'`);
    }
    const spec = INDICATOR_SPECS.find((s) => s.officialName === indicatorName);
    if (!spec) {
      throw new Error(
        `Indikator tidak didukung pada baris ${row.__line}: '${indicatorName}'`
      );
    }
    if (rawValue === "" || !Number.isFinite(value)) {
      throw new Error(
        `Nilai hilang atau bukan angka pada baris ${row.__line}: '${rawValue}'`
      );
    }
    const key = `${region}||${year}||${spec.id}`;
    if (seenKeys.has(key)) {
      throw new Error(`Observasi duplikat ditemukan: ${key}`);
    }
    seenKeys.add(key);

    observations.push({
      region,
      bpsCode: REGION_META.get(region).bpsCode,
      category: REGION_META.get(region).category,
      year,
      indicatorId: spec.id,
      value,
      rawValue,
    });
  }

  const obsMap = new Map(
    observations.map((o) => [`${o.region}||${o.year}||${o.indicatorId}`, o])
  );
  const regionList = Array.from(REGION_META.keys()).sort((a, b) =>
    a.localeCompare(b, "id-ID")
  );

  // -------------------------------------------------------------------------
  // A. Regional Disparity Analysis (2021–2025)
  // -------------------------------------------------------------------------
  const disparityByIndicator = {};
  const disparityFlatRows = [];

  for (const spec of INDICATOR_SPECS) {
    const yearly = [];
    for (const year of APPROVED_YEARS) {
      const slice = observations.filter(
        (o) => o.indicatorId === spec.id && o.year === year
      );
      if (slice.length !== 15) {
        throw new Error(
          `Jumlah observasi ${spec.id} tahun ${year} = ${slice.length}, wajib 15.`
        );
      }
      const vals = slice.map((o) => o.value);
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const sdPop = computePopulationStdDev(vals, mean);
      const cvPercent = (sdPop / mean) * 100;
      const minVal = Math.min(...vals);
      const maxVal = Math.max(...vals);
      const gapMaxMin = roundTo(maxVal - minVal, 6);
      const minRegions = slice
        .filter((o) => o.value === minVal)
        .map((o) => o.region)
        .sort((a, b) => a.localeCompare(b, "id-ID"));
      const maxRegions = slice
        .filter((o) => o.value === maxVal)
        .map((o) => o.region)
        .sort((a, b) => a.localeCompare(b, "id-ID"));

      const entry = {
        indicatorId: spec.id,
        indicatorOfficialName: spec.officialName,
        plainLabel: spec.plainLabel,
        year,
        n: slice.length,
        mean: roundTo(mean, 6),
        stdDevPopulation: roundTo(sdPop, 6),
        cvPercent: roundTo(cvPercent, 4),
        min: roundTo(minVal, 4),
        minRegions,
        max: roundTo(maxVal, 4),
        maxRegions,
        gapMaxMin: roundTo(gapMaxMin, 4),
        unit: spec.unit,
        changeUnit: spec.changeUnit,
      };
      yearly.push(entry);
      disparityFlatRows.push(entry);
    }

    const y2021 = yearly[0];
    const y2025 = yearly[yearly.length - 1];
    const narrative = describeDisparityDirection(
      spec.id,
      y2021.cvPercent,
      y2025.cvPercent,
      y2021.gapMaxMin,
      y2025.gapMaxMin
    );

    disparityByIndicator[spec.id] = {
      indicatorId: spec.id,
      officialName: spec.officialName,
      plainLabel: spec.plainLabel,
      shortLabel: spec.shortLabel,
      unit: spec.unit,
      changeUnit: spec.changeUnit,
      preferredDirection: spec.preferredDirection,
      cv2021: y2021.cvPercent,
      cv2025: y2025.cvPercent,
      cvChange2021To2025: roundTo(y2025.cvPercent - y2021.cvPercent, 4),
      gap2021: y2021.gapMaxMin,
      gap2025: y2025.gapMaxMin,
      gapChange2021To2025: roundTo(y2025.gapMaxMin - y2021.gapMaxMin, 4),
      ...narrative,
      annual: yearly,
    };
  }

  // City vs Regency average gap (RLS) for transparent verification of Insight 2
  const rlsCityRegencyGap = APPROVED_YEARS.map((year) => {
    const cityVals = observations
      .filter((o) => o.indicatorId === "rls" && o.year === year && o.category === "Kota")
      .map((o) => o.value);
    const kabVals = observations
      .filter(
        (o) => o.indicatorId === "rls" && o.year === year && o.category === "Kabupaten"
      )
      .map((o) => o.value);
    const cityMean = cityVals.reduce((a, b) => a + b, 0) / cityVals.length;
    const kabMean = kabVals.reduce((a, b) => a + b, 0) / kabVals.length;
    return {
      year,
      cityCount: cityVals.length,
      regencyCount: kabVals.length,
      cityMean: roundTo(cityMean, 4),
      regencyMean: roundTo(kabMean, 4),
      cityMinusRegencyGap: roundTo(cityMean - kabMean, 4),
    };
  });

  // -------------------------------------------------------------------------
  // B. Regional Convergence Analysis (2021 vs Change = 2025 - 2021, n = 15)
  // -------------------------------------------------------------------------
  const convergenceByIndicator = {};
  const convergenceFlatRows = [];

  for (const spec of INDICATOR_SPECS) {
    const points = regionList.map((region) => {
      const obs21 = obsMap.get(`${region}||2021||${spec.id}`);
      const obs25 = obsMap.get(`${region}||2025||${spec.id}`);
      if (!obs21 || !obs25) {
        throw new Error(`Observasi 2021/2025 hilang untuk ${region} (${spec.id}).`);
      }
      const change = roundTo(obs25.value - obs21.value, 6);
      const pt = {
        region,
        bpsCode: obs21.bpsCode,
        category: obs21.category,
        value2021: obs21.value,
        value2025: obs25.value,
        change2021To2025: change,
      };
      convergenceFlatRows.push({
        indicatorId: spec.id,
        indicatorOfficialName: spec.officialName,
        ...pt,
        unit: spec.unit,
        changeUnit: spec.changeUnit,
      });
      return pt;
    });

    const xs = points.map((p) => p.value2021);
    const ys = points.map((p) => p.change2021To2025);
    const pearsonR = roundTo(computePearson(xs, ys), 4);
    const spearmanRho = roundTo(computeSpearman(xs, ys), 4);
    const interpretation = describeConvergence(spec.id, pearsonR, spearmanRho);

    convergenceByIndicator[spec.id] = {
      indicatorId: spec.id,
      officialName: spec.officialName,
      plainLabel: spec.plainLabel,
      shortLabel: spec.shortLabel,
      unit: spec.unit,
      changeUnit: spec.changeUnit,
      preferredDirection: spec.preferredDirection,
      n: points.length,
      pearsonR,
      spearmanRho,
      warning: CONVERGENCE_WARNING,
      ...interpretation,
      points,
    };
  }

  // -------------------------------------------------------------------------
  // C. 2025 Three-Dimension Median Typology (n = 15)
  // -------------------------------------------------------------------------
  const vals2025 = {
    kemiskinan: observations
      .filter((o) => o.indicatorId === "kemiskinan" && o.year === 2025)
      .map((o) => o.value),
    rls: observations
      .filter((o) => o.indicatorId === "rls" && o.year === 2025)
      .map((o) => o.value),
    uhh: observations
      .filter((o) => o.indicatorId === "uhh" && o.year === 2025)
      .map((o) => o.value),
  };

  const medians2025 = {
    kemiskinan: roundTo(computeMedian(vals2025.kemiskinan), 4),
    rls: roundTo(computeMedian(vals2025.rls), 4),
    uhh: roundTo(computeMedian(vals2025.uhh), 4),
  };

  const typologyRegions = regionList.map((region) => {
    const kem = obsMap.get(`${region}||2025||kemiskinan`);
    const rls = obsMap.get(`${region}||2025||rls`);
    const uhh = obsMap.get(`${region}||2025||uhh`);
    if (!kem || !rls || !uhh) {
      throw new Error(`Observasi 2025 tidak lengkap untuk tipologi ${region}.`);
    }

    const challengedKemiskinan = kem.value > medians2025.kemiskinan;
    const challengedRls = rls.value < medians2025.rls;
    const challengedUhh = uhh.value < medians2025.uhh;

    const kemiskinanDeltaFromMedian = roundTo(kem.value - medians2025.kemiskinan, 4);
    const rlsDeltaFromMedian = roundTo(rls.value - medians2025.rls, 4);
    const uhhDeltaFromMedian = roundTo(uhh.value - medians2025.uhh, 4);

    const onExactMedianDimensions = [];
    if (kemiskinanDeltaFromMedian === 0) onExactMedianDimensions.push("Kemiskinan");
    if (rlsDeltaFromMedian === 0) onExactMedianDimensions.push("Pendidikan (RLS)");
    if (uhhDeltaFromMedian === 0) onExactMedianDimensions.push("Kesehatan (UHH)");

    const challengedDimensions = [];
    if (challengedKemiskinan) challengedDimensions.push("Kemiskinan");
    if (challengedRls) challengedDimensions.push("Pendidikan (RLS)");
    if (challengedUhh) challengedDimensions.push("Kesehatan (UHH)");

    const challengedCount = challengedDimensions.length;
    let categoryKey;
    let categoryLabel;
    if (challengedCount === 3) {
      categoryKey = "three_dimensions";
      categoryLabel = "Wilayah dengan tantangan pada tiga dimensi indikator";
    } else if (challengedCount === 2) {
      categoryKey = "exactly_two_dimensions";
      categoryLabel = "Wilayah dengan tantangan tepat pada dua dimensi indikator";
    } else if (challengedCount === 1) {
      categoryKey = "one_dimension";
      categoryLabel = "Wilayah dengan tantangan pada satu dimensi indikator";
    } else {
      categoryKey = "zero_dimensions";
      categoryLabel = "Tidak memenuhi kriteria ketertinggalan pada ketiga dimensi";
    }

    return {
      region,
      bpsCode: kem.bpsCode,
      administrativeType: kem.category,
      kemiskinan2025: kem.value,
      rls2025: rls.value,
      uhh2025: uhh.value,
      kemiskinanDeltaFromMedian,
      rlsDeltaFromMedian,
      uhhDeltaFromMedian,
      onExactMedianDimensions,
      challengedKemiskinan,
      challengedRls,
      challengedUhh,
      challengedDimensions,
      challengedCount,
      categoryKey,
      categoryLabel,
    };
  });

  // Sort typology display: highest challenge count first, then alphabetical
  const typologyRegionsSorted = [...typologyRegions].sort(
    (a, b) =>
      b.challengedCount - a.challengedCount ||
      a.region.localeCompare(b.region, "id-ID")
  );

  const threeDimensions = typologyRegionsSorted.filter(
    (r) => r.challengedCount === 3
  );
  const exactlyTwoDimensions = typologyRegionsSorted.filter(
    (r) => r.challengedCount === 2
  );
  const atLeastTwoDimensions = typologyRegionsSorted.filter(
    (r) => r.challengedCount >= 2
  );
  const oneDimension = typologyRegionsSorted.filter((r) => r.challengedCount === 1);
  const zeroDimensions = typologyRegionsSorted.filter(
    (r) => r.challengedCount === 0
  );

  // -------------------------------------------------------------------------
  // D. Complete Pairwise Correlations & IQR Sensitivity (exact base-10 midranks)
  // -------------------------------------------------------------------------
  const pooledIqrFlags = {};
  for (const spec of INDICATOR_SPECS) {
    const vals = observations
      .filter((o) => o.indicatorId === spec.id)
      .map((o) => o.value)
      .sort((a, b) => a - b);
    const q1 = computeQuantileR7(vals, 0.25);
    const q3 = computeQuantileR7(vals, 0.75);
    const iqr = q3 - q1;
    const lo = q1 - 1.5 * iqr;
    const hi = q3 + 1.5 * iqr;
    pooledIqrFlags[spec.id] = new Set(
      observations
        .filter((o) => o.indicatorId === spec.id && (o.value < lo || o.value > hi))
        .map((o) => `${o.region}||${o.year}`)
    );
  }

  const pairDefs = [
    {
      pairId: "kemiskinan-uhh",
      pairLabel: "Kemiskinan – UHH (LF SP2020)",
      indicatorA: "kemiskinan",
      indicatorB: "uhh",
    },
    {
      pairId: "rls-uhh",
      pairLabel: "RLS (Metode Baru) – UHH (LF SP2020)",
      indicatorA: "rls",
      indicatorB: "uhh",
    },
    {
      pairId: "kemiskinan-rls",
      pairLabel: "Kemiskinan – RLS (Metode Baru)",
      indicatorA: "kemiskinan",
      indicatorB: "rls",
    },
  ];

  const pairwiseCorrelations = pairDefs.map((pDef) => {
    const pooledXs = [];
    const pooledYs = [];
    const sensXs = [];
    const sensYs = [];
    const annual = [];

    for (const year of APPROVED_YEARS) {
      const yrXs = [];
      const yrYs = [];
      for (const region of regionList) {
        const a = obsMap.get(`${region}||${year}||${pDef.indicatorA}`).value;
        const b = obsMap.get(`${region}||${year}||${pDef.indicatorB}`).value;
        yrXs.push(a);
        yrYs.push(b);
        pooledXs.push(a);
        pooledYs.push(b);
        const key = `${region}||${year}`;
        if (
          !pooledIqrFlags[pDef.indicatorA].has(key) &&
          !pooledIqrFlags[pDef.indicatorB].has(key)
        ) {
          sensXs.push(a);
          sensYs.push(b);
        }
      }
      annual.push({
        year,
        n: yrXs.length,
        pearsonR: roundTo(computePearson(yrXs, yrYs), 6),
        spearmanRho: roundTo(computeSpearman(yrXs, yrYs), 6),
      });
    }

    const changeXs = regionList.map((region) =>
      roundTo(
        obsMap.get(`${region}||2025||${pDef.indicatorA}`).value -
          obsMap.get(`${region}||2021||${pDef.indicatorA}`).value,
        6
      )
    );
    const changeYs = regionList.map((region) =>
      roundTo(
        obsMap.get(`${region}||2025||${pDef.indicatorB}`).value -
          obsMap.get(`${region}||2021||${pDef.indicatorB}`).value,
        6
      )
    );

    const annualPearsons = annual.map((a) => a.pearsonR);
    const annualSpearmans = annual.map((a) => a.spearmanRho);

    return {
      pairId: pDef.pairId,
      pairLabel: pDef.pairLabel,
      indicatorA: pDef.indicatorA,
      indicatorB: pDef.indicatorB,
      pooled: {
        n: pooledXs.length,
        pearsonR: roundTo(computePearson(pooledXs, pooledYs), 6),
        spearmanRho: roundTo(computeSpearman(pooledXs, pooledYs), 6),
      },
      annual,
      annualPearsonRange: {
        min: roundTo(Math.min(...annualPearsons), 4),
        max: roundTo(Math.max(...annualPearsons), 4),
      },
      annualSpearmanRange: {
        min: roundTo(Math.min(...annualSpearmans), 4),
        max: roundTo(Math.max(...annualSpearmans), 4),
      },
      change2021To2025: {
        n: changeXs.length,
        pearsonR: roundTo(computePearson(changeXs, changeYs), 6),
        spearmanRho: roundTo(computeSpearman(changeXs, changeYs), 6),
      },
      sensitivityIqr: {
        fullN: pooledXs.length,
        sensitivityN: sensXs.length,
        excludedCount: pooledXs.length - sensXs.length,
        pearsonFull: roundTo(computePearson(pooledXs, pooledYs), 6),
        pearsonSensitivity: roundTo(computePearson(sensXs, sensYs), 6),
        spearmanFull: roundTo(computeSpearman(pooledXs, pooledYs), 6),
        spearmanSensitivity: roundTo(computeSpearman(sensXs, sensYs), 6),
      },
    };
  });

  const payload = {
    datasetVersion: DATASET_VERSION,
    sourceCsvSha256: actualCsvSha256,
    sourceObservationCount: observations.length,
    regionCount: regionList.length,
    period: "2021–2025",
    attributionLabel: DERIVED_ATTRIBUTION_LABEL,
    downloadLabel: DERIVED_DOWNLOAD_LABEL,
    methodology: {
      stdDevDefinition: "population",
      stdDevFormula: "sigma = sqrt((1/N) * sum((x_i - mean)^2)), N = 15 seluruh kabupaten/kota Provinsi Lampung",
      cvFormula: "CV = (Simpangan Baku Populasi / Rata-rata) × 100%",
      spearmanTieHandling:
        "Peringkat rata-rata pecahan (fractional average ranks / midranks) setelah pengurangan desimal eksak berbasis 10, kemudian korelasi Pearson atas vektor peringkat.",
      convergenceChangeFormula: "Perubahan = Nilai 2025 − Nilai 2021",
      convergenceSampleSize: 15,
      typologyYear: 2025,
      typologyRules: {
        kemiskinan: "Nilai 2025 di atas median 15 kabupaten/kota (> median)",
        rls: "Nilai 2025 di bawah median 15 kabupaten/kota (< median)",
        uhh: "Nilai 2025 di bawah median 15 kabupaten/kota (< median)",
        exactMedianBoundaryNote:
          "Tipologi bersifat indikatif dan bergantung pada batas median 2025. Wilayah dengan nilai tepat sama dengan median tidak diklasifikasikan sebagai tertinggal pada dimensi tersebut.",
      },
      nonCausalityDisclaimer: CONVERGENCE_WARNING,
    },
    disparity: {
      plainLanguageExplanation:
        "Angka ini membantu melihat apakah perbedaan kondisi antarwilayah semakin seragam atau semakin lebar.",
      indicators: disparityByIndicator,
      rlsCityRegencyGap,
    },
    correlations: {
      tieMethod:
        "Fractional average ranks (midranks) atas selisih desimal eksak berbasis 10; koefisien Spearman dihitung sebagai korelasi Pearson pada vektor peringkat.",
      pairs: pairwiseCorrelations,
    },
    convergence: {
      warning: CONVERGENCE_WARNING,
      indicators: convergenceByIndicator,
    },
    typology2025: {
      referenceYear: 2025,
      regionCount: regionList.length,
      medians: medians2025,
      counts: {
        threeDimensions: threeDimensions.length,
        exactlyTwoDimensions: exactlyTwoDimensions.length,
        atLeastTwoDimensions: atLeastTwoDimensions.length,
        oneDimension: oneDimension.length,
        zeroDimensions: zeroDimensions.length,
      },
      categories: {
        threeDimensions: threeDimensions.map((r) => r.region),
        exactlyTwoDimensions: exactlyTwoDimensions.map((r) => r.region),
        atLeastTwoDimensions: atLeastTwoDimensions.map((r) => r.region),
        oneDimension: oneDimension.map((r) => r.region),
        zeroDimensions: zeroDimensions.map((r) => r.region),
      },
      regions: typologyRegionsSorted,
    },
  };

  // Serialize deterministic outputs
  const jsonString = `${JSON.stringify(payload, null, 2)}\n`;

  const disparityCsv = toCsv(
    [
      "indikator_id",
      "indikator_resmi",
      "tahun",
      "n",
      "rata_rata",
      "simpangan_baku_populasi",
      "koefisien_variasi_persen",
      "minimum",
      "wilayah_minimum",
      "maksimum",
      "wilayah_maksimum",
      "gap_maks_min",
      "satuan",
      "keterangan_sumber",
    ],
    disparityFlatRows.map((r) => [
      r.indicatorId,
      r.indicatorOfficialName,
      r.year,
      r.n,
      r.mean.toFixed(6),
      r.stdDevPopulation.toFixed(6),
      r.cvPercent.toFixed(4),
      r.min.toFixed(2),
      r.minRegions.join("; "),
      r.max.toFixed(2),
      r.maxRegions.join("; "),
      r.gapMaxMin.toFixed(2),
      r.unit,
      DERIVED_ATTRIBUTION_LABEL,
    ])
  );

  const convergenceCsv = toCsv(
    [
      "indikator_id",
      "indikator_resmi",
      "kode_bps",
      "kabupaten_kota",
      "kategori_wilayah",
      "nilai_2021",
      "nilai_2025",
      "perubahan_2021_2025",
      "pearson_r_n15",
      "spearman_rho_n15",
      "satuan",
      "keterangan_sumber",
    ],
    convergenceFlatRows.map((r) => {
      const c = convergenceByIndicator[r.indicatorId];
      return [
        r.indicatorId,
        r.indicatorOfficialName,
        r.bpsCode,
        r.region,
        r.category,
        r.value2021.toFixed(2),
        r.value2025.toFixed(2),
        r.change2021To2025.toFixed(2),
        c.pearsonR.toFixed(4),
        c.spearmanRho.toFixed(4),
        r.unit,
        DERIVED_ATTRIBUTION_LABEL,
      ];
    })
  );

  const typologyCsv = toCsv(
    [
      "kode_bps",
      "kabupaten_kota",
      "kategori_administratif",
      "kemiskinan_2025_persen",
      "median_kemiskinan_2025",
      "selisih_median_kemiskinan_pp",
      "tantangan_kemiskinan",
      "rls_2025_tahun",
      "median_rls_2025",
      "selisih_median_rls_tahun",
      "tantangan_pendidikan",
      "uhh_2025_tahun",
      "median_uhh_2025",
      "selisih_median_uhh_tahun",
      "tantangan_kesehatan",
      "jumlah_dimensi_tantangan",
      "dimensi_tantangan",
      "kategori_tipologi",
      "keterangan_sumber",
    ],
    typologyRegionsSorted.map((r) => [
      r.bpsCode,
      r.region,
      r.administrativeType,
      r.kemiskinan2025.toFixed(2),
      medians2025.kemiskinan.toFixed(2),
      r.kemiskinanDeltaFromMedian.toFixed(2),
      r.challengedKemiskinan ? "Ya" : "Tidak",
      r.rls2025.toFixed(2),
      medians2025.rls.toFixed(2),
      r.rlsDeltaFromMedian.toFixed(2),
      r.challengedRls ? "Ya" : "Tidak",
      r.uhh2025.toFixed(2),
      medians2025.uhh.toFixed(2),
      r.uhhDeltaFromMedian.toFixed(2),
      r.challengedUhh ? "Ya" : "Tidak",
      r.challengedCount,
      r.challengedDimensions.length > 0
        ? r.challengedDimensions.join("; ")
        : "Tidak ada",
      r.categoryLabel,
      DERIVED_ATTRIBUTION_LABEL,
    ])
  );

  const outputs = [
    {
      path: path.join(webRoot, "lib", "data", "generated", "derived-analytics.generated.json"),
      content: jsonString,
    },
    {
      path: path.join(webRoot, "public", "data", "derived", "lampung_derived_analytics_2021_2025.json"),
      content: jsonString,
    },
    {
      path: path.join(webRoot, "public", "data", "derived", "lampung_kesenjangan_cv_gap_2021_2025.csv"),
      content: disparityCsv,
    },
    {
      path: path.join(webRoot, "public", "data", "derived", "lampung_konvergensi_2021_2025.csv"),
      content: convergenceCsv,
    },
    {
      path: path.join(webRoot, "public", "data", "derived", "lampung_tipologi_wilayah_2025.csv"),
      content: typologyCsv,
    },
  ];

  const written = [];
  if (writeOutputs) {
    for (const out of outputs) {
      fs.mkdirSync(path.dirname(out.path), { recursive: true });
      const buf = Buffer.from(out.content, "utf8");
      fs.writeFileSync(out.path, buf);
      written.push({
        path: path.relative(webRoot, out.path).replace(/\\/g, "/"),
        sizeBytes: buf.byteLength,
        sha256: sha256Buffer(buf),
      });
    }
    if (!quiet) {
      console.log(
        `[compute-derived-analytics] Computed deterministic derived analytics (${DATASET_VERSION}; source_sha256=${actualCsvSha256.slice(0, 16)}...).`
      );
      for (const item of written) {
        console.log(
          `  - ${item.path} (${item.sizeBytes} B, sha256=${item.sha256.slice(0, 16)}...)`
        );
      }
    }
  }

  return {
    payload,
    written,
    csvOutputs: {
      disparityCsv,
      convergenceCsv,
      typologyCsv,
    },
  };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMain) {
  try {
    computeDerivedAnalytics();
  } catch (err) {
    console.error(`[compute-derived-analytics] FATAL ERROR: ${err.message}`);
    process.exit(1);
  }
}
