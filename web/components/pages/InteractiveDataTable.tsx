"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { Badge, EmptyState } from "@/components/ui";
import { toMapIndicatorParam } from "@/lib/maps/map-config";
import type { IndicatorId, RegionCode } from "@/types/data.types";

export interface InteractiveDataTableRow {
  readonly bpsCode: RegionCode;
  readonly canonicalName: string;
  readonly category: "Kabupaten" | "Kota";
  readonly yearValues: Readonly<
    Record<number, { readonly text: string; readonly raw: number | null }>
  >;
  readonly changeText: string;
  readonly changeRaw: number | null;
}

export interface InteractiveDataTableProps {
  readonly indicatorId?: IndicatorId;
  readonly rows: readonly InteractiveDataTableRow[];
  readonly years: readonly number[];
  readonly firstYear: number;
  readonly latestYear: number;
  readonly tableCaption: string;
  readonly sourceFooterText: string;
}

type SortKey = "code" | "name" | "change" | `year-${number}`;
type SortDir = "asc" | "desc";
type CategoryFilter = "all" | "Kabupaten" | "Kota";

export function InteractiveDataTable({
  indicatorId,
  rows,
  years,
  firstYear,
  latestYear,
  tableCaption,
  sourceFooterText,
}: InteractiveDataTableProps) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("code");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (nextKey: SortKey) => {
    if (sortKey === nextKey) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(nextKey);
      setSortDir(nextKey === "code" || nextKey === "name" ? "asc" : "desc");
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = rows.filter((row) => {
      if (category !== "all" && row.category !== category) return false;
      if (!q) return true;
      return (
        row.canonicalName.toLowerCase().includes(q) ||
        row.bpsCode.toLowerCase().includes(q)
      );
    });

    const dir = sortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortKey === "code") {
        return a.bpsCode.localeCompare(b.bpsCode) * dir;
      }
      if (sortKey === "name") {
        return a.canonicalName.localeCompare(b.canonicalName, "id-ID") * dir;
      }
      if (sortKey === "change") {
        const av = a.changeRaw ?? Number.NEGATIVE_INFINITY;
        const bv = b.changeRaw ?? Number.NEGATIVE_INFINITY;
        if (av !== bv) return (av - bv) * dir;
        return a.canonicalName.localeCompare(b.canonicalName, "id-ID");
      }
      const yr = Number(sortKey.replace("year-", ""));
      const av = a.yearValues[yr]?.raw ?? Number.NEGATIVE_INFINITY;
      const bv = b.yearValues[yr]?.raw ?? Number.NEGATIVE_INFINITY;
      if (av !== bv) return (av - bv) * dir;
      return a.canonicalName.localeCompare(b.canonicalName, "id-ID");
    });
  }, [rows, query, category, sortKey, sortDir]);

  const ariaSortFor = (key: SortKey): "ascending" | "descending" | "none" => {
    if (sortKey !== key) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  };

  const sortIndicator = (key: SortKey): string => {
    if (sortKey !== key) return "↕";
    return sortDir === "asc" ? "↑" : "↓";
  };

  return (
    <div className="space-y-3.5">
      {/* Search, Category Filter & Count Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-li-border bg-li-surface p-4 shadow-li-1 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-1 flex-col gap-1.5 sm:max-w-xs">
          <label
            htmlFor={searchId}
            className="text-xs font-semibold text-li-navy"
          >
            Cari Kabupaten/Kota atau Kode BPS
          </label>
          <div className="relative flex items-center">
            <input
              id={searchId}
              name="regionSearch"
              type="search"
              autoComplete="off"
              spellCheck={false}
              maxLength={60}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Contoh: Metro, Lampung Utara, 1806…"
              className="min-h-11 w-full rounded-xl border border-li-border-strong bg-li-surface pr-12 pl-3.5 text-sm text-li-text placeholder:text-li-muted transition-colors hover:border-li-blue"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus kata kunci pencarian"
                title="Hapus kata kunci"
                className="li-pressable absolute right-0 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-r-xl text-sm font-bold text-li-secondary hover:text-li-navy"
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter kategori wilayah"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                ["all", "Semua (15)"],
                ["Kabupaten", "Kabupaten (13)"],
                ["Kota", "Kota (2)"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                aria-pressed={category === val}
                onClick={() => setCategory(val)}
                className={`li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-full border px-3.5 text-xs font-semibold ${
                  category === val
                    ? "border-li-navy bg-li-navy text-li-inverse shadow-li-1"
                    : "border-li-border bg-li-surface text-li-navy hover:border-li-border-strong hover:bg-li-soft-blue"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <Badge variant="primary" className="tabular-nums">
            {filteredAndSorted.length}/{rows.length} wilayah
          </Badge>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-li-secondary">
        <p aria-live="polite">
          Menampilkan{" "}
          <strong className="font-semibold text-li-navy">
            {filteredAndSorted.length}
          </strong>{" "}
          kabupaten/kota ×{" "}
          <strong className="font-semibold text-li-navy">{years.length}</strong>{" "}
          tahun (
          <strong className="font-semibold text-li-navy">
            {filteredAndSorted.length * years.length}
          </strong>
          {filteredAndSorted.length < rows.length
            ? ` dari ${rows.length * years.length}`
            : ""}{" "}
          data resmi BPS). Klik judul kolom untuk mengurutkan.
        </p>
        <p className="md:hidden">
          Geser tabel ke samping untuk melihat seluruh tahun.
        </p>
      </div>

      {filteredAndSorted.length === 0 ? (
        <EmptyState
          title="Wilayah tidak ditemukan"
          description={`Tidak ada kabupaten/kota yang cocok dengan pencarian “${query}” pada filter terpilih.`}
          action={
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="li-pressable inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-li-navy bg-li-navy px-4 text-xs font-semibold text-li-inverse hover:bg-li-navy-hover"
            >
              Reset Pencarian
            </button>
          }
        />
      ) : (
        <div
          role="region"
          aria-label={tableCaption}
          tabIndex={0}
          className="overflow-x-auto rounded-2xl border border-li-border bg-li-surface shadow-li-1"
        >
          <table className="w-full min-w-176 border-collapse text-left text-sm">
            <caption className="border-b border-li-border-soft bg-li-canvas px-5 py-3.5 text-left text-xs font-semibold text-li-navy">
              {tableCaption}
            </caption>
            <thead>
              <tr className="border-b border-li-border bg-li-surface-muted text-xs font-semibold text-li-navy">
                <th
                  scope="col"
                  aria-sort={ariaSortFor("name")}
                  className="px-5 py-2"
                >
                  <button
                    type="button"
                    onClick={() => handleSort("name")}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1 font-semibold text-li-navy hover:text-li-blue-text"
                  >
                    <span>Kabupaten/Kota</span>
                    <span
                      aria-hidden="true"
                      className="text-[11px] text-li-secondary"
                    >
                      {sortIndicator("name")}
                    </span>
                  </button>
                </th>
                {years.map((year) => {
                  const key: SortKey = `year-${year}`;
                  return (
                    <th
                      key={year}
                      scope="col"
                      aria-sort={ariaSortFor(key)}
                      className="px-3.5 py-2 text-right tabular-nums"
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(key)}
                        className="inline-flex min-h-11 cursor-pointer items-center justify-end gap-1 font-semibold text-li-navy hover:text-li-blue-text"
                      >
                        <span>{year}</span>
                        <span
                          aria-hidden="true"
                          className="text-[11px] text-li-secondary"
                        >
                          {sortIndicator(key)}
                        </span>
                      </button>
                    </th>
                  );
                })}
                <th
                  scope="col"
                  aria-sort={ariaSortFor("change")}
                  className="px-5 py-2 text-right tabular-nums"
                >
                  <button
                    type="button"
                    onClick={() => handleSort("change")}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-end gap-1 font-semibold text-li-navy hover:text-li-blue-text"
                  >
                    <span>
                      Perubahan {firstYear}–{latestYear}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-[11px] text-li-secondary"
                    >
                      {sortIndicator("change")}
                    </span>
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-li-border-soft">
              {filteredAndSorted.map((row) => (
                <tr
                  key={row.bpsCode}
                  className="odd:bg-li-surface even:bg-li-canvas/55 transition-colors hover:bg-li-soft-blue/40"
                >
                  <th
                    scope="row"
                    className="whitespace-nowrap px-5 py-0.5 font-medium text-li-navy"
                  >
                    <Link
                      href={
                        indicatorId
                          ? `/peta-interaktif/?wilayah=${row.bpsCode}&indikator=${toMapIndicatorParam(indicatorId)}`
                          : `/peta-interaktif/?wilayah=${row.bpsCode}`
                      }
                      prefetch={false}
                      className="inline-flex min-h-11 items-center rounded-sm py-1.5 font-semibold transition-colors hover:text-li-blue-text hover:underline"
                    >
                      <span>{row.canonicalName}</span>
                      <span className="ml-2 font-mono text-[11px] font-normal text-li-secondary tabular-nums">
                        ({row.bpsCode})
                      </span>
                    </Link>
                  </th>
                  {years.map((year) => (
                    <td
                      key={year}
                      className="whitespace-nowrap px-3.5 py-2.5 text-right text-li-text tabular-nums"
                    >
                      {row.yearValues[year]?.text ?? "Tidak tersedia"}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-5 py-2.5 text-right font-semibold text-li-navy tabular-nums">
                    {row.changeText}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs leading-relaxed text-li-secondary">
        {sourceFooterText}
      </p>
    </div>
  );
}
