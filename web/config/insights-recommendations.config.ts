/**
 * Verified competition storytelling, insights, and evidence-grounded recommendations
 * for Lampung Insight (AI & Coding Dashboard Challenge 2026:
 * "Data for Better Future: From Data to Insight, From Insight to Solution").
 *
 * GOVERNANCE RULES:
 * - Every numeric figure below comes strictly from validated 225-observation BPS CSV
 *   and reproducible derived analytics (`compute-derived-analytics.mjs`).
 * - Two-layer communication: `plainSummary` (Lapisan 1 — Bahasa Awam) appears before
 *   technical metrics (`dataEvidence`, `limitation` — Lapisan 2 — Detail Teknis).
 * - Zero fabricated policy impact claims, zero causal assertions, zero invented budgets/APBD,
 *   zero composite scores, and zero prescriptive "Pemerintah harus" overclaims.
 */

import type { IndicatorId } from "@/types/data.types";
import type { IndicatorAccent } from "@/types/ui.types";

export interface VerifiedInsightItem {
  readonly id: string;
  readonly tag: string;
  readonly indicatorId: IndicatorId;
  readonly accent: IndicatorAccent;
  readonly title: string;
  readonly plainSummary: string;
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
  readonly plainSummary: string;
  readonly linkedInsightId: string;
  readonly problemFromData: string;
  readonly concreteStep: string;
  readonly targetRegions: readonly string[];
  readonly secondaryTargetTag?: string;
  readonly monitoringIndicator: string;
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
      tag: "Insight 1 · Penduduk Miskin (%)",
      indicatorId: "kemiskinan",
      accent: "poverty",
      title:
        "Penduduk miskin turun di seluruh 15 wilayah, namun beban tertinggi tetap terkonsentrasi di Lampung Utara",
      plainSummary:
        "Secara umum persentase penduduk miskin membaik di semua daerah Lampung, tetapi perbedaan relatif antarwilayah masih terasa lebar.",
      headlineStat: "9,55%",
      headlineUnit: "Rata-rata 2025 (−2,60 pp sejak 2021)",
      dataEvidence:
        "Rata-rata sederhana 15 kabupaten/kota turun dari 12,15% (2021) menjadi 9,55% (2025), dengan penurunan terbesar di Pesawaran (−4,18 pp) dan terkecil di Tulang Bawang Barat (−1,60 pp). Selisih wilayah tertinggi dan terendah menyempit 2,23 poin persentase (12,09 → 9,86 pp), tetapi sebaran perbedaan relatif antarwilayah (koefisien variasi/CV) naik dari 26,19% menjadi 27,89% dan Lampung Utara tetap tertinggi setiap tahun (15,78% pada 2025; 2,67 kali Mesuji 5,92%).",
      meaning:
        "Meski seluruh daerah membaik, kantong kemiskinan tinggi masih bertahan: empat kabupaten (Lampung Utara, Lampung Timur, Pesisir Barat, dan Lampung Selatan) tetap di atas 12% pada 2025.",
      limitation:
        "Angka ini merupakan rata-rata sederhana 15 kab/kota (bukan agregat provinsi berbobot penduduk). CV dihitung oleh SigerScope dari data BPS, bukan rilis resmi BPS, dan bersifat deskriptif—tidak membuktikan efektivitas program tunggal.",
      sourceAndPeriod: "BPS Prov. Lampung · Seri Maret · 2021–2025",
      detailHref: "/kemiskinan/",
    },
    {
      id: "insight-pendidikan",
      tag: "Insight 2 · Rata-rata Lama Sekolah (Tahun)",
      indicatorId: "rls",
      accent: "education",
      title:
        "Gap lama sekolah tertinggi–terendah tetap 3,89 tahun, sementara selisih rata-rata kota dan kabupaten menyempit tipis (3,20 ke 3,01 tahun)",
      plainSummary:
        "Jarak lama sekolah Metro (tertinggi) dan Mesuji (terendah) tercatat 3,89 tahun pada 2021 dan kembali 3,89 tahun pada 2025. Meski begitu, selisih rata-rata 2 kota dan 13 kabupaten turun tipis dari 3,20 menjadi 3,01 tahun seiring sebaran antardaerah sedikit merapat.",
      headlineStat: "3,89 Tahun",
      headlineUnit:
        "Gap maks–min 2021 & 2025 (selisih rata-rata kota–kab: 3,20 → 3,01 thn)",
      dataEvidence:
        "Rata-rata sederhana lama sekolah naik +0,36 tahun (8,18 → 8,54 tahun; kenaikan tertinggi Lampung Timur +0,69 tahun) dan koefisien variasi (CV) turun bertahap dari 13,99% (2021) ke 12,88% (2025). Selisih rata-rata 2 kota (Bandar Lampung & Metro: 10,96 → 11,15 tahun) terhadap 13 kabupaten (7,76 → 8,14 tahun) menyempit tipis dari 3,20 tahun (2021) menjadi 3,01 tahun (2025; perubahan −0,20 tahun). Namun jarak maksimum–minimum tetap 3,89 tahun pada 2021 dan 3,89 tahun pada 2025 (perubahan gap: 0,00 tahun; sempat 3,80 tahun pada 2024; 2025: Metro 11,19 vs Mesuji 7,30 tahun). Jika dua kota yang nilainya jauh di atas kabupaten (Bandar Lampung dan Metro, bertanda nilai ekstrem IQR) dipisahkan, arah hubungan statistik (korelasi Pearson) antara kemiskinan dan lama sekolah berbalik dari −0,2223 menjadi +0,4273.",
      meaning:
        "Bagi pemerataan pendidikan Lampung, kenaikan di sebagian besar kabupaten mulai sedikit mengurangi jarak rata-rata terhadap kota, namun belum mengubah jarak ekstrem antarwilayah. Membaca angka gabungan tanpa memisahkan kota dan kabupaten tetap berisiko menimbulkan tafsir yang keliru.",
      limitation:
        "Rata-rata lama sekolah mengukur akumulasi pendidikan formal penduduk usia 25+ (bukan mutu pembelajaran sekolah tahun berjalan). CV dan selisih rata-rata kota–kabupaten dihitung oleh SigerScope dari data BPS, bukan rilis resmi BPS.",
      sourceAndPeriod: "BPS Prov. Lampung · Metode Baru · 2021–2025",
      detailHref: "/pendidikan/",
    },
    {
      id: "insight-kesehatan",
      tag: "Insight 3 · Umur Harapan Hidup (Tahun)",
      indicatorId: "uhh",
      accent: "health",
      title:
        "Umur harapan hidup membaik di seluruh daerah, tetapi kesenjangan antarwilayah melebar setiap tahun",
      plainSummary:
        "Capaian kesehatan meningkat merata, namun daerah yang sudah lebih tinggi bertambah lebih cepat daripada daerah yang masih rendah.",
      headlineStat: "Gap 1,33 → 1,70 tahun",
      headlineUnit:
        "Jarak maks–min melebar setiap tahun (+0,37 thn pelebaran gap; mean UHH naik +0,90 thn)",
      dataEvidence:
        "Rata-rata sederhana umur harapan hidup meningkat +0,90 tahun dari 73,72 (2021) menjadi 74,62 tahun (2025) di seluruh 15 kabupaten/kota, sementara gap maksimum–minimum melebar setiap tahun (1,33 hingga 1,70 tahun) dan CV naik dari 0,46% ke 0,58%. Pola antarwilayah menunjukkan daerah yang awalnya sudah lebih tinggi justru bertambah lebih cepat (korelasi nilai awal terhadap perubahan bernilai positif kuat: Pearson +0,8533; Spearman +0,9184; n = 15): Kota Metro tumbuh paling cepat (+1,13 tahun ke 75,86), sedangkan Pesisir Barat paling lambat (+0,75 tahun ke 74,21) dan Mesuji bertahan terendah (74,16 tahun).",
      meaning:
        "Jika laju kenaikan di wilayah pesisir dan timur-utara tetap lebih lambat, ketertinggalannya dari wilayah dengan capaian tertinggi berisiko semakin jauh.",
      limitation:
        "Umur harapan hidup (LF SP2020) adalah estimasi mortalitas populasi, bukan prediksi usia individu. CV dan korelasi konvergensi dihitung oleh SigerScope dari data BPS, bukan rilis resmi BPS, dan tidak membuktikan penyebab medis secara kausal.",
      sourceAndPeriod: "BPS Prov. Lampung · LF SP2020 · 2021–2025",
      detailHref: "/kesehatan/",
    },
  ]);

