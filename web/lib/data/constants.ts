/**
 * Canonical constants, closed enumerations, and verified SHA-256 baselines
 * for Lampung Insight (Wave 4C).
 * Derived strictly from authoritative BPS Lampung datasets and Wave 3C.3 crosswalk.
 */

import type {
  ApprovedYear,
  IndicatorDefinition,
  IndicatorId,
  OfficialIndicatorName,
  RegionCode,
  RegionDefinition,
  RegionName,
  SourceUnit,
} from "@/types/data.types";

export const DATASET_VERSION = "v1.0.0-bps2021_2025-geo2025_1" as const;

export const CANONICAL_CSV_HEADERS = [
  "kabupaten_kota",
  "tahun",
  "indikator",
  "nilai",
  "satuan",
  "sumber",
] as const;

export const APPROVED_YEARS: readonly ApprovedYear[] = [
  2021, 2022, 2023, 2024, 2025,
] as const;

export const EXPECTED_COUNTS = {
  totalObservations: 225,
  regions: 15,
  years: 5,
  indicators: 3,
  observationsPerIndicator: 75,
  geoFeatures: 15,
  geoIndicatorMatches: 45,
} as const;

export const WILKERSTAT_GEOMETRY_SOURCE =
  "Peta Wilayah Kerja Statistik (Wilkerstat) Tingkat Kabupaten/Kota 2025 Periode 1, Badan Pusat Statistik Republik Indonesia (https://sig.bps.go.id/peta-wilkerstat)" as const;

export const WILKERSTAT_BOUNDARY_DISCLAIMER =
  "BPS Wilkerstat 2025 Periode 1 merupakan batas pemetaan statistik BPS yang memiliki relasi kode wilayah dengan kode administrasi Kemendagri 2025. Sumber ini bukan pengganti penetapan batas wilayah administratif hukum definitif oleh instansi yang berwenang." as const;

export const AUTHORITATIVE_SHA256_BASELINES = {
  integratedCsv:
    "fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe",
  kemiskinanValidationCsv:
    "78e7918c94d1a2694b06e8caed478c907dab15fab1625e098664903edfccae03",
  rlsValidationCsv:
    "405487a893116cf2cccda17eab8411c712044dcd0b82094735661cf0bce6f36b",
  ahhValidationCsv:
    "d8d9c72723bab838041987049122392495fbed8804947ddec620a63e1b0b486b",
  metadataJson:
    "1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637",
  rawWilkerstatGeoJson:
    "7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d",
  repairedWilkerstatGeoJson:
    "9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6",
  regionNameMappingCsv:
    "935fea6095f7105d4f33aec6b0ee002856866dee6f4df5fbeb8a1b94a452e6f3",
  rawBpsJson: {
    "data/raw/kemiskinan/kemiskinan_2021_2023_raw.json":
      "b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126",
    "data/raw/kemiskinan/kemiskinan_2024_2025_raw.json":
      "358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b",
    "data/raw/rls/rls_2021_2023_raw.json":
      "a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96",
    "data/raw/rls/rls_2024_2025_raw.json":
      "939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989",
    "data/raw/ahh/ahh_2021_2023_raw.json":
      "80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205",
    "data/raw/ahh/ahh_2024_2025_raw.json":
      "01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652",
  },
} as const;

export const INDICATOR_DEFINITIONS: Readonly<
  Record<IndicatorId, IndicatorDefinition>
