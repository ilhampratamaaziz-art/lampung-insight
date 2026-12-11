/**
 * Page-context extraction & starter-prompt helpers for Lampung Insight AI (Phase 2C).
 *
 * Strictly produces ONLY fields accepted by the Phase 2B `/api/ai` schema:
 * - `pathname`: canonical route path (<= 100 chars)
 * - `defaultIndicator`: closed enum ("kemiskinan" | "rls" | "uhh")
 * - `activeRegions`: valid 4-digit BPS codes ("1801".."1813", "1871", "1872")
 * - `activeYear`: approved year (2021..2025)
 *
 * Never fabricates region codes, indicators, or years, and never restricts
 * the user from asking about any other supported indicator or region.
 */

import type { ApprovedYear, IndicatorId, RegionCode } from "@/types/data.types";
import type { PageContextHint } from "@/lib/ai/types";

const VALID_REGION_CODES = new Set<RegionCode>([
  "1801",
  "1802",
  "1803",
  "1804",
  "1805",
  "1806",
  "1807",
  "1808",
  "1809",
  "1810",
  "1811",
  "1812",
  "1813",
  "1871",
  "1872",
]);

const REGION_CODE_TO_LABEL: Readonly<Record<RegionCode, string>> = {
  "1801": "Lampung Barat",
  "1802": "Tanggamus",
  "1803": "Lampung Selatan",
  "1804": "Lampung Timur",
  "1805": "Lampung Tengah",
  "1806": "Lampung Utara",
  "1807": "Way Kanan",
  "1808": "Tulang Bawang",
  "1809": "Pesawaran",
  "1810": "Pringsewu",
  "1811": "Mesuji",
  "1812": "Tulang Bawang Barat",
  "1813": "Pesisir Barat",
  "1871": "Bandar Lampung",
  "1872": "Metro",
};

export interface PageAiContextView {
  readonly contextHint: PageContextHint;
  readonly pageLabel: string;
  readonly contextSummary: string;
  readonly contextualPrompts: readonly string[];
}

export const CORE_STARTER_PROMPTS: readonly string[] = Object.freeze([
  "Bagaimana perkembangan kemiskinan di Lampung?",
  "Bandingkan RLS Kota Metro dan Kabupaten Mesuji tahun 2025.",
  "Wilayah mana yang memiliki angka harapan hidup tertinggi?",
  "Apa rekomendasi prioritas dari data kemiskinan, RLS, dan UHH 2021–2025?",
]);

function normalizePathname(rawPathname: string | null | undefined): string {
  if (!rawPathname || !rawPathname.trim()) return "/";
  const cleaned = rawPathname.trim();
  if (cleaned === "/") return "/";
  const withoutTrailing = cleaned.replace(/\/+$/, "");
  return `${withoutTrailing}/`;
}

function parseIndicatorParam(raw: string | null): IndicatorId | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim().toLowerCase();
  if (normalized === "kemiskinan") return "kemiskinan";
  if (normalized === "rls" || normalized === "pendidikan") return "rls";
  if (normalized === "uhh" || normalized === "kesehatan") return "uhh";
  return undefined;
}

function parseRegionsParam(raw: string | null): readonly RegionCode[] {
  if (!raw) return [];
  const valid: RegionCode[] = [];
  const seen = new Set<RegionCode>();
  for (const part of raw.split(",")) {
    const code = part.trim() as RegionCode;
    if (VALID_REGION_CODES.has(code) && !seen.has(code)) {
      seen.add(code);
      valid.push(code);
    }
  }
  return valid;
}

function parseYearParam(raw: string | null): ApprovedYear | undefined {
  if (!raw) return undefined;
  const num = Number(raw.trim());
  if (
    num === 2021 ||
    num === 2022 ||
    num === 2023 ||
    num === 2024 ||
    num === 2025
  ) {
    return num;
  }
  return undefined;
}