export const ACTION_RECOMMENDATIONS: readonly EvidenceBasedRecommendation[] =
  Object.freeze([
    {
      id: "rec-kemiskinan-spasial",
      priorityLabel: "Pertimbangan 1 · Klaster Kemiskinan >12% & Penurunan Lambat",
      accent: "poverty",
      title:
        "Prioritaskan penelaahan kondisi lokal pada wilayah kemiskinan >12% dan evaluasi wilayah penurunan lambat",
      plainSummary:
        "Fokuskan perhatian pada empat kabupaten dengan tingkat kemiskinan di atas 12%, serta telusuri Tulang Bawang Barat yang mencatat penurunan paling lambat sejak 2021.",
      linkedInsightId: "insight-kemiskinan",
      problemFromData:
        "Empat kabupaten masih bertahan di atas 12% pada 2025 dengan Lampung Utara (15,78%) mencapai 2,67 kali Mesuji (5,92%), sedangkan Tulang Bawang Barat mencatat penurunan paling lambat di provinsi (−1,60 pp dari 8,32% menjadi 6,72%).",
      concreteStep:
        "Opsi untuk dikaji berdasarkan data deskriptif (bukan keputusan resmi): petakan kantong kemiskinan hingga tingkat kecamatan/desa dan tinjau kesesuaian program ekonomi serta perlindungan sosial di empat kabupaten >12%. Selain itu, telusuri penyebab penurunan lambat di Tulang Bawang Barat dibandingkan capaian Pesawaran (−4,18 pp).",
      targetRegions: [
        "Lampung Utara (15,78%)",
        "Lampung Timur (12,15%)",
        "Pesisir Barat (12,13%)",
        "Lampung Selatan (12,05%)",
      ],
      secondaryTargetTag:
        "Penurunan paling lambat (di luar >12%): Tulang Bawang Barat (−1,60 pp; 2025: 6,72%)",
      monitoringIndicator:
        "Persentase Penduduk Miskin (%) tahunan BPS per kabupaten/kota serta laju penurunan tahunan (poin persentase) pada empat kabupaten >12% dan Tulang Bawang Barat.",
      dataBasis:
        "Berdasarkan indikator Penduduk Miskin (%) 2021–2025 dan tipologi median 2025, empat kabupaten tetap di atas 12% (Lampung Utara tertinggi setiap tahun), sementara Tulang Bawang Barat mencatat penurunan paling lambat (−1,60 pp dibanding Pesawaran −4,18 pp).",
      actionDirection:
        "Opsi untuk dikaji berdasarkan data deskriptif (bukan keputusan resmi): memetakan kondisi kemiskinan tingkat kecamatan/desa, meninjau mata pencaharian lokal pada klaster >12%, serta menelaah kendala di Tulang Bawang Barat dan faktor penurunan di Pesawaran.",
      interpretationBoundary:
        "Rujukan awal prioritas wilayah berbasis data deskriptif BPS 2021–2025, bukan keputusan resmi, tidak mengklaim sebab-akibat, dan tidak dapat memprediksi hasil program tanpa evaluasi lapangan.",
      supportingDataNote:
        "Penetapan rencana operasional di lapangan memerlukan data pendukung di luar dataset ini, seperti data kemiskinan tingkat kecamatan/desa, struktur lapangan kerja lokal, dan cakupan perlindungan sosial.",
    },
    {
      id: "rec-pendidikan-kabupaten",
      priorityLabel: "Pertimbangan 2 · Pemerataan Lama Sekolah Kabupaten (<8 Tahun)",
      accent: "education",
      title:
        "Pisahkan pembacaan pendidikan kota vs kabupaten dan fokuskan kajian di 6 kabupaten dengan lama sekolah <8 tahun",
      plainSummary:
        "Evaluasi pendidikan di Lampung sebaiknya memisahkan kondisi perkotaan dan kabupaten agar kebutuhan 6 kabupaten dengan lama sekolah di bawah 8 tahun tidak tertutup angka rata-rata.",
      linkedInsightId: "insight-pendidikan",
      problemFromData:
        "Selisih rata-rata lama sekolah tertinggi–terendah tercatat 3,89 tahun pada 2021 dan kembali 3,89 tahun pada 2025 (Metro 11,19 vs Mesuji 7,30 tahun), serta 6 kabupaten masih berada di bawah 8,00 tahun pada 2025.",
      concreteStep:
        "Opsi untuk dikaji berdasarkan data deskriptif (bukan keputusan resmi): sajikan pemantauan capaian kota dan kabupaten secara terpisah, kaji perluasan program pendidikan kesetaraan orang dewasa (Paket B/C melalui PKBM), serta perkuat pencegahan putus sekolah jenjang SMP/SMA di 6 kabupaten tersebut.",
      targetRegions: [
        "Mesuji (7,30 tahun)",
        "Tanggamus (7,63 tahun)",
        "Tulang Bawang Barat (7,81 tahun)",
        "Tulang Bawang (7,90 tahun)",
        "Way Kanan (7,91 tahun)",
        "Lampung Selatan (7,98 tahun)",
      ],
      monitoringIndicator:
        "Rata-rata Lama Sekolah (RLS Metode Baru, tahun) tahunan per kabupaten/kota, jumlah kabupaten dengan RLS < 8,00 tahun, serta penyempitan jarak rata-rata kabupaten terhadap kota.",
      dataBasis:
        "Berdasarkan indikator Rata-rata Lama Sekolah (tahun) 2021–2025, gap maksimum–minimum tetap 3,89 tahun (perubahan gap: 0,00 tahun), selisih rata-rata 2 kota terhadap 13 kabupaten menyempit tipis dari 3,20 menjadi 3,01 tahun (sebaran relatif/CV 13,99% → 12,88%), belum tampak pola mengejar ketertinggalan yang jelas antarwilayah (korelasi konvergensi: Pearson −0,3533; Spearman −0,1289), dan 6 kabupaten masih berada di bawah 8,00 tahun pada 2025.",
      actionDirection:
        "Opsi untuk dikaji berdasarkan data deskriptif (bukan keputusan resmi): pemantauan pendidikan disajikan terpisah antara kota dan kabupaten, disertai kajian akses pendidikan kesetaraan orang dewasa (Paket B/C) dan kelanjutan jenjang menengah di 6 kabupaten < 8 tahun.",
      interpretationBoundary:
        "Rata-rata lama sekolah mengukur penduduk usia 25+ dan tidak mengukur kualitas pengajaran di kelas; korelasi deskriptif tidak membuktikan efektivitas intervensi tunggal.",
      supportingDataNote:
        "Perancangan langkah teknis memerlukan data pendukung di luar dataset ini, seperti Angka Partisipasi Murni/Kasar (APM/APK) jenjang SMP/SMA, sebaran satuan pendidikan, dan kapasitas layanan pendidikan kesetaraan (PKBM).",
    },
    {
      id: "rec-kesehatan-gap",
      priorityLabel: "Pertimbangan 3 · Penguatan Kesehatan Dasar di Wilayah UHH Rendah & Lambat",
      accent: "health",
      title:
        "Perkuat pemantauan dan layanan kesehatan dasar pada wilayah dengan UHH terendah dan kenaikan paling lambat",
      plainSummary:
        "Wilayah dengan umur harapan hidup terendah dan kenaikan paling lambat perlu dipantau lebih dekat agar jarak capaian kesehatan tidak terus menjauh.",
      linkedInsightId: "insight-kesehatan",
      problemFromData:
        "Meskipun rata-rata UHH naik +0,90 tahun, jarak antarwilayah melebar setiap tahun (1,33 → 1,36 → 1,43 → 1,53 → 1,70 tahun) karena daerah dengan UHH rendah tumbuh lebih lambat (Pesisir Barat +0,75 thn; Mesuji +0,76 thn) dibanding Kota Metro (+1,13 thn).",
      concreteStep:
        "Opsi untuk dikaji berdasarkan data deskriptif (bukan keputusan resmi): penguatan layanan kesehatan dasar (puskesmas, kesehatan ibu-anak, imunisasi dasar, dan sanitasi lingkungan) serta penelusuran hambatan akses rujukan pada wilayah ber-UHH terendah dan kenaikannya paling lambat.",
      targetRegions: [
        "Mesuji (74,16 tahun; +0,76 thn)",
        "Pesisir Barat (74,21 tahun; +0,75 thn)",
        "Lampung Barat (74,24 tahun; +0,77 thn)",
        "Pesawaran (74,30 tahun; +0,80 thn)",
        "Tanggamus (74,39 tahun; +0,88 thn)",
      ],
      monitoringIndicator:
        "Umur Harapan Hidup (UHH LF SP2020, tahun) tahunan per kabupaten/kota, laju kenaikan tahunan di wilayah prioritas, dan penyempitan jarak UHH tertinggi–terendah.",
      dataBasis:
        "Berdasarkan indikator Umur Harapan Hidup (tahun) 2021–2025, gap antarwilayah melebar setiap tahun (1,33 → 1,70 tahun), sebaran relatif (CV) naik (0,46% → 0,58%), dan pola antarwilayah menunjukkan jarak antardaerah cenderung melebar (divergensi deskriptif: Pearson +0,8533; Spearman +0,9184; n = 15).",
      actionDirection:
        "Opsi untuk dikaji berdasarkan data deskriptif (bukan keputusan resmi): meninjau pemerataan layanan kesehatan dasar, kesehatan ibu-anak, dan sanitasi di wilayah dengan capaian terendah dan pertumbuhan paling lambat (Mesuji, Pesisir Barat, Lampung Barat, Pesawaran, Tanggamus).",
      interpretationBoundary:
        "Perbedaan umur harapan hidup agregat bersifat deskriptif berbasis estimasi mortalitas populasi (LF SP2020), bukan keputusan resmi, dan tidak membuktikan penyebab klinis tunggal.",
      supportingDataNote:
        "Analisis kesehatan operasional memerlukan data pendukung di luar dataset ini, seperti angka kematian ibu dan bayi (AKI/AKB), ketersediaan fasilitas puskesmas dan rumah sakit rujukan, serta rasio tenaga kesehatan setempat.",
    },
    {
      id: "rec-tipologi-multidimensi",
      priorityLabel: "Pertimbangan 4 · Prioritas Lintas Dimensi (Tipologi Median 2025)",
      accent: "navy",
      title:
        "Jadikan Pesawaran dan Tanggamus fokus penelaahan lintas indikator pada ketiga dimensi pembangunan",
      plainSummary:
        "Dalam tipologi median 2025, hanya dua wilayah yang menghadapi tantangan di kemiskinan, pendidikan, dan kesehatan sekaligus—yakni Pesawaran dan Tanggamus, dengan catatan beberapa selisih tipis terhadap batas median.",
      linkedInsightId: "insight-kemiskinan",
      problemFromData:
        "Terhadap nilai tengah (median) 15 wilayah tahun 2025 (Kemiskinan 9,59%, RLS 8,17 tahun, UHH 74,54 tahun), hanya Pesawaran dan Tanggamus yang sekaligus berada di atas median kemiskinan dan di bawah median RLS maupun UHH.",
      concreteStep:
        "Opsi untuk dikaji berdasarkan data deskriptif (bukan keputusan resmi): sinkronisasi program pengentasan kemiskinan, pendidikan kesetaraan dewasa (Paket B/C), dan penguatan layanan kesehatan dasar secara terpadu di Pesawaran dan Tanggamus, sambil memantau enam kabupaten dengan tantangan di dua dimensi.",
      targetRegions: [
        "Pesawaran (Miskin 10,93% [+1,34 pp]; RLS 8,01 [−0,16 thn]; UHH 74,30 [−0,24 thn] vs median)",
        "Tanggamus (Miskin 10,10% [+0,51 pp]; RLS 7,63 [−0,54 thn]; UHH 74,39 [−0,15 thn] vs median)",
      ],
      secondaryTargetTag:
        "Pantauan 2 dimensi (6 kabupaten): Lampung Barat, Lampung Selatan, Lampung Utara, Mesuji, Pesisir Barat, Tulang Bawang",
      monitoringIndicator:
        "Perubahan tahunan Kemiskinan (%), RLS (tahun), dan UHH (tahun) secara simultan di Pesawaran dan Tanggamus dibandingkan median provinsi.",
      dataBasis:
        "Dihitung oleh SigerScope dari data BPS 2025 terhadap median 15 kabupaten/kota (Kemiskinan 9,59%, RLS 8,17 tahun, UHH 74,54 tahun): hanya Pesawaran dan Tanggamus memenuhi kriteria tantangan pada ketiga dimensi sekaligus. Namun selisih Pesawaran pada RLS (−0,16 tahun) dan Tanggamus pada UHH (−0,15 tahun) cukup tipis dari median, sementara Lampung Tengah (tepat di median kemiskinan 9,59% dan RLS 8,17 tahun) serta Lampung Timur (tepat di median UHH 74,54 tahun) tidak masuk kategori tantangan pada dimensi tersebut.",
      actionDirection:
        "Opsi untuk dikaji berdasarkan data deskriptif (bukan keputusan resmi): penanganan lintas sektor ekonomi, pendidikan dewasa, dan kesehatan dasar di Pesawaran dan Tanggamus dilihat bersamaan, sambil tetap memantau 6 kabupaten dengan tantangan dua dimensi.",
      interpretationBoundary:
        "Pengelompokan ini hanya gambaran awal berdasarkan nilai tengah (median) 2025—bukan skor gabungan atau keputusan resmi, tidak membuktikan sebab-akibat antarindikator, dan tidak memuat perhitungan anggaran.",
      supportingDataNote:
        "Penetapan intervensi lintas sektor di Pesawaran dan Tanggamus memerlukan data pendukung di luar dataset ini, seperti profil sosial-ekonomi tingkat kecamatan/desa, akses layanan pendidikan kesetaraan dan fasilitas kesehatan primer, serta verifikasi lapangan.",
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
      "Seluruh 15 wilayah menurun antara 2021–2025 dengan perubahan rata-rata −2,60 poin persentase (12,15% → 9,55%) dan penyempitan gap −2,23 pp (12,09 → 9,86 pp), sementara CV relatif naik dari 26,19% menjadi 27,89%.",
    distinctRegions:
      "Lampung Utara bertahan pada beban tertinggi selama 5 tahun berturut-turut (15,78%); Mesuji terendah (5,92%); Pesawaran turun paling tajam (−4,18 pp, naik +3 posisi).",
    findingMeaning:
      "Kemajuan penurunan kemiskinan berlangsung luas, namun klaster beban tinggi (>12% di 4 kabupaten) masih menjadi tantangan pemerataan ekonomi antarwilayah.",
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
      "Seluruh 15 wilayah naik sepanjang 2021–2025 (+0,36 tahun rata-rata, terbesar Lampung Timur +0,69 tahun). Gap lama sekolah tertinggi–terendah tetap 3,89 tahun, sementara selisih rata-rata kota dan kabupaten menyempit tipis (3,20 ke 3,01 tahun) dan CV turun dari 13,99% ke 12,88% (perubahan gap maks–min: 0,00 tahun; sempat 3,80 tahun pada 2024).",
    distinctRegions:
      "Kota Metro (11,19 tahun) dan Bandar Lampung (11,11 tahun) membentuk klaster perkotaan yang jauh di atas 13 kabupaten (6 kabupaten masih di bawah 8,00 tahun pada 2025: Mesuji, Tanggamus, Tulang Bawang Barat, Tulang Bawang, Way Kanan, dan Lampung Selatan).",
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
      "Meski seluruh daerah membaik, laju peningkatan kesehatan daerah yang masih rendah kalah cepat dibanding wilayah kota sehingga jarak capaian terus menjauh.",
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
      "Dengan batas kelas gabungan 2021–2025, beban kemiskinan tertinggi 2025 bertahan pada Lampung Utara (K4: 15,78%, turun dari K5 19,63% pada 2021) dan kelompok K3 (Lampung Timur 12,15%, Pesisir Barat 12,13%, Lampung Selatan 12,05%), sedangkan Mesuji (5,92%) dan dua kota bergeser ke K1.",
    standoutRegions:
      "Tertinggi 2025: Lampung Utara (15,78%) · Terendah: Mesuji (5,92%) · Gap: 9,86 pp",
    cautionNote:
      "Batas kelas Fisher–Jenks (ketepatan pengelompokan GVF 0,9509) dihitung sama dari gabungan data 5 tahun (2021–2025, 75 observasi) agar perubahan warna antartahun dapat dibandingkan; rincian lintas tahun tersedia di panel detail wilayah.",
  },
  rls: {
    indicatorId: "rls",
    headline: "Klaster Perkotaan Pendidikan 2025 Terpisah Tajam (>11 Tahun)",
    patternSummary:
      "Hanya 2 kota (Metro 11,19 tahun & Bandar Lampung 11,11 tahun) selalu menempati kelas K5 sepanjang 2021–2025, sedangkan 13 kabupaten tetap berada di kelas K1–K4 (7,08–8,76 tahun) dengan Mesuji di K1 (7,30 tahun pada 2025).",
    standoutRegions:
      "Tertinggi 2025: Metro (11,19 Tahun) · Terendah: Mesuji (7,30 Tahun) · Gap: 3,89 Tahun",
    cautionNote:
      "Batas kelas Fisher–Jenks gabungan 5 tahun (ketepatan pengelompokan GVF 0,9909) mencerminkan perbedaan kota–kabupaten (gap 3,89 tahun pada 2021 dan 2025; perubahan gap: 0,00 tahun; sempat 3,80 pada 2024) yang juga memengaruhi arah korelasi saat dua kota dipisahkan di Analisis Data.",
  },
  uhh: {
    indicatorId: "uhh",
    headline: "Kesenjangan Spasial Kesehatan 2025: Kota Unggul, Pesisir & Timur Lebih Rendah",
    patternSummary:
      "Menggunakan batas gabungan 2021–2025, Kota Metro (75,86 tahun) dan Bandar Lampung (75,21 tahun) mencapai kelas K5 pada 2025, diikuti Pringsewu (74,92) dan Lampung Selatan (74,84) di K4, sedangkan Mesuji (74,16) dan Pesisir Barat (74,21) bergerak naik dari K1 (2021) ke K3 (2025).",
    standoutRegions:
      "Tertinggi 2025: Metro (75,86 Tahun) · Terendah: Mesuji (74,16 Tahun) · Gap: 1,70 Tahun",
    cautionNote:
      "Batas kelas Fisher–Jenks gabungan 5 tahun (ketepatan pengelompokan GVF 0,9377) memakai seri resmi LF SP2020; rentang gap antartertinggi–terendah melebar setiap tahun: 1,33 (2021), 1,36 (2022), 1,43 (2023), 1,53 (2024), hingga 1,70 tahun (2025).",
  },
});
