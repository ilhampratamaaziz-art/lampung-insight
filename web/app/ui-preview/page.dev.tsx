import {
  Container,
  Divider,
  Grid,
  PageHeader,
  Section,
  Stack,
} from "@/components/layout";
import {
  Alert,
  AppLink,
  Badge,
  Button,
  Card,
  DownloadControl,
  EmptyState,
  ErrorState,
  KPICard,
  Skeleton,
  SourceAttribution,
} from "@/components/ui";
import { ShowcaseInteractiveDemo } from "./ShowcaseInteractiveDemo";

const COLOR_SWATCHES = [
  { name: "Navy (Primary)", hex: "#0B2D5B", bg: "bg-li-navy", fg: "text-li-inverse" },
  { name: "Blue (Kemiskinan)", hex: "#1976D2", bg: "bg-li-blue", fg: "text-li-inverse" },
  { name: "Accessible Blue", hex: "#1158A6", bg: "bg-li-blue-text", fg: "text-li-inverse" },
  { name: "Green (Pendidikan)", hex: "#10B981", bg: "bg-li-green", fg: "text-li-navy" },
  { name: "Accessible Green", hex: "#047857", bg: "bg-li-green-text", fg: "text-li-inverse" },
  { name: "Siger Gold (Editorial)", hex: "#D69A37", bg: "bg-li-gold", fg: "text-li-navy" },
  { name: "Dark Amber (Teks AA)", hex: "#8A5A0A", bg: "bg-li-amber-text", fg: "text-li-inverse" },
  { name: "Deep Amber (Teks AAA)", hex: "#683D05", bg: "bg-li-amber-dark", fg: "text-li-inverse" },
  { name: "Soft Gray Canvas", hex: "#F7F9FC", bg: "bg-li-canvas border border-li-border", fg: "text-li-navy" },
  { name: "Soft Gray Inset", hex: "#F1F5F9", bg: "bg-li-surface-muted border border-li-border", fg: "text-li-navy" },
  { name: "Primary Ink", hex: "#142744", bg: "bg-li-text", fg: "text-li-inverse" },
] as const;

