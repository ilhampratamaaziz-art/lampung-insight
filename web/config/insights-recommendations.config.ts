/**
 * Verified competition storytelling, insights, and evidence-grounded recommendations
 * for Lampung Insight (AI & Coding Dashboard Challenge 2026:
 * "Data for Better Future: From Data to Insight, From Insight to Solution").
 *
 * GOVERNANCE RULES:
 * - Every numeric figure below comes strictly from `BPS_FINAL_EDA_REPORT.md`
 *   and validated `data/analysis/*.csv` (225 observations, 15 regions, 2021–2025).
 * - Zero fabricated policy impact claims, zero causal assertions, zero composite scores.
 * - Any operational dimension outside the 3 validated BPS variables is explicitly noted
 *   under `supportingDataNote` as a transparent public methodological scope boundary.
 */

import type { IndicatorId } from "@/types/data.types";
import type { IndicatorAccent } from "@/types/ui.types";

export interface VerifiedInsightItem {
  readonly id: string;
  readonly tag: string;
  readonly indicatorId: IndicatorId;
  readonly accent: IndicatorAccent;
  readonly title: string;
  readonly headlineStat: string;
  readonly headlineUnit: string;
  readonly dataEvidence: string;
  readonly meaning: string;
  readonly limitation: string;
  readonly sourceAndPeriod: string;
  readonly detailHref: string;
}

export interface EvidenceBasedRecommendation {
  readonly id: string;
  readonly priorityLabel: string;
  readonly accent: IndicatorAccent;
  readonly title: string;
  readonly linkedInsightId: string;
  readonly targetRegions: readonly string[];
  readonly dataBasis: string;
  readonly actionDirection: string;
  readonly interpretationBoundary: string;
  readonly supportingDataNote: string;
}

export interface SixPointAnalyticalStory {
  readonly indicatorId: IndicatorId;
  readonly problemStatement: string;
  readonly whatDataShows: string;
  readonly periodChange: string;
  readonly distinctRegions: string;
  readonly findingMeaning: string;
  readonly interpretationLimit: string;
}

export interface SpatialIndicatorCue {
  readonly indicatorId: IndicatorId;
  readonly headline: string;
  readonly patternSummary: string;
  readonly standoutRegions: string;
  readonly cautionNote: string;
}

