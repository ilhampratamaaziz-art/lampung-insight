import type { Metadata } from "next";
import { IndicatorDetailTemplate } from "@/components/pages";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Kesehatan di Provinsi Lampung — Umur Harapan Hidup LF SP2020 (2021–2025)",
  description:
    "Data resmi BPS Umur Harapan Hidup Saat Lahir (UHH) LF SP2020 (var_id=241) untuk 15 kabupaten/kota di Provinsi Lampung periode 2021–2025 lengkap dengan tabel dan unduhan CSV.",
  pathname: "/kesehatan/",
  keywords: [
    "kesehatan Lampung",
    "Umur Harapan Hidup",
    "UHH LF SP2020",
    "BPS var_id 241",
  ],
});

export default function KesehatanPage() {
  return (
    <IndicatorDetailTemplate
      indicatorId="uhh"
      routeHref="/kesehatan/"
      pageTitle="Kesehatan di Provinsi Lampung"
      breadcrumbLabel="Kesehatan"
      contextLabel="Umur harapan hidup (tahun) · LF SP2020 2021–2025"
      pageDescription="Umur Harapan Hidup Saat Lahir (UHH) berbasis metodologi Long Form SP2020 pada 15 kabupaten/kota di Provinsi Lampung selama 2021–2025 berdasarkan data resmi BPS."
      accent="health"
      periodBadgeLabel="LF SP2020"
      plainLanguageExplanation="Umur Harapan Hidup Saat Lahir (UHH) adalah rata-rata perkiraan jumlah tahun hidup yang diharapkan dapat dijalani oleh bayi yang baru lahir, dengan asumsi pola mortalitas menurut kelompok umur pada tahun pengamatan tetap berlaku sepanjang hidupnya. UHH merupakan indikator demografi populasi dan bukan prediksi usia aktual yang pasti dicapai oleh setiap individu."
      methodologyPoints={[
        "Seluruh observasi menggunakan metodologi resmi Long Form Sensus Penduduk 2020 (LF SP2020, var_id=241, satuan tahun) yang telah diverifikasi silang dengan Publikasi IPM Provinsi Lampung 2025 (Gambar 3.2, hlm. 33).",
        "Tidak menggunakan dan tidak mencampur seri historis UHH berbasis SP2010 (var_id=43) karena perbedaan dasar estimasi demografi membuat kedua seri tidak dapat disandingkan secara langsung.",
        "Rata-rata tahunan lintas 15 kabupaten/kota merupakan rata-rata sederhana dan berbeda dari angka agregat resmi Provinsi Lampung berbobot penduduk.",
        "Kenaikan nilai UHH di seluruh wilayah merupakan temuan deskriptif data dan tidak mengidentifikasi faktor penyebab kesehatan masyarakat tertentu secara kausal.",
      ]}
      regionalComparisonIntro="Berdasarkan analisis deskriptif tervalidasi periode 2021–2025, Umur Harapan Hidup Saat Lahir (LF SP2020) meningkat pada seluruh 15 kabupaten/kota dengan rata-rata sederhana naik +0,90 tahun (73,72 menjadi 74,62 tahun). Kota Metro bertahan tertinggi dan tumbuh paling cepat (+1,13 tahun ke 75,86 tahun), Mesuji terendah setiap tahun (74,16 tahun), Pesisir Barat tumbuh paling lambat (+0,75 tahun ke 74,21 tahun), dan rentang maksimum–minimum (gap) melebar setiap tahun dari 1,33 tahun (2021) menjadi 1,70 tahun (2025; +0,37 tahun)."
    />
  );
}