> = {
  kemiskinan: {
    id: "kemiskinan",
    routeSlug: "kemiskinan",
    officialName: "Persentase Penduduk Miskin",
    shortLabel: "Kemiskinan",
    bpsVariableId: 36,
    bpsDomainId: 1800,
    sourceUnit: "persen",
    displayUnit: "%",
    changeUnit: "poin persentase (pp)",
    methodology:
      "Seri tahunan BPS Web API; pembanding resmi BPS Provinsi Lampung mengacu pada periode Maret (tidak dicampur dengan periode September).",
    referencePeriod: "Maret (tahunan kabupaten/kota)",
    decimalPrecision: 2,
    preferredDirection: "lower",
    expectedObservations: 75,
    prohibitedSubstitutions: [
      "Jumlah Penduduk Miskin (var_id=34)",
      "Periode September",
    ],
    officialCrossCheckStatus: "verified",
  },
  rls: {
    id: "rls",
    routeSlug: "pendidikan",
    officialName: "Rata-rata Lama Sekolah (Metode Baru)",
    shortLabel: "Rata-rata Lama Sekolah (RLS)",
    bpsVariableId: 243,
    bpsDomainId: 1800,
    sourceUnit: "tahun",
    displayUnit: "Tahun",
    changeUnit: "Tahun",
    methodology:
      "Metode Baru penghitungan IPM BPS untuk penduduk usia 25 tahun ke atas (tidak dicampur dengan seri metode lama var_id=44).",
    referencePeriod: "Tahunan (Tahun)",
    decimalPrecision: 2,
    preferredDirection: "higher",
    expectedObservations: 75,
    prohibitedSubstitutions: [
      "RLS Metode Lama (var_id=44)",
      "Harapan Lama Sekolah (HLS)",
    ],
    officialCrossCheckStatus: "verified",
  },
  uhh: {
    id: "uhh",
    routeSlug: "kesehatan",
    officialName: "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)",
    shortLabel: "Umur Harapan Hidup (UHH)",
    bpsVariableId: 241,
    bpsDomainId: 1800,
    sourceUnit: "tahun",
    displayUnit: "Tahun",
    changeUnit: "Tahun",
    methodology:
      "Metode Baru berbasis Long Form Sensus Penduduk 2020 (LF SP2020) (tidak dicampur dengan seri historis SP2010 var_id=43).",
    referencePeriod: "Tahunan (Tahun)",
    decimalPrecision: 2,
    preferredDirection: "higher",
    expectedObservations: 75,
    prohibitedSubstitutions: ["UHH SP2010 (var_id=43)"],
    officialCrossCheckStatus: "verified",
  },
} as const;

export const INDICATOR_IDS: readonly IndicatorId[] = [
  "kemiskinan",
  "rls",
  "uhh",
] as const;

export const OFFICIAL_NAME_TO_INDICATOR_ID: Readonly<
  Record<OfficialIndicatorName, IndicatorId>
> = {
  "Persentase Penduduk Miskin": "kemiskinan",
  "Rata-rata Lama Sekolah (Metode Baru)": "rls",
  "Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)": "uhh",
} as const;

export const INDICATOR_EXPECTED_UNIT: Readonly<Record<IndicatorId, SourceUnit>> =
  {
    kemiskinan: "persen",
    rls: "tahun",
    uhh: "tahun",
  } as const;

/**
 * Approved 15 Kabupaten/Kota crosswalk derived from
 * data/processed/geospatial/region_name_mapping.csv.
 * Note: Pringsewu's Kemendagri PUM string is normalized from "18.1" to "18.10"
 * for faithful display without mutating the protected source CSV.
 */
