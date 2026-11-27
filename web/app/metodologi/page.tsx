import type { Metadata } from "next";
import { Container, Divider, Section } from "@/components/layout";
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
    "Dokumentasi sumber resmi BPS Provinsi Lampung, definisi 3 indikator (var_id 36, 243, 241), cakupan Wilkerstat 2025, 8 gerbang validasi pra-build, klasifikasi peta Fisher–Jenks, keterbatasan data, dan berkas unduhan publik.",
  pathname: "/metodologi/",
  keywords: [
    "metodologi Lampung Insight",
    "sumber data BPS Lampung",
    "validasi data BPS",
    "klasifikasi Fisher-Jenks",
    "unduh dataset Lampung",
  ],
});

const VALIDATION_GATES_OVERVIEW = [
  {
    gate: "Gate 1",
    name: "Integritas Berkas & Sumber",
    description:
      "Memastikan seluruh berkas sumber otoritatif tersedia, terbaca, dan cocok terhadap sidik jari kriptografis (SHA-256) baseline tanpa substitusi sumber.",
  },
  {
    gate: "Gate 2",
    name: "Integritas Skema",
    description:
      "Memverifikasi 6 kolom kanonik baku (kabupaten_kota, tahun, indikator, nilai, satuan, sumber), kelengkapan sel non-kosong, dan ketepatan tipe data.",
  },
  {
    gate: "Gate 3",
    name: "Integritas Observasi",
    description:
      "Memastikan jumlah tepat 225 observasi yang mencakup 15 kabupaten/kota, 5 tahun (2021–2025), 3 indikator resmi BPS, dan tepat 75 observasi per indikator.",
  },
  {
    gate: "Gate 4",
    name: "Keunikan & Kelengkapan",
    description:
      "Menolak duplikasi kombinasi (kabupaten_kota, tahun, indikator), memastikan 0 kombinasi hilang, serta memeriksa paritas silang terhadap CSV validasi individual.",
  },
  {
    gate: "Gate 5",
    name: "Integritas Numerik & Domain",
    description:
      "Memastikan seluruh nilai numerik terhingga, persentase kemiskinan berada dalam 0–100%, tahun bilangan bulat tidak melebihi tahun berjalan, dan satuan konsisten per indikator.",
  },
  {
    gate: "Gate 6",
    name: "Integritas Metadata & Provenance",
    description:
      "Memastikan setiap baris memuat referensi sumber BPS (domain 1800 dan var_id resmi), menjaga metodologi LF SP2020 pada UHH, serta kelengkapan atribusi publik.",
  },
  {
    gate: "Gate 7",
    name: "Integritas Geografis",
    description:
      "Memverifikasi 15 fitur MultiPolygon Wilkerstat 2025 Periode 1, kesesuaian crosswalk kode 4 digit BPS, 45 kecocokan nilai 2025, dan penyangkalan batas statistik.",
  },
  {
    gate: "Gate 8",
    name: "Integritas Aset Publik & Build",
    description:
      "Memverifikasi kesamaan CSV publik dengan sumber, ketiadaan injeksi formula spreadsheet, ketiadaan berkas internal/rahasia pada aset publik, serta reprodusibilitas build statis.",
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

export default function MetodologiPage() {
  const metadata = getPublicMetadata();
  const provenance = getDataProvenance();
  const indicatorProvenances = getAllIndicatorProvenance();
  const geoProvenance = getGeographicProvenance();
  const limitations = getKnownLimitations();
  const mapClassificationData = buildInteractiveMap2025Data();

  return (
    <>
      <PageIntro
        title="Metodologi & Sumber Data"
        description="Penjelasan transparan mengenai sumber resmi Badan Pusat Statistik (BPS), definisi indikator, cakupan geografis Wilkerstat 2025, delapan gerbang validasi pra-build, metode visualisasi dan klasifikasi Fisher–Jenks, keterbatasan data, serta akses unduhan publik."
        contextLabel={`Versi Dataset: ${metadata.datasetVersion}`}
        accent="navy"
        heroArtwork={{
          src: "/images/hero-metodologi-lampung.webp",
          alt: "Ilustrasi 3D editorial proses riset dan metodologi statistik berupa papan dokumen diagram alur kerja, daftar periksa validasi, buku referensi, basis data, dan lensa pembesar bernuansa biru-putih",
          layout: "split",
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
          { href: "#cakupan-geografis", label: "Wilkerstat 2025" },
          { href: "#metodologi-validasi", label: "8 Gerbang Validasi" },
          { href: "#mesin-visualisasi", label: "Visualisasi ECharts" },
          { href: "#klasifikasi-peta", label: "Klasifikasi Fisher–Jenks" },
          { href: "#keterbatasan-data", label: "Keterbatasan" },
          { href: "#unduhan-publik", label: "Unduhan Publik" },
        ]}
      />

      <Container>
        {/* Data Source */}
        <Section
          id="sumber-data"
          title="Sumber Data Resmi"
          description="Seluruh data statistik dan geometri dasar bersumber dari Badan Pusat Statistik (BPS) dan disajikan secara independen oleh Lampung Insight."
          spacing="md"
          animate={false}
        >
          <Card accent="navy" padding="lg">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success">
                Status Validasi: {provenance.validationStatus}
              </Badge>
              <Badge variant="neutral">
                Tanggal Ekstraksi Sumber:{" "}
                {formatIsoDateId(provenance.extractionDate)}
              </Badge>
              <Badge variant="primary">
                {metadata.totalObservations} Observasi · {metadata.regionCount}{" "}
                Kab/Kota
              </Badge>
            </div>

            <p className="mt-4 max-w-prose li-body text-li-text">
              {metadata.platformIdentity.nonAffiliationNotice}{" "}
              {provenance.sourceAttribution}
            </p>

            <h3 className="mt-6 li-h4">Rujukan Resmi BPS Terverifikasi</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {indicatorProvenances.map((ind) => (
                <li
                  key={ind.indicatorId}
                  className="rounded-xl border border-li-border-soft bg-li-canvas px-4 py-3.5"
                >
                  <p className="font-semibold text-li-navy">
                    {ind.officialName} (domain {ind.domainId}, var_id=
                    {ind.variableId})
                  </p>
                  <p className="mt-0.5 text-xs text-li-secondary">
                    Tabel/Publikasi pembanding: {ind.source.officialTableName} ·{" "}
                    {ind.crossCheckSummary}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs">
                    <AppLink href={ind.source.officialComparisonUrl} external>
                      Sumber Pembanding Resmi BPS
                    </AppLink>
                    <AppLink href={ind.source.documentationUrl} external>
                      Dokumentasi BPS Web API
                    </AppLink>
                  </div>
                </li>
              ))}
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

        <Divider />

        {/* Geographic Scope */}
        <Section
          id="cakupan-geografis"
          title="Cakupan Geografis & Batas Wilkerstat 2025"
          spacing="md"
        >
          <Card accent="navy" padding="lg">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-li-border-soft bg-li-canvas p-3.5">
                <dt className="text-xs font-semibold text-li-secondary">
                  Wilayah Studi
                </dt>
                <dd className="mt-1 text-sm font-semibold text-li-navy">
                  {metadata.studyArea}
                </dd>
              </div>
              <div className="rounded-xl border border-li-border-soft bg-li-canvas p-3.5">
                <dt className="text-xs font-semibold text-li-secondary">
                  Cakupan Administratif
                </dt>
                <dd className="mt-1 text-sm font-semibold text-li-navy">
                  {metadata.geographicCoverage}
                </dd>
              </div>
              <div className="rounded-xl border border-li-border-soft bg-li-canvas p-3.5">
                <dt className="text-xs font-semibold text-li-secondary">
                  Aset Batas Geografis
                </dt>
                <dd className="mt-1 text-sm font-semibold text-li-navy">
                  BPS Wilkerstat {geoProvenance.period} ({geoProvenance.crs})
                </dd>
              </div>
              <div className="rounded-xl border border-li-border-soft bg-li-canvas p-3.5">
                <dt className="text-xs font-semibold text-li-secondary">
                  Aturan Penggabungan
                </dt>
                <dd className="mt-1 text-sm font-semibold text-li-navy">
                  Crosswalk kode 4 digit BPS (1801–1872)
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

        {/* Eight Validation Gates */}
        <Section
          id="metodologi-validasi"
          title="Metodologi Validasi: Delapan Gerbang Pra-Build (Fail-Closed)"
          description="Sebelum aplikasi dibangun dan diekspor secara statis, delapan gerbang validasi otomatis memeriksa keutuhan seluruh data. Kegagalan pada satu gerbang langsung menghentikan proses build."
          spacing="md"
          animate={false}
          animateHeader
        >
          <StaggerGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {VALIDATION_GATES_OVERVIEW.map((item, idx) => (
              <StaggerItem key={item.gate} index={idx} stepMs={95}>
                <Card variant="interactive" padding="md" className="h-full">
                  <div className="flex items-center gap-2.5">
                    <Badge
                      variant="primary"
                      className="shrink-0 whitespace-nowrap"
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
          title="Metodologi Visualisasi Statistik (Apache ECharts)"
          description="Seluruh grafik statistik interaktif pada halaman Kemiskinan, Pendidikan, Kesehatan, dan Analisis Data dirender di sisi klien menggunakan Apache ECharts 6.1.0 berbasis modul selektif (tree-shaken)."
          spacing="sm"
        >
          <Card accent="navy" padding="lg">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">Apache ECharts 6.1.0 (Canvas)</Badge>
              <Badge variant="neutral">Sumber Data: Dataset Tervalidasi BPS</Badge>
              <Badge variant="success">Alternatif Tabel Aksesibel</Badge>
            </div>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-li-text">
              <li>
                <strong>Keterlacakan Sumber Tunggal:</strong> Seluruh seri titik,
                garis, batang, dan diagram pencar disusun secara deterministik
                dari 225 observasi BPS tervalidasi. Perhitungan tampilan pada
                komponen visualisasi bersifat eksplorasi deskriptif dan bukan
                rilis statistik resmi tambahan dari BPS.
              </li>
              <li>
                <strong>Definisi Agregasi Grafik Tren:</strong> Garis tren
                tahunan menampilkan <em>rata-rata aritmetika sederhana</em> atas
                15 kabupaten/kota (bukan angka agregat resmi tingkat provinsi yang
                berbobot penduduk).
              </li>
              <li>
                <strong>Integritas Skala Sumbu:</strong> Grafik batang
                horizontal Kemiskinan dan RLS menggunakan sumbu dasar nol; grafik
                perbandingan UHH LF SP2020 menggunakan <em>Cleveland Dot Plot</em>{" "}
                dengan pengungkapan skala kontekstual yang eksplisit agar
                rentang sempit (73,40–75,86 tahun) terbaca tanpa distorsi
                panjang batang.
              </li>
              <li>
                <strong>Korelasi &amp; Uji Sensitivitas:</strong> Diagram pencar
                menampilkan 75 observasi wilayah-tahun tanpa garis regresi dan
                tidak menyimpulkan sebab-akibat. Uji sensitivitas IQR menandai
                sementara 10 observasi RLS perkotaan (Bandar Lampung &amp; Metro
                2021–2025) tanpa menghapus atau mengubah dataset utama.
              </li>
            </ul>
          </Card>
        </Section>

        {/* Choropleth Map & Fisher-Jenks Methodology */}
        <Section
          id="klasifikasi-peta"
          title="Metodologi Pemetaan Koroplet & Klasifikasi Fisher–Jenks (5 Kelas)"
          description="Penjelasan transparan tentang cara pengelompokan warna pada halaman Peta Interaktif tahun 2025 agar pembaca dapat menafsirkan kelas K1–K5 secara tepat dan objektif."
          spacing="sm"
        >
          <Card accent="navy" padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">Fisher–Jenks Natural Breaks (k = 5)</Badge>
              <Badge variant="neutral">Referensi Peta: 2025</Badge>
              <Badge variant="neutral">Leaflet SVG · Tanpa Basemap Eksternal</Badge>
            </div>

            <div className="space-y-2.5 text-sm leading-relaxed text-li-text">
              <p>
                Pada halaman{" "}
                <AppLink href="/peta-interaktif/">Peta Interaktif</AppLink>,
                nilai 15 kabupaten/kota Provinsi Lampung tahun 2025 dikelompokkan
                menggunakan metode{" "}
                <strong className="text-li-navy">
                  Fisher–Jenks (<em>Natural Breaks</em>)
                </strong>{" "}
                ke dalam <strong>5 kelas berurutan (K1 hingga K5)</strong>.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Pengelompokan Berdasarkan Kemiripan Nilai:</strong>{" "}
                  Metode Fisher–Jenks membagi data ke dalam beberapa kelompok
                  berdasarkan kemiripan nilai aktual antarwilayah, bukan membagi
                  rentang secara kaku dengan lebar sama.
                </li>
                <li>
                  <strong>Meminimalkan Variasi di Dalam Kelompok:</strong>{" "}
                  Batas antar-kelas dipilih untuk meminimalkan variasi nilai di
                  dalam setiap kelompok sekaligus memaksimalkan perbedaan antar
                  kelompok. Kecocokan pengelompokan ini diukur dengan{" "}
                  <em>Goodness of Variance Fit</em> (GVF, skala 0–1; semakin
                  mendekati 1 berarti nilai di dalam setiap kelas semakin
                  seragam).
                </li>
                <li>
                  <strong>Fungsi Kelas K1–K5:</strong> Kelas{" "}
                  <strong>K1</strong> menunjukkan kelompok dengan rentang angka
                  terendah, bergerak berurutan hingga <strong>K5</strong> untuk
                  kelompok dengan rentang angka tertinggi pada indikator yang
                  sedang aktif. Gradasi warna berurutan memudahkan pembaca
                  melihat pola sebaran spasial tanpa menghilangkan nilai asli
                  setiap wilayah.
                </li>
                <li>
                  <strong>Batas Kelas Menyesuaikan Distribusi &amp; Indikator:</strong>{" "}
                  Rentang angka pada K1–K5 tidak bersifat tetap; batas setiap
                  kelas berbeda mengikuti distribusi aktual dan indikator yang
                  dipilih. Sebagai ilustrasi pada data 2025, pada indikator{" "}
                  <strong>RLS</strong> dua kota (Bandar Lampung 11,11 Tahun dan
                  Metro 11,19 Tahun) mengelompok terpisah di K5 karena jauh di
                  atas 13 kabupaten (7,30–8,76 Tahun), sedangkan pada{" "}
                  <strong>Kemiskinan</strong> batas kelas mengikuti sebaran
                  5,92%–15,78% sehingga hanya Lampung Utara (15,78%) menempati
                  K5.
                </li>
              </ul>
            </div>

            <div
              role="region"
              aria-label="Tabel batas kelas Fisher-Jenks k=5 untuk tiga indikator tahun 2025"
              tabIndex={0}
              className="overflow-x-auto rounded-xl border border-li-border"
            >
              <table className="w-full min-w-176 border-collapse text-left text-xs">
                <caption className="border-b border-li-border-soft bg-li-canvas px-4 py-3 text-left font-semibold text-li-navy">
                  Ringkasan Batas Kelas Fisher–Jenks Aktual pada Peta 2025 (15
                  Kabupaten/Kota)
                </caption>
                <thead>
                  <tr className="border-b border-li-border bg-li-surface-muted text-li-navy">
                    <th scope="col" className="px-3.5 py-2.5">
                      Indikator (2025)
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
                              {counts[cls.id]} wilayah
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
                  peta 2025 bersifat deskriptif dan tidak membuktikan penyebab
                  kondisi sosial-ekonomi maupun dampak kebijakan tertentu.
                </li>
              </ul>
            </Alert>
          </Card>
        </Section>

        {/* Known Limitations */}
        <Section
          id="keterbatasan-data"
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
          title="Unduhan Data & Dokumentasi Publik"
          description="Seluruh berkas berikut telah melewati sanitasi dan verifikasi integritas Gate 8 (bebas data mentah internal, kredensial, dan path lokal)."
          spacing="md"
        >
          <DataDownloadLinks />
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
