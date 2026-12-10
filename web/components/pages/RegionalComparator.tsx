"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Badge, Button, Card, EmptyState, MiniSparkline } from "@/components/ui";
import { INDICATOR_SPARK_COLORS } from "@/lib/charts/chart-theme";
import { formatIdNumber } from "@/lib/data/formatters";
import {
  DEFAULT_COMPARATOR_CODES,
  buildComparatorQueryUrl,
  parseComparatorSearchParams,
} from "@/lib/url/comparator-url";
import type { IndicatorId, RegionCode } from "@/types/data.types";

export interface ComparatorIndicatorEntry {
  readonly value2021: string;
  readonly value2025: string;
  readonly deltaLabel: string;
  readonly rank2025: number;
  readonly series: readonly { readonly year: number; readonly value: number }[];
}

export interface ComparatorRegionRecord {
  readonly bpsCode: RegionCode;
  readonly canonicalName: string;
  readonly category: "Kabupaten" | "Kota";
  readonly indicators: Readonly<Record<IndicatorId, ComparatorIndicatorEntry>>;
}

export interface RegionalComparatorProps {
  readonly regions: readonly ComparatorRegionRecord[];
}

const PRESETS: readonly {
  readonly id: string;
  readonly label: string;
  readonly codes: readonly RegionCode[];
}[] = [
  {
    id: "urban-vs-high-poverty",
    label: "Kota vs Beban Tertinggi & Terendah",
    codes: ["1871", "1872", "1806", "1811"],
  },
  {
    id: "west-coast",
    label: "Koridor Barat & Pesisir",
    codes: ["1801", "1802", "1813"],
  },
  {
    id: "fastest-movers",
    label: "Perubahan Terbesar 2021–2025",
    codes: ["1809", "1804", "1872"],
  },
];

const INDICATOR_ROWS: readonly {
  readonly id: IndicatorId;
  readonly label: string;
  readonly rankRule: string;
  readonly stroke: string;
}[] = [
  {
    id: "kemiskinan",
    label: "Kemiskinan (% · Seri Maret)",
    rankRule: "#1 = kemiskinan terendah",
    stroke: INDICATOR_SPARK_COLORS.kemiskinan,
  },
  {
    id: "rls",
    label: "Pendidikan — RLS (Tahun · Metode Baru)",
    rankRule: "#1 = RLS tertinggi",
    stroke: INDICATOR_SPARK_COLORS.rls,
  },
  {
    id: "uhh",
    label: "Kesehatan — UHH (Tahun · LF SP2020)",
    rankRule: "#1 = UHH tertinggi",
    stroke: INDICATOR_SPARK_COLORS.uhh,
  },
];

function formatDescriptiveRank2025(rank: number): string {
  if (!Number.isFinite(rank) || rank <= 0) {
    return "Tidak tersedia";
  }
  const formatted = Number.isInteger(rank)
    ? String(rank)
    : formatIdNumber(rank, 1);
  return `#${formatted}/15`;
}

