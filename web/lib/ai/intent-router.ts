/**
 * Deterministic Intent Router & Fail-Closed Scope Guard for Lampung Insight AI (Phase 2A).
 *
 * Guarantees:
 * - 100% deterministic, zero LLM calls, independently unit-testable.
 * - Longest-match-first canonical region extraction (prevents prefix collisions such as
 *   "Tulang Bawang Barat" vs "Tulang Bawang" and "Bandar Lampung" vs "Lampung").
 * - Fail-closed scope guard: rejects unsupported variables, unsupported years,
 *   prohibited series substitutions, kecamatan/desa granularity, unknown regions,
 *   and forecasting requests without silently reinterpreting them.
 * - Explicit clarification_required status for ambiguous or incomplete queries.
 */

import type {
  ApprovedYear,
  IndicatorId,
  RegionDefinition,
} from "@/types/data.types";
import {
  APPROVED_YEARS,
  REGION_DEFINITIONS,
  isApprovedYear,
} from "@/lib/data/constants";
import { getRegionByCode } from "@/lib/data/regions";
import type {
  AiCapability,
  AnalysisType,
  ClarificationReason,
  ClarificationRouteResult,
  GreetingRouteResult,
  IntentRouteResult,
  OutOfScopeReason,
  OutOfScopeRouteResult,
  PageContextHint,
  ParsedEntities,
} from "@/lib/ai/types";

interface RegexRule {
  readonly label: string;
  readonly pattern: RegExp;
}

const PROHIBITED_SERIES_RULES: readonly RegexRule[] = [
  {
    label: "Jumlah Penduduk Miskin (var_id=34)",
    pattern: /\bjumlah\s+penduduk\s+miskin\b/i,
  },
  {
    label: "Harapan Lama Sekolah (HLS)",
    pattern: /\b(?:harapan\s+lama\s+sekolah|hls)\b/i,
  },
  {
    label: "RLS Metode Lama (var_id=44)",
    pattern: /\b(?:rls\s+metode\s+lama|metode\s+lama)\b/i,
  },
  {
    label: "UHH SP2010 (var_id=43)",
    pattern: /\b(?:sp\s*2010|sp2010)\b/i,
  },
  {
    label: "Kemiskinan Periode September",
    pattern: /\b(?:periode\s+september|september\s+20\d{2}|kemiskinan\s+september)\b/i,
  },
];

const UNSUPPORTED_VARIABLE_RULES: readonly RegexRule[] = [
  {
    label: "IPM / Indeks Pembangunan Manusia",
    pattern: /\b(?:ipm|indeks\s+pembangunan\s+manusia|hdi)\b/i,
  },
  {
    label: "PDRB / Pertumbuhan Ekonomi",
    pattern: /\b(?:pdrb|pdb|gdp|pertumbuhan\s+ekonomi|produk\s+domestik)\b/i,
  },
  {
    label: "Pengangguran / TPT",
    pattern: /\b(?:tpt|pengangguran|tingkat\s+pengangguran|angkatan\s+kerja)\b/i,
  },
  {
    label: "Inflasi / IHK",
    pattern: /\b(?:inflasi|ihk|indeks\s+harga\s+konsumen)\b/i,
  },
  {
    label: "APBD / Anggaran Daerah",
    pattern: /\b(?:apbd|anggaran|belanja\s+daerah|dana\s+desa|pad)\b/i,
  },
  {
    label: "Stunting / Gizi",
    pattern: /\b(?:stunting|gizi\s+buruk|prevalensi\s+stunting)\b/i,
  },
  {
    label: "AKB / AKI / Fasilitas Kesehatan",
    pattern: /\b(?:akb|aki|angka\s+kematian\s+bayi|angka\s+kematian\s+ibu|puskesmas|rumah\s+sakit|faskes|tenaga\s+kesehatan|dokter|covid)\b/i,
  },
  {
    label: "APM / APK / Satuan Pendidikan",
    pattern: /\b(?:apm|apk|partisipasi\s+sekolah|putus\s+sekolah|jumlah\s+sekolah|jumlah\s+guru|dapodik|pkbm)\b/i,
  },
  {
    label: "Jumlah Penduduk / Populasi",
    pattern: /\b(?:jumlah\s+penduduk|total\s+penduduk|populasi|kepadatan\s+penduduk)\b/i,
  },
  {
    label: "Garis Kemiskinan / Rasio Gini",
    pattern: /\b(?:garis\s+kemiskinan|rasio\s+gini|gini\s+ratio|indeks\s+gini|kedalaman\s+kemiskinan|keparahan\s+kemiskinan)\b/i,
  },
  {
    label: "Upah / UMK / UMR",
    pattern: /\b(?:umk|umr|ump|upah\s+minimum)\b/i,
  },
  {
    label: "Harga Pangan / Komoditas",
    pattern:
      /\b(?:harga\s+(?:beras|pangan|bahan\s+pokok|cabai|minyak|gula|daging|telur|pasar|komoditas)|sembako)\b/i,
  },
];

const UNSUPPORTED_GRANULARITY_RULES: readonly RegexRule[] = [
  { label: "tingkat kecamatan", pattern: /\bkecamatan\b/i },
  { label: "tingkat desa/kelurahan", pattern: /\b(?:desa|kelurahan|kampung|pekon|dusun)\b/i },
  {
    label: "tingkat RT/RW",
    pattern: /\b(?:rt(?:\s*\/\s*|\s+)rw|rukun\s+tetangga|rukun\s+warga)\b/i,
  },
  {
    label: "agregat nasional / luar Provinsi Lampung",
    pattern: /\b(?:nasional|seluruh\s+indonesia|rata[\s-]+rata\s+indonesia|pulau\s+sumatera)\b/i,
  },
];

const FORECAST_RULES: readonly RegexRule[] = [
  {
    label: "prediksi / proyeksi masa depan",
    pattern: /\b(?:prediksi|ramal|ramalan|forecast|proyeksi\s+tahun|tahun\s+depan|masa\s+depan|akan\s+menjadi)\b/i,
  },
];

