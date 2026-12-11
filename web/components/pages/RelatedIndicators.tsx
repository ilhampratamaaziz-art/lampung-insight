import Link from "next/link";
import { Badge, Card, StaggerGroup, StaggerItem } from "@/components/ui";
import type { IndicatorAccent } from "@/types/ui.types";

export interface RelatedDestination {
  readonly href: string;
  readonly label: string;
  readonly category: string;
  readonly summary: string;
  readonly accent: IndicatorAccent;
}

const ALL_DESTINATIONS: readonly RelatedDestination[] = [
  {
    href: "/kemiskinan/",
    label: "Kemiskinan",
    category: "Indikator · var_id 36",
    summary:
      "Persentase Penduduk Miskin (seri Maret) pada 15 kabupaten/kota periode 2021–2025.",
    accent: "poverty",
  },
  {
    href: "/pendidikan/",
    label: "Pendidikan",
    category: "Indikator · var_id 243",
    summary:
      "Rata-rata Lama Sekolah (Metode Baru) penduduk usia 25+ pada 15 kabupaten/kota.",
    accent: "education",
  },
  {
    href: "/kesehatan/",
    label: "Kesehatan",
    category: "Indikator · var_id 241",
    summary:
      "Umur Harapan Hidup Saat Lahir (UHH) berbasis metodologi LF SP2020.",
    accent: "health",
  },
  {
    href: "/peta-interaktif/",
    label: "Peta Interaktif",
    category: "Geospasial 2021–2025",
    summary:
      "Peta koroplet tahunan 2021–2025 di atas batas Wilkerstat 2025 Periode 1 beserta unduhan GeoJSON.",
    accent: "navy",
  },
  {
    href: "/analisis-data/",
    label: "Analisis Data",
    category: "Analisis Lintas Indikator",
    summary:
      "Temuan tren, selisih antarwilayah, korelasi, dan pengujian nilai ekstrem.",
    accent: "navy",
  },
  {
    href: "/metodologi/",
    label: "Metodologi",
    category: "Transparansi Data",
    summary:
      "Sumber BPS, definisi variabel, 8 tahap pemeriksaan data, keterbatasan, dan unduhan.",
    accent: "navy",
  },
];

const CURATED_ROUTES_BY_PAGE: Readonly<Record<string, readonly string[]>> = {
  "/kemiskinan/": ["/peta-interaktif/", "/analisis-data/", "/pendidikan/"],
  "/pendidikan/": ["/peta-interaktif/", "/analisis-data/", "/kesehatan/"],
  "/kesehatan/": ["/peta-interaktif/", "/analisis-data/", "/kemiskinan/"],
  "/peta-interaktif/": ["/analisis-data/", "/metodologi/", "/kemiskinan/"],
  "/analisis-data/": ["/peta-interaktif/", "/metodologi/", "/kemiskinan/"],
  "/metodologi/": ["/analisis-data/", "/peta-interaktif/", "/kemiskinan/"],
};

export interface RelatedIndicatorsProps {
  readonly excludeHref?: string;
  readonly maxItems?: number;
}

export function RelatedIndicators({
  excludeHref,
  maxItems = 3,
}: RelatedIndicatorsProps) {
  const curatedHrefs = excludeHref
    ? CURATED_ROUTES_BY_PAGE[excludeHref]
    : undefined;

  const items = curatedHrefs
    ? curatedHrefs
        .map((href) => ALL_DESTINATIONS.find((d) => d.href === href))
        .filter(
          (d): d is RelatedDestination =>
            d !== undefined && d.href !== excludeHref
        )
        .slice(0, maxItems)
    : ALL_DESTINATIONS.filter((d) => d.href !== excludeHref).slice(0, maxItems);

  return (
    <StaggerGroup className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {items.map((item, idx) => (
        <StaggerItem key={item.href} index={idx} stepMs={85}>
          <Card
            variant="elevated"
            accent={item.accent}
            className="flex h-full flex-col justify-between gap-4"
          >
            <div>
              <Badge variant="neutral">{item.category}</Badge>
              <h3 className="mt-3 li-h3">{item.label}</h3>
              <p className="mt-1.5 li-body-sm text-li-secondary">
                {item.summary}
              </p>
            </div>
            <div>
              <Link
                href={item.href}
                prefetch={false}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-li-blue-text transition-colors hover:text-li-navy hover:underline"
              >
                <span>Buka halaman {item.label}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Card>
        </StaggerItem>
      ))}
    </StaggerGroup>
  );
}
