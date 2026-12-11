"use client";

import Link from "next/link";
import type { ApprovedYear, IndicatorId } from "@/types/data.types";
import {
  MAP_INDICATOR_CONFIGS,
  type FisherJenksClassId,
} from "@/lib/maps/map-config";

export interface FisherJenksLegendProps {
  readonly indicatorId: IndicatorId;
  readonly activeYear?: ApprovedYear;
  readonly classCounts: Readonly<Record<FisherJenksClassId, number>>;
  readonly activeClassFilter: FisherJenksClassId | null;
  readonly onToggleClass: (classId: FisherJenksClassId | null) => void;
}

/**
 * Interactive 5-class Fisher–Jenks choropleth legend using pooled 5-year thresholds (2021–2025).
 * Clicking a class pill highlights only the polygons belonging to that class.
 */
export function FisherJenksLegend({
  indicatorId,
  activeYear = 2025,
  classCounts,
  activeClassFilter,
  onToggleClass,
}: FisherJenksLegendProps) {
  const cfg = MAP_INDICATOR_CONFIGS[indicatorId];

  return (
    <div className="rounded-2xl border border-li-border bg-li-surface px-4 py-3.5 shadow-li-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <p className="font-heading text-xs font-bold text-li-navy">
            Legenda Klasifikasi Fisher–Jenks (5 Kelas · GVF = {cfg.gvf} · Tahun {activeYear})
          </p>
          <span className="text-[11px] text-li-secondary">
            · Klik kelas untuk menyaring sorotan peta
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/metodologi/#klasifikasi-peta"
            prefetch={false}
            className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-semibold text-li-blue-text transition-colors hover:text-li-navy hover:underline"
          >
            Pelajari metode →
          </Link>
          {activeClassFilter !== null && (
            <button
              type="button"
              onClick={() => onToggleClass(null)}
              className="li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-li-border-strong bg-li-canvas px-3 text-xs font-semibold text-li-navy hover:bg-li-surface-muted"
            >
              Tampilkan Semua Kelas
            </button>
          )}
        </div>
      </div>

      <div
        role="group"
        aria-label={`Filter kelas legenda Fisher-Jenks untuk ${cfg.officialName}`}
        className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
      >
        {cfg.classes.map((cls) => {
          const count = classCounts[cls.id] ?? 0;
          const isActive = activeClassFilter === cls.id;
          const isDimmed = activeClassFilter !== null && !isActive;

          return (
            <button
              key={cls.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onToggleClass(isActive ? null : cls.id)}
              className={`li-pressable flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left xl:px-2 ${
                isActive
                  ? "border-li-navy bg-li-soft-blue/70 ring-2 ring-li-navy/20"
                  : "border-li-border bg-li-surface hover:border-li-border-strong hover:bg-li-surface-muted/70"
              } ${isDimmed ? "opacity-55" : "opacity-100"}`}
            >
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-black/15 font-mono text-[10px] font-bold"
                style={{
                  backgroundColor: cls.fillHex,
                  color: cls.textHex,
                }}
              >
                <span className="sr-only">Kelas </span>
                {cls.id}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] leading-snug font-semibold text-li-navy tabular-nums sm:text-[11.5px]">
                  {cls.rangeLabel}
                </span>
                <span className="block text-[11px] text-li-secondary tabular-nums">
                  {count} wilayah
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 space-y-1.5 border-l-2 border-l-li-gold pl-2.5 text-[11px] leading-relaxed text-li-secondary">
        <p>
          <strong className="font-semibold text-li-navy">
            Skala pembanding antartahun:
          </strong>{" "}
          Batas kelas Fisher–Jenks dihitung sama dari gabungan data 5 tahun
          (2021–2025, 75 observasi per indikator) supaya perubahan warna
          antartahun dapat dibandingkan secara langsung.
        </p>
        <p>
          {cfg.preferredDirection === "lower" ? (
            <>
              <strong className="font-semibold text-li-navy">
                Cara baca warna &amp; satuan:
              </strong>{" "}
              warna lebih terang menunjukkan persentase penduduk miskin lebih
              rendah (lebih baik), sedangkan warna lebih gelap menunjukkan
              persentase lebih tinggi; satuan perubahan{" "}
              <strong className="font-semibold text-li-navy">pp</strong> berarti
              persentase poin (selisih langsung antar angka persen).
            </>
          ) : (
            <>
              <strong className="font-semibold text-li-navy">
                Cara baca warna:
              </strong>{" "}
              warna lebih gelap menunjukkan nilai{" "}
              {cfg.id === "rls"
                ? "Rata-rata Lama Sekolah (RLS)"
                : "Umur Harapan Hidup (UHH)"}{" "}
              lebih tinggi (lebih baik), sedangkan warna lebih terang menunjukkan
              nilai lebih rendah.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
