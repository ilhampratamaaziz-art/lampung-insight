import Link from "next/link";
import { Alert, Badge, Card } from "@/components/ui";
import type { DerivedAnalyticsPayload } from "@/lib/data/derived-analytics";
import { formatIdNumber } from "@/lib/data/formatters";

export interface RegionalTypologySectionProps {
  readonly derived: DerivedAnalyticsPayload;
}

/**
 * Transparent 2025 Three-Dimension Median Typology (Tugas 2C).
 * - Pure Server-rendered HTML tables & cards (100% accessible without JavaScript).
 * - Uses strict non-judgmental terminology:
 *   "Wilayah dengan tantangan pada tiga dimensi indikator".
 */
function formatMedianDelta(delta: number, unit: "pp" | "thn"): string {
  if (Math.abs(delta) < 1e-6) return "0,00 (tepat di median)";
  const sign = delta > 0 ? "+" : "\u2212";
  return `${sign}${formatIdNumber(Math.abs(delta), 2)} ${unit}`;
}

export function RegionalTypologySection({
  derived,
}: RegionalTypologySectionProps) {
  const { typology2025, attributionLabel, methodology } = derived;
  const { medians, counts, categories, regions } = typology2025;

  const threeDimRegions = regions.filter((r) => r.challengedCount === 3);
  const twoDimRegions = regions.filter((r) => r.challengedCount === 2);

  return (
    <div className="space-y-6">
      {/* Layer 1: Plain-Language Summary + Transparent Rules */}
      <Card accent="navy" padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-li-blue-text">
              Ringkasan Tipologi 2025 (15 Kabupaten/Kota)
            </p>
            <h3 className="mt-1 li-h3">
              {counts.threeDimensions > 0
                ? `${counts.threeDimensions} kabupaten menghadapi tantangan pada ketiga dimensi indikator sekaligus`
                : "Tidak ada kabupaten/kota yang memenuhi kriteria ketertinggalan pada ketiga dimensi sekaligus"}
            </h3>
          </div>
          <Badge variant="primary">Data Tahun 2025 · Basis Median</Badge>
        </div>

        <p className="text-sm leading-relaxed text-li-text">
          {counts.threeDimensions > 0 ? (
            <>
              Berdasarkan perbandingan terhadap nilai tengah (median) 15
              kabupaten/kota tahun 2025,{" "}
              <strong className="font-semibold text-li-navy">
                {categories.threeDimensions.join(" dan ")}
              </strong>{" "}
              memenuhi kriteria tantangan pada ketiga dimensi sekaligus
              (penduduk miskin di atas median, rata-rata lama sekolah di bawah
              median, serta umur harapan hidup di bawah median). Selain itu,{" "}
              <strong className="font-semibold text-li-navy">
                {counts.exactlyTwoDimensions} wilayah lain
              </strong>{" "}
              menghadapi tantangan tepat pada dua dimensi, sehingga total{" "}
              <strong className="font-semibold text-li-navy">
                {counts.atLeastTwoDimensions} dari 15 wilayah
              </strong>{" "}
              menghadapi tantangan minimal pada dua dimensi.
            </>
          ) : (
            "Tidak ada wilayah yang sekaligus berada di atas median kemiskinan serta di bawah median pendidikan dan kesehatan pada 2025."
          )}
        </p>

        {/* Transparent Classification Rules Box */}
        <div className="rounded-xl border border-li-border bg-li-canvas p-4">
          <p className="font-heading text-xs font-bold text-li-navy">
            Aturan Klasifikasi Transparan (Median 15 Kabupaten/Kota Tahun 2025)
          </p>
          <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-li-border-soft bg-li-surface p-3 text-xs">
              <dt className="font-semibold text-li-navy">
                Dimensi Kemiskinan
              </dt>
              <dd className="mt-1 text-li-secondary">
                Tantangan jika penduduk miskin{" "}
                <strong className="font-semibold text-li-navy tabular-nums">
                  &gt; {formatIdNumber(medians.kemiskinan, 2)}%
                </strong>{" "}
                (di atas median 2025).
              </dd>
            </div>
            <div className="rounded-lg border border-li-border-soft bg-li-surface p-3 text-xs">
              <dt className="font-semibold text-li-navy">
                Dimensi Pendidikan
              </dt>
              <dd className="mt-1 text-li-secondary">
                Tantangan jika rata-rata lama sekolah{" "}
                <strong className="font-semibold text-li-navy tabular-nums">
                  &lt; {formatIdNumber(medians.rls, 2)} tahun
                </strong>{" "}
                (di bawah median 2025).
              </dd>
            </div>
            <div className="rounded-lg border border-li-border-soft bg-li-surface p-3 text-xs">
              <dt className="font-semibold text-li-navy">
                Dimensi Kesehatan
              </dt>
              <dd className="mt-1 text-li-secondary">
                Tantangan jika umur harapan hidup{" "}
                <strong className="font-semibold text-li-navy tabular-nums">
                  &lt; {formatIdNumber(medians.uhh, 2)} tahun
                </strong>{" "}
                (di bawah median 2025).
              </dd>
            </div>
          </dl>
          <p className="mt-2.5 text-[11px] leading-relaxed text-li-secondary">
            {methodology.typologyRules.exactMedianBoundaryNote} (Contoh 2025:
            Lampung Tengah tepat pada median kemiskinan{" "}
            {formatIdNumber(medians.kemiskinan, 2)}% dan lama sekolah{" "}
            {formatIdNumber(medians.rls, 2)} tahun; Lampung Timur tepat pada
            median umur harapan hidup {formatIdNumber(medians.uhh, 2)} tahun.)
          </p>
        </div>

        {/* 3 Required Typology Category Summary Cards */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-li-warning-border bg-li-warning-bg/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="warning">3 dari 3 Dimensi</Badge>
              <span className="font-heading text-2xl font-extrabold text-li-navy tabular-nums">
                {counts.threeDimensions} wilayah
              </span>
            </div>
            <h4 className="mt-2.5 font-heading text-sm font-bold text-li-navy">
              Wilayah dengan tantangan pada tiga dimensi indikator
            </h4>
            {threeDimRegions.length > 0 ? (
              <ul className="mt-2.5 space-y-1.5 text-xs text-li-text">
                {threeDimRegions.map((r) => (
                  <li
                    key={r.bpsCode}
                    className="rounded-lg border border-li-border-soft bg-li-surface px-2.5 py-2"
                  >
                    <span className="font-semibold text-li-navy">
                      {r.region}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-li-secondary tabular-nums">
                      Miskin {formatIdNumber(r.kemiskinan2025, 2)}% ({formatMedianDelta(r.kemiskinanDeltaFromMedian, "pp")}) · RLS{" "}
                      {formatIdNumber(r.rls2025, 2)} thn ({formatMedianDelta(r.rlsDeltaFromMedian, "thn")}) · UHH{" "}
                      {formatIdNumber(r.uhh2025, 2)} thn ({formatMedianDelta(r.uhhDeltaFromMedian, "thn")})
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-li-secondary">
                0 wilayah memenuhi ketiga kriteria sekaligus.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-li-border bg-li-canvas p-4">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="neutral">Tepat 2 Dimensi</Badge>
              <span className="font-heading text-2xl font-extrabold text-li-navy tabular-nums">
                {counts.exactlyTwoDimensions} wilayah
              </span>
            </div>
            <h4 className="mt-2.5 font-heading text-sm font-bold text-li-navy">
              Wilayah dengan tantangan tepat pada dua dimensi indikator
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs text-li-text">
              {twoDimRegions.map((r) => (
                <li
                  key={r.bpsCode}
                  className="rounded-lg border border-li-border-soft bg-li-surface px-2.5 py-1.5"
                >
                  <span className="font-semibold text-li-navy">{r.region}</span>{" "}
                  <span className="text-[11px] text-li-secondary">
                    ({r.challengedDimensions.join(" & ")})
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-li-info-border bg-li-info-bg/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="primary">Minimal 2 Dimensi</Badge>
              <span className="font-heading text-2xl font-extrabold text-li-navy tabular-nums">
                {counts.atLeastTwoDimensions} wilayah
              </span>
            </div>
            <h4 className="mt-2.5 font-heading text-sm font-bold text-li-navy">
              Wilayah dengan tantangan minimal pada dua dimensi
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-li-text">
              Mencakup gabungan{" "}
              <strong className="font-semibold text-li-navy">
                {counts.threeDimensions} wilayah
              </strong>{" "}
              (3 dimensi) dan{" "}
              <strong className="font-semibold text-li-navy">
                {counts.exactlyTwoDimensions} wilayah
              </strong>{" "}
              (tepat 2 dimensi). Sebanyak{" "}
              <strong className="font-semibold text-li-navy">
                {counts.oneDimension} wilayah
              </strong>{" "}
              menghadapi tantangan pada 1 dimensi (
              {categories.oneDimension.join(", ")}) dan{" "}
              <strong className="font-semibold text-li-navy">
                {counts.zeroDimensions} wilayah
              </strong>{" "}
              tidak memenuhi kriteria ketertinggalan pada ketiga dimensi (
              {categories.zeroDimensions.join(", ")}).
            </p>
            <p className="mt-3 text-[11px] font-medium text-li-secondary">
              {attributionLabel}
            </p>
          </div>
        </div>
      </Card>

      {/* Complete Transparent 15-Region Typology Table (SSR accessible, no JS required) */}
      <div className="space-y-2">
        <p className="text-xs text-li-secondary md:hidden">
          Geser tabel ke kanan untuk melihat seluruh nilai pembanding median
          2025.
        </p>
        <div
          role="region"
          aria-label="Tabel klasifikasi tipologi tiga dimensi 15 kabupaten/kota tahun 2025"
          tabIndex={0}
          className="overflow-x-auto rounded-2xl border border-li-border bg-li-surface shadow-li-1"
        >
          <table className="w-full min-w-200 border-collapse text-left text-xs">
            <caption className="border-b border-li-border-soft bg-li-canvas px-5 py-3.5 text-left text-xs font-semibold text-li-navy">
              Matriks Tipologi Tiga Dimensi 15 Kabupaten/Kota Tahun 2025
              (Median Pembanding: Kemiskinan{" "}
              {formatIdNumber(medians.kemiskinan, 2)}%, Lama Sekolah{" "}
              {formatIdNumber(medians.rls, 2)} tahun, UHH{" "}
              {formatIdNumber(medians.uhh, 2)} tahun) — {attributionLabel}
            </caption>
            <thead>
              <tr className="border-b border-li-border bg-li-surface-muted text-li-navy">
                <th scope="col" className="px-4 py-3">
                  Kabupaten/Kota
                </th>
                <th scope="col" className="px-3 py-3 text-right">
                  Penduduk Miskin (%) &amp; Δ Median
                </th>
                <th scope="col" className="px-3 py-3 text-right">
                  Lama Sekolah (thn) &amp; Δ Median
                </th>
                <th scope="col" className="px-3 py-3 text-right">
                  Umur Harapan Hidup (thn) &amp; Δ Median
                </th>
                <th scope="col" className="px-3 py-3">
                  Dimensi Memenuhi Kriteria
                </th>
                <th scope="col" className="px-4 py-3">
                  Kategori Tipologi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-li-border-soft">
              {regions.map((r) => (
                <tr
                  key={r.bpsCode}
                  className={
                    r.challengedCount === 3
                      ? "bg-li-warning-bg/30 hover:bg-li-warning-bg/50"
                      : "transition-colors hover:bg-li-canvas"
                  }
                >
                  <th
                    scope="row"
                    className="whitespace-nowrap px-4 py-2.5 font-semibold text-li-navy"
                  >
                    <Link
                      href={`/peta-interaktif/?wilayah=${r.bpsCode}`}
                      prefetch={false}
                      className="inline-flex min-h-11 items-center py-1 hover:text-li-blue-text hover:underline"
                    >
                      {r.region}
                    </Link>{" "}
                    <span className="font-normal text-li-secondary">
                      ({r.administrativeType})
                    </span>
                  </th>
                  <td
                    className={`whitespace-nowrap px-3 py-2.5 text-right tabular-nums ${
                      r.challengedKemiskinan
                        ? "font-bold text-li-amber-text"
                        : "text-li-text"
                    }`}
                  >
                    <div>{formatIdNumber(r.kemiskinan2025, 2)}%</div>
                    <div className="text-[11px] font-normal text-li-secondary">
                      {formatMedianDelta(r.kemiskinanDeltaFromMedian, "pp")}
                    </div>
                  </td>
                  <td
                    className={`whitespace-nowrap px-3 py-2.5 text-right tabular-nums ${
                      r.challengedRls
                        ? "font-bold text-li-amber-text"
                        : "text-li-text"
                    }`}
                  >
                    <div>{formatIdNumber(r.rls2025, 2)}</div>
                    <div className="text-[11px] font-normal text-li-secondary">
                      {formatMedianDelta(r.rlsDeltaFromMedian, "thn")}
                    </div>
                  </td>
                  <td
                    className={`whitespace-nowrap px-3 py-2.5 text-right tabular-nums ${
                      r.challengedUhh
                        ? "font-bold text-li-amber-text"
                        : "text-li-text"
                    }`}
                  >
                    <div>{formatIdNumber(r.uhh2025, 2)}</div>
                    <div className="text-[11px] font-normal text-li-secondary">
                      {formatMedianDelta(r.uhhDeltaFromMedian, "thn")}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-li-text">
                    {r.challengedDimensions.length > 0 ? (
                      <span className="font-medium text-li-navy">
                        {r.challengedDimensions.join(", ")} ({r.challengedCount}
                        /3)
                      </span>
                    ) : (
                      <span className="text-li-secondary">Tidak ada (0/3)</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-li-secondary">
                    {r.categoryLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Alert
        variant="info"
        title="Batas Interpretasi Tipologi Berbasis Median (Bersifat Indikatif, Bukan Indeks Komposit)"
      >
        Tipologi ini bersifat <strong>indikatif</strong> dan bergantung pada
        pemilihan batas median 2025 pada masing-masing dimensi secara terpisah,
        tanpa menggabungkan ketiga indikator menjadi satu skor. Perhatikan jarak
        terhadap median: beberapa wilayah hanya tipis dari batas (misalnya
        Pesawaran −0,16 tahun dari median RLS dan Tanggamus −0,15 tahun dari
        median UHH), sedangkan dua wilayah berada <strong>tepat di median</strong>{" "}
        (Lampung Tengah tepat di median kemiskinan 9,59% dan RLS 8,17 tahun;
        Lampung Timur tepat di median UHH 74,54 tahun) sehingga tidak masuk
        kriteria tantangan pada dimensi tersebut. Kategori ini tidak membuktikan
        sebab-akibat dan dapat menjadi bahan pertimbangan awal sebelum
        pemeriksaan data mikro lebih lanjut. {attributionLabel}
      </Alert>
    </div>
  );
}
