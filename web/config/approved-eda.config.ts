/**
 * Approved Exploratory Data Analysis (EDA) synthesis references for Lampung Insight.
 * Every value below is transcribed verbatim from the approved Wave 2E final report
 * (BPS_FINAL_EDA_REPORT.md) and validated Wave 2B–2D outputs (data/analysis/*.csv).
 *
 * IMPORTANT:
 * - Raw indicator KPIs, annual tables, min/max, and regional observations are NEVER
 *   stored here — they are always retrieved programmatically from `@/lib/data` (Wave 4C DAL).
 * - This module holds only aggregate Wave 2C/2D analytical findings (ranking movement,
 *   pooled/annual/change correlations, and IQR sensitivity analysis) that the Wave 4C DAL
 *   deliberately does not recalculate at runtime.
 */

export interface ApprovedEdaCorrelationRow {
  readonly pair: string;
  readonly sampleSize: number;
  readonly pearsonR: string;
  readonly pearsonP: string;
  readonly spearmanRho: string;
  readonly spearmanP: string;
  readonly annualPearsonRange: string;
  readonly annualSpearmanRange: string;
  readonly changePearsonR: string;
  readonly changeSpearmanRho: string;
  readonly descriptiveNote: string;
}

export interface ApprovedEdaSensitivityRow {
  readonly pair: string;
  readonly fullN: number;
  readonly sensitivityN: number;
  readonly pearsonFull: string;
  readonly pearsonSensitivity: string;
  readonly spearmanFull: string;
  readonly spearmanSensitivity: string;
  readonly impactSummary: string;
}

export interface ApprovedRankingMovementNote {
  readonly indicatorId: "kemiskinan" | "rls" | "uhh";
  readonly rankRule: string;
  readonly topRegionAllYears: string;
  readonly bottomRegionAllYears: string;
  readonly largestRankGain: string;
  readonly largestRankDrop: string;
  readonly largestValueChange: string;
  readonly smallestValueChange: string;
  readonly gap2021To2025Note: string;
}

export const APPROVED_EDA_REFERENCE = {
  reportTitle: "Laporan Sintesis Analisis Eksplorasi Data (2021–2025)",
  periodLabel: "2021–2025",
  regionCount: 15,
  simpleMeanNotice:
    "Rata-rata tahunan pada analisis ini merupakan rata-rata aritmetika sederhana atas 15 kabupaten/kota dan bukan agregat resmi Provinsi Lampung yang berbobot jumlah penduduk.",
  causationDisclaimer:
    "Seluruh temuan tren, kesenjangan (gap), peringkat relatif, dan korelasi bersifat deskriptif atas data 2021–2025 dan tidak membuktikan hubungan sebab-akibat maupun efektivitas kebijakan.",
  pValueLimitation:
    "Observasi pooled (n = 75) menggabungkan pengukuran berulang pada 15 wilayah yang sama selama 5 tahun, sedangkan analisis tahunan dan korelasi perubahan hanya berukuran sampel n = 15. Nilai p-value nominal tidak boleh ditafsirkan sebagai bukti inferensial yang kuat.",
} as const;

export const APPROVED_RANKING_NOTES: Readonly<
  Record<"kemiskinan" | "rls" | "uhh", ApprovedRankingMovementNote>
> = Object.freeze({
  kemiskinan: {
    indicatorId: "kemiskinan",
    rankRule: "Peringkat 1 = persentase kemiskinan terendah",
    topRegionAllYears: "Mesuji (peringkat 1 pada setiap tahun 2021–2025)",
    bottomRegionAllYears:
      "Lampung Utara (peringkat 15 pada setiap tahun 2021–2025)",
    largestRankGain: "Pesawaran dan Way Kanan (masing-masing +3 posisi)",
    largestRankDrop: "Tanggamus (−3 posisi)",
    largestValueChange: "Pesawaran (penurunan −4,18 poin persentase)",
    smallestValueChange: "Tulang Bawang Barat (penurunan −1,60 poin persentase)",
    gap2021To2025Note:
      "Rentang maksimum–minimum (gap) menyempit sebesar 2,23 poin persentase, dari 12,09 poin (2021) menjadi 9,86 poin (2025), dengan sedikit pelebaran sementara pada 2024.",
  },
  rls: {
    indicatorId: "rls",
    rankRule: "Peringkat 1 = Rata-rata Lama Sekolah tertinggi",
    topRegionAllYears: "Metro (peringkat 1 pada setiap tahun 2021–2025)",
    bottomRegionAllYears: "Mesuji (peringkat 15 pada setiap tahun 2021–2025)",
    largestRankGain: "Lampung Tengah (+3 posisi)",
    largestRankDrop: "Way Kanan (−2,5 posisi)",
    largestValueChange: "Lampung Timur (kenaikan +0,69 tahun)",
    smallestValueChange: "Bandar Lampung (kenaikan +0,16 tahun)",
    gap2021To2025Note:
      "Gap maksimum–minimum tetap 3,89 tahun pada 2021 dan 2025 (perubahan gap: 0,00 tahun; sempat 3,80 tahun pada 2024), sedangkan selisih rata-rata 2 kota terhadap 13 kabupaten menyempit tipis dari 3,20 tahun (2021) menjadi 3,01 tahun (2025) dan CV turun dari 13,99% ke 12,88%.",
  },
  uhh: {
    indicatorId: "uhh",
    rankRule: "Peringkat 1 = Umur Harapan Hidup tertinggi",
    topRegionAllYears: "Metro (peringkat 1 pada setiap tahun 2021–2025)",
    bottomRegionAllYears: "Mesuji (peringkat 15 pada setiap tahun 2021–2025)",
    largestRankGain: "Tulang Bawang (+1,5 posisi)",
    largestRankDrop: "Pesawaran (−1 posisi)",
    largestValueChange: "Metro (kenaikan +1,13 tahun)",
    smallestValueChange: "Pesisir Barat (kenaikan +0,75 tahun)",
    gap2021To2025Note:
      "Rentang maksimum–minimum (gap) melebar sebesar 0,37 tahun, dari 1,33 tahun (2021) menjadi 1,70 tahun (2025), dan melebar pada setiap tahun dalam seri ini.",
  },
});