export default function UiPreviewDevOnlyPage() {
  return (
    <Container>
      <PageHeader
        contextLabel="Development-Only Component Showcase · Wave 4B"
        title="Pratinjau Sistem Desain & Komponen UI"
        description="Rute internal (/ui-preview) khusus untuk verifikasi visual, responsivitas, dan aksesibilitas selama pengembangan lokal. Rute ini dikecualikan secara otomatis dari production static export (web/out/)."
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: "Pratinjau Komponen (Dev Only)" },
        ]}
      />

      <Alert variant="warning" title="Bukan Halaman Publik & Tanpa Data BPS Asli">
        Seluruh angka, label, dan teks di halaman ini adalah{" "}
        <strong>fixture uji netral (placeholder non-statistik)</strong> untuk
        verifikasi komponen Wave 4B. Halaman ini tidak dipublikasikan pada
        ekspor produksi.
      </Alert>

      <Section
        id="tokens-warna"
        title="1. Token Warna Disetujui"
        description="Palet Wave 3A dan varian aksesibel WCAG 2.2 AA."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {COLOR_SWATCHES.map((swatch) => (
            <div
              key={swatch.name}
              className="overflow-hidden rounded-lg border border-li-border bg-li-surface"
            >
              <div className={`flex h-16 items-end p-2.5 ${swatch.bg} ${swatch.fg}`}>
                <span className="font-mono text-xs font-semibold">
                  {swatch.hex}
                </span>
              </div>
              <div className="p-2.5">
                <p className="text-xs font-semibold text-li-navy">
                  {swatch.name}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Divider />

      <Section
        id="tipografi"
        title="2. Skala Tipografi & Tabular Numerals"
        description="Fraunces (editorial emphasis), Plus Jakarta Sans (heading & body), JetBrains Mono (data/kode), dan fallback Segoe UI."
      >
        <Card>
          <Stack gap="sm">
            <p className="li-display">Display — Editorial Civic Intelligence</p>
            <p className="li-h1">Heading 1 — Judul Halaman Utama</p>
            <p className="li-h2">Heading 2 — Judul Seksi Konten</p>
            <p className="li-h3">Heading 3 — Judul Kartu &amp; Panel</p>
            <p className="li-h4">Heading 4 — Subjudul Komponen</p>
            <p className="li-body-lg">
              Body Large (17px) — Paragraf pengantar editorial dengan lebar baca
              terkendali.
            </p>
            <p className="li-body">
              Body Default (15px) — Teks paragraf utama dengan kontras tinggi di
              atas permukaan terang.
            </p>
            <p className="li-body-sm text-li-secondary">
              Body Small (14px) — Keterangan pendukung, label kontrol, dan sel
              tabel.
            </p>
            <p className="li-caption">
              Caption (12px) — Atribusi sumber, catatan metodologi, dan label
              sumbu.
            </p>
            <p className="li-numeric">12,34 · 56,78 · 90,00</p>
          </Stack>
        </Card>
      </Section>

      <Divider />

      <Section
        id="tombol-tautan"
        title="3. Button, Link & Badge"
        description="Seluruh varian tombol, status loading/disabled, tautan aman, dan lencana status."
      >
        <Stack gap="md">
          <Card>
            <h3 className="li-h3">Varian &amp; Status Button</h3>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="primary" disabled>
                Disabled
              </Button>
              <Button variant="primary" loading loadingLabel="Memuat…">
                Loading
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-li-border pt-4">
              <Button size="sm" variant="outline">
                Small
              </Button>
              <Button size="md" variant="outline">
                Medium
              </Button>
              <Button size="lg" variant="outline">
                Large
              </Button>
            </div>
          </Card>

          <Grid cols={2}>
            <Card>
              <h3 className="li-h3">Link Internal &amp; Eksternal</h3>
              <Stack gap="xs" className="mt-3">
                <AppLink href="/" underline="always">
                  Tautan Internal (Beranda)
                </AppLink>
                <AppLink href="https://lampung.bps.go.id" external underline="always">
                  Tautan Eksternal Aman (BPS Lampung)
                </AppLink>
              </Stack>
            </Card>
            <Card>
              <h3 className="li-h3">Badge Status</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="neutral">Netral</Badge>
                <Badge variant="primary">Informasi</Badge>
                <Badge variant="success">Tervalidasi</Badge>
                <Badge variant="warning">Perhatian</Badge>
                <Badge variant="error">Galat</Badge>
              </div>
            </Card>
          </Grid>
        </Stack>
      </Section>

      <Divider />

      <Section
        id="kartu-kpi"
        title="4. Card & KPI Card (Fixture Uji Netral)"
        description="Demonstrasi varian kartu dan KPI Card menggunakan nilai placeholder uji — bukan angka statistik BPS."
      >
        <Stack gap="md">
          <Grid cols={3}>
            <KPICard
              label="Fixture Indikator A"
              value="00,00"
              unit="Satuan Uji"
              referenceYear="Periode Uji"
              contextualNote="Contoh catatan konteks rata-rata sederhana (placeholder non-statistik)."
              sourceLabel="Fixture Uji Wave 4B"
              accent="poverty"
              isFixture
            />
            <KPICard
              label="Fixture Indikator B"
              value="00,00"
              unit="Satuan Uji"
              referenceYear="Periode Uji"
              contextualNote="Contoh catatan konteks komponen KPI (placeholder non-statistik)."
              sourceLabel="Fixture Uji Wave 4B"
              accent="education"
              isFixture
            />
            <KPICard
              label="Fixture Indikator C"
              value="00,00"
              unit="Satuan Uji"
              referenceYear="Periode Uji"
              contextualNote="Menggunakan teks Dark Amber #8A5A0A agar kontras memenuhi WCAG 2.2 AA."
              sourceLabel="Fixture Uji Wave 4B"
              accent="health"
              isFixture
            />
          </Grid>

          <Grid cols={4}>
            <Card variant="default">
              <p className="text-sm font-semibold text-li-navy">Card Default</p>
              <p className="mt-1 text-xs text-li-secondary">Permukaan putih berbatas tipis.</p>
            </Card>
            <Card variant="interactive">
              <p className="text-sm font-semibold text-li-navy">Card Interactive</p>
              <p className="mt-1 text-xs text-li-secondary">Batas aksen saat hover.</p>
            </Card>
            <Card variant="bordered">
              <p className="text-sm font-semibold text-li-navy">Card Bordered</p>
              <p className="mt-1 text-xs text-li-secondary">Penekanan batas lebih tegas.</p>
            </Card>
            <Card variant="muted">
              <p className="text-sm font-semibold text-li-navy">Card Muted</p>
              <p className="mt-1 text-xs text-li-secondary">Latar lembut sekunder.</p>
            </Card>
          </Grid>
        </Stack>
      </Section>

      <Divider />

      <Section
        id="interaksi-formulir"
        title="5. Tabs, Tooltip & Form Controls"
        description="Komponen interaktif klien untuk pengujian keyboard dan fokus."
      >
        <ShowcaseInteractiveDemo />
      </Section>

      <Divider />

      <Section
        id="status-umpan-balik"
        title="6. Alert, DownloadControl, Skeleton, Empty & Error States"
        description="Seluruh pola umpan balik sistem dan fondasi visual kontrol unduhan."
      >
        <Stack gap="md">
          <Grid cols={2}>
            <Alert variant="info" title="Alert Informasi">
              Contoh pesan konteks periode data atau panduan penggunaan.
            </Alert>
            <Alert variant="success" title="Alert Berhasil">
              Contoh konfirmasi aksi seperti penyalinan sitasi.
            </Alert>
            <Alert variant="warning" title="Alert Peringatan Metodologi">
              Contoh peringatan non-kausalitas atau batas statistik Wilkerstat.
            </Alert>
            <Alert variant="error" title="Alert Galat">
              Contoh pesan kendala pemuatan aset yang tetap santun.
            </Alert>
          </Grid>

          <DownloadControl
            title="Contoh Berkas Dataset Terproses (Preview Visual)"
            formatLabel="CSV"
            fileSizeLabel="— KB"
            description="Fondasi visual DownloadControl; belum ditautkan ke berkas nyata hingga Wave 4C."
          />

          <Grid cols={2}>
            <EmptyState
              title="Tidak ada item yang cocok"
              description="Contoh tampilan status kosong ketika filter tidak menghasilkan data."
              action={<Button variant="outline">Reset Contoh</Button>}
            />
            <ErrorState
              title="Contoh Status Galat Terisolasi"
              description="Komponen gagal dimuat tanpa mengganggu bagian halaman lainnya."
              action={<Button variant="secondary">Coba Muat Ulang</Button>}
            />
          </Grid>

          <Card>
            <h3 className="li-h3">Loading Skeleton Placeholders</h3>
            <Grid cols={3} className="mt-4">
              <Skeleton variant="card" label="Memuat kartu contoh…" />
              <Skeleton variant="chart" className="h-36" label="Memuat grafik contoh…" />
              <Skeleton variant="table" className="h-36" label="Memuat tabel contoh…" />
            </Grid>
          </Card>

          <SourceAttribution
            referencePeriod="Fixture Uji Wave 4B"
            includeWilkerstatDisclaimer
          />
        </Stack>
      </Section>
    </Container>
  );
}
