import type { Metadata } from "next";
import { Container, Divider, Section } from "@/components/layout";
import { SITE_IDENTITY } from "@/config/site.config";
import {
  Alert,
  AppLink,
  Badge,
  Card,
  StaggerGroup,
  StaggerItem,
} from "@/components/ui";
import {
  CitationCopyBox,
  DataDownloadLinks,
  DataSourceNote,
  IndicatorDefinition,
  PageIntro,
  RelatedIndicators,
  SectionJumpNav,
} from "@/components/pages";
import {
  formatIsoDateId,
  getAllIndicatorProvenance,
  getDataProvenance,
  getGeographicProvenance,
  getKnownLimitations,
  getPublicDownloadCatalog,
  getPublicMetadata,
} from "@/lib/data";
import {
  MAP_INDICATOR_CONFIGS,
  MAP_INDICATOR_ORDER,
} from "@/lib/maps/map-config";
import { buildInteractiveMap2025Data } from "@/lib/maps/map-data";
import { buildPageMetadata } from "@/lib/seo";
import type { IndicatorAccent } from "@/types/ui.types";

export const metadata: Metadata = buildPageMetadata({
  title: "Metodologi, Sumber Data & Unduhan Publik",
  description:
    "Dokumentasi metodologi analisis kesejahteraan masyarakat di 15 kabupaten/kota Provinsi Lampung periode 2021–2025: sumber resmi BPS (var_id 36, 243, 241), Wilkerstat 2025, 8 tahap pemeriksaan data, klasifikasi Fisher–Jenks, dan unduhan publik.",
  pathname: "/metodologi/",
  keywords: [
    "metodologi SigerScope",
    "kesejahteraan masyarakat Lampung",
    "sumber data BPS Lampung",
    "validasi data BPS",
    "klasifikasi Fisher-Jenks",
    "unduh dataset Lampung",
  ],
});

const VALIDATION_GATES_OVERVIEW = [
  {
    gate: "Tahap 1",
    name: "Keaslian Berkas & Sumber",
    description:
      "Memastikan seluruh berkas sumber resmi BPS tersedia, terbaca, dan cocok persis dengan berkas asli tanpa penggantian sumber.",
  },
  {
    gate: "Tahap 2",
    name: "Kerapian Kolom & Format",
    description:
      "Memeriksa 6 kolom baku (kabupaten_kota, tahun, indikator, nilai, satuan, sumber), kelengkapan sel non-kosong, dan ketepatan tipe data.",
  },
  {
    gate: "Tahap 3",
    name: "Kelengkapan Observasi",
    description:
      "Memastikan jumlah tepat 225 observasi yang mencakup 15 kabupaten/kota, 5 tahun (2021–2025), 3 indikator resmi BPS, dan tepat 75 observasi per indikator.",
  },
  {
    gate: "Tahap 4",
    name: "Keunikan & Pencocokan Silang",
    description:
      "Menolak data ganda pada kombinasi (kabupaten_kota, tahun, indikator), memastikan 0 kombinasi hilang, serta mencocokkan nilai dengan berkas pembanding tiap indikator.",
  },
  {
    gate: "Tahap 5",
    name: "Kewajaran Angka & Satuan",
    description:
      "Memastikan seluruh nilai numerik lengkap, persentase kemiskinan berada dalam 0–100%, tahun bilangan bulat tidak melebihi tahun berjalan, dan satuan konsisten per indikator.",
  },
  {
    gate: "Tahap 6",
    name: "Kelengkapan Rujukan BPS",
    description:
      "Memastikan setiap baris memuat referensi sumber BPS (domain 1800 dan var_id resmi), menjaga kesesuaian seri SP2020 pada UHH, serta kelengkapan atribusi publik.",
  },
  {
    gate: "Tahap 7",
    name: "Kecocokan Peta & Wilayah",
    description:
      "Memeriksa 15 batas wilayah Wilkerstat 2025 Periode 1, kesesuaian pencocokan kode 4 digit BPS, 45 kecocokan nilai 2025, dan keterangan batas pemetaan statistik.",
  },
  {
    gate: "Tahap 8",
    name: "Keamanan Aset Unduhan",
    description:
      "Memeriksa kesamaan CSV publik dengan sumber asli, keamanan format spreadsheet, ketiadaan berkas internal atau rahasia pada aset publik, serta konsistensi tampilan situs.",
  },
] as const;

const INDICATOR_EXPLANATIONS: Record<
  "kemiskinan" | "rls" | "uhh",
  { readonly accent: IndicatorAccent; readonly text: string }
> = {
  kemiskinan: {
    accent: "poverty",
    text: "Mengukur proporsi penduduk kabupaten/kota dengan pengeluaran per kapita per bulan di bawah Garis Kemiskinan BPS. Observasi kabupaten/kota mengacu pada seri periode Maret.",
  },
  rls: {
    accent: "education",
    text: "Mengukur rata-rata jumlah tahun pendidikan formal yang diselesaikan penduduk berusia 25 tahun ke atas menggunakan metodologi baru penghitungan IPM BPS.",
  },
  uhh: {
    accent: "health",
    text: "Mengukur perkiraan rata-rata lama hidup sejak lahir pada kondisi mortalitas tahun pengamatan menggunakan metodologi baru Long Form SP2020 (LF SP2020).",
  },
};

const SDG_RELEVANCE_MAPPING = [
  {
    goal: "SDG 1",
    title: "Tanpa Kemiskinan",
    indicator: "Persentase Penduduk Miskin (var_id 36, Seri Maret)",
    role: "Ukuran langsung kemiskinan daerah (BPS)",
    badgeVariant: "primary" as const,
    note: "Mengukur proporsi penduduk di bawah Garis Kemiskinan BPS pada 15 kabupaten/kota; relevan dengan pemantauan kemiskinan daerah, namun tidak mencakup dimensi kemiskinan multidimensi atau seluruh target SDG 1.",
  },
  {
    goal: "SDG 3",
    title: "Kehidupan Sehat dan Sejahtera",
    indicator: "Umur Harapan Hidup Saat Lahir (var_id 241, LF SP2020)",
    role: "Proksi / konteks makro kesehatan",
    badgeVariant: "neutral" as const,
    note: "Menggambarkan capaian derajat kesehatan dan kondisi mortalitas penduduk secara agregat; berperan sebagai konteks makro, bukan indikator resmi tunggal target spesifik SDG 3.",
  },
  {
    goal: "SDG 4",
    title: "Pendidikan Berkualitas",
    indicator: "Rata-rata Lama Sekolah Metode Baru (var_id 243, usia 25+)",
    role: "Proksi / konteks capaian pendidikan",
    badgeVariant: "neutral" as const,
    note: "Menggambarkan akumulasi rata-rata tahun pendidikan formal penduduk dewasa; berperan sebagai proksi capaian pendidikan, bukan indikator resmi mutu pembelajaran atau seluruh target SDG 4.",
  },
  {
    goal: "SDG 10",
    title: "Berkurangnya Kesenjangan",
    indicator:
      "Analisis Kesenjangan Antarwilayah (CV, Gap Maks–Min, Konvergensi & Tipologi 2025)",
    role: "Konteks analitis ketimpangan spasial",
    badgeVariant: "supporting" as const,
    note: "Dihitung secara deskriptif oleh SigerScope dari 3 indikator BPS untuk memetakan disparitas antar kabupaten/kota, bukan indeks Gini maupun indikator resmi SDG 10.",
  },
] as const;