export const MAIN_VERIFIED_INSIGHTS: readonly VerifiedInsightItem[] =
  Object.freeze([
    {
      id: "insight-kemiskinan",
      tag: "Insight 1 · Kemiskinan",
      indicatorId: "kemiskinan",
      accent: "poverty",
      title:
        "Kemiskinan turun di seluruh 15 wilayah, namun beban tertinggi tetap terkonsentrasi di Lampung Utara",
      headlineStat: "9,55%",
      headlineUnit: "Rata-rata 2025 (−2,60 pp sejak 2021)",
      dataEvidence:
        "Rata-rata sederhana 15 kabupaten/kota turun dari 12,15% (2021) menjadi 9,55% (2025), dengan penurunan terbesar di Pesawaran (−4,18 pp) dan terkecil di Tulang Bawang Barat (−1,60 pp). Gap maksimum–minimum menyempit 2,23 pp (12,09 → 9,86 pp), tetapi Lampung Utara tetap mencatat persentase tertinggi setiap tahun (15,78% pada 2025; 2,67 kali Mesuji 5,92%).",
      meaning:
        "Perbaikan umum lintas daerah belum mengubah struktur konsentrasi beban kemiskinan spasial; empat kabupaten (Lampung Utara, Lampung Timur, Pesisir Barat, Lampung Selatan) masih berada di atas 12% pada 2025.",
      limitation:
        "Angka ini merupakan rata-rata sederhana 15 kab/kota (bukan agregat provinsi berbobot penduduk) dan bersifat deskriptif—tidak membuktikan efektivitas program tunggal.",
      sourceAndPeriod: "BPS Prov. Lampung · var_id 36 (Seri Maret) · 2021–2025",
      detailHref: "/kemiskinan/",
    },
    {
      id: "insight-pendidikan",
      tag: "Insight 2 · Pendidikan (RLS)",
      indicatorId: "rls",
      accent: "education",
      title:
        "Dualisme pendidikan kota vs kabupaten kembali ke 3,89 tahun pada 2025 dan membalik arah korelasi Kemiskinan–RLS",
      headlineStat: "3,89 Tahun",
      headlineUnit:
        "Tercatat 3,89 pada 2021 & kembali 3,89 pada 2025 (sempat 3,80 pada 2024)",
      dataEvidence:
        "Rata-rata sederhana RLS naik +0,36 tahun (8,18 → 8,54 tahun; kenaikan tertinggi Lampung Timur +0,69 tahun), namun gap maksimum–minimum RLS tercatat 3,89 tahun pada 2021 dan kembali 3,89 tahun pada 2025 (sempat menyempit ke 3,80 tahun pada 2024; 2025: Metro 11,19 vs Mesuji 7,30 tahun). Dua kota (Metro & Bandar Lampung, >11 tahun) terpisah sebagai 10 observasi bertanda IQR; mengecualikannya sementara membalik Pearson Kemiskinan–RLS dari −0,222 menjadi +0,427.",
      meaning:
        "Membaca angka gabungan tanpa memisahkan struktur perkotaan vs kabupaten berisiko menghasilkan kesimpulan hubungan pendidikan–kemiskinan yang keliru karena ketimpangan lama sekolah struktural masih persisten.",
      limitation:
        "RLS mengukur akumulasi pendidikan formal penduduk usia 25+ (bukan mutu sekolah tahun berjalan), dan uji sensitivitas IQR bersifat diagnostik tanpa menghapus 225 observasi utama.",
      sourceAndPeriod:
        "BPS Prov. Lampung · var_id 243 (Metode Baru) & Analisis Korelasi · 2021–2025",
      detailHref: "/pendidikan/",
    },
    {
      id: "insight-kesehatan",
      tag: "Insight 3 · Kesehatan (UHH)",
      indicatorId: "uhh",
      accent: "health",
      title:
        "Umur Harapan Hidup membaik merata, tetapi kesenjangan antarwilayah melebar setiap tahun",
      headlineStat: "+0,37 Tahun",
      headlineUnit:
        "Gap melebar tiap tahun: 1,33 → 1,36 → 1,43 → 1,53 → 1,70 Tahun",
      dataEvidence:
        "Rata-rata sederhana UHH LF SP2020 meningkat +0,90 tahun dari 73,72 (2021) menjadi 74,62 tahun (2025) di seluruh 15 kabupaten/kota, sementara gap maksimum–minimum melebar setiap tahun (1,33; 1,36; 1,43; 1,53; 1,70 tahun). Kota Metro tumbuh paling cepat (+1,13 tahun ke 75,86 tahun), sedangkan Pesisir Barat tumbuh paling lambat (+0,75 tahun ke 74,21 tahun) dan Mesuji bertahan di posisi terbawah setiap tahun (74,16 tahun).",
      meaning:
        "Walaupun seluruh daerah bergerak positif, kecepatan kemajuan kesehatan tidak seragam—sehingga ketertinggalan relatif wilayah terbawah terus melebar dari tahun ke tahun sepanjang 2021–2025.",
      limitation:
        "UHH LF SP2020 merupakan ukuran mortalitas populasi berbasis proyeksi demografi, bukan prediksi usia individu, dan tidak mengidentifikasi penyebab medis secara kausal.",
      sourceAndPeriod:
        "BPS Prov. Lampung · var_id 241 (LF SP2020) · 2021–2025",
      detailHref: "/kesehatan/",
    },
  ]);

