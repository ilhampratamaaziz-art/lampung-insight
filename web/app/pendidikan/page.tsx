import type { Metadata } from "next";
import { IndicatorDetailTemplate } from "@/components/pages";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Pendidikan di Provinsi Lampung — Rata-rata Lama Sekolah (2021–2025)",
  description:
    "Data resmi BPS Rata-rata Lama Sekolah Metode Baru (var_id=243) untuk 15 kabupaten/kota di Provinsi Lampung periode 2021–2025 lengkap dengan tabel dan unduhan CSV.",
  pathname: "/pendidikan/",
  keywords: [
    "pendidikan Lampung",
    "Rata-rata Lama Sekolah",
    "RLS Metode Baru",
    "BPS var_id 243",
  ],
});

export default function PendidikanPage() {
  return (
    <IndicatorDetailTemplate
      indicatorId="rls"
      routeHref="/pendidikan/"
      pageTitle="Pendidikan di Provinsi Lampung"
      breadcrumbLabel="Pendidikan"
      contextLabel="Indikator Pendidikan · BPS var_id = 243"
      pageDescription="Rata-rata Lama Sekolah (Metode Baru) pada 15 kabupaten/kota di Provinsi Lampung periode 2021–2025 berdasarkan data resmi Badan Pusat Statistik (BPS)."
      accent="education"
      periodBadgeLabel="Metode Baru"
      plainLanguageExplanation="Rata-rata Lama Sekolah (RLS) Metode Baru mengukur rata-rata jumlah tahun pendidikan formal yang telah ditempuh oleh penduduk berusia 25 tahun ke atas di suatu wilayah. Indikator ini menggambarkan capaian akumulasi lama sekolah penduduk dewasa, dan tidak secara langsung mengukur mutu sekolah, kompetensi belajar, ataupun tingkat kelulusan tahunan."
      methodologyPoints={[
        "Menggunakan seri resmi Rata-rata Lama Sekolah (Metode Baru) dengan var_id=243 (satuan tahun) sesuai standar penghitungan Indeks Pembangunan Manusia (IPM) BPS.",
        "Tidak menggunakan dan tidak dicampur dengan variabel RLS metode lama (var_id=44) maupun indikator Harapan Lama Sekolah (HLS).",
        "Rata-rata tahunan lintas 15 kabupaten/kota merupakan rata-rata sederhana (tidak berbobot jumlah penduduk) dan tidak mengukur perubahan pendidikan individu secara langsung.",
        "Perbedaan RLS antarwilayah (termasuk nilai lebih tinggi di wilayah perkotaan Metro dan Bandar Lampung) bersifat deskriptif dan tidak menyimpulkan sebab-akibat tunggal.",
      ]}
      regionalComparisonIntro="Berdasarkan analisis deskriptif tervalidasi periode 2021–2025, Rata-rata Lama Sekolah meningkat di seluruh 15 kabupaten/kota antara 2021 dan 2025. Wilayah perkotaan mencatat capaian tertinggi sepanjang periode, sedangkan rentang maksimum–minimum (gap) pada titik awal 2021 dan akhir 2025 tercatat sama."
    />
  );
}