export function RegionalComparator({ regions }: RegionalComparatorProps) {
  const [selectedCodes, setSelectedCodes] = useState<readonly RegionCode[]>(
    DEFAULT_COMPARATOR_CODES
  );
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [urlNotice, setUrlNotice] = useState<string | null>(null);
  const [actionHint, setActionHint] = useState<string | null>(null);

  const regionsByCode = useMemo(() => {
    const map = new Map<RegionCode, ComparatorRegionRecord>();
    for (const r of regions) map.set(r.bpsCode, r);
    return map;
  }, [regions]);

  const regionLookup = useMemo(
    () =>
      regions.map((r) => ({
        kodeWilayah: r.bpsCode,
        kabupatenKota: r.canonicalName,
      })),
    [regions]
  );

  const applyUrlSearchToState = useCallback(
    (search: string) => {
      const parsed = parseComparatorSearchParams(search, regionLookup);
      setSelectedCodes(parsed.selectedCodes);
      setUrlNotice(parsed.notice);
    },
    [regionLookup]
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    let rafId: number | null = null;
    if (window.location.search) {
      rafId = window.requestAnimationFrame(() => {
        applyUrlSearchToState(window.location.search);
      });
    }

    const handlePopState = () => {
      applyUrlSearchToState(window.location.search);
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [applyUrlSearchToState]);

  const pushComparatorUrlState = useCallback(
    (nextCodes: readonly RegionCode[]) => {
      if (typeof window === "undefined") return;
      const currentFull = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      const nextFull = buildComparatorQueryUrl(
        window.location.pathname,
        window.location.search,
        window.location.hash,
        nextCodes
      );
      if (nextFull !== currentFull) {
        window.history.pushState(null, "", nextFull);
      }
    },
    []
  );

  const selectedRegions = useMemo(
    () =>
      selectedCodes
        .map((c) => regionsByCode.get(c))
        .filter((r): r is ComparatorRegionRecord => r !== undefined),
    [selectedCodes, regionsByCode]
  );

  const activePresetId = useMemo(() => {
    const activeSet = new Set(selectedCodes);
    const found = PRESETS.find(
      (preset) =>
        preset.codes.length === selectedCodes.length &&
        preset.codes.every((c) => activeSet.has(c))
    );
    return found?.id ?? null;
  }, [selectedCodes]);

  const updateSelectedCodes = useCallback(
    (nextCodes: readonly RegionCode[]) => {
      setSelectedCodes(nextCodes);
      setUrlNotice(null);
      setActionHint(null);
      pushComparatorUrlState(nextCodes);
    },
    [pushComparatorUrlState]
  );

  const toggleRegion = useCallback(
    (code: RegionCode) => {
      const isSelected = selectedCodes.includes(code);
      if (isSelected && selectedCodes.length <= 1) {
        setActionHint(
          "Pertahankan minimal 1 wilayah atau tekan tombol Kosongkan untuk mengatur ulang pilihan."
        );
        return;
      }
      const nextCodes = isSelected
        ? selectedCodes.filter((c) => c !== code)
        : selectedCodes.length >= 4
          ? [...selectedCodes.slice(1), code]
          : [...selectedCodes, code];
      updateSelectedCodes(nextCodes);
      if (!isSelected && selectedCodes.length < 4 && nextCodes.length === 4) {
        setPickerOpen(false);
      }
    },
    [selectedCodes, updateSelectedCodes]
  );

  const showRegionPicker = pickerOpen;

  return (
    <Card padding="lg" accent="navy" className="space-y-4">
      {urlNotice && (
        <Alert variant="info" title="Informasi Parameter Pembanding Wilayah">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs leading-relaxed sm:text-sm">
              {urlNotice}
            </span>
            <button
              type="button"
              onClick={() => setUrlNotice(null)}
              className="li-pressable inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-li-info-border bg-li-surface px-4 text-xs font-semibold text-li-info-fg hover:bg-li-canvas"
            >
              Mengerti
            </button>
          </div>
        </Alert>
      )}

      {/* Preset & Counter Bar */}
      <div className="flex flex-col gap-3 border-b border-li-border-soft pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-li-navy">
            Preset cepat:
          </span>
          {PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => updateSelectedCodes(preset.codes)}
                className={`li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-full border px-3.5 text-xs font-semibold ${
                  isActive
                    ? "border-li-navy bg-li-navy text-li-inverse shadow-li-1"
                    : "border-li-border bg-li-surface text-li-navy hover:border-li-border-strong hover:bg-li-soft-blue"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={selectedRegions.length >= 2 ? "primary" : "warning"}>
            {selectedRegions.length}/4 Wilayah Dipilih
          </Badge>
          <button
            type="button"
            aria-expanded={showRegionPicker}
            onClick={() => setPickerOpen((open) => !open)}
            className="li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-li-border-strong bg-li-surface px-3.5 text-xs font-semibold text-li-navy hover:border-li-navy hover:bg-li-surface-muted"
          >
            {showRegionPicker
              ? "Tutup Daftar Wilayah"
              : `Ubah Wilayah (${selectedRegions.length} dipilih)`}
          </button>
          {selectedRegions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                updateSelectedCodes([]);
                setPickerOpen(true);
              }}
              className="li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-li-border bg-li-canvas px-3.5 text-xs font-semibold text-li-secondary hover:text-li-navy"
            >
              Kosongkan
            </button>
          )}
        </div>
      </div>

      {/* Selected Active Chips */}
      {selectedRegions.length > 0 && !showRegionPicker && (
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-li-secondary">Wilayah aktif:</span>
            {selectedRegions.map((reg) => (
              <button
                key={reg.bpsCode}
                type="button"
                aria-label={`Hapus ${reg.canonicalName} dari perbandingan`}
                onClick={() => toggleRegion(reg.bpsCode)}
                className="li-pressable inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-li-info-border bg-li-soft-blue px-3.5 text-xs font-semibold text-li-navy hover:border-li-navy hover:bg-li-canvas"
              >
                <span>{reg.canonicalName}</span>
                <span aria-hidden="true" className="text-li-secondary">
                  ×
                </span>
              </button>
            ))}
          </div>
          {actionHint && (
            <p role="status" aria-live="polite" className="text-xs font-medium text-li-amber-text">
              {actionHint}
            </p>
          )}
        </div>
      )}

      {/* Collapsible 15-Region Toggle Chips */}
      {showRegionPicker && (
        <div className="rounded-2xl border border-li-border-soft bg-li-canvas p-4">
          <p className="mb-2.5 text-xs text-li-secondary">
            Pilih <strong>2 hingga 4 kabupaten/kota</strong> untuk membandingkan
            ketiga indikator secara berdampingan (memilih wilayah ke-5 akan
            menggantikan pilihan paling awal):
          </p>
          <div
            role="group"
            aria-label="Pilih 2 sampai 4 kabupaten/kota untuk dibandingkan"
            className="flex flex-wrap gap-1.5"
          >
            {regions.map((region) => {
              const active = selectedCodes.includes(region.bpsCode);
              return (
                <button
                  key={region.bpsCode}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleRegion(region.bpsCode)}
                  className={`li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-full border px-3.5 text-xs font-semibold ${
                    active
                      ? "border-li-navy bg-li-navy text-li-inverse"
                      : "border-li-border bg-li-surface text-li-text hover:border-li-border-strong hover:bg-li-soft-blue"
                  }`}
                >
                  {region.canonicalName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedRegions.length < 2 ? (
        <EmptyState
          title="Pilih minimal 2 kabupaten/kota"
          description="Aktifkan sedikitnya dua wilayah di atas atau gunakan salah satu preset cepat untuk menampilkan perbandingan indikator 2021–2025 secara berdampingan."
          action={
            <Button size="sm" onClick={() => updateSelectedCodes(PRESETS[0]!.codes)}>
              Muat Preset Perbandingan Utama
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-li-secondary md:hidden">
            Geser tabel ke samping untuk melihat seluruh wilayah pembanding.
          </p>
          <div
            role="region"
            aria-label="Tabel perbandingan berdampingan 2 hingga 4 kabupaten/kota"
            tabIndex={0}
            className="overflow-x-auto rounded-2xl border border-li-border bg-li-surface"
          >
            <table className="w-full min-w-176 border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-li-border bg-li-surface-muted">
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-xs font-bold text-li-navy"
                  >
                    Indikator &amp; Aturan Peringkat
                  </th>
                  {selectedRegions.map((reg) => (
                    <th key={reg.bpsCode} scope="col" className="px-4 py-3.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-heading text-sm font-bold text-li-navy">
                          {reg.canonicalName}
                        </span>
                        <span className="text-xs font-normal text-li-secondary tabular-nums">
                          BPS {reg.bpsCode} · {reg.category}
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-li-border-soft">
                {INDICATOR_ROWS.map((ind) => (
                  <tr key={ind.id} className="align-top transition-colors hover:bg-li-canvas/60">
                    <th scope="row" className="px-5 py-4">
                      <p className="font-semibold text-li-navy">{ind.label}</p>
                      <p className="mt-0.5 text-xs font-normal text-li-secondary">
                        {ind.rankRule}
                      </p>
                    </th>
                    {selectedRegions.map((reg) => {
                      const cell = reg.indicators[ind.id];
                      return (
                        <td
                          key={reg.bpsCode}
                          className="px-4 py-4 tabular-nums"
                        >
                          <p className="font-heading text-xl font-extrabold text-li-navy">
                            {cell.value2025}
                          </p>
                          <p className="mt-0.5 text-xs text-li-secondary">
                            2021: {cell.value2021} ·{" "}
                            <strong className="font-semibold text-li-navy">
                              {cell.deltaLabel}
                            </strong>
                          </p>
                          <p className="mt-1 text-xs font-semibold text-li-blue-text">
                            Peringkat 2025:{" "}
                            {formatDescriptiveRank2025(cell.rank2025)}
                          </p>
                          <div className="mt-2.5">
                            <MiniSparkline
                              series={cell.series}
                              strokeColor={ind.stroke}
                              ariaLabel={`Lintasan 2021–2025 ${ind.label} ${reg.canonicalName}: ${cell.value2021} ke ${cell.value2025}`}
                            />
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}

                <tr className="bg-li-canvas">
                  <th
                    scope="row"
                    className="px-5 py-3 text-xs font-semibold text-li-secondary"
                  >
                    Eksplorasi Spasial 2025
                  </th>
                  {selectedRegions.map((reg) => (
                    <td key={reg.bpsCode} className="px-4 py-2.5">
                      <Link
                        href={`/peta-interaktif/?wilayah=${reg.bpsCode}`}
                        prefetch={false}
                        className="inline-flex min-h-11 items-center text-xs font-semibold text-li-blue-text hover:text-li-navy hover:underline"
                      >
                        Lihat di Peta →
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <Alert variant="info" title="Catatan Perbandingan Tanpa Skor Gabungan">
            Perbandingan di atas menampilkan tiap indikator secara terpisah
            sesuai presisi asli dataset BPS 2021–2025. SigerScope tidak
            menghitung indeks gabungan maupun menobatkan &ldquo;wilayah
            terbaik&rdquo; secara komposit.
          </Alert>
        </div>
      )}
    </Card>
  );
}
