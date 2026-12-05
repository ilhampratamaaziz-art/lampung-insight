import type { Metadata } from "next";
import { Container, Divider, Section } from "@/components/layout";
import { Badge, Card, StaggerGroup, StaggerItem } from "@/components/ui";
import { InteractiveMapExplorer } from "@/components/maps";
import {
  DataDownloadLinks,
  DataSourceNote,
  PageIntro,
  RelatedIndicators,
} from "@/components/pages";
import {
  formatIndicatorValue,
  getGeographic2025Summary,
  getGeographicProvenance,
} from "@/lib/data";
import { buildInteractiveMap2025Data } from "@/lib/maps";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Peta Interaktif Pembangunan Provinsi Lampung (2025)",
  description:
    "Peta koroplet interaktif 15 kabupaten/kota Provinsi Lampung tahun 2025 berbasis BPS Wilkerstat 2025 Periode 1 dan klasifikasi Fisher–Jenks 5 kelas.",
  pathname: "/peta-interaktif/",
  keywords: [
    "peta interaktif Lampung",
    "peta koroplet Lampung 2025",
    "Wilkerstat 2025",
    "GeoJSON Lampung",
    "peta pembangunan Lampung",
  ],
});

export default function PetaInteraktifPage() {
  const geoProvenance = getGeographicProvenance();
  const geoSummary = getGeographic2025Summary();
  const mapData = buildInteractiveMap2025Data();

  return (
    <>
      <PageIntro
        title="Peta Interaktif Pembangunan Provinsi Lampung"
        description="Eksplorasi spasial Kemiskinan, Pendidikan (RLS), dan Kesehatan (UHH LF SP2020) pada 15 kabupaten/kota Provinsi Lampung menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1."
        contextLabel="Peta Interaktif · Tahun Referensi 2025"
        accent="navy"
        compact
        showYearBadge={false}
        heroArtwork={{
          src: "/images/sigerscope-hero-peta.webp",
          alt: "Visual editorial lanskap pesisir Teluk Lampung dengan perbukitan hijau, laut biru cerah, dan aksen garis navigasi spasial transparan bernuansa biru-kuning",
          layout: "backdrop",
          objectPosition: "object-right",
          mobileObjectPosition: "object-[74%_36%]",
          mobileBlend: "right-subject",
        }}
        actions={
          <Badge variant="primary">
            Referensi Peta: {geoSummary.referenceYear} · Wilkerstat 2025 Periode
            1
          </Badge>
        }
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: "Peta Interaktif" },
        ]}
      />

      {/* Primary Interactive Map Workspace — Above-the-Fold Focused */}
      <Container>
        <section
          id="kanvas-peta"
          aria-labelledby="kanvas-peta-heading"
          className="li-hero-enter py-4 md:py-5"
        >
          <h2 id="kanvas-peta-heading" className="sr-only">
            Peta Sebaran Wilayah 15 Kabupaten/Kota Provinsi Lampung (
            {geoSummary.referenceYear})
          </h2>
          <InteractiveMapExplorer data={mapData} />
        </section>
      </Container>

      <Container>
        <Divider />

        {/* Geographic Asset Specifications */}
        <Section
          id="cakupan-geografis"
          title="Cakupan & Spesifikasi Peta"
          spacing="md"
          animate={false}
          animateHeader
        >
          <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StaggerItem index={0} stepMs={100}>
              <Card accent="navy" padding="sm" className="h-full">
                <p className="text-xs font-semibold text-li-secondary">
                  Cakupan Wilayah
                </p>
                <p className="mt-2 font-heading text-2xl font-extrabold text-li-navy tabular-nums">
                  {geoSummary.featureCount} Kab/Kota
                </p>
                <p className="mt-1 text-xs text-li-secondary">
                  {geoSummary.matchedRegionCount} cocok ·{" "}
                  {geoSummary.unmatchedRegionCount} tidak cocok
                </p>
              </Card>
            </StaggerItem>

            <StaggerItem index={1} stepMs={80}>
              <Card accent="navy" padding="sm" className="h-full">
                <p className="text-xs font-semibold text-li-secondary">
                  Sumber Geometri
                </p>
                <p className="mt-2 font-heading text-lg font-bold text-li-navy">
                  Wilkerstat 2025 Periode 1
                </p>
                <p className="mt-1 text-xs text-li-secondary">
                  {geoProvenance.sourceOrganization}
                </p>
              </Card>
            </StaggerItem>

            <StaggerItem index={2} stepMs={80}>
              <Card accent="navy" padding="sm" className="h-full">
                <p className="text-xs font-semibold text-li-secondary">
                  Sistem Koordinat &amp; Tipe
                </p>
                <p className="mt-2 font-heading text-lg font-bold text-li-navy tabular-nums">
                  {geoProvenance.crs} · {geoProvenance.geometryType}
                </p>
                <p className="mt-1 text-xs text-li-secondary">
                  Tanpa simplifikasi geometri
                </p>
              </Card>
            </StaggerItem>

            <StaggerItem index={3} stepMs={80}>
              <Card accent="navy" padding="sm" className="h-full">
                <p className="text-xs font-semibold text-li-secondary">
                  Tahun Data Peta
                </p>
                <p className="mt-2 font-heading text-2xl font-extrabold text-li-navy tabular-nums">
                  {geoSummary.referenceYear}
                </p>
                <p className="mt-1 text-xs text-li-secondary tabular-nums">
                  {geoSummary.matchedIndicatorValues} kecocokan nilai indikator
                </p>
              </Card>
            </StaggerItem>
          </StaggerGroup>
        </Section>

        {/* Complete 2025 Reference Table (SSR accessible fallback) */}
        <Section
          id="ringkasan-spasial-2025"
          title={`Tabel Referensi Lengkap Nilai Indikator pada Fitur Geografis ${geoSummary.referenceYear}`}
          description="Seluruh 45 nilai berikut dibaca langsung dari atribut data peta tahun 2025 menggunakan pencocokan kode wilayah 4 digit BPS."
          spacing="sm"
        >
          <div className="space-y-2.5">
            <p className="text-xs text-li-secondary md:hidden">
              Geser tabel ke samping untuk melihat seluruh kolom indikator 2025.
            </p>
            <div
              role="region"
              aria-label={`Atribut indikator tahun ${geoSummary.referenceYear} pada 15 fitur Wilkerstat Lampung`}
              tabIndex={0}
              className="overflow-x-auto rounded-2xl border border-li-border bg-li-surface shadow-li-1"
            >
              <table className="w-full min-w-176 border-collapse text-left text-sm">
                <caption className="border-b border-li-border-soft bg-li-canvas px-5 py-3.5 text-left text-xs font-semibold text-li-navy">
                  Ringkasan 15 Fitur Wilayah Kerja Statistik BPS (Wilkerstat
                  2025 Periode 1) dan Nilai Indikator Tahun{" "}
                  {geoSummary.referenceYear}
                </caption>
                <thead>
                  <tr className="border-b border-li-border bg-li-surface-muted text-xs font-semibold text-li-navy">
                    <th scope="col" className="px-5 py-3">
                      Kode BPS
                    </th>
                    <th scope="col" className="px-3.5 py-3">
                      Kode PUM
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Kabupaten/Kota
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Kemiskinan {geoSummary.referenceYear}
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      RLS {geoSummary.referenceYear}
                    </th>
                    <th scope="col" className="px-5 py-3 text-right">
                      UHH {geoSummary.referenceYear}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-li-border-soft">
                  {geoSummary.regions.map((reg) => (
                    <tr
                      key={reg.kode_wilayah}
                      className="transition-colors hover:bg-li-canvas"
                    >
                      <td className="px-5 py-2.5 font-mono text-xs text-li-secondary tabular-nums">
                        {reg.kode_wilayah}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-xs text-li-secondary tabular-nums">
                        {reg.kode_kemendagri_pum}
                      </td>
                      <th
                        scope="row"
                        className="whitespace-nowrap px-4 py-2.5 font-semibold text-li-navy"
                      >
                        {reg.kabupaten_kota}
                      </th>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums">
                        {formatIndicatorValue(
                          reg.kemiskinan_2025,
                          "kemiskinan",
                          reg.kemiskinan_2025_presisi
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums">
                        {formatIndicatorValue(
                          reg.rls_2025,
                          "rls",
                          reg.rls_2025_presisi
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-2.5 text-right tabular-nums">
                        {formatIndicatorValue(
                          reg.uhh_2025,
                          "uhh",
                          reg.uhh_2025_presisi
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Section>

        <Section
          id="unduhan-geospasial"
          title="Unduh Aset Geospasial & Dataset Publik 2025"
          spacing="sm"
        >
          <DataDownloadLinks
            assetIds={[
              "joined-geojson-2025",
              "integrated-csv",
              "public-metadata-json",
            ]}
            scopeNotice="Berkas GeoJSON gabungan 2025 mempertahankan geometri perbaikan BPS Wilkerstat 2025 Periode 1 tanpa simplifikasi serta memuat nilai Kemiskinan, RLS, dan UHH tahun 2025 untuk seluruh 15 kabupaten/kota."
          />
        </Section>

        <Section spacing="sm">
          <DataSourceNote includeWilkerstatDisclaimer />
        </Section>

        <Divider />

        <Section title="Jelajahi Halaman Terkait" spacing="md" animate={false}>
          <RelatedIndicators excludeHref="/peta-interaktif/" maxItems={3} />
        </Section>
      </Container>
    </>
  );
}