export const ACTION_RECOMMENDATIONS: readonly EvidenceBasedRecommendation[] =
  Object.freeze([
    {
      id: "rec-kemiskinan-spasial",
      priorityLabel: "Rekomendasi 1 · Prioritas Spasial Kemiskinan",
      accent: "poverty",
      title:
        "Arahkan pemetaan mikro dan evaluasi faktor lokal pada klaster kemiskinan tinggi (>12%) & penurunan lambat",
      linkedInsightId: "insight-kemiskinan",
      targetRegions: [
        "Lampung Utara (15,78%)",
        "Lampung Timur (12,15%)",
        "Pesisir Barat (12,13%)",
        "Lampung Selatan (12,05%)",
        "Tulang Bawang Barat (−1,60 pp)",
      ],
      dataBasis:
        "Empat kabupaten bertahan di kelas K4–K5 peta kemiskinan 2025 dengan Lampung Utara konsisten di peringkat beban #15 selama 2021–2025, sementara Tulang Bawang Barat mencatat laju penurunan paling lambat dibanding Pesawaran (−4,18 pp).",
      actionDirection:
        "Gunakan peta koroplet 2025 sebagai dasar penentuan prioritas survei tingkat kecamatan/desa, tinjau kesesuaian profil mata pencaharian lokal dan akses perlindungan sosial pada 4 kabupaten beban tinggi, serta lakukan kajian pembanding terhadap karakteristik penurunan cepat di Pesawaran.",
      interpretationBoundary:
        "Rekomendasi ini menetapkan prioritas wilayah berbasis data deskriptif; dampak program tidak dapat diperkirakan tanpa data pengeluaran mikro dan evaluasi kuasi-eksperimental.",
      supportingDataNote:
        "Penetapan target kuantitatif dan rancangan program di lapangan memerlukan data pendukung di luar dataset ini, seperti data kemiskinan tingkat kecamatan/desa, struktur sektor kerja lokal, dan rincian anggaran daerah.",
    },
    {
      id: "rec-pendidikan-kabupaten",
      priorityLabel: "Rekomendasi 2 · Akselerasi RLS Kabupaten",
      accent: "education",
      title:
        "Pisahkan strategi pendidikan perkotaan vs kabupaten dan prioritaskan kesetaraan usia dewasa di 5 kabupaten RLS <8 tahun",
      linkedInsightId: "insight-pendidikan",
      targetRegions: [
        "Mesuji (7,30 Tahun)",
        "Tanggamus (7,63 Tahun)",
        "Tulang Bawang Barat (7,81 Tahun)",
        "Tulang Bawang (7,90 Tahun)",
        "Way Kanan (7,91 Tahun)",
      ],
      dataBasis:
        "Gap maksimum–minimum RLS tercatat 3,89 tahun pada 2021 dan kembali 3,89 tahun pada 2025 (sempat menyempit ke 3,80 tahun pada 2024) dengan pemisahan ekstrem antara Metro/Bandar Lampung (>11 tahun) dan 5 kabupaten di bawah 8 tahun, yang juga menyebabkan sensitivitas ekstrem pada korelasi Kemiskinan–RLS (−0,222 → +0,427).",
      actionDirection:
        "Perluas akses pendidikan kesetaraan (Paket B/C) bagi penduduk usia 25+ yang masih tercatat dalam basis perhitungan RLS, perkuat pendampingan transisi SMP→SMA untuk mencegah stagnasi jangka panjang, serta laporkan indikator pendidikan provinsi secara terpilah antara kota dan kabupaten.",
      interpretationBoundary:
        "RLS tidak mengukur mutu pembelajaran kelas; kebijakan operasional tetap memerlukan data satuan pendidikan dan partisipasi sekolah jenjang menengah.",
      supportingDataNote:
        "Perancangan intervensi operasional memerlukan data pendukung di luar dataset ini, seperti Angka Partisipasi Murni/Kasar (APM/APK) jenjang menengah, sebaran satuan pendidikan, dan kapasitas lembaga pendidikan kesetaraan (PKBM) di 5 kabupaten sasaran.",
    },
    {
      id: "rec-kesehatan-gap",
      priorityLabel: "Rekomendasi 3 · Mitigasi Pelebaran Gap Kesehatan",
      accent: "health",
      title:
        "Lakukan pemantauan dini layanan kesehatan dasar di wilayah UHH rendah & pertumbuhan paling lambat",
      linkedInsightId: "insight-kesehatan",
      targetRegions: [
        "Mesuji (74,16 Tahun)",
        "Pesisir Barat (74,21 Tahun; +0,75 Tahun)",
        "Lampung Barat (74,24 Tahun)",
        "Pesawaran (74,30 Tahun; turun peringkat)",
      ],
      dataBasis:
        "UHH adalah satu-satunya indikator dengan gap antarwilayah yang melebar setiap tahun selama 2021–2025 (1,33; 1,36; 1,43; 1,53; hingga 1,70 tahun), dipicu pertumbuhan lebih cepat di perkotaan Metro (+1,13 tahun) dibanding Pesisir Barat (+0,75 tahun) dan stagnasi posisi terbawah Mesuji.",
      actionDirection:
        "Jadikan tren pelebaran gap ini sebagai indikator peringatan dini untuk mengaudit akses layanan kesehatan primer, kesehatan ibu-anak, sanitasi dasar, dan rasio tenaga kesehatan di kabupaten pesisir serta perbatasan utara-timur.",
      interpretationBoundary:
        "Kenaikan atau selisih UHH agregat tidak otomatis menunjukkan penyebab klinis tunggal; penetapan intervensi kesehatan memerlukan data epidemiologi daerah.",
      supportingDataNote:
        "Penetapan intervensi kesehatan daerah memerlukan data pendukung di luar dataset ini, seperti angka kematian bayi/ibu (AKB/AKI), ketersediaan puskesmas dan rumah sakit rujukan, serta cakupan jaminan kesehatan.",
    },
  ]);