export const APPROVED_CORRELATION_FINDINGS: readonly ApprovedEdaCorrelationRow[] =
  Object.freeze([
    {
      pair: "Kemiskinan – UHH (LF SP2020)",
      sampleSize: 75,
      pearsonR: "−0,4361",
      pearsonP: "0,000092 (nominal)",
      spearmanRho: "−0,4136",
      spearmanP: "0,000225 (nominal)",
      annualPearsonRange: "−0,3645 s.d. −0,3424",
      annualSpearmanRange: "−0,2393 s.d. −0,1716",
      changePearsonR: "+0,1881 (n = 15)",
      changeSpearmanRho: "+0,1541 (n = 15)",
      descriptiveNote:
        "Hubungan negatif pada data level pooled dan tahunan, namun korelasi perubahan 2021–2025 bernilai positif lemah (peringkat Spearman memakai fractional midranks eksak berbasis 10).",
    },
    {
      pair: "RLS (Metode Baru) – UHH (LF SP2020)",
      sampleSize: 75,
      pearsonR: "+0,6765",
      pearsonP: "2,70×10⁻¹¹ (nominal)",
      spearmanRho: "+0,5405",
      spearmanP: "5,58×10⁻⁷ (nominal)",
      annualPearsonRange: "+0,7780 s.d. +0,8259",
      annualSpearmanRange: "+0,3536 s.d. +0,4884",
      changePearsonR: "−0,2755 (n = 15)",
      changeSpearmanRho: "−0,2962 (n = 15)",
      descriptiveNote:
        "Hubungan positif pada data level pooled dan tahunan, melemah pada uji sensitivitas IQR, dan bernilai negatif lemah pada korelasi perubahan 2021–2025 (Spearman eksak berbasis 10).",
    },
    {
      pair: "Kemiskinan – RLS (Metode Baru)",
      sampleSize: 75,
      pearsonR: "−0,2223",
      pearsonP: "0,055251 (nominal)",
      spearmanRho: "+0,0309",
      spearmanP: "0,792468 (nominal)",
      annualPearsonRange: "−0,2259 s.d. −0,1899",
      annualSpearmanRange: "+0,1607 s.d. +0,2324",
      changePearsonR: "−0,0261 (n = 15)",
      changeSpearmanRho: "−0,1234 (n = 15)",
      descriptiveNote:
        "Hubungan lemah, tidak konsisten antara Pearson (negatif) dan Spearman (positif), serta sangat peka terhadap observasi RLS bertanda IQR.",
    },
  ]);

export const APPROVED_SENSITIVITY_FINDINGS: readonly ApprovedEdaSensitivityRow[] =
  Object.freeze([
    {
      pair: "Kemiskinan – RLS (Metode Baru)",
      fullN: 75,
      sensitivityN: 65,
      pearsonFull: "−0,2223",
      pearsonSensitivity: "+0,4273",
      spearmanFull: "+0,0309",
      spearmanSensitivity: "+0,3800",
      impactSummary:
        "Mengecualikan sementara 10 observasi RLS bertanda IQR (Bandar Lampung & Metro 2021–2025) membalik tanda Pearson dari −0,222 menjadi +0,427. Dataset utama tetap mempertahankan seluruh 75 observasi.",
    },
    {
      pair: "Kemiskinan – UHH (LF SP2020)",
      fullN: 75,
      sensitivityN: 73,
      pearsonFull: "−0,4361",
      pearsonSensitivity: "−0,3855",
      spearmanFull: "−0,4136",
      spearmanSensitivity: "−0,3709",
      impactSummary:
        "Arah negatif tetap terjaga saat 2 observasi UHH Metro (2024–2025) dikecualikan sementara, dengan kekuatan sedikit berkurang.",
    },
    {
      pair: "RLS (Metode Baru) – UHH (LF SP2020)",
      fullN: 75,
      sensitivityN: 65,
      pearsonFull: "+0,6765",
      pearsonSensitivity: "+0,3306",
      spearmanFull: "+0,5405",
      spearmanSensitivity: "+0,3418",
      impactSummary:
        "Arah positif tetap terjaga namun kekuatan hubungan melemah cukup nyata ketika 10 observasi RLS perkotaan dikecualikan sementara.",
    },
  ]);
