import type { Metadata } from "next";
import { IndicatorDetailTemplate } from "@/components/pages";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Kemiskinan di Provinsi Lampung (2021–2025)",
  description:
    "Data resmi BPS Persentase Penduduk Miskin (var_id=36, seri Maret) untuk 15 kabupaten/kota di Provinsi Lampung periode 2021–2025 lengkap dengan tabel, ringkasan, dan unduhan CSV.",
  pathname: "/kemiskinan/",
  keywords: ["kemiskinan Lampung", "Persentase Penduduk Miskin", "BPS var_id 36"],
});

export default function KemiskinanPage() {
  return (
    <IndicatorDetailTemplate
      indicatorId="kemiskinan"
      routeHref="/kemiskinan/"
      pageTitle="Kemiskinan di Provinsi Lampung"
      breadcrumbLabel="Kemiskinan"
      contextLabel="Penduduk miskin (%) · Seri Maret 2021–2025"
      pageDescription="Persentase penduduk yang berada di bawah garis kemiskinan pada 15 kabupaten/kota di Provinsi Lampung selama 2021–2025 berdasarkan data resmi BPS (seri Maret)."
      accent="poverty"
      periodBadgeLabel="Seri Maret"
      plainLanguageExplanation="Persentase Penduduk Miskin (Headcount Index — P0) menunjukkan proporsi penduduk di suatu kabupaten/kota yang memiliki rata-rata pengeluaran per kapita per bulan di bawah Garis Kemiskinan yang ditetapkan oleh Badan Pusat Statistik (BPS)."
      methodologyPoints={[
        "Seluruh observasi kabupaten/kota mengacu pada seri periode Maret yang terverifikasi silang dengan tabel resmi BPS Provinsi Lampung; tidak dicampur dengan seri periode September.",
        "Variabel yang digunakan adalah Persentase Penduduk Miskin (var_id=36, satuan persen) dan tidak diganti dengan jumlah absolut penduduk miskin (var_id=34).",
        "Rata-rata tahunan pada ringkasan adalah rata-rata aritmetika sederhana atas 15 kabupaten/kota, bukan angka agregat resmi Provinsi Lampung berbobot jumlah penduduk.",
        "Penurunan persentase kemiskinan antar-tahun merupakan gambaran deskriptif data dan tidak secara otomatis membuktikan penyebab atau dampak kebijakan tertentu.",
      ]}
      regionalComparisonIntro="Berdasarkan analisis deskriptif tervalidasi periode 2021–2025, seluruh 15 kabupaten/kota mengalami penurunan persentase penduduk miskin dengan rata-rata sederhana turun −2,60 poin persentase (12,15% menjadi 9,55%). Lampung Utara tetap tertinggi setiap tahun (15,78% pada 2025) dan Mesuji terendah (5,92%), dengan penurunan terbesar di Pesawaran (−4,18 pp) serta rentang maksimum–minimum (gap) menyempit 2,23 pp dari 12,09 pp (2021) menjadi 9,86 pp (2025)."
    />
  );
}
