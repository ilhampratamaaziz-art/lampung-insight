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
      contextLabel="Indikator Kesehatan · BPS var_id = 241 (LF SP2020)"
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
      regionalComparisonIntro="Berdasarkan analisis deskriptif tervalidasi periode 2021–2025, Umur Harapan Hidup Saat Lahir (LF SP2020) meningkat pada seluruh 15 kabupaten/kota selama 2021–2025. Rentang nilai antarwilayah relatif rapat, namun rentang maksimum–minimum (gap) tercatat melebar secara konsisten setiap tahun dalam periode ini."
    />
  );
}