const GENERAL_OUT_OF_SCOPE_RULES: readonly RegexRule[] = [
  {
    label: "politik / pemerintahan umum",
    pattern:
      /\b(?:presiden|wakil\s+presiden|menteri|kabinet|dpr|mpr|pilpres|pemilu|pilkada|partai|politik)\b/i,
  },
  {
    label: "cuaca / bencana alam umum",
    pattern:
      /\b(?:cuaca|prakiraan\s+cuaca|suhu\s+udara|hujan|gempa|bmkg)\b/i,
  },
  {
    label: "hiburan / olahraga / kuliner",
    pattern:
      /\b(?:film|musik|lagu|lirik|artis|selebriti|sepak\s+bola|bola|olahraga|piala\s+dunia|world\s+cup|juara\b|liga\b|olimpiade|skor\s+pertandingan|resep|masakan|kuliner)\b/i,
  },
  {
    label: "pemrograman / teknologi umum",
    pattern:
      /\b(?:python|javascript|typescript|react|next\.js|html|css|sql|coding|koding|kode\s+program|buatkan\s+program)\b/i,
  },
  {
    label: "keuangan / pasar modal umum",
    pattern:
      /\b(?:bitcoin|kripto|crypto|saham|ihsg|kurs|nilai\s+tukar|dollar|emas|harga\s+emas)\b/i,
  },
  {
    label: "tugas kreatif non-analitik",
    pattern:
      /\b(?:puisi|sajak|cerpen|pantun|novel|dongeng|buatkan\s+lagu|karangan|pidato)\b/i,
  },
  {
    label: "pengetahuan umum / geografi luar",
    pattern:
      /\b(?:ibu\s+kota\s+(?!provinsi\s+lampung|lampung\b)[a-z]+|penemu|planet|galaksi|sejarah\s+dunia)\b/i,
  },
];

const METHODOLOGY_TOPIC_PATTERN =
  /\b(?:fisher[\s-]*jenks|jenks|metodologi|metode\s+(?:pengolahan|pengukuran|penghitungan|perhitungan|baru)|penghitungan|perhitungan|pengukuran|cara\s+(?:menghitung|mengukur|pengukuran|hitung|ukur)|diukur|dihitung|menghitung|mengukur|definisi|wilkerstat|geojson|gvf|sumber\s+data|validasi\s+data|pembobotan|arti\s+tipologi)\b/i;

const SCOPE_BOUNDARY_REFUSAL_MESSAGE =
  "Maaf, saya dirancang khusus untuk membantu analisis data pembangunan Provinsi Lampung. Saya belum dapat menjawab pertanyaan di luar cakupan SigerScope. Kamu bisa bertanya tentang kemiskinan, pendidikan, kesehatan, atau perbandingan kondisi kabupaten/kota di Lampung.";

function matchPureGreeting(normalized: string): GreetingRouteResult | null {
  const cleaned = normalized.replace(/[!?.,]+$/g, "").trim();
  const addresseeSuffix = "(?:[,\\s]+(?:sigerscope|lampung\\s+insight|ai|asisten|bot|kak|min))?";

  const timeMatch = cleaned.match(
    new RegExp(`^(?:halo+|hai+)[,\\s]+selamat\\s+(pagi|siang|sore|malam)${addresseeSuffix}$|^selamat\\s+(pagi|siang|sore|malam)${addresseeSuffix}$`, "i")
  );
  if (timeMatch) {
    const tod = (timeMatch[1] ?? timeMatch[2] ?? "pagi").toLowerCase() as
      | "pagi"
      | "siang"
      | "sore"
      | "malam";
    return Object.freeze({
      status: "greeting" as const,
      greetingKind: "time_of_day" as const,
      greetingLead: `Selamat ${tod}`,
      timeOfDayLabel: tod,
    });
  }

  const howAreYouMatch = cleaned.match(
    new RegExp(`^(?:halo+|hai+)?[,\\s]*apa\\s+kabar${addresseeSuffix}$`, "i")
  );
  if (howAreYouMatch) {
    return Object.freeze({
      status: "greeting" as const,
      greetingKind: "how_are_you" as const,
      greetingLead: cleaned.startsWith("halo") ? "Halo" : "Hai",
    });
  }

  if (
    new RegExp(`^assalamu['’]?alaikum(?:\\s+warahmatullahi\\s+wabarakatuh)?${addresseeSuffix}$`, "i").test(
      cleaned
    )
  ) {
    return Object.freeze({
      status: "greeting" as const,
      greetingKind: "salam" as const,
      greetingLead: "Waalaikumsalam",
    });
  }

  if (
    new RegExp(`^(?:terima\\s+kasih|makasih|thanks|thank\\s+you)(?:\\s+banyak)?${addresseeSuffix}$`, "i").test(
      cleaned
    )
  ) {
    return Object.freeze({
      status: "greeting" as const,
      greetingKind: "thanks" as const,
      greetingLead: "Sama-sama",
    });
  }

  const simpleMatch = cleaned.match(
    new RegExp(`^(halo+|hai+|hello+|hi+|hey+|permisi)${addresseeSuffix}$`, "i")
  );
  if (simpleMatch) {
    const rawWord = (simpleMatch[1] ?? "Halo").toLowerCase();
    const lead = rawWord.startsWith("hai") || rawWord.startsWith("hi") ? "Hai" : "Halo";
    return Object.freeze({
      status: "greeting" as const,
      greetingKind: "general" as const,
      greetingLead: lead,
    });
  }

  return null;
}

