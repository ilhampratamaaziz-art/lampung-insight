"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Card } from "@/components/ui";
import { formatIsoDateId } from "@/lib/data/formatters";

export interface CitationCopyBoxProps {
  readonly datasetVersion: string;
  readonly extractionDate: string;
}

export function CitationCopyBox({
  datasetVersion,
  extractionDate,
}: CitationCopyBoxProps) {
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const formattedExtractionDate = formatIsoDateId(extractionDate);
  const citationText = `Badan Pusat Statistik (BPS) Provinsi Lampung. (2021–2025). Persentase Penduduk Miskin (Seri Maret, var_id=36), Rata-rata Lama Sekolah Metode Baru (var_id=243), dan Umur Harapan Hidup Saat Lahir LF SP2020 (var_id=241) menurut Kabupaten/Kota Provinsi Lampung; Batas Pemetaan Statistik BPS Wilkerstat 2025 Periode 1. Disajikan ulang secara independen oleh SigerScope (${datasetVersion}, ekstraksi ${formattedExtractionDate}).`;

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(citationText);
        setCopied(true);
        setStatusMessage("Teks sitasi berhasil disalin ke papan klip.");
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setCopied(false);
          timerRef.current = null;
        }, 2500);
        return;
      }
      setStatusMessage(
        "Browser membatasi penyalinan otomatis; silakan blok dan salin teks sitasi di bawah."
      );
    } catch {
      setStatusMessage(
        "Penyalinan otomatis ditolak browser; silakan salin teks sitasi secara manual."
      );
    }
  };

  return (
    <Card padding="md" className="space-y-3 bg-li-soft-blue/50">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="li-h4">Format Sitasi Resmi BPS &amp; Platform</h3>
          <p className="mt-0.5 text-xs text-li-secondary">
            Gunakan rujukan berikut saat mengutip angka atau peta dari
            SigerScope.
          </p>
        </div>
        <Button size="sm" onClick={handleCopy}>
          {copied ? "Sitasi Tersalin ✓" : "Salin Sitasi BPS"}
        </Button>
      </div>

      <blockquote className="rounded-xl border border-li-border bg-li-surface p-4 text-xs leading-relaxed text-li-text">
        {citationText}
      </blockquote>

      <p
        role="status"
        aria-live="polite"
        className="min-h-4 text-xs font-semibold text-li-green-text"
      >
        {statusMessage}
      </p>
    </Card>
  );
}
