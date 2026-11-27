# Audit Kemiskinan dan Discovery RLS Lampung

Tanggal pemeriksaan: 25 November 2026  
Domain: Provinsi Lampung (`1800`)  
Dokumentasi API: [BPS Web API](https://webapi.bps.go.id/documentation/) dan [OpenAPI resmi](https://webapi.bps.go.id/documentation/openapi.yaml).

## Hasil audit data kemiskinan

Audit baca-saja pada `data/processed/kemiskinan_validation.csv`, dua file raw, laporan ekstraksi, dan `data/metadata.json` lulus.

| Pemeriksaan | Hasil |
|---|---:|
| Observasi | 75 |
| Tahun berturut-turut | 2021-2025 |
| Wilayah | 15 kabupaten/kota |
| Duplikasi | 0 |
| Nilai kosong | 0 |
| Satuan | `persen` pada seluruh baris dan metadata raw |
| Hash raw cocok dengan metadata | Ya |
| Nilai CSV cocok dengan raw API | Ya, 75 dari 75 |

SHA-256 raw:

- `kemiskinan_2021_2023_raw.json`: `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126`
- `kemiskinan_2024_2025_raw.json`: `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b`

## Konsistensi periode referensi

Field periode pada raw API hanya memberi label tahun dan `turtahun` berlabel `Tahun`; API tidak mencantumkan bulan. Untuk memastikan periodenya, seluruh 75 nilai dibandingkan dengan kolom `Persentase Penduduk Miskin - Maret` pada tabel statistik resmi BPS Lampung untuk masing-masing tahun. **Semua 75 nilai cocok dengan kolom Maret.** Kolom September untuk 15 kabupaten/kota pada kelima tabel berisi penanda tidak tersedia (`...`). Dengan demikian, dataset yang tersimpan konsisten menggunakan periode Maret dan tidak mencampur Maret dengan September.

Tabel resmi yang diperiksa:

- [2021](https://lampung.bps.go.id/id/statistics-table/3/UkVkWGJVZFNWakl6VWxKVFQwWjVWeTlSZDNabVFUMDkjMw%3D%3D/jumlah-dan-persentase-penduduk-miskin-menurut-kabupaten-kota-di-provinsi-lampung--2021.html?year=2021)
- [2022](https://lampung.bps.go.id/id/statistics-table/3/UkVkWGJVZFNWakl6VWxKVFQwWjVWeTlSZDNabVFUMDkjMw%3D%3D/jumlah-dan-persentase-penduduk-miskin-menurut-kabupaten-kota-di-provinsi-lampung--2022.html?year=2022)
- [2023](https://lampung.bps.go.id/id/statistics-table/3/UkVkWGJVZFNWakl6VWxKVFQwWjVWeTlSZDNabVFUMDkjMw%3D%3D/jumlah-dan-persentase-penduduk-miskin-menurut-kabupaten-kota-di-provinsi-lampung--2023.html?year=2023)
- [2024](https://lampung.bps.go.id/id/statistics-table/3/UkVkWGJVZFNWakl6VWxKVFQwWjVWeTlSZDNabVFUMDkjMw%3D%3D/jumlah-dan-persentase-penduduk-miskin-menurut-kabupaten-kota-di-provinsi-lampung--2024.html?year=2024)
- [2025](https://lampung.bps.go.id/id/statistics-table/3/UkVkWGJVZFNWakl6VWxKVFQwWjVWeTlSZDNabVFUMDkjMw%3D%3D/jumlah-dan-persentase-penduduk-miskin-menurut-kabupaten-kota-di-provinsi-lampung--2025.html?year=2025)

## Discovery variabel Rata-rata Lama Sekolah

Daftar subjek dan variabel dinamis resmi BPS untuk domain `1800` diperiksa dengan filter `area=1`, tahun, dan subjek. BPS mengembalikan dua nama variabel RLS yang berbeda:

| Nama resmi API | Variable ID | Jenis | Satuan | Periode pada `list periods` | Kelayakan 2021-2025 |
|---|---:|---|---|---|---|
| Rata-Rata Lama Sekolah (Metode Lama) | `44` | Dinamis | tahun | 2009-2013 (5 periode) | Tidak memenuhi: periode target tidak tersedia |
| Rata-rata Lama Sekolah (Metode Baru) | `243` | Dinamis | tahun | 2009-2026 (18 periode) | Memenuhi: seluruh tahun target tersedia |

Variabel terpilih `243` berada pada subjek `Indeks Pembangunan Manusia` dan kategori CSA `Pendidikan`. Metadata API menetapkan presisi 2 desimal. ID periode untuk tahun target adalah 2021=`121`, 2022=`122`, 2023=`123`, 2024=`124`, dan 2025=`125`.

### Cakupan wilayah

Untuk `var_id=243`, dua respons data terfokus dengan rentang periode 2021-2023 dan 2024-2025 masing-masing berstatus HTTP 200, JSON `OK`, dan `data-availability=available`. Field `vervar` memuat 15 kabupaten/kota berikut serta satu agregat Provinsi Lampung. Kunci `datacontent` lengkap untuk setiap kombinasi wilayah-periode yang dikembalikan, termasuk agregat provinsi. Nilai statistik tidak disimpan dalam discovery ini.

- Lampung Barat
- Tanggamus
- Lampung Selatan
- Lampung Timur
- Lampung Tengah
- Lampung Utara
- Way Kanan
- Tulang Bawang
- Pesawaran
- Pringsewu
- Mesuji
- Tulang Bawang Barat
- Pesisir Barat
- Bandar Lampung
- Metro

### Endpoint dan struktur respons

Endpoint resmi yang digunakan atau siap digunakan, dengan placeholder key dan tanpa kredensial:

- Daftar subjek: `GET /v1/api/list/model/subject/domain/1800/key/{key}`
- Daftar variabel RLS: `GET /v1/api/list/model/var/domain/1800/key/{key}?subject=26&year=2021&area=1`
- Daftar periode RLS: `GET /v1/api/list/model/th/domain/1800/key/{key}?var=243`
- Data untuk tahun target: `GET /v1/api/list/model/data/domain/1800/var/243/th/{th}/key/{key}`
- Rentang periode yang diperiksa untuk cakupan: `th=121:123` dan `th=124:125`.

Struktur JSON respons data yang diamati:

```json
{
  "status": "string",
  "data-availability": "string",
  "last_update": "string",
  "subject": "array",
  "var": [{"val": 243, "label": "Rata-rata Lama Sekolah (Metode Baru)", "unit": "tahun"}],
  "turvar": "array",
  "labelvervar": "string",
  "vervar": [{"val": "kode wilayah", "label": "nama wilayah"}],
  "tahun": [{"val": "th_id", "label": "tahun"}],
  "turtahun": "array",
  "datacontent": {"kode observasi": "nilai"},
  "related": null
}
```

Respons untuk 2021-2023 memuat 48 kunci `datacontent`; respons 2024-2025 memuat 32. Jumlah itu mencakup 15 kabupaten/kota dan satu agregat provinsi untuk setiap tahun dalam batch. Tidak ada respons yang disimpan ke file raw atau CSV pada tahap discovery.

## Hasil pemeriksaan kelayakan dan rekomendasi

`var_id=243`, **Rata-rata Lama Sekolah (Metode Baru)**, memenuhi cakupan 15 kabupaten/kota dan lima tahun berturut-turut 2021-2025. `var_id=44` adalah seri metode lama dan periodenya berhenti pada 2013, sehingga tidak digunakan. Rekomendasi untuk tahap ekstraksi berikutnya adalah memakai `var_id=243` saja. Belum ada nilai RLS yang diekstrak atau disimpan.