const PROTECTED_SUFFIX_WORDS = new Set([
  "sekolah",
  "jumlah",
  "masalah",
  "istilah",
  "sebelah",
  "wilayah",
  "daerah",
  "sejarah",
  "wabah",
  "ibadah",
  "lelah",
  "kalah",
  "salah",
  "belah",
  "celah",
  "olah",
  "telaah",
  "punya",
  "hanya",
  "tanya",
  "dunia",
  "makna",
  "rencana",
  "angka",
  "angkah",
  "langkah",
  "kah",
  "pun",
  "punah",
  "ampun",
  "bangun",
  "tahun",
  "menurun",
  "turun",
  "piala",
  "juara",
  "mana",
]);

/**
 * Normalizes user text for Indonesian intent/entity matching:
 * lowercase, removes surrounding/token punctuation, and strips common
 * Indonesian clitics/particles (-nya, -kah, -lah, -pun) while protecting real roots
 * like "sekolah", "jumlah", "wilayah", "daerah", "punya", "hanya", and "tahun".
 */
function normalizeIndonesianQueryText(rawQuery: string): string {
  const lowered = rawQuery
    .trim()
    .toLowerCase()
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/-(nya|kah|lah|pun)\b/g, "")
    .replace(/[?!,;:"'()\[\]{}/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!lowered) return "";

  return lowered
    .split(" ")
    .map((rawToken) => {
      // Preserve decimals like 15.78 or acronyms like next.js while stripping trailing sentence dots
      const cleanToken = /^\d+\.\d+$/.test(rawToken) || rawToken === "next.js"
        ? rawToken
        : rawToken.replace(/\.+$/g, "");
      if (!cleanToken) return "";
      if (cleanToken.length < 5 || PROTECTED_SUFFIX_WORDS.has(cleanToken)) {
        return cleanToken;
      }
      const stripped = cleanToken.replace(/(?:nya|kah|lah|pun)$/i, "");
      return stripped.length >= 2 ? stripped : cleanToken;
    })
    .filter((t) => t.length > 0)
    .join(" ");
}

const KNOWN_NON_LAMPUNG_REGIONS: readonly string[] = [
  "jakarta",
  "bandung",
  "surabaya",
  "semarang",
  "yogyakarta",
  "jogja",
  "medan",
  "palembang",
  "bengkulu",
  "jambi",
  "pekanbaru",
  "padang",
  "banten",
  "serang",
  "bogor",
  "depok",
  "bekasi",
  "tangerang",
  "makassar",
  "denpasar",
  "bali",
  "aceh",
  "riau",
  "sumsel",
  "sumatera selatan",
  "sumatera utara",
  "jawa barat",
  "jawa tengah",
  "jawa timur",
  "kalimantan",
  "sulawesi",
  "papua",
];

const GENERIC_ADMIN_FOLLOWERS = new Set([
  "mana",
  "apa",
  "yang",
  "di",
  "dengan",
  "dan",
  "atau",
  "vs",
  "versus",
  "dibanding",
  "tertinggi",
  "terendah",
  "terbaik",
  "terburuk",
  "terbesar",
  "terkecil",
  "lain",
  "semua",
  "seluruh",
  "kota",
  "kabupaten",
  "lampung",
  "provinsi",
  "paling",
  "memiliki",
  "punya",
  "pada",
  "tahun",
  "ini",
  "tersebut",
  "seperti",
  "antara",
  "untuk",
  "dari",
  "teratas",
  "terbawah",
  "terdepan",
  "tertinggal",
  "perkotaan",
  "perdesaan",
  "teridentifikasi",
  "sasaran",
  "prioritas",
  "termiskin",
  "miskin",
  "kemiskinan",
  "sejahtera",
  "sekolah",
  "rls",
  "pendidikan",
  "uhh",
  "ahh",
  "kesehatan",
  "harapan",
  "usia",
  "umur",
  "lama",
  "tinggi",
  "rendah",
  "besar",
  "kecil",
  "banyak",
  "sedikit",
  "terbanyak",
  "tinggal",
  "berada",
  "unggul",
  "maju",
  "mencatat",
  "mengalami",
  "angka",
  "nilai",
  "persentase",
]);

interface RegionAliasEntry {
  readonly alias: string;
  readonly region: RegionDefinition;
}

/**
 * Longest-match-first canonical region alias table derived strictly from REGION_DEFINITIONS.
 * Never performs fuzzy guessing; supports only official BPS codes, canonical names,
 * administrative names, and official Wilkerstat orthographic spelling ("Tulangbawang").
 */
const REGION_ALIAS_TABLE: readonly RegionAliasEntry[] = (() => {
  const entries: RegionAliasEntry[] = [];
  for (const def of REGION_DEFINITIONS) {
    entries.push({ alias: def.administrativeName.toLowerCase(), region: def });
    entries.push({ alias: def.canonicalName.toLowerCase(), region: def });
    entries.push({ alias: def.bpsCode, region: def });
    if (def.wilkerstatName.toLowerCase() !== def.canonicalName.toLowerCase()) {
      entries.push({ alias: def.wilkerstatName.toLowerCase(), region: def });
    }
    if (def.category === "Kabupaten") {
      entries.push({
        alias: `kab. ${def.canonicalName.toLowerCase()}`,
        region: def,
      });
      entries.push({
        alias: `kab ${def.canonicalName.toLowerCase()}`,
        region: def,
      });
    }
  }
  return Object.freeze(entries.sort((a, b) => b.alias.length - a.alias.length));
})();

const INDICATOR_PATTERNS: readonly {
  readonly id: IndicatorId;
  readonly pattern: RegExp;
}[] = [
  {
    id: "kemiskinan",
    pattern:
      /\b(?:persentase\s+penduduk\s+miskin|persentase\s+miskin|angka\s+kemiskinan|tingkat\s+kemiskinan|penduduk\s+miskin|termiskin|kemiskinan|miskin|poverty)\b/i,
  },
  {
    id: "rls",
    pattern:
      /\b(?:rata[\s-]+rata\s+lama\s+sekolah|lama\s+sekolah|rls|pendidikan|sekolah|education)\b/i,
  },
  {
    id: "uhh",
    pattern:
      /\b(?:umur\s+harapan\s+hidup|angka\s+harapan\s+hidup|usia\s+harapan\s+hidup|harapan\s+hidup|uhh|ahh|kesehatan|health)\b/i,
  },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function collectRuleMatches(
  text: string,
  rules: readonly RegexRule[]
): string[] {
  const matched: string[] = [];
  for (const rule of rules) {
    if (rule.pattern.test(text)) {
      matched.push(rule.label);
    }
  }
  return matched;
}

/**
 * Extracts canonical Lampung regions longest-match-first, preserving order of appearance
 * in the original query, and returns the masked query string for unknown-region auditing.
 */
function extractRegionsLongestFirst(normalized: string): {
  readonly regions: readonly RegionDefinition[];
  readonly maskedText: string;
} {
  let working = normalized;
  const hits: { readonly index: number; readonly region: RegionDefinition }[] = [];

  for (const entry of REGION_ALIAS_TABLE) {
    const pattern = new RegExp(`\\b${escapeRegex(entry.alias)}\\b`, "gi");
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(working)) !== null) {
      hits.push({ index: match.index, region: entry.region });
      const blank = " ".repeat(match[0].length);
      working =
        working.slice(0, match.index) +
        blank +
        working.slice(match.index + match[0].length);
    }
  }

  hits.sort((a, b) => a.index - b.index);
  const deduped: RegionDefinition[] = [];
  const seen = new Set<string>();
  for (const hit of hits) {
    if (!seen.has(hit.region.bpsCode)) {
      seen.add(hit.region.bpsCode);
      deduped.push(hit.region);
    }
  }

  return {
    regions: Object.freeze(deduped),
    maskedText: working,
  };
}