export const REGION_DEFINITIONS: readonly RegionDefinition[] = [
  {
    bpsCode: "1801",
    kemendagriPumCode: "18.04",
    canonicalName: "Lampung Barat",
    administrativeName: "Kabupaten Lampung Barat",
    wilkerstatName: "LAMPUNG BARAT",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "01",
    mappingRule: "exact_bps_code_1801_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1802",
    kemendagriPumCode: "18.06",
    canonicalName: "Tanggamus",
    administrativeName: "Kabupaten Tanggamus",
    wilkerstatName: "TANGGAMUS",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "02",
    mappingRule: "exact_bps_code_1802_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1803",
    kemendagriPumCode: "18.01",
    canonicalName: "Lampung Selatan",
    administrativeName: "Kabupaten Lampung Selatan",
    wilkerstatName: "LAMPUNG SELATAN",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "03",
    mappingRule: "exact_bps_code_1803_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1804",
    kemendagriPumCode: "18.07",
    canonicalName: "Lampung Timur",
    administrativeName: "Kabupaten Lampung Timur",
    wilkerstatName: "LAMPUNG TIMUR",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "04",
    mappingRule: "exact_bps_code_1804_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1805",
    kemendagriPumCode: "18.02",
    canonicalName: "Lampung Tengah",
    administrativeName: "Kabupaten Lampung Tengah",
    wilkerstatName: "LAMPUNG TENGAH",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "05",
    mappingRule: "exact_bps_code_1805_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1806",
    kemendagriPumCode: "18.03",
    canonicalName: "Lampung Utara",
    administrativeName: "Kabupaten Lampung Utara",
    wilkerstatName: "LAMPUNG UTARA",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "06",
    mappingRule: "exact_bps_code_1806_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1807",
    kemendagriPumCode: "18.08",
    canonicalName: "Way Kanan",
    administrativeName: "Kabupaten Way Kanan",
    wilkerstatName: "WAY KANAN",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "07",
    mappingRule: "exact_bps_code_1807_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1808",
    kemendagriPumCode: "18.05",
    canonicalName: "Tulang Bawang",
    administrativeName: "Kabupaten Tulang Bawang",
    wilkerstatName: "TULANGBAWANG",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "08",
    mappingRule:
      "explicit_bps_code_1808_orthographic_spacing_map (TULANGBAWANG -> Tulang Bawang)",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1809",
    kemendagriPumCode: "18.09",
    canonicalName: "Pesawaran",
    administrativeName: "Kabupaten Pesawaran",
    wilkerstatName: "PESAWARAN",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "09",
    mappingRule: "exact_bps_code_1809_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1810",
    kemendagriPumCode: "18.10",
    canonicalName: "Pringsewu",
    administrativeName: "Kabupaten Pringsewu",
    wilkerstatName: "PRINGSEWU",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "10",
    mappingRule: "exact_bps_code_1810_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1811",
    kemendagriPumCode: "18.11",
    canonicalName: "Mesuji",
    administrativeName: "Kabupaten Mesuji",
    wilkerstatName: "MESUJI",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "11",
    mappingRule: "exact_bps_code_1811_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1812",
    kemendagriPumCode: "18.12",
    canonicalName: "Tulang Bawang Barat",
    administrativeName: "Kabupaten Tulang Bawang Barat",
    wilkerstatName: "TULANG BAWANG BARAT",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "12",
    mappingRule: "exact_bps_code_1812_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1813",
    kemendagriPumCode: "18.13",
    canonicalName: "Pesisir Barat",
    administrativeName: "Kabupaten Pesisir Barat",
    wilkerstatName: "PESISIR BARAT",
    category: "Kabupaten",
    kdprov: "18",
    kdkab: "13",
    mappingRule: "exact_bps_code_1813_case_normalized",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1871",
    kemendagriPumCode: "18.71",
    canonicalName: "Bandar Lampung",
    administrativeName: "Kota Bandar Lampung",
    wilkerstatName: "BANDAR LAMPUNG",
    category: "Kota",
    kdprov: "18",
    kdkab: "71",
    mappingRule:
      "explicit_bps_code_1871_municipality_label_reconciled (Kota Bandar Lampung / BANDAR LAMPUNG -> Bandar Lampung)",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
  {
    bpsCode: "1872",
    kemendagriPumCode: "18.72",
    canonicalName: "Metro",
    administrativeName: "Kota Metro",
    wilkerstatName: "METRO",
    category: "Kota",
    kdprov: "18",
    kdkab: "72",
    mappingRule:
      "explicit_bps_code_1872_municipality_label_reconciled (Kota Metro / METRO -> Metro)",
    verificationStatus: "VERIFIED_EXACT_CODE_AND_OFFICIAL_CROSSWALK",
  },
] as const;

export const REGION_NAME_TO_DEFINITION: Readonly<
  Record<RegionName, RegionDefinition>
> = Object.freeze(
  REGION_DEFINITIONS.reduce(
    (acc, def) => {
      acc[def.canonicalName] = def;
      return acc;
    },
    {} as Record<RegionName, RegionDefinition>
  )
);

export const REGION_CODE_TO_DEFINITION: Readonly<
  Record<RegionCode, RegionDefinition>
> = Object.freeze(
  REGION_DEFINITIONS.reduce(
    (acc, def) => {
      acc[def.bpsCode] = def;
      return acc;
    },
    {} as Record<RegionCode, RegionDefinition>
  )
);

export function isIndicatorId(value: string): value is IndicatorId {
  return value === "kemiskinan" || value === "rls" || value === "uhh";
}

export function isOfficialIndicatorName(
  value: string
): value is OfficialIndicatorName {
  return Object.prototype.hasOwnProperty.call(
    OFFICIAL_NAME_TO_INDICATOR_ID,
    value
  );
}

export function isRegionName(value: string): value is RegionName {
  return Object.prototype.hasOwnProperty.call(REGION_NAME_TO_DEFINITION, value);
}

export function isRegionCode(value: string): value is RegionCode {
  return Object.prototype.hasOwnProperty.call(REGION_CODE_TO_DEFINITION, value);
}

export function isApprovedYear(value: number): value is ApprovedYear {
  return (
    Number.isInteger(value) &&
    (value === 2021 ||
      value === 2022 ||
      value === 2023 ||
      value === 2024 ||
      value === 2025)
  );
}