export const INDICATOR_ANALYTICAL_STORIES: Readonly<
  Record<IndicatorId, SixPointAnalyticalStory>
> = Object.freeze({
  kemiskinan: {
    indicatorId: "kemiskinan",
    problemStatement:
      "Seberapa besar proporsi penduduk di bawah Garis Kemiskinan BPS pada 15 kabupaten/kota Lampung, dan apakah ketimpangan beban antarwilayah menyempit?",
    whatDataShows:
      "Pada 2025, rata-rata sederhana 15 kabupaten/kota tercatat 9,55% dengan rentang luas dari 5,92% (Mesuji) hingga 15,78% (Lampung Utara).",
    periodChange:
      "Seluruh 15 wilayah menurun antara 2021–2025 dengan perubahan rata-rata −2,60 poin persentase (12,15% → 9,55%) dan penyempitan gap −2,23 pp (12,09 → 9,86 pp).",
    distinctRegions:
      "Lampung Utara bertahan pada beban tertinggi selama 5 tahun berturut-turut (15,78%); Mesuji terendah (5,92%); Pesawaran turun paling tajam (−4,18 pp, naik +3 posisi).",
    findingMeaning:
      "Kemajuan penurunan kemiskinan berlangsung luas, namun klaster beban tinggi (>12% di 4 kabupaten) masih membutuhkan perhatian spasial terarah.",
    interpretationLimit:
      "Menggunakan seri Maret kabupaten/kota dan rata-rata sederhana tidak berbobot penduduk; tren deskriptif tidak membuktikan efektivitas intervensi kebijakan tertentu.",
  },
  rls: {
    indicatorId: "rls",
    problemStatement:
      "Bagaimana tingkat akumulasi lama sekolah penduduk dewasa (usia 25+) antarwilayah Lampung, dan apakah kesenjangan kota–kabupaten berhasil menyempit?",
    whatDataShows:
      "Pada 2025, rata-rata sederhana 15 kabupaten/kota mencapai 8,54 tahun—setara lulusan SMP—dengan sebaran dari 7,30 tahun (Mesuji) sampai 11,19 tahun (Kota Metro).",
    periodChange:
      "Seluruh 15 wilayah naik sepanjang 2021–2025 (+0,36 tahun rata-rata, terbesar Lampung Timur +0,69 tahun), tetapi gap maksimum–minimum RLS tercatat 3,89 tahun pada 2021 dan kembali 3,89 tahun pada 2025 (sempat menyempit ke 3,80 tahun pada 2024).",
    distinctRegions:
      "Kota Metro (11,19 tahun) dan Bandar Lampung (11,11 tahun) membentuk klaster perkotaan bertanda IQR yang jauh di atas 13 kabupaten (5 kabupaten masih <8 tahun).",
    findingMeaning:
      "Ketertinggalan lama sekolah dewasa di kabupaten bersifat struktural sehingga perbaikan bertahap belum mampu memperkecil jarak terhadap dua kota utama.",
    interpretationLimit:
      "Seri RLS Metode Baru (var_id=243) tidak mengukur mutu sekolah atau anak usia sekolah saat ini, dan tidak boleh dicampur dengan HLS atau metode lama.",
  },
  uhh: {
    indicatorId: "uhh",
    problemStatement:
      "Apakah peningkatan Umur Harapan Hidup Saat Lahir (LF SP2020) di Provinsi Lampung berlangsung seragam antar kabupaten/kota selama 2021–2025?",
    whatDataShows:
      "Pada 2025, rata-rata sederhana 15 kabupaten/kota mencapai 74,62 tahun, bergerak dari 74,16 tahun (Mesuji) hingga 75,86 tahun (Kota Metro).",
    periodChange:
      "Rata-rata naik +0,90 tahun secara konsisten setiap tahun (73,72 → 74,62 tahun), namun gap antarwilayah melebar setiap tahun: 1,33 (2021), 1,36 (2022), 1,43 (2023), 1,53 (2024), hingga 1,70 tahun (2025; +0,37 tahun).",
    distinctRegions:
      "Kota Metro tertinggi setiap tahun sekaligus mencatat kenaikan terbesar (+1,13 tahun); Mesuji terendah setiap tahun; Pesisir Barat mencatat kenaikan terkecil (+0,75 tahun).",
    findingMeaning:
      "Meski seluruh daerah membaik, laju peningkatan kesehatan daerah tertinggal kalah cepat dibanding kota sehingga jarak capaian terus menjauh.",
    interpretationLimit:
      "Seri LF SP2020 (var_id=241) merupakan estimasi mortalitas demografis dan tidak boleh dibandingkan langsung dengan seri SP2010 atau diartikan sebagai sebab-akibat medis.",
  },
});

