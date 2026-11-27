import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout";
import { Card } from "@/components/ui";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Halaman Tidak Ditemukan (404)",
  description:
    "Alamat halaman yang Anda tuju tidak tersedia di Lampung Insight. Kembali ke Beranda atau jelajahi data pembangunan 15 kabupaten/kota Provinsi Lampung.",
  noIndex: true,
});

export default function NotFoundPage() {
  return (
    <Container className="py-12 md:py-20">
      <Card padding="lg" className="overflow-hidden">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left: Clean Swiss Editorial 404 Message */}
          <div className="lg:col-span-7">
            <p className="font-heading text-6xl leading-none font-extrabold tracking-tight text-li-navy tabular-nums sm:text-7xl">
              404
            </p>

            <h1 className="mt-4 font-heading text-2xl font-bold tracking-tight text-balance text-li-navy sm:text-3xl">
              Halaman Tidak Ditemukan
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-li-secondary sm:text-base">
              Maaf, halaman yang Anda cari tidak tersedia pada platform{" "}
              <strong className="font-semibold text-li-navy">
                Lampung Insight
              </strong>{" "}
              atau telah dipindahkan. Kembali ke Beranda atau lanjutkan
              eksplorasi statistik Provinsi Lampung melalui tautan di bawah.
            </p>

            <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Link
                href="/"
                prefetch={false}
                className="li-pressable inline-flex min-h-12 items-center justify-center rounded-xl border border-li-navy bg-li-navy px-6 text-sm font-semibold text-li-inverse shadow-li-1 hover:bg-li-navy-hover"
              >
                Kembali ke Beranda
              </Link>
              <Link
                href="/peta-interaktif/"
                prefetch={false}
                className="li-pressable inline-flex min-h-12 items-center justify-center rounded-xl border border-li-border-strong bg-li-surface px-6 text-sm font-semibold text-li-navy hover:border-li-navy hover:bg-li-surface-muted"
              >
                Buka Peta Interaktif
              </Link>
            </div>

            <div className="mt-8 border-t border-li-border-soft pt-5">
              <p className="text-xs font-semibold text-li-secondary">
                Halaman analitik yang tersedia:
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                {[
                  { href: "/kemiskinan/", label: "Kemiskinan" },
                  { href: "/pendidikan/", label: "Pendidikan (RLS)" },
                  { href: "/kesehatan/", label: "Kesehatan (UHH)" },
                  { href: "/analisis-data/", label: "Analisis Data" },
                  { href: "/metodologi/", label: "Metodologi & Sumber" },
                ].map((dest) => (
                  <Link
                    key={dest.href}
                    href={dest.href}
                    prefetch={false}
                    className="inline-flex min-h-11 items-center rounded-xl border border-li-border bg-li-canvas px-3.5 font-semibold text-li-navy transition-colors hover:border-li-blue hover:bg-li-soft-blue"
                  >
                    {dest.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Crisp Swiss Geometric Wayfinding Graphic */}
          <div className="lg:col-span-5">
            <div
              aria-hidden="true"
              className="relative flex aspect-4/3 items-center justify-center rounded-2xl border border-li-border-soft bg-li-soft-blue/70 p-6"
            >
              <svg
                viewBox="0 0 360 270"
                className="h-full w-full max-w-sm"
                fill="none"
              >
                {/* Soft cartographic coordinate rings */}
                <circle cx="180" cy="135" r="108" stroke="#BBD5E8" strokeWidth="1" strokeDasharray="4 5" />
                <circle cx="180" cy="135" r="74" stroke="#76A9CE" strokeWidth="1.2" strokeOpacity="0.6" />
                <circle cx="180" cy="135" r="38" fill="#FFFFFF" stroke="#DCE5EE" strokeWidth="1.5" />
                {/* Coordinate grid axes */}
                <line x1="40" y1="135" x2="320" y2="135" stroke="#DCE5EE" strokeWidth="1" />
                <line x1="180" y1="20" x2="180" y2="250" stroke="#DCE5EE" strokeWidth="1" />
                {/* Architectural directional signpost */}
                <rect x="176" y="72" width="8" height="128" rx="4" fill="#102B4E" />
                <path d="M184 88H256L268 100L256 112H184V88Z" fill="#174A78" />
                <path d="M176 116H104L92 128L104 140H176V116Z" fill="#347EAE" />
                <path d="M184 146H240L250 156L240 166H184V146Z" fill="#76A9CE" />
                {/* Signpost detail lines */}
                <rect x="196" y="97" width="44" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.85" />
                <rect x="118" y="125" width="42" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.85" />
                <rect x="196" y="153" width="32" height="5" rx="2.5" fill="#102B4E" fillOpacity="0.65" />
                {/* Base plinth */}
                <rect x="148" y="198" width="64" height="8" rx="4" fill="#102B4E" fillOpacity="0.18" />
                {/* Accent nodes */}
                <circle cx="288" cy="68" r="5" fill="#D69A37" />
                <circle cx="72" cy="196" r="4" fill="#27856A" />
                <circle cx="294" cy="196" r="6" fill="#3D86B8" fillOpacity="0.35" />
              </svg>
            </div>
          </div>
        </div>
      </Card>
    </Container>
  );
}
