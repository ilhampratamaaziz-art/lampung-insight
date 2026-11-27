"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { Badge, Card } from "@/components/ui";
import type { RegionCode } from "@/types/data.types";

export interface QuickRegionProfile {
  readonly bpsCode: RegionCode;
  readonly canonicalName: string;
  readonly category: "Kabupaten" | "Kota";
  readonly kemiskinan2025: string;
  readonly kemiskinanDelta: string;
  readonly rls2025: string;
  readonly rlsDelta: string;
  readonly uhh2025: string;
  readonly uhhDelta: string;
}

export interface QuickRegionExplorerProps {
  readonly profiles: readonly QuickRegionProfile[];
}

const FEATURED_CODES: readonly RegionCode[] = ["1806", "1872", "1871", "1811"];

export function QuickRegionExplorer({ profiles }: QuickRegionExplorerProps) {
  const selectId = useId();
  const [selectedCode, setSelectedCode] = useState<RegionCode>(
    profiles[0]?.bpsCode ?? "1801"
  );

  const activeProfile = useMemo(
    () => profiles.find((p) => p.bpsCode === selectedCode) ?? profiles[0],
    [profiles, selectedCode]
  );

  if (!activeProfile) return null;

  return (
    <Card padding="lg" className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1">
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold text-li-navy"
          >
            Pilih Kabupaten/Kota untuk Pratinjau Profil 3 Indikator (2025)
          </label>
          <select
            id={selectId}
            value={activeProfile.bpsCode}
            onChange={(e) => setSelectedCode(e.target.value as RegionCode)}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-li-border-strong bg-li-surface px-3.5 text-sm font-medium text-li-navy transition-colors hover:border-li-blue focus-visible:outline-2 focus-visible:outline-li-blue sm:max-w-md"
          >
            {profiles.map((p) => (
              <option key={p.bpsCode} value={p.bpsCode}>
                {p.canonicalName} (BPS {p.bpsCode} · {p.category})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-li-secondary">
            Wilayah sorotan:
          </span>
          {FEATURED_CODES.map((code) => {
            const p = profiles.find((item) => item.bpsCode === code);
            if (!p) return null;
            const isSelected = p.bpsCode === activeProfile.bpsCode;
            return (
              <button
                key={code}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCode(code)}
                className={`li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-full border px-3.5 text-xs font-semibold ${
                  isSelected
                    ? "border-li-navy bg-li-navy text-li-inverse shadow-li-1"
                    : "border-li-border bg-li-surface text-li-navy hover:border-li-border-strong hover:bg-li-soft-blue"
                }`}
              >
                {p.canonicalName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Region 3-Indicator Snapshot */}
      <div
        aria-live="polite"
        className="rounded-2xl border border-li-border bg-li-canvas p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-li-divider pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-xl font-bold text-li-navy">
              {activeProfile.canonicalName}
            </h3>
            <Badge variant="neutral">BPS {activeProfile.bpsCode}</Badge>
            <Badge variant="primary">{activeProfile.category}</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/peta-interaktif/?wilayah=${activeProfile.bpsCode}`}
              prefetch={false}
              className="li-pressable inline-flex min-h-11 items-center rounded-xl bg-li-navy px-4 text-xs font-semibold text-li-inverse shadow-li-1 hover:bg-li-navy-hover"
            >
              Fokus di Peta 2025 →
            </Link>
            <Link
              href={`/analisis-data/?wilayah=${activeProfile.bpsCode}#pembanding-wilayah`}
              prefetch={false}
              className="li-pressable inline-flex min-h-11 items-center rounded-xl border border-li-border-strong bg-li-surface px-4 text-xs font-semibold text-li-navy hover:border-li-navy hover:bg-li-surface-muted"
            >
              Bandingkan Wilayah
            </Link>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="rounded-xl border border-li-border border-t-2 border-t-li-blue bg-li-surface p-4 shadow-li-1">
            <p className="text-xs font-semibold text-li-blue-text">
              Kemiskinan (2025)
            </p>
            <p className="mt-1.5 font-heading text-2xl font-extrabold text-li-navy tabular-nums">
              {activeProfile.kemiskinan2025}
            </p>
            <p className="mt-1 text-xs text-li-secondary tabular-nums">
              Perubahan 2021–2025:{" "}
              <strong className="font-semibold text-li-navy">
                {activeProfile.kemiskinanDelta}
              </strong>
            </p>
          </div>

          <div className="rounded-xl border border-li-border border-t-2 border-t-li-green bg-li-surface p-4 shadow-li-1">
            <p className="text-xs font-semibold text-li-green-text">
              Pendidikan — RLS (2025)
            </p>
            <p className="mt-1.5 font-heading text-2xl font-extrabold text-li-navy tabular-nums">
              {activeProfile.rls2025}
            </p>
            <p className="mt-1 text-xs text-li-secondary tabular-nums">
              Perubahan 2021–2025:{" "}
              <strong className="font-semibold text-li-navy">
                {activeProfile.rlsDelta}
              </strong>
            </p>
          </div>

          <div className="rounded-xl border border-li-border border-t-2 border-t-li-amber bg-li-surface p-4 shadow-li-1">
            <p className="text-xs font-semibold text-li-amber-text">
              Kesehatan — UHH (2025)
            </p>
            <p className="mt-1.5 font-heading text-2xl font-extrabold text-li-navy tabular-nums">
              {activeProfile.uhh2025}
            </p>
            <p className="mt-1 text-xs text-li-secondary tabular-nums">
              Perubahan 2021–2025:{" "}
              <strong className="font-semibold text-li-navy">
                {activeProfile.uhhDelta}
              </strong>
            </p>
          </div>
        </div>
      </div>

      {/* All 15 clickable region chips */}
      <div>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-li-secondary">
          <p>
            Klik wilayah mana saja untuk memuat pratinjau cepat, atau buka
            langsung di Peta Interaktif 2025.
          </p>
          <span className="tabular-nums">
            Diurutkan menurut kode BPS (1801–1872), bukan peringkat
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((region) => {
            const isSelected = region.bpsCode === activeProfile.bpsCode;
            return (
              <button
                key={region.bpsCode}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCode(region.bpsCode)}
                className={`li-pressable flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-sm ${
                  isSelected
                    ? "border-li-blue bg-li-soft-blue text-li-navy shadow-li-1"
                    : "border-li-border bg-li-surface text-li-text hover:border-li-border-strong hover:bg-li-canvas"
                }`}
              >
                <span className="min-w-0 truncate">
                  <span className="font-semibold text-li-navy">
                    {region.canonicalName}
                  </span>
                  <span className="ml-2 text-xs text-li-secondary tabular-nums">
                    BPS {region.bpsCode}
                  </span>
                </span>
                <Badge variant={isSelected ? "primary" : "neutral"} className="shrink-0">
                  {region.category}
                </Badge>
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