const QUICK_GLOSSARY_TERMS = [
  {
    term: "Penduduk Miskin (%)",
    explanation:
      "Persentase penduduk yang rata-rata pengeluaran per kapitanya berada di bawah Garis Kemiskinan BPS; nilai lebih rendah berarti kondisi lebih baik.",
  },
  {
    term: "RLS (Rata-rata Lama Sekolah)",
    explanation:
      "Rata-rata jumlah tahun pendidikan formal yang telah ditempuh penduduk usia 25 tahun ke atas; nilai lebih tinggi berarti capaian lebih baik.",
  },
  {
    term: "UHH (Umur Harapan Hidup)",
    explanation:
      "Perkiraan rata-rata lama hidup penduduk sejak lahir berdasarkan kondisi kesehatan dan mortalitas wilayah; nilai lebih tinggi berarti kondisi lebih baik.",
  },
  {
    term: "pp (Persentase Poin)",
    explanation:
      "Satuan selisih langsung antara dua angka persen, bukan perbandingan rasio persentase relatif.",
  },
  {
    term: "Koroplet",
    explanation:
      "Peta yang membedakan tingkat nilai antarwilayah menggunakan gradasi warna terang hingga gelap pada masing-masing batas daerah.",
  },
  {
    term: "Wilkerstat",
    explanation:
      "Peta batas wilayah kerja statistik terbitan BPS yang digunakan khusus untuk penyajian data statistik, bukan penegasan hukum batas administrasi.",
  },
  {
    term: "Fisher–Jenks",
    explanation:
      "Metode pengelompokan nilai wilayah ke dalam 5 kelas warna peta berdasarkan kemiripan alami angka agar pola sebaran mudah dibaca.",
  },
  {
    term: "Spearman",
    explanation:
      "Ukuran keterkaitan dua indikator berdasarkan urutan peringkat wilayah (dari −1 hingga +1) yang bersifat deskriptif dan tidak membuktikan sebab-akibat.",
  },
] as const;

const GLOSSARY_TERMS = [
  {
    term: "var_id",
    plainTitle: "Kode Identitas Variabel BPS",
    explanation:
      "Nomor pengenal unik yang digunakan Badan Pusat Statistik (BPS) untuk setiap indikator statistik resmi. Di SigerScope: var_id 36 untuk Penduduk Miskin (%), var_id 243 untuk Rata-rata Lama Sekolah (Metode Baru), dan var_id 241 untuk Umur Harapan Hidup (LF SP2020).",
  },
  {
    term: "Wilkerstat",
    plainTitle: "Wilayah Kerja Statistik BPS",
    explanation:
      "Peta batas administrasi statistik yang diterbitkan BPS untuk keperluan survei dan sensus (di platform ini menggunakan Wilkerstat 2025 Periode 1). Batas ini dipakai khusus untuk penyajian statistik, bukan penegasan hukum batas wilayah resmi.",
  },
  {
    term: "Pemeriksaan Mutu Data",
    plainTitle: "Pemeriksaan Mutu Otomatis Sebelum Publikasi",
    explanation:
      "Delapan lapis pemeriksaan otomatis yang memastikan berkas sumber asli BPS utuh, jumlah observasi tepat 225, tidak ada duplikasi atau nilai rusak, peta cocok dengan data, dan berkas unduhan aman. Jika satu tahap gagal, pembaruan halaman situs otomatis dihentikan.",
  },
  {
    term: "Fisher-Jenks",
    plainTitle: "Pengelompokan Kelas Warna Peta (Natural Breaks)",
    explanation:
      "Metode pengelompokan angka ke dalam 5 kelas peta (K1–K5) berdasarkan kemiripan alami nilai antarwilayah, sehingga wilayah dengan angka berdekatan berada di warna kelas yang sama. Kelas K1–K5 bersifat deskriptif, bukan penilaian kualitas daerah.",
  },
  {
    term: "IQR (Interquartile Range)",
    plainTitle: "Rentang Antarkuartil untuk Mendeteksi Nilai Ekstrem",
    explanation:
      "Selisih antara kuartil ketiga (Q3) dan kuartil pertama (Q1) yang menggambarkan sebaran 50% data di tengah. Aturan 1,5 × IQR digunakan pada uji sensitivitas untuk menandai sementara nilai perkotaan yang jauh lebih tinggi (misalnya RLS Kota Metro & Bandar Lampung) tanpa menghapusnya dari dataset utama.",
  },
  {
    term: "Koefisien variasi (CV)",
    plainTitle: "Ukuran Kesenjangan Relatif Antarwilayah",
    explanation:
      "Perbandingan antara simpangan baku populasi (σ) dan rata-rata dalam bentuk persen (CV = Simpangan Baku / Rata-rata × 100%). Semakin besar CV, semakin lebar variasi relatif antar 15 kabupaten/kota dibandingkan rata-ratanya.",
  },
  {
    term: "Simpangan baku (Standard Deviation)",
    plainTitle: "Ukuran Sebaran Nilai di Sekitar Rata-rata",
    explanation:
      "Angka yang menunjukkan seberapa jauh nilai 15 kabupaten/kota menyebar dari nilai rata-ratanya. SigerScope memakai simpangan baku populasi (pembagi N = 15) karena seluruh 15 kabupaten/kota di Provinsi Lampung tercakup lengkap.",
  },
  {
    term: "Pearson (Korelasi Pearson r)",
    plainTitle: "Ukuran Keterkaitan Linear Dua Indikator",
    explanation:
      "Koefisien antara −1 hingga +1 yang mengukur seberapa erat dua angka bergerak bersama secara garis lurus. Nilai positif berarti cenderung searah, nilai negatif berarti berlawanan arah, dan tidak pernah membuktikan hubungan sebab-akibat.",
  },
  {
    term: "Spearman (Korelasi Spearman ρ)",
    plainTitle: "Ukuran Keterkaitan Berbasis Peringkat",
    explanation:
      "Koefisien antara −1 hingga +1 yang mengukur keterkaitan dua indikator berdasarkan urutan peringkat wilayah (menggunakan rata-rata peringkat jika ada nilai sama). Lebih tahan terhadap nilai ekstrem dibandingkan Pearson.",
  },
  {
    term: "Konvergensi",
    plainTitle: "Pola Mengejar Ketertinggalan Antarwilayah",
    explanation:
      "Pemeriksaan deskriptif apakah wilayah yang posisinya lebih tertinggal pada tahun awal (2021) mencatat perbaikan lebih cepat hingga tahun akhir (2025) dibanding wilayah yang sudah lebih maju. Dengan n = 15 wilayah, hasilnya bersifat deskriptif dan tidak membuktikan sebab-akibat.",
  },
] as const;