function detectUnknownRegions(maskedText: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();

  for (const nonLampung of KNOWN_NON_LAMPUNG_REGIONS) {
    const pat = new RegExp(`\\b${escapeRegex(nonLampung)}\\b`, "i");
    if (pat.test(maskedText) && !seen.has(nonLampung)) {
      seen.add(nonLampung);
      found.push(nonLampung);
    }
  }

  // Detect explicit "Kabupaten <X>" or "Kota <X>" where <X> was NOT matched as a canonical Lampung region
  const adminPhrasePattern = /\b(?:kabupaten|kab\.?|kota)\s+([a-z]{3,}(?:\s+[a-z]{3,})?)\b/gi;
  let match: RegExpExecArray | null;
  while ((match = adminPhrasePattern.exec(maskedText)) !== null) {
    const candidate = (match[1] ?? "").trim().toLowerCase();
    const firstWord = candidate.split(/\s+/)[0] ?? "";
    if (!candidate || GENERIC_ADMIN_FOLLOWERS.has(firstWord)) {
      continue;
    }
    const label = match[0].trim();
    if (!seen.has(label.toLowerCase())) {
      seen.add(label.toLowerCase());
      found.push(label);
    }
  }

  return found;
}

function extractYears(normalized: string): {
  readonly validYears: readonly ApprovedYear[];
  readonly invalidYears: readonly number[];
} {
  const validSet = new Set<ApprovedYear>();
  const invalidSet = new Set<number>();

  // Detect explicit year range e.g. "2021-2025", "2021 sampai 2025", "2021 s.d. 2025"
  const rangePattern = /\b(19\d{2}|20\d{2})\s*(?:[-–—]|sampai|hingga|s\.?d\.?|to)\s*(19\d{2}|20\d{2})\b/gi;
  let rangeMatch: RegExpExecArray | null;
  while ((rangeMatch = rangePattern.exec(normalized)) !== null) {
    const start = Number(rangeMatch[1]);
    const end = Number(rangeMatch[2]);
    if (isApprovedYear(start)) validSet.add(start);
    else invalidSet.add(start);
    if (isApprovedYear(end)) validSet.add(end);
    else invalidSet.add(end);
  }

  // Extract all standalone 4-digit calendar years (1900–2099; excludes BPS codes 1801–1872)
  const yearPattern = /\b(19\d{2}|20\d{2})\b/g;
  let match: RegExpExecArray | null;
  while ((match = yearPattern.exec(normalized)) !== null) {
    const yr = Number(match[1]);
    if (isApprovedYear(yr)) {
      validSet.add(yr);
    } else {
      invalidSet.add(yr);
    }
  }

  if (/\b(?:terbaru|terkini|latest)\b/i.test(normalized) && validSet.size === 0 && invalidSet.size === 0) {
    validSet.add(2025);
  }

  const validYears = [...validSet].sort((a, b) => a - b);
  const invalidYears = [...invalidSet].sort((a, b) => a - b);

  return {
    validYears: Object.freeze(validYears),
    invalidYears: Object.freeze(invalidYears),
  };
}

function extractIndicators(normalized: string): readonly IndicatorId[] {
  const hits: { readonly index: number; readonly id: IndicatorId }[] = [];
  for (const item of INDICATOR_PATTERNS) {
    const m = item.pattern.exec(normalized);
    if (m) {
      hits.push({ index: m.index, id: item.id });
    }
  }
  hits.sort((a, b) => a.index - b.index);
  return Object.freeze(hits.map((h) => h.id));
}

function buildOutOfScopeResult(
  reason: OutOfScopeReason,
  detectedTerms: readonly string[],
  entities: ParsedEntities,
  message: string,
  suggestedValidQueries: readonly string[]
): OutOfScopeRouteResult {
  return Object.freeze({
    status: "out_of_scope" as const,
    reason,
    detectedTerms: Object.freeze([...detectedTerms]),
    entities,
    message,
    suggestedValidQueries: Object.freeze([...suggestedValidQueries]),
  });
}