export function buildPageAiContext(
  rawPathname: string | null | undefined,
  searchParams?: URLSearchParams | { get(name: string): string | null } | null
): PageAiContextView {
  const pathname = normalizePathname(rawPathname);
  const queryIndicator = parseIndicatorParam(
    searchParams?.get("indikator") ?? null
  );
  const queryRegions = parseRegionsParam(searchParams?.get("wilayah") ?? null);
  const queryYear = parseYearParam(searchParams?.get("tahun") ?? null);

  let defaultIndicator: IndicatorId | undefined = queryIndicator;
  let activeYear: ApprovedYear | undefined = queryYear;
  let pageLabel = "Beranda SigerScope";
  let contextSummary =
    "Menampilkan ringkasan 3 indikator resmi BPS (2021–2025) di 15 kabupaten/kota.";
  let contextualPrompts: readonly string[] = [];

  switch (pathname) {
    case "/kemiskinan/":
      defaultIndicator = "kemiskinan";
      pageLabel = "Sektor Kemiskinan";
      contextSummary =
        "Konteks halaman: Kemiskinan (Seri Maret, %). Anda tetap bebas menanyakan indikator lain.";
      contextualPrompts = [
        "Wilayah mana dengan penurunan kemiskinan terbesar 2021–2025?",
        "Rekomendasi area investigasi prioritas untuk kemiskinan di Lampung",
      ];
      break;

    case "/pendidikan/":
      defaultIndicator = "rls";
      pageLabel = "Sektor Pendidikan (RLS)";
      contextSummary =
        "Konteks halaman: Rata-rata Lama Sekolah (Tahun). Anda tetap bebas menanyakan topik lain.";
      contextualPrompts = [
        "Deteksi anomali IQR pada Rata-rata Lama Sekolah (RLS)",
        "Bandingkan RLS Kota Metro dan Kabupaten Mesuji tahun 2025",
      ];
      break;

    case "/kesehatan/":
      defaultIndicator = "uhh";
      pageLabel = "Sektor Kesehatan (UHH)";
      contextSummary =
        "Konteks halaman: Umur Harapan Hidup LF SP2020 (Tahun). Anda tetap bebas menanyakan topik lain.";
      contextualPrompts = [
        "Bagaimana perkembangan kesenjangan UHH antarwilayah 2021–2025?",
        "Deteksi anomali dan lonjakan YoY pada indikator UHH",
      ];
      break;

    case "/peta-interaktif/": {
      activeYear = queryYear ?? 2025;
      const selectedRegionName =
        queryRegions.length === 1
          ? REGION_CODE_TO_LABEL[queryRegions[0]!]
          : null;
      pageLabel = selectedRegionName
        ? `Peta ${activeYear} · ${selectedRegionName}`
        : `Peta Interaktif ${activeYear}`;
      contextSummary = selectedRegionName
        ? `Konteks spasial ${activeYear} terfokus pada ${selectedRegionName} (batas Wilkerstat 2025 Periode 1). Anda bebas menanyakan tahun atau wilayah lain.`
        : `Konteks spasial 15 kabupaten/kota tahun ${activeYear} pada peta koroplet 2021–2025 (batas BPS Wilkerstat 2025 Periode 1).`;
      contextualPrompts = selectedRegionName
        ? [
            `Bagaimana tren kemiskinan ${selectedRegionName} periode 2021–2025?`,
            selectedRegionName === "Metro"
              ? `Bandingkan Metro dan Lampung Utara tahun ${activeYear}`
              : `Bandingkan ${selectedRegionName} dan Metro tahun ${activeYear}`,
          ]
        : [
            `Bandingkan Bandar Lampung, Metro, dan Lampung Utara tahun ${activeYear}`,
            `Tampilkan peringkat kemiskinan 15 kabupaten/kota tahun ${activeYear}`,
          ];
      break;
    }

    case "/analisis-data/":
      pageLabel = "Analisis Data Komparatif";
      contextSummary =
        "Konteks analisis korelasi deskriptif, sensitivitas IQR, dan perbandingan antarwilayah.";
      contextualPrompts = [
        "Analisis hubungan antara Kemiskinan dan RLS termasuk uji sensitivitas IQR",
        "Analisis hubungan antara RLS dan UHH periode 2021–2025",
      ];
      break;

    case "/metodologi/":
      pageLabel = "Metodologi & Sumber Data";
      contextSummary =
        "Cakupan dataset: 225 observasi BPS (15 kab/kota × 5 tahun 2021–2025 × 3 indikator).";
      contextualPrompts = [
        "Deteksi pencilan IQR pada indikator RLS (valid BPS vs kesalahan data)",
        "Apa rekomendasi area investigasi prioritas berdasarkan data 2025?",
      ];
      break;

    default:
      break;
  }

  const contextHint: PageContextHint = Object.freeze({
    pathname: pathname.slice(0, 100),
    ...(defaultIndicator ? { defaultIndicator } : {}),
    ...(queryRegions.length > 0
      ? { activeRegions: Object.freeze(queryRegions.slice(0, 15)) }
      : {}),
    ...(activeYear ? { activeYear } : {}),
  });

  return Object.freeze({
    contextHint,
    pageLabel,
    contextSummary,
    contextualPrompts: Object.freeze(contextualPrompts),
  });
}