export default function MetodologiPage() {
  const metadata = getPublicMetadata();
  const provenance = getDataProvenance();
  const indicatorProvenances = getAllIndicatorProvenance();
  const geoProvenance = getGeographicProvenance();
  const limitations = getKnownLimitations();
  const publicDownloadAssets = getPublicDownloadCatalog();
  const mapClassificationData = buildInteractiveMap2025Data();

  return (
    <>
      <PageIntro
        title="Metodologi & Sumber Data"
        description="Penjelasan terbuka mengenai sumber resmi Badan Pusat Statistik (BPS), definisi indikator, cakupan peta 2021–2025, delapan tahap pemeriksaan data sebelum diterbitkan, metode grafik dan klasifikasi Fisher–Jenks, keterbatasan data, serta akses unduhan publik."
        accent="navy"
        showYearBadge={false}
        heroArtwork={{
          src: "/images/sigerscope-hero-metodologi.webp",
          alt: "Ilustrasi tim peneliti statistik dan surveyor lapangan berdiskusi membaca peta di pendopo terbuka dengan latar perbukitan Provinsi Lampung.",
          layout: "backdrop",
          objectPosition: "object-[right_bottom]",
          mobileObjectPosition: "object-[78%_bottom]",
          mobileBlend: "top-aperture",
        }}
        ctaLink={{ href: "#sumber-data", label: "Pelajari Metodologi" }}
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: "Metodologi" },
        ]}
      />

      <SectionJumpNav
        items={[
          { href: "#sumber-data", label: "Sumber BPS & Sitasi" },
          { href: "#definisi-tiga-indikator", label: "Definisi Indikator" },
          { href: "#pemetaan-sdgs", label: "Pemetaan SDGs" },
          { href: "#cakupan-geografis", label: "Wilkerstat 2025" },
          { href: "#metodologi-validasi", label: "8 Tahap Pemeriksaan" },
          { href: "#mesin-visualisasi", label: "Metodologi Grafik" },
          { href: "#klasifikasi-peta", label: "Klasifikasi Fisher–Jenks" },
          { href: "#analisis-turunan", label: "Analisis Turunan" },
          { href: "#glosarium-istilah", label: "Glosarium" },
          { href: "#keterbatasan-data", label: "Keterbatasan Data" },
          { href: "#unduhan-publik", label: "Unduhan Publik" },
          { href: "#ai-disclosure", label: "AI Disclosure" },
          { href: "#tim-pengembang", label: "Tim" },
        ]}
      />

      <Container>
        {/* Data Source */}
        <Section
          id="sumber-data"
          kicker="01 · Tata Kelola & Sitasi"
          title="Sumber Data Resmi"
          description="Seluruh data statistik dan geometri dasar bersumber dari Badan Pusat Statistik (BPS) dan disajikan secara independen oleh SigerScope."
          spacing="md"
          animate={false}
        >
          <Card padding="lg" className="relative overflow-hidden">
            <div aria-hidden="true" className="li-editorial-rule absolute inset-x-0 top-0" />
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Badge variant="success">
                Status Data: Lengkap &amp; Konsisten
              </Badge>
              <Badge variant="primary">
                Subtema: {SITE_IDENTITY.competitionSubtheme}
              </Badge>
              <Badge variant="gold" className="font-mono">
                Tanggal Ekstraksi Sumber:{" "}
                {formatIsoDateId(provenance.extractionDate)}
              </Badge>
              <Badge variant="primary" className="font-mono">
                {metadata.totalObservations} Observasi · {metadata.regionCount}{" "}
                Kab/Kota
              </Badge>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-xl border border-li-border bg-li-surface-muted px-3.5 py-2.5">
                <dt className="font-mono text-[10.5px] font-semibold uppercase tracking-wide text-li-secondary">
                  Volume Resmi BPS
                </dt>
                <dd className="mt-0.5 font-heading text-base font-extrabold text-li-navy tabular-nums">
                  {metadata.totalObservations} Observasi
                </dd>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted px-3.5 py-2.5">
                <dt className="font-mono text-[10.5px] font-semibold uppercase tracking-wide text-li-secondary">
                  Cakupan Geografis
                </dt>
                <dd className="mt-0.5 font-heading text-base font-extrabold text-li-navy tabular-nums">
                  15 Kab/Kota · 5 Tahun
                </dd>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted px-3.5 py-2.5">
                <dt className="font-mono text-[10.5px] font-semibold uppercase tracking-wide text-li-secondary">
                  Penjaminan Mutu
                </dt>
                <dd className="mt-0.5 font-heading text-base font-extrabold text-li-navy tabular-nums">
                  8 Tahap Fail-Closed
                </dd>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted px-3.5 py-2.5">
                <dt className="font-mono text-[10.5px] font-semibold uppercase tracking-wide text-li-secondary">
                  Prinsip Analisis
                </dt>
                <dd className="mt-0.5 font-heading text-base font-extrabold text-li-navy">
                  Deskriptif Tanpa Skor Gabungan
                </dd>
              </div>
            </dl>

            <p className="mt-4 max-w-prose li-body text-li-text">
              {metadata.platformIdentity.nonAffiliationNotice}{" "}
              {provenance.sourceAttribution}
            </p>

            <div className="mt-5 rounded-xl border border-li-border bg-li-surface-muted/85 p-4 sm:p-5">
              <h3 className="li-h4">
                Tentang Dimensi Analisis (Subtema: {SITE_IDENTITY.competitionSubtheme})
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-li-text">
                Dalam kerangka subtema{" "}
                <strong className="font-semibold text-li-navy">
                  {SITE_IDENTITY.competitionSubtheme}
                </strong>
                , dashboard SigerScope menyajikan gambaran kesejahteraan masyarakat
                melalui tiga dimensi, yaitu kemiskinan, pendidikan, dan kesehatan, di
                15 kabupaten/kota Provinsi Lampung selama periode 2021–2025.
                Ringkasan ini disusun untuk memperlihatkan perbedaan kondisi dan
                kesenjangan antardaerah sebagai rujukan awal dari data BPS,
                bukan keputusan resmi.
              </p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-li-secondary sm:text-sm">
                <li>
                  <strong className="font-semibold text-li-navy">
                    Kemiskinan (Persentase Penduduk Miskin):
                  </strong>{" "}
                  menggambarkan dimensi kesejahteraan ekonomi penduduk di
                  tingkat kabupaten/kota.
                </li>
                <li>
                  <strong className="font-semibold text-li-navy">
                    Pendidikan (Rata-rata Lama Sekolah / RLS):
                  </strong>{" "}
                  menggambarkan capaian pendidikan penduduk.
                </li>
                <li>
                  <strong className="font-semibold text-li-navy">
                    Kesehatan (Umur Harapan Hidup / UHH):
                  </strong>{" "}
                  menggambarkan dimensi kesehatan dan kualitas hidup masyarakat.
                </li>
              </ul>
            </div>

            <h3 className="mt-6 li-h4">Rujukan Resmi BPS (Tabel, URL &amp; Periode Rilis)</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {indicatorProvenances.map((ind) => {
                const releaseLabel =
                  ind.indicatorId === "kemiskinan"
                    ? "Periode Referensi/Rilis: Seri Maret tahunan (2021–2025) · Ekstraksi Web API: 25 November 2026"
                    : ind.indicatorId === "rls"
                      ? "Periode Referensi/Rilis: Tahunan Metode Baru (2021–2025) · Ekstraksi Web API: 25 November 2026"
                      : "Periode Referensi/Rilis: Tahunan LF SP2020 (2021–2025) · Publikasi IPM Lampung 2025 rilis 24 April 2026 · Ekstraksi: 25 November 2026";
                return (
                  <li
                    key={ind.indicatorId}
                    className="rounded-xl border border-li-border bg-li-surface-muted/75 px-4 py-3.5"
                  >
                    <p className="font-semibold text-li-navy">
                      {ind.officialName} (domain {ind.domainId}, var_id=
                      {ind.variableId})
                    </p>
                    <p className="mt-0.5 text-xs text-li-secondary">
                      Judul Tabel/Publikasi BPS: {ind.source.officialTableName} ·{" "}
                      {ind.crossCheckSummary}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-li-navy">
                      {releaseLabel}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs">
                      <AppLink href={ind.source.officialComparisonUrl} external>
                        Tautan Tabel/Publikasi Resmi BPS
                      </AppLink>
                      <AppLink href={ind.source.documentationUrl} external>
                        Dokumentasi BPS Web API
                      </AppLink>
                      <a
                        href="#unduhan-publik"
                        className="font-semibold text-li-blue-text hover:text-li-navy hover:underline"
                      >
                        Unduh Dataset CSV →
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>

          <div className="mt-5">
            <CitationCopyBox
              datasetVersion={metadata.datasetVersion}
              extractionDate={formatIsoDateId(provenance.extractionDate)}
            />
          </div>
        </Section>

        {/* Three Indicator Definitions */}
        <Section
          id="definisi-tiga-indikator"
          kicker="02 · Spesifikasi Indikator"
          title="Definisi Tiga Indikator Resmi BPS"
          description="Setiap indikator mempertahankan nama resmi, ID variabel BPS, satuan baku, dan metodologi aslinya tanpa pencampuran seri yang tidak kompatibel."
          spacing="sm"
        >
          <div className="space-y-4">
            {indicatorProvenances.map((ind) => {
              const cfg = INDICATOR_EXPLANATIONS[ind.indicatorId];
              return (
                <IndicatorDefinition
                  key={ind.indicatorId}
                  indicatorId={ind.indicatorId}
                  accent={cfg.accent}
                  plainLanguageExplanation={cfg.text}
                />
              );
            })}
          </div>
        </Section>

        {/* SDGs / TPB Contextual Mapping */}
        <Section
          id="pemetaan-sdgs"
          kicker="03 · Konteks Pembangunan Global"
          title="Relevansi & Pemetaan SDGs / TPB (Konteks Analisis)"
          description="Keterkaitan tematik antara indikator resmi BPS serta analisis kesenjangan SigerScope terhadap Tujuan Pembangunan Berkelanjutan (SDGs/TPB), dengan pembedaan jelas antara pengukuran langsung dan proksi/konteks analisis."
          spacing="sm"
        >
          <Card accent="navy" padding="lg" className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {SDG_RELEVANCE_MAPPING.map((item) => (
                <div
                  key={item.goal}
                  className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={item.badgeVariant}>{item.goal}</Badge>
                      <h3 className="font-heading text-sm font-bold text-li-navy">
                        {item.title}
                      </h3>
                    </div>
                    <span className="text-[11px] font-semibold text-li-blue-text">
                      {item.role}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-li-navy">
                    {item.indicator}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-li-secondary">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
            <Alert
              variant="info"
              title="Batasan Klaim Pemetaan SDGs / TPB"
            >
              Pemetaan ini disusun sebagai konteks analitis agar pembaca dan
              pengambil kebijakan dapat menghubungkan data daerah BPS dengan
              kerangka pembangunan berkelanjutan. SigerScope{" "}
              <strong>tidak mengklaim</strong> bahwa indikator dan metrik
              turunan di atas merupakan daftar resmi indikator metadata
              SDGs/TPB secara menyeluruh, dan{" "}
              <strong>tidak mengukur keseluruhan target SDGs</strong>.
            </Alert>
          </Card>
        </Section>

        <Divider />

        {/* Geographic Scope */}
        <Section
          id="cakupan-geografis"
          kicker="04 · Peta Wilkerstat 2025"
          title="Cakupan Geografis & Batas Wilkerstat 2025"
          spacing="md"
        >
          <Card accent="navy" padding="lg">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-li-border bg-li-surface-muted p-3.5">
                <dt className="font-mono text-[11px] font-semibold uppercase tracking-wide text-li-secondary">
                  Wilayah Studi
                </dt>
                <dd className="mt-1 text-sm font-semibold text-li-navy">
                  {metadata.studyArea}
                </dd>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted p-3.5">
                <dt className="font-mono text-[11px] font-semibold uppercase tracking-wide text-li-secondary">
                  Cakupan Administratif
                </dt>
                <dd className="mt-1 text-sm font-semibold text-li-navy">
                  {metadata.geographicCoverage}
                </dd>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted p-3.5">
                <dt className="font-mono text-[11px] font-semibold uppercase tracking-wide text-li-secondary">
                  Aset Batas Geografis
                </dt>
                <dd className="mt-1 text-sm font-semibold text-li-navy">
                  BPS Wilkerstat {geoProvenance.period} ({geoProvenance.crs})
                </dd>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted p-3.5">
                <dt className="font-mono text-[11px] font-semibold uppercase tracking-wide text-li-secondary">
                  Aturan Penggabungan
                </dt>
                <dd className="mt-1 text-sm font-semibold text-li-navy">
                  Pencocokan kode 4 digit BPS (1801–1872)
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-sm leading-relaxed text-li-text">
              {geoProvenance.crosswalkRule} Sumber referensi resmi:{" "}
              <AppLink href={geoProvenance.sourceUrl} external>
                Peta Wilkerstat BPS RI
              </AppLink>
              .
            </p>
            <div className="mt-4">
              <Alert
                variant="warning"
                title="Batasan Hukum Batas Geografis"
              >
                {geoProvenance.legalBoundaryDisclaimer}
              </Alert>
            </div>
          </Card>
        </Section>

        {/* Eight Validation Stages */}
        <Section
          id="metodologi-validasi"
          kicker="05 · Gerbang Mutu Fail-Closed"
          title="Pemeriksaan Mutu Data: Delapan Tahap Sebelum Publikasi"
          description="Sebelum halaman situs diterbitkan, delapan tahap pemeriksaan otomatis mengecek keutuhan seluruh data. Kegagalan pada satu tahap langsung menghentikan penerbitan situs."
          spacing="md"
          animate={false}
          animateHeader
        >
          <StaggerGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {VALIDATION_GATES_OVERVIEW.map((item, idx) => (
              <StaggerItem key={item.gate} index={idx} stepMs={95}>
                <Card variant="default" padding="md" className="relative h-full overflow-hidden">
                  <div aria-hidden="true" className="li-editorial-rule absolute inset-x-0 top-0 opacity-85" />
                  <div className="flex items-center gap-2.5 pt-0.5">
                    <span className="inline-flex h-6 min-w-7 shrink-0 items-center justify-center rounded-md border border-li-gold-border bg-li-gold-soft px-1.5 font-mono text-[11px] font-bold text-li-navy tabular-nums">
                      {`0${idx + 1}`}
                    </span>
                    <Badge
                      variant="primary"
                      className="shrink-0 whitespace-nowrap font-mono"
                    >
                      {item.gate}
                    </Badge>
                    <h3 className="li-h4">{item.name}</h3>
                  </div>
                  <p className="mt-2.5 li-body-sm text-li-secondary">
                    {item.description}
                  </p>
                </Card>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Section>

        {/* Visualization Engine */}
        <Section
          id="mesin-visualisasi"
          kicker="06 · Metodologi Grafik"
          title="Metodologi Penyajian Grafik Statistik"
          description="Seluruh grafik pada halaman Kemiskinan, Pendidikan, Kesehatan, dan Analisis Data disajikan interaktif dan dilengkapi tabel angka."
          spacing="sm"
        >
          <Card accent="navy" padding="lg">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">Grafik Interaktif</Badge>
              <Badge variant="neutral">Sumber Data: Data Resmi BPS</Badge>
              <Badge variant="success">Alternatif Tabel Aksesibel</Badge>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
              <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4 text-sm leading-relaxed text-li-text">
                <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                  Keterlacakan Sumber Tunggal
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-li-secondary sm:text-sm">
                  Seluruh seri titik, garis, batang, dan diagram pencar disusun langsung dari 225 observasi data resmi BPS. Perhitungan tampilan pada komponen visualisasi bersifat eksplorasi deskriptif dan bukan rilis statistik resmi tambahan dari BPS.
                </p>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4 text-sm leading-relaxed text-li-text">
                <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                  Definisi Agregasi Grafik Tren
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-li-secondary sm:text-sm">
                  Garis tren tahunan menampilkan <em>rata-rata aritmetika sederhana</em> atas 15 kabupaten/kota (bukan angka agregat resmi tingkat provinsi yang berbobot penduduk).
                </p>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4 text-sm leading-relaxed text-li-text">
                <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                  Integritas Skala Sumbu
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-li-secondary sm:text-sm">
                  Grafik batang horizontal Kemiskinan dan RLS menggunakan sumbu dasar nol; grafik perbandingan UHH LF SP2020 menggunakan <em>Cleveland Dot Plot</em> dengan pengungkapan skala kontekstual yang eksplisit agar rentang sempit (73,40–75,86 tahun) terbaca tanpa distorsi panjang batang.
                </p>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4 text-sm leading-relaxed text-li-text">
                <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                  Korelasi &amp; Uji Sensitivitas
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-li-secondary sm:text-sm">
                  Diagram pencar menampilkan 75 observasi wilayah-tahun tanpa garis regresi dan tidak menyimpulkan sebab-akibat. Uji sensitivitas IQR menandai sementara 10 observasi RLS perkotaan (Bandar Lampung &amp; Metro 2021–2025) tanpa menghapus atau mengubah dataset utama.
                </p>
              </div>
            </div>
          </Card>
        </Section>

        {/* Choropleth Map & Fisher-Jenks Methodology */}
        <Section
          id="klasifikasi-peta"
          kicker="07 · Klasifikasi Koroplet"
          title="Metodologi Pemetaan Koroplet & Klasifikasi Fisher–Jenks (5 Kelas)"
          description="Penjelasan transparan tentang cara pengelompokan warna pada halaman Peta Interaktif periode 2021–2025 agar pembaca dapat menafsirkan kelas K1–K5 secara tepat dan objektif."
          spacing="sm"
        >
          <Card accent="navy" padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="gold" className="font-mono">Fisher–Jenks Natural Breaks (k = 5)</Badge>
              <Badge variant="neutral" className="font-mono">Batas Gabungan: 2021–2025 (75 obs.)</Badge>
              <Badge variant="neutral">Peta Offline · Tanpa Peta Latar Eksternal</Badge>
            </div>

            <div className="space-y-3.5 text-sm leading-relaxed text-li-text">
              <p>
                Pada halaman{" "}
                <AppLink href="/peta-interaktif/">Peta Interaktif</AppLink>,
                nilai 15 kabupaten/kota Provinsi Lampung pada tahun terpilih
                (2021–2025) dikelompokkan menggunakan metode{" "}
                <strong className="text-li-navy">
                  Fisher–Jenks (<em>Natural Breaks</em>)
                </strong>{" "}
                ke dalam <strong>5 kelas berurutan (K1 hingga K5)</strong>{" "}
                dengan batas kelas yang dihitung sama dari gabungan data 5 tahun
                (75 observasi per indikator) agar perubahan warna antartahun
                dapat dibandingkan langsung.
              </p>
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4">
                  <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                    Pengelompokan Berdasarkan Kemiripan Nilai
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-li-secondary sm:text-sm">
                    Metode Fisher–Jenks membagi data ke dalam beberapa kelompok berdasarkan kemiripan nilai aktual antarwilayah, bukan membagi rentang secara kaku dengan lebar sama.
                  </p>
                </div>
                <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4">
                  <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                    Meminimalkan Variasi di Dalam Kelompok
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-li-secondary sm:text-sm">
                    Batas antar-kelas dipilih untuk meminimalkan variasi nilai di dalam setiap kelompok sekaligus memaksimalkan perbedaan antar kelompok. Kecocokan pengelompokan ini diukur dengan <em>Goodness of Variance Fit</em> (GVF, skala 0–1; semakin mendekati 1 berarti nilai di dalam setiap kelas semakin seragam).
                  </p>
                </div>
                <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4">
                  <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                    Fungsi Kelas K1–K5
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-li-secondary sm:text-sm">
                    Kelas <strong>K1</strong> menunjukkan kelompok dengan rentang angka terendah, bergerak berurutan hingga <strong>K5</strong> untuk kelompok dengan rentang angka tertinggi pada indikator yang sedang aktif. Gradasi warna berurutan memudahkan pembaca melihat pola sebaran spasial tanpa menghilangkan nilai asli setiap wilayah.
                  </p>
                </div>
                <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4">
                  <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                    Batas Kelas Menyesuaikan Distribusi &amp; Indikator
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-li-secondary sm:text-sm">
                    Rentang angka pada K1–K5 tidak bersifat tetap; batas setiap kelas berbeda mengikuti distribusi aktual dan indikator yang dipilih. Sebagai ilustrasi pada data 2025, pada indikator <strong>RLS</strong> dua kota (Bandar Lampung 11,11 Tahun dan Metro 11,19 Tahun) mengelompok terpisah di K5 karena jauh di atas 13 kabupaten (7,30–8,76 Tahun), sedangkan pada <strong>Kemiskinan</strong> batas kelas mengikuti sebaran 5,92%–15,78% sehingga hanya Lampung Utara (15,78%) menempati K5.
                  </p>
                </div>
              </div>
            </div>

            <div
              role="region"
              aria-label="Tabel batas kelas Fisher-Jenks k=5 gabungan 5 tahun (2021-2025)"
              tabIndex={0}
              className="overflow-x-auto rounded-xl border border-li-border"
            >
              <table className="w-full min-w-176 border-collapse text-left text-xs">
                <caption className="border-b border-li-border bg-li-surface-muted px-4 py-3 text-left font-semibold text-li-navy">
                  Ringkasan Batas Kelas Fisher–Jenks Gabungan 5 Tahun (2021–2025, 75 Observasi per Indikator; Contoh Jumlah Wilayah Tahun 2025)
                </caption>
                <thead>
                  <tr className="border-b border-li-border bg-li-surface-muted text-li-navy">
                    <th scope="col" className="px-3.5 py-2.5">
                      Indikator (2021–2025)
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right">
                      GVF
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      K1
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      K2
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      K3
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      K4
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      K5
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-li-border-soft bg-li-surface">
                  {MAP_INDICATOR_ORDER.map((indId) => {
                    const cfg = MAP_INDICATOR_CONFIGS[indId];
                    const counts =
                      mapClassificationData.indicatorSummaries[indId]
                        .classCounts;
                    return (
                      <tr key={indId} className="align-top">
                        <th
                          scope="row"
                          className="whitespace-nowrap px-3.5 py-3 font-semibold text-li-navy"
                        >
                          {cfg.shortLabel}
                        </th>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-li-navy tabular-nums">
                          {cfg.gvf}
                        </td>
                        {cfg.classes.map((cls) => (
                          <td
                            key={cls.id}
                            className="whitespace-nowrap px-3 py-3 text-li-text tabular-nums"
                          >
                            <div className="flex items-center gap-1.5">
                              <span
                                aria-hidden="true"
                                className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs border border-black/15"
                                style={{ backgroundColor: cls.fillHex }}
                              />
                              <span className="font-medium text-li-navy">
                                {cls.rangeLabel}
                              </span>
                            </div>
                            <span className="mt-0.5 block text-[11px] text-li-secondary">
                              {counts[cls.id]} wilayah (2025)
                            </span>
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Alert
              variant="warning"
              title="Batas Interpretasi Klasifikasi Peta (Bukan Peringkat Kualitas & Bukan Sebab-Akibat)"
            >
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed">
                <li>
                  <strong>Bukan Peringkat Kualitas atau Penilaian Normatif:</strong>{" "}
                  Label K1–K5 semata-mata menunjukkan kelompok besaran nilai
                  secara deskriptif, bukan nilai mutu, peringkat kinerja
                  pemerintah daerah, maupun penilaian &ldquo;baik&rdquo; atau
                  &ldquo;buruk&rdquo;. Perhatikan pula arah indikator: pada
                  Kemiskinan, K5 berarti persentase penduduk miskin paling
                  tinggi, sedangkan pada RLS dan UHH, K5 berarti capaian tahun
                  paling tinggi.
                </li>
                <li>
                  <strong>Tidak Menyimpulkan Hubungan Sebab-Akibat:</strong>{" "}
                  Kemiripan warna atau kedekatan lokasi antarkabupaten/kota pada
                  peta interaktif bersifat deskriptif dan tidak membuktikan penyebab
                  kondisi sosial-ekonomi maupun dampak kebijakan tertentu.
                </li>
              </ul>
            </Alert>
          </Card>
        </Section>

        {/* Derived Analytics Methodology */}
        <Section
          id="analisis-turunan"
          kicker="08 · Rumus & Spesifikasi Turunan"
          title="Metodologi Analisis Turunan SigerScope (Kesenjangan, Konvergensi & Tipologi)"
          description="Seluruh perhitungan analitik tambahan dihitung langsung dari 225 observasi data resmi BPS dan disimpan terpisah dari CSV sumber asli BPS."
          spacing="sm"
        >
          <Card accent="navy" padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" className="font-mono">Simpangan Baku Populasi (N = 15)</Badge>
              <Badge variant="supporting" className="font-mono">Konvergensi Deskriptif (n = 15)</Badge>
              <Badge variant="warning">Bukan Rilis Resmi BPS</Badge>
            </div>
            <p className="text-xs font-semibold text-li-navy">
              Dihitung oleh SigerScope dari data BPS, bukan rilis resmi BPS.
            </p>
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4 text-xs leading-relaxed text-li-secondary sm:text-sm">
                <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                  Kesenjangan Antarwilayah (CV &amp; Gap 2021–2025)
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <code className="rounded border border-li-border bg-li-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-li-navy">
                    σ = √(Σ(xᵢ − μ)² / 15)
                  </code>
                  <code className="rounded border border-li-border bg-li-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-li-navy">
                    CV = (σ / μ) × 100%
                  </code>
                </div>
                <p className="mt-2">
                  Rata-rata aritmetika sederhana 15 wilayah, simpangan baku populasi{" "}
                  <code>σ = √(Σ(xᵢ − μ)² / 15)</code> (konsisten dengan{" "}
                  <code>annual_summary.csv</code>), koefisien variasi{" "}
                  <code>CV = (σ / μ) × 100%</code>, serta rentang maksimum–minimum{" "}
                  (<code>Maks − Min</code>) untuk setiap indikator per tahun.
                </p>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4 text-xs leading-relaxed text-li-secondary sm:text-sm">
                <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                  Konvergensi Deskriptif (2021 vs 2025 − 2021, n = 15)
                </h3>
                <div className="mt-2">
                  <code className="rounded border border-li-border bg-li-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-li-navy">
                    Δ = Nilai 2025 − Nilai 2021
                  </code>
                </div>
                <p className="mt-2">
                  Menghitung korelasi Pearson <em>r</em> dan Spearman <em>ρ</em>{" "}
                  (dengan <em>fractional midranks</em> untuk nilai sama) antara nilai
                  awal 2021 dan perubahan absolut <code>Nilai 2025 − Nilai 2021</code>{" "}
                  pada 15 kabupaten/kota. Tidak menggunakan garis regresi maupun klaim
                  sebab-akibat.
                </p>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4 text-xs leading-relaxed text-li-secondary sm:text-sm">
                <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                  Penanganan Nilai Kembar pada Korelasi Spearman
                </h3>
                <p className="mt-2">
                  Seluruh koefisien korelasi Spearman (<em>pooled</em> n = 75,
                  tahunan n = 15, perubahan 2021–2025 n = 15, konvergensi n = 15,
                  serta uji sensitivitas IQR) dihitung dengan{" "}
                  <strong>peringkat rata-rata pecahan (<em>fractional average ranks / midranks</em>)</strong>{" "}
                  setelah pengurangan desimal eksak berbasis 10, lalu menerapkan
                  rumus korelasi Pearson atas vektor peringkat. Pengurangan desimal
                  eksak menjaga nilai kembar asli (misalnya kenaikan RLS +0,29 dan
                  +0,22 tahun serta kenaikan UHH +0,88 tahun pada 2021–2025) agar
                  tidak terpecah oleh artefak pembulatan biner IEEE-754.
                </p>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted/85 p-4 text-xs leading-relaxed text-li-secondary sm:text-sm">
                <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-li-navy">
                  Tipologi Wilayah 2025 Berbasis Median
                </h3>
                <div className="mt-2">
                  <code className="rounded border border-li-border bg-li-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-li-navy">
                    Median 2025: 9,59% · 8,17 th · 74,54 th
                  </code>
                </div>
                <p className="mt-2">
                  Membandingkan nilai 2025 setiap kabupaten/kota terhadap median 15
                  wilayah tahun 2025 (Kemiskinan 9,59%, RLS 8,17 tahun, UHH 74,54
                  tahun) dengan kriteria ketat: Kemiskinan &gt; median, RLS &lt;
                  median, dan UHH &lt; median. Tipologi ini bersifat indikatif dan
                  bergantung pada batas median; wilayah yang tepat berada pada
                  nilai median (Lampung Tengah dan Lampung Timur) tidak masuk
                  kriteria tantangan pada dimensi tersebut. Tidak ada penggabungan
                  skor komposit.
                </p>
              </div>
            </div>
          </Card>
        </Section>

        {/* Glossary of Statistical & Methodological Terms (Tugas 3) */}
        <Section
          id="glosarium-istilah"
          kicker="09 · Glosarium Teknis"
          title="Glosarium Istilah Statistik & Metodologi"
          description="Penjelasan bahasa awam untuk istilah teknis yang muncul pada halaman Metodologi, Peta Interaktif, dan Analisis Data."
          spacing="md"
          animate={false}
        >
          <details
            open
            className="mb-5 rounded-2xl border border-li-border border-l-4 border-l-li-gold bg-li-surface shadow-li-1"
          >
            <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-3 font-heading text-sm font-bold text-li-navy select-none transition-colors hover:bg-li-surface-muted sm:px-5">
              <span>Glosarium Singkat — 8 Istilah Utama (Satu Kalimat per Istilah)</span>
              <span aria-hidden="true" className="text-xs font-semibold text-li-secondary">
                ▾
              </span>
            </summary>
            <dl className="divide-y divide-li-border-soft border-t border-li-border-soft px-4 py-2 sm:px-5">
              {QUICK_GLOSSARY_TERMS.map((item) => (
                <div
                  key={item.term}
                  className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                >
                  <dt className="font-heading text-xs font-bold text-li-navy sm:col-span-4 sm:text-sm">
                    {item.term}
                  </dt>
                  <dd className="text-xs leading-relaxed text-li-text sm:col-span-8 sm:text-sm">
                    {item.explanation}
                  </dd>
                </div>
              ))}
            </dl>
          </details>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {GLOSSARY_TERMS.map((item) => (
              <Card key={item.term} padding="md" className="h-full">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-heading text-sm font-bold text-li-navy">
                    {item.term}
                  </h3>
                  <span className="text-[11px] font-semibold text-li-blue-text">
                    {item.plainTitle}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-li-secondary">
                  {item.explanation}
                </p>
              </Card>
            ))}
          </div>
        </Section>

        {/* Known Limitations */}
        <Section
          id="keterbatasan-data"
          kicker="10 · Batasan & Kebijakan Pembaruan"
          title="Keterbatasan Data & Kebijakan Pembaruan"
          spacing="sm"
        >
          <Alert
            variant="warning"
            title="Hal yang Perlu Diperhatikan Sebelum Menafsirkan Data"
          >
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
              {limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
              <li>
                Aset batas geografis historis untuk tahun 2021–2024 tidak
                tersedia pada cakupan rilis saat ini; peta spasial dikunci pada
                tahun referensi 2025.
              </li>
              <li>
                Seluruh analisis tren, kesenjangan, dan korelasi bersifat
                deskriptif serta tidak membuktikan hubungan sebab-akibat.
              </li>
              <li>{metadata.updatePolicyNotice}</li>
            </ul>
          </Alert>
        </Section>

        <Divider />

        {/* Public Downloads */}
        <Section
          id="unduhan-publik"
          kicker="11 · Akses Berkas CSV & JSON"
          title="Unduhan Data & Dokumentasi Publik"
          description="Seluruh berkas sumber resmi BPS di bawah telah diperiksa kelengkapan serta keamanannya (Tahap 8), dan disajikan terpisah dari data turunan hasil perhitungan SigerScope."
          spacing="md"
        >
          <DataDownloadLinks includeDerived />

          <details className="mt-5 rounded-2xl border border-li-border bg-li-surface shadow-li-1">
            <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-3 font-heading text-xs font-bold text-li-navy select-none transition-colors hover:bg-li-surface-muted sm:px-5 sm:text-sm">
              <span>Kode verifikasi berkas (SHA-256)</span>
              <span aria-hidden="true" className="text-xs font-semibold text-li-secondary">
                ▾
              </span>
            </summary>
            <div className="space-y-3 border-t border-li-border-soft px-4 py-3.5 sm:px-5">
              <p className="text-xs leading-relaxed text-li-secondary">
                Kode unik ini digunakan untuk memastikan berkas yang Anda unduh
                sama persis dengan berkas sumber dan tidak rusak atau berubah
                saat pengunduhan.
              </p>
              <ul className="divide-y divide-li-border-soft text-xs">
                {publicDownloadAssets
                  .filter((asset) => Boolean(asset.sha256))
                  .map((asset) => (
                    <li key={asset.id} className="py-2">
                      <p className="font-semibold text-li-navy">
                        {asset.title}{" "}
                        <span className="font-normal text-li-secondary">
                          ({asset.publicPath})
                        </span>
                      </p>
                      <code className="mt-0.5 block break-all text-[11px] text-li-secondary">
                        {asset.sha256}
                      </code>
                    </li>
                  ))}
              </ul>
            </div>
          </details>
        </Section>

        <Divider />

        {/* AI Assistance Disclosure */}
        <Section
          id="ai-disclosure"
          kicker="12 · Transparansi Pengembangan"
          title="AI Assistance Disclosure"
          description="Sesuai prinsip integritas kompetisi, SigerScope mendokumentasikan secara terbuka pemanfaatan alat AI selama pengembangan maupun di dalam fitur Tanya AI."
          spacing="sm"
        >
          <Card padding="lg" className="space-y-4">
            <div
              role="region"
              aria-label="Tabel keterbukaan penggunaan alat AI"
              tabIndex={0}
              className="overflow-x-auto rounded-xl border border-li-border"
            >
              <table className="w-full min-w-160 border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-li-border bg-li-surface-muted text-xs font-semibold text-li-navy">
                    <th scope="col" className="px-4 py-3">
                      Tools AI
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Tujuan
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Bagian karya
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-li-border-soft bg-li-surface text-xs leading-relaxed text-li-text sm:text-sm">
                  <tr>
                    <th scope="row" className="px-4 py-3 font-semibold text-li-navy">
                      Gemini (Google Antigravity)
                    </th>
                    <td className="px-4 py-3">
                      Coding, debugging, refactor, penulisan test
                    </td>
                    <td className="px-4 py-3">
                      Seluruh kode frontend, Pages Functions, skrip data
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-3 font-semibold text-li-navy">
                      Claude (Anthropic)
                    </th>
                    <td className="px-4 py-3">
                      Review karya terhadap guidebook, penyusunan prompt perbaikan, perbaikan bahasa
                    </td>
                    <td className="px-4 py-3">
                      Struktur konten, rekomendasi, teks halaman
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-3 font-semibold text-li-navy">
                      Gemini API / Groq API
                    </th>
                    <td className="px-4 py-3">
                      Mesin fitur Tanya AI (dibatasi ke dataset)
                    </td>
                    <td className="px-4 py-3">
                      Panel Tanya AI
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <Alert variant="info" title="Batasan Ketat Penggunaan AI terhadap Data BPS">
              Seluruh angka dihitung oleh skrip dari data BPS, bukan dihasilkan AI; AI tidak dipakai untuk membuat data atau referensi.
              Semua 225 observasi bersumber langsung dari BPS Web API serta tabel resmi BPS Provinsi Lampung, dikunci dengan hash SHA-256, dan divalidasi oleh 8 gerbang pemeriksaan otomatis.
            </Alert>
          </Card>
        </Section>

        <Divider />

        {/* Team Section */}
        <Section
          id="tim-pengembang"
          kicker="13 · Identitas Pengembang"
          title="Tim Pengembang"
          description="Informasi tim penyusun untuk keikutsertaan AI &amp; Coding Dashboard Challenge 2026 (subtema Sosial dan Kependudukan)."
          spacing="sm"
        >
          <Card padding="lg" accent="navy">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-li-border bg-li-surface-muted px-4 py-3">
                <dt className="font-mono text-[11px] font-semibold uppercase tracking-wide text-li-secondary">
                  Nama Tim
                </dt>
                <dd className="mt-1 font-heading text-base font-extrabold text-li-navy">
                  Tim Trio Ombak
                </dd>
              </div>
              <div className="rounded-xl border border-li-border bg-li-surface-muted px-4 py-3">
                <dt className="font-mono text-[11px] font-semibold uppercase tracking-wide text-li-secondary">
                  Asal Perguruan Tinggi
                </dt>
                <dd className="mt-1 font-heading text-base font-extrabold text-li-navy">
                  Universitas Teknokrat Indonesia
                </dd>
              </div>
            </dl>
          </Card>
        </Section>

        <Section spacing="sm">
          <DataSourceNote includeWilkerstatDisclaimer />
        </Section>

        <Divider />

        <Section title="Jelajahi Halaman Terkait" spacing="md" animate={false}>
          <RelatedIndicators excludeHref="/metodologi/" maxItems={3} />
        </Section>
      </Container>
    </>
  );
}