function buildClarificationResult(
  reason: ClarificationReason,
  detectedIntent: AiCapability | null,
  partialEntities: ParsedEntities,
  message: string,
  clarifyingQuestions: readonly string[]
): ClarificationRouteResult {
  return Object.freeze({
    status: "clarification_required" as const,
    reason,
    detectedIntent,
    partialEntities,
    message,
    clarifyingQuestions: Object.freeze([...clarifyingQuestions]),
  });
}

/**
 * Deterministically parses a user query, enforces strict dataset scope boundaries,
 * and returns a typed route result (`routed`, `out_of_scope`, or `clarification_required`).
 */
export function routeUserQuery(
  rawQuery: string,
  pageContext?: PageContextHint
): IntentRouteResult {
  const trimmed = rawQuery.trim();
  const normalized = normalizeIndonesianQueryText(trimmed);

  const emptyEntities: ParsedEntities = Object.freeze({
    indicators: Object.freeze([]),
    regions: Object.freeze([]),
    years: Object.freeze([]),
    invalidYears: Object.freeze([]),
    unsupportedVariables: Object.freeze([]),
    unsupportedGranularity: Object.freeze([]),
    unknownRegionMentions: Object.freeze([]),
    wantsSimpleMean: false,
    wantsAllRegions: false,
    causationRequested: false,
  });

  if (!trimmed) {
    return buildClarificationResult(
      "empty_query",
      null,
      emptyEntities,
      "Pertanyaan belum diisi. Silakan ajukan pertanyaan tentang Kemiskinan, Rata-rata Lama Sekolah (RLS), atau Umur Harapan Hidup (UHH) di 15 kabupaten/kota Provinsi Lampung periode 2021–2025.",
      [
        "Berapa persentase kemiskinan Lampung Utara pada tahun 2025?",
        "Bandingkan kemiskinan dan RLS antara Metro dan Lampung Utara tahun 2025.",
        "Bagaimana korelasi antara Kemiskinan dan RLS beserta uji sensitivitas IQR?",
      ]
    );
  }

  // 0. Deterministic Greeting Handler (handles pure greetings cleanly with 0 LLM calls;
  // compound queries like "Halo, berapa kemiskinan di Lampung?" proceed to normal routing)
  const greetingMatch = matchPureGreeting(normalized);
  if (greetingMatch) {
    return greetingMatch;
  }

  // 1. Extract scope violations and canonical entities deterministically
  const prohibitedSeries = collectRuleMatches(normalized, PROHIBITED_SERIES_RULES);
  const unsupportedVariables = collectRuleMatches(
    normalized,
    UNSUPPORTED_VARIABLE_RULES
  );
  const unsupportedGranularity = collectRuleMatches(
    normalized,
    UNSUPPORTED_GRANULARITY_RULES
  );
  const forecastSignals = collectRuleMatches(normalized, FORECAST_RULES);
  const generalOutOfScopeSignals = collectRuleMatches(
    normalized,
    GENERAL_OUT_OF_SCOPE_RULES
  );

  const { regions, maskedText } = extractRegionsLongestFirst(normalized);
  const unknownRegionMentions = detectUnknownRegions(maskedText);
  const { validYears, invalidYears } = extractYears(normalized);
  const indicators = extractIndicators(normalized);

  const wantsSimpleMean =
    /\b(?:rata[\s-]+rata\s+(?:provinsi|lampung|15|kabupaten|seluruh)|rata[\s-]+rata\s+sederhana)\b/i.test(
      normalized
    );
  const wantsAllRegions =
    /\b(?:semua\s+wilayah|seluruh\s+wilayah|15\s+kabupaten|seluruh\s+kabupaten|se[\s-]lampung|provinsi\s+lampung)\b/i.test(
      normalized
    );
  const causationRequested =
    /\b(?:menyebabkan|penyebab|sebab[\s-]+akibat|kausal|kausalitas|berdampak\s+langsung|membuktikan\s+pengaruh|efektivitas\s+kebijakan|faktor\s+penyebab|mengapa|kenapa)\b/i.test(
      normalized
    );

  const entities: ParsedEntities = Object.freeze({
    indicators,
    regions,
    years: validYears,
    invalidYears,
    unsupportedVariables: Object.freeze([
      ...prohibitedSeries,
      ...unsupportedVariables,
      ...generalOutOfScopeSignals,
    ]),
    unsupportedGranularity: Object.freeze(unsupportedGranularity),
    unknownRegionMentions: Object.freeze(unknownRegionMentions),
    wantsSimpleMean,
    wantsAllRegions,
    causationRequested,
  });

  // 2. FAIL-CLOSED SCOPE GUARD (executed BEFORE intent routing — never reinterprets unsupported or mixed queries)
  if (generalOutOfScopeSignals.length > 0) {
    return buildOutOfScopeResult(
      "out_of_domain_topic",
      generalOutOfScopeSignals,
      entities,
      SCOPE_BOUNDARY_REFUSAL_MESSAGE,
      [
        "Berapa persentase kemiskinan Kota Bandar Lampung pada tahun 2025?",
        "Bagaimana perbandingan RLS dan UHH di 15 kabupaten/kota Lampung?",
        "Apa wilayah prioritas berdasarkan analisis data SigerScope?",
      ]
    );
  }
  if (prohibitedSeries.length > 0) {
    return buildOutOfScopeResult(
      "prohibited_series_substitution",
      prohibitedSeries,
      entities,
      `Permintaan menyebut seri indikator yang dilarang dicampur atau tidak tersedia dalam dataset ini (${prohibitedSeries.join(", ")}). Dataset SigerScope hanya memuat Persentase Penduduk Miskin Seri Maret (var_id=36), RLS Metode Baru (var_id=243), dan UHH LF SP2020 (var_id=241).`,
      [
        "Berapa Persentase Penduduk Miskin Lampung Utara tahun 2025?",
        "Bagaimana tren RLS (Metode Baru) di Kota Metro 2021–2025?",
        "Bagaimana tren UHH (LF SP2020) seluruh 15 kabupaten/kota 2021–2025?",
      ]
    );
  }

  if (unsupportedVariables.length > 0) {
    return buildOutOfScopeResult(
      "unsupported_variable",
      unsupportedVariables,
      entities,
      `Variabel yang ditanyakan (${unsupportedVariables.join(", ")}) tidak tersedia dalam dataset SigerScope. Dataset tervalidasi hanya mencakup 3 indikator resmi BPS Provinsi Lampung: Persentase Penduduk Miskin (%), Rata-rata Lama Sekolah / RLS (Tahun), dan Umur Harapan Hidup / UHH (Tahun) periode 2021–2025.`,
      [
        "Tampilkan peringkat Kemiskinan 15 kabupaten/kota Lampung tahun 2025.",
        "Analisis hubungan antara Kemiskinan dan UHH periode 2021–2025.",
        "Apa rekomendasi area investigasi prioritas untuk pendidikan (RLS) di Lampung?",
      ]
    );
  }

  if (unsupportedGranularity.length > 0) {
    return buildOutOfScopeResult(
      "unsupported_granularity",
      unsupportedGranularity,
      entities,
      `Cakupan geografis yang diminta (${unsupportedGranularity.join(", ")}) berada di luar cakupan dataset. SigerScope hanya menyediakan data tingkat kabupaten/kota untuk 15 kabupaten/kota di Provinsi Lampung.`,
      [
        "Berapa tingkat kemiskinan Kota Bandar Lampung pada 2025?",
        "Bandingkan Mesuji dan Lampung Utara pada ketiga indikator tahun 2025.",
      ]
    );
  }

  if (unknownRegionMentions.length > 0) {
    return buildOutOfScopeResult(
      "unknown_region",
      unknownRegionMentions,
      entities,
      `Wilayah yang disebut (${unknownRegionMentions.join(", ")}) tidak termasuk dalam 15 kabupaten/kota resmi Provinsi Lampung pada dataset tervalidasi.`,
      [
        "Bandingkan Bandar Lampung dan Metro pada tahun 2025.",
        "Bagaimana tren kemiskinan Kabupaten Pesawaran periode 2021–2025?",
      ]
    );
  }

  if (invalidYears.length > 0) {
    return buildOutOfScopeResult(
      "unsupported_year",
      invalidYears.map(String),
      entities,
      `Tahun ${invalidYears.join(", ")} berada di luar cakupan dataset tervalidasi. Data BPS yang tersedia pada SigerScope hanya mencakup tahun ${APPROVED_YEARS[0]}–${APPROVED_YEARS[APPROVED_YEARS.length - 1]}.`,
      [
        "Berapa kemiskinan Lampung Utara pada tahun 2025?",
        "Bagaimana perubahan RLS Lampung Timur dari 2021 ke 2025?",
      ]
    );
  }

  if (forecastSignals.length > 0) {
    return buildOutOfScopeResult(
      "forecast_or_prediction",
      forecastSignals,
      entities,
      "SigerScope hanya menyajikan analisis deskriptif historis atas data resmi BPS periode 2021–2025 dan tidak menyediakan prediksi atau proyeksi tahun mendatang.",
      [
        "Bagaimana tren perubahan kemiskinan Lampung periode 2021–2025?",
        "Wilayah mana yang mencatat penurunan kemiskinan terbesar selama 2021–2025?",
      ]
    );
  }

  // 3. Apply explicit page context ONLY when user did not specify indicator/region
  // and ONLY if the intent itself is clear (never overrides an out-of-scope query)
  const effectiveIndicators: readonly IndicatorId[] =
    indicators.length > 0
      ? indicators
      : pageContext?.defaultIndicator
        ? Object.freeze([pageContext.defaultIndicator])
        : indicators;

  const effectiveRegions: readonly RegionDefinition[] =
    regions.length > 0
      ? regions
      : pageContext?.activeRegions && pageContext.activeRegions.length > 0
        ? Object.freeze(
            pageContext.activeRegions
              .map((code) => getRegionByCode(code))
              .filter((r): r is RegionDefinition => r !== null)
          )
        : regions;

  const effectiveEntities: ParsedEntities = Object.freeze({
    ...entities,
    indicators: effectiveIndicators,
    regions: effectiveRegions,
    years:
      validYears.length > 0
        ? validYears
        : pageContext?.activeYear
          ? Object.freeze([pageContext.activeYear])
          : validYears,
  });

  // 4. Deterministic Intent Classification
  const isRelationshipQuery =
    /\b(?:korelasi|hubungan|keterkaitan|asosiasi|pearson|spearman|sensitivitas|sebab[\s-]+akibat|kausal|kausalitas|menyebabkan|pengaruh|mempengaruhi)\b/i.test(
      normalized
    );
  const isAnomalyQuery =
    /\b(?:anomali|outlier|pencilan|iqr|ekstrem|tidak\s+wajar|tak\s+wajar|lonjakan|menyimpang|kejanggalan|pembalikan)\b/i.test(
      normalized
    );
  const isRecommendationQuery =
    /\b(?:rekomendasi|prioritas|intervensi|kebijakan|solusi|saran|fokus\s+pembangunan|tindak\s+lanjut|perlu\s+perhatian|perlu\s+ditangani|tipologi)\b/i.test(
      normalized
    );
  const isComparisonQuery =
    /\b(?:bandingkan|perbandingan|komparasi|vs\.?|versus|dibanding|dibandingkan|selisih|beda|perbedaan|antar\s+wilayah|antar\s+daerah)\b/i.test(
      normalized
    );
  const isRankingQuery =
    /\b(?:peringkat|ranking|rank|urutan|tertinggi|terendah|paling\s+tinggi|paling\s+rendah|terbesar|terkecil|terbanyak|paling\s+banyak|paling\s+sedikit|paling\s+miskin|termiskin|paling\s+sejahtera|paling\s+lama|paling\s+singkat|paling\s+sebentar|paling\s+panjang|paling\s+pendek|paling\s+baik|paling\s+buruk|terbaik|terburuk|teratas|terbawah|gap|kesenjangan|rentang)\b/i.test(
      normalized
    );
  const isTrendQuery =
    /\b(?:tren|trend|perkembangan|perubahan|pertumbuhan|penurunan|kenaikan|naik|turun|laju|progres|dari\s+202\d|2021\s*[-–—]\s*2025|insight|wawasan|ringkasan)\b/i.test(
      normalized
    );
  const isDataLookupQuery =
    /\b(?:berapa|nilai|angka|data|tampilkan|lihat|cek|profil)\b/i.test(
      normalized
    );

  // Rule 0 (Priority): Verified Methodology / Concept Guide (when user asks how metrics/methods work,
  // not a numeric lookup, ranking, trend, or year comparison)
  const asksQuantitativeData =
    /\b(?:berapa|nilai|angka|peringkat|ranking|rank|urutan|tertinggi|terendah|paling\s+tinggi|paling\s+rendah|terbesar|terkecil|terbanyak|paling\s+banyak|paling\s+sedikit|paling\s+miskin|termiskin|terbaik|terburuk|tren|trend|perkembangan|perubahan|bandingkan|perbandingan|komparasi|gap|kesenjangan)\b/i.test(
      normalized
    ) ||
    validYears.length > 0 ||
    regions.length > 0;

  if (METHODOLOGY_TOPIC_PATTERN.test(normalized) && !asksQuantitativeData) {
    if (/fisher[\s-]*jenks|jenks|wilkerstat|geojson|gvf/i.test(normalized)) {
      return Object.freeze({
        status: "methodology_guide" as const,
        topic: "fisher_jenks" as const,
      });
    }
    if (/arti\s+tipologi/i.test(normalized)) {
      return Object.freeze({
        status: "methodology_guide" as const,
        topic: "typology" as const,
      });
    }
    if (indicators.length >= 1) {
      return Object.freeze({
        status: "methodology_guide" as const,
        topic: "indicator_methodology" as const,
        indicatorId: indicators[0]!,
        indicatorIds: Object.freeze([...indicators]),
      });
    }
    return Object.freeze({
      status: "methodology_guide" as const,
      topic: "general_methodology" as const,
    });
  }

  // Rule 1: Relationship Analysis & Conceptual Non-Causality
  if (isRelationshipQuery) {
    if (indicators.length === 2) {
      return Object.freeze({
        status: "routed" as const,
        intent: "relationship_analysis" as const,
        analysisType: "relationship_analysis" as const,
        entities: effectiveEntities,
        normalizedQuery: normalized,
        confidence: "high" as const,
      });
    }
    if (
      indicators.length === 0 &&
      (causationRequested ||
        /\b(?:dua\s+indikator|antar[\s-]+indikator|konsep|prinsip)\b/i.test(normalized))
    ) {
      return Object.freeze({
        status: "methodology_guide" as const,
        topic: "causality" as const,
      });
    }
    if (indicators.length === 1) {
      const others = (["kemiskinan", "rls", "uhh"] as const).filter(
        (id) => id !== indicators[0]
      );
      return buildClarificationResult(
        "missing_pair_indicator",
        "relationship_analysis",
        entities,
        `Analisis hubungan memerlukan tepat dua indikator. Anda baru menyebut '${indicators[0]}'. Pilih indikator pasangan kedua.`,
        others.map(
          (other) =>
            `Apakah Anda ingin melihat korelasi deskriptif antara ${indicators[0]} dan ${other}?`
        )
      );
    }
    return buildClarificationResult(
      "missing_pair_indicator",
      "relationship_analysis",
      entities,
      "Analisis hubungan hanya mendukung tiga pasangan indikator resmi: Kemiskinan–RLS, Kemiskinan–UHH, atau RLS–UHH. Mohon tentukan pasangan yang ingin dianalisis.",
      [
        "Analisis hubungan Kemiskinan dan RLS (termasuk uji sensitivitas IQR).",
        "Analisis hubungan Kemiskinan dan UHH periode 2021–2025.",
        "Analisis hubungan RLS dan UHH periode 2021–2025.",
      ]
    );
  }

  // Rule 2: Anomaly Detection
  if (isAnomalyQuery) {
    if (effectiveIndicators.length === 0) {
      return buildClarificationResult(
        "missing_indicator",
        "anomaly_detection",
        entities,
        "Deteksi anomali (Tukey IQR dan lonjakan YoY) memerlukan pilihan satu indikator spesifik. Indikator mana yang ingin diperiksa?",
        [
          "Deteksi anomali/outlier pada Rata-rata Lama Sekolah (RLS).",
          "Deteksi anomali/outlier pada Umur Harapan Hidup (UHH).",
          "Deteksi anomali dan lonjakan YoY pada Kemiskinan.",
        ]
      );
    }
    return Object.freeze({
      status: "routed" as const,
      intent: "anomaly_detection" as const,
      analysisType: "anomaly_detection" as const,
      entities: Object.freeze({
        ...effectiveEntities,
        indicators: Object.freeze([effectiveIndicators[0]!]),
      }),
      normalizedQuery: normalized,
      confidence: "high" as const,
    });
  }

  // Rule 3: Development Recommendation
  if (isRecommendationQuery) {
    return Object.freeze({
      status: "routed" as const,
      intent: "development_recommendation" as const,
      analysisType: "development_recommendation" as const,
      entities: effectiveEntities,
      normalizedQuery: normalized,
      confidence: "high" as const,
    });
  }

  // Rule 4: Regional Comparison (or Cross-Indicator / Multi-Year Provincial Comparison when no regions named)
  if (isComparisonQuery && regions.length === 0 && indicators.length === 2) {
    return Object.freeze({
      status: "routed" as const,
      intent: "relationship_analysis" as const,
      analysisType: "relationship_analysis" as const,
      entities: effectiveEntities,
      normalizedQuery: normalized,
      confidence: "high" as const,
    });
  }

  const isProvincialYearComparison =
    isComparisonQuery &&
    regions.length === 0 &&
    indicators.length === 1 &&
    validYears.length >= 2;

  if ((isComparisonQuery && !isProvincialYearComparison) || regions.length >= 2) {
    if (effectiveRegions.length < 2) {
      return buildClarificationResult(
        "insufficient_comparison_regions",
        "regional_comparison",
        entities,
        effectiveRegions.length === 1
          ? `Perbandingan wilayah memerlukan minimal 2 kabupaten/kota. Anda baru menyebut ${effectiveRegions[0]!.canonicalName}. Wilayah mana yang ingin dibandingkan?`
          : "Perbandingan wilayah memerlukan minimal 2 kabupaten/kota di Provinsi Lampung. Wilayah mana saja yang ingin dibandingkan?",
        [
          "Bandingkan Bandar Lampung dan Metro pada tahun 2025.",
          "Bandingkan Lampung Utara, Pesawaran, dan Mesuji untuk indikator kemiskinan 2025.",
        ]
      );
    }
    return Object.freeze({
      status: "routed" as const,
      intent: "regional_comparison" as const,
      analysisType: "regional_comparison" as const,
      entities: effectiveEntities,
      normalizedQuery: normalized,
      confidence: "high" as const,
    });
  }

  // Rule 5: Ranking / Extremes / Gap Insights
  if (isRankingQuery) {
    if (effectiveIndicators.length === 0) {
      return buildClarificationResult(
        "missing_indicator",
        "insight_generator",
        entities,
        "Indikator mana yang ingin Anda lihat dari data BPS Lampung (Kemiskinan, RLS, atau UHH)?",
        ["Kemiskinan", "RLS", "UHH"]
      );
    }
    return Object.freeze({
      status: "routed" as const,
      intent: "insight_generator" as const,
      analysisType: "ranking_profile" as const,
      entities: Object.freeze({
        ...effectiveEntities,
        indicators: Object.freeze([effectiveIndicators[0]!]),
      }),
      normalizedQuery: normalized,
      confidence: "high" as const,
    });
  }

  // Rule 6: Trend / Insight Generator
  if (isTrendQuery) {
    if (effectiveIndicators.length === 0) {
      return buildClarificationResult(
        "missing_indicator",
        "insight_generator",
        entities,
        "Indikator mana yang ingin dilihat trennya untuk 2021–2025 (Kemiskinan, RLS, atau UHH)?",
        ["Kemiskinan", "RLS", "UHH"]
      );
    }
    return Object.freeze({
      status: "routed" as const,
      intent: "insight_generator" as const,
      analysisType: "regional_trend" as const,
      entities: Object.freeze({
        ...effectiveEntities,
        indicators: Object.freeze([effectiveIndicators[0]!]),
      }),
      normalizedQuery: normalized,
      confidence: "high" as const,
    });
  }

  // Rule 7: Direct Data Lookup (`data_assistant`)
  if (isDataLookupQuery || effectiveIndicators.length > 0) {
    if (effectiveIndicators.length === 0) {
      return buildClarificationResult(
        "missing_indicator",
        "data_assistant",
        entities,
        effectiveRegions.length === 1
          ? `Indikator apa yang ingin Anda lihat untuk ${effectiveRegions[0]!.canonicalName}?`
          : "Indikator apa yang ingin Anda lihat (Kemiskinan, RLS, atau UHH)?",
        ["Kemiskinan", "RLS", "UHH"]
      );
    }

    let analysisType: AnalysisType;
    if (effectiveRegions.length === 1 && effectiveEntities.years.length === 1) {
      analysisType = "exact_metric";
    } else if (effectiveRegions.length === 1) {
      analysisType = "regional_trend";
    } else if (wantsSimpleMean || effectiveEntities.years.length >= 2) {
      analysisType = "regional_trend";
    } else {
      analysisType = "ranking_profile";
    }

    return Object.freeze({
      status: "routed" as const,
      intent: "data_assistant" as const,
      analysisType,
      entities: Object.freeze({
        ...effectiveEntities,
        indicators: Object.freeze([effectiveIndicators[0]!]),
      }),
      normalizedQuery: normalized,
      confidence:
        effectiveRegions.length === 1 || effectiveEntities.years.length > 0
          ? ("high" as const)
          : ("medium" as const),
    });
  }

  // Catch general trivia / unrelated questions that lack any Lampung Insight domain keywords
  const hasDomainSignal =
    indicators.length > 0 ||
    regions.length > 0 ||
    validYears.length > 0 ||
    wantsSimpleMean ||
    wantsAllRegions ||
    isRelationshipQuery ||
    isAnomalyQuery ||
    isRecommendationQuery ||
    isComparisonQuery ||
    isRankingQuery ||
    isTrendQuery ||
    isDataLookupQuery ||
    /\b(?:lampung|bantu|analisis|data|wilayah|kabupaten|kota|indikator|peta|grafik|tabel)\b/i.test(
      normalized
    );

  if (!hasDomainSignal) {
    return buildOutOfScopeResult(
      "out_of_domain_topic",
      ["topik di luar cakupan SigerScope"],
      entities,
      SCOPE_BOUNDARY_REFUSAL_MESSAGE,
      [
        "Berapa tingkat kemiskinan Kota Bandar Lampung tahun 2025?",
        "Bandingkan RLS Kota Metro dan Kabupaten Mesuji tahun 2025.",
        "Apa insight utama dan rekomendasi prioritas di Lampung?",
      ]
    );
  }

  // Fallback for genuinely ambiguous domain-related queries (never guess!)
  return buildClarificationResult(
    "ambiguous_intent",
    null,
    entities,
    "Indikator mana yang ingin Anda analisis dari data BPS Lampung (Kemiskinan, RLS, atau UHH)?",
    ["Kemiskinan", "RLS", "UHH"]
  );
}