export const SPATIAL_INSIGHT_BY_INDICATOR: Readonly<
  Record<IndicatorId, SpatialIndicatorCue>
> = Object.freeze({
  kemiskinan: {
    indicatorId: "kemiskinan",
    headline: "Konsentrasi Kemiskinan 2025: 4 Kabupaten di Atas 12%",
    patternSummary:
      "Sebaran beban kemiskinan tertinggi terkonsentrasi pada Lampung Utara (K5: 15,78%) serta klaster K4 (Lampung Timur 12,15%, Pesisir Barat 12,13%, Lampung Selatan 12,05%), sementara timur-utara (Mesuji 5,92%) dan dua kota berada di kelas K1.",
    standoutRegions:
      "Tertinggi: Lampung Utara (15,78%) · Terendah: Mesuji (5,92%) · Gap: 9,86 pp",
    cautionNote:
      "Klasifikasi Fisher–Jenks (GVF 0,9815) menampilkan posisi relatif tahun 2025 saja; perubahan 2021–2025 tersedia di panel detail wilayah.",
  },
  rls: {
    indicatorId: "rls",
    headline: "Klaster Perkotaan Pendidikan 2025 Terpisah Tajam (>11 Tahun)",
    patternSummary:
      "Hanya 2 kota (Metro 11,19 tahun & Bandar Lampung 11,11 tahun) menempati kelas K5, sedangkan seluruh 13 kabupaten berada di rentang 7,30–8,76 tahun (K1–K4) dengan Mesuji terendah di timur laut.",
    standoutRegions:
      "Tertinggi: Metro (11,19 Tahun) · Terendah: Mesuji (7,30 Tahun) · Gap: 3,89 Tahun",
    cautionNote:
      "Klasifikasi Fisher–Jenks (GVF 0,9932) mencerminkan dualisme kota–kabupaten (gap 3,89 tahun pada 2021 & kembali 3,89 tahun pada 2025; sempat 3,80 pada 2024) yang juga memicu sensitivitas korelasi IQR pada halaman Analisis Data.",
  },
  uhh: {
    indicatorId: "uhh",
    headline: "Kesenjangan Spasial Kesehatan 2025: Kota Unggul, Pesisir & Timur Lebih Rendah",
    patternSummary:
      "Kota Metro (75,86 tahun, K5) dan Bandar Lampung (75,21 tahun, K4) memimpin, diikuti koridor tengah-selatan (Pringsewu 74,92; Lampung Selatan 74,84), sedangkan Mesuji (74,16) dan Pesisir Barat (74,21) berada di kelas K1.",
    standoutRegions:
      "Tertinggi: Metro (75,86 Tahun) · Terendah: Mesuji (74,16 Tahun) · Gap: 1,70 Tahun",
    cautionNote:
      "Klasifikasi Fisher–Jenks (GVF 0,9753) memakai seri resmi LF SP2020; rentang gap melebar setiap tahun: 1,33 (2021), 1,36 (2022), 1,43 (2023), 1,53 (2024), hingga 1,70 tahun (2025).",
  },
});
