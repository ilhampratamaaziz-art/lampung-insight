# Laporan Ekstraksi Persentase Penduduk Miskin Lampung

Tanggal pengambilan: 25 November 2026  
Domain: Lampung (`1800`)  
Variabel: Persentase Penduduk Miskin (`var_id=36`)  
Satuan BPS: persen

## Proses ekstraksi

Dokumentasi resmi BPS Web API mengonfirmasi endpoint data dinamis dengan parameter domain, variable, periode (`th`), dan key. Periode BPS untuk 2021-2025 adalah `th_id` 121-125. API membatasi maksimal tiga tahun dalam satu request, sehingga ekstraksi menggunakan dua batch: 2021-2023 (`th=121:123`) dan 2024-2025 (`th=124:125`). API Key dibaca dari `BPS_API_KEY`; nilainya tidak dicetak atau disimpan.

Endpoint yang digunakan, tanpa kredensial:

- `GET /v1/api/list/model/data/domain/1800/var/36/th/121:123/key/{key}`
- `GET /v1/api/list/model/data/domain/1800/var/36/th/124:125/key/{key}`

Dokumentasi: [BPS Web API](https://webapi.bps.go.id/documentation/) dan [OpenAPI resmi](https://webapi.bps.go.id/documentation/openapi.yaml).

Respons mentah disimpan apa adanya. Validasi memproses 15 kabupaten/kota dan tidak memasukkan agregat Provinsi Lampung.

## Hasil ekstraksi

- Jumlah observasi: **75**, sesuai 15 wilayah x 5 tahun.
- Tahun: **2021-2025**, masing-masing 15 observasi.
- Status setiap batch: HTTP 200, JSON `status=OK`, `data-availability=available`.
- Nilai kosong atau null: **0**.
- Nilai nonnumerik, tidak terbatas, di luar rentang 0-100, atau melebihi presisi 2 desimal: **0**.
- Duplikasi observasi dan kunci JSON: **0**.
- Seluruh nilai memiliki satuan `persen` sesuai metadata variabel BPS.

### Cakupan wilayah

Nama dipertahankan sesuai label `vervar` API BPS. Daftar ini cocok dengan 15 wilayah pada tabel sumber resmi setelah memperhitungkan awalan `Kota` pada dua kota dan ejaan `Tulangbawang` pada tabel sumber.

| Kode wilayah | Nama dari API BPS |
|---:|---|
| 1801 | Lampung Barat |
| 1802 | Tanggamus |
| 1803 | Lampung Selatan |
| 1804 | Lampung Timur |
| 1805 | Lampung Tengah |
| 1806 | Lampung Utara |
| 1807 | Way Kanan |
| 1808 | Tulang Bawang |
| 1809 | Pesawaran |
| 1810 | Pringsewu |
| 1811 | Mesuji |
| 1812 | Tulang Bawang Barat |
| 1813 | Pesisir Barat |
| 1871 | Bandar Lampung |
| 1872 | Metro |

## Pemeriksaan silang tabel sumber

Pemeriksaan silang menggunakan tabel resmi BPS Provinsi Lampung, **Jumlah dan Persentase Penduduk Miskin Menurut Kabupaten/Kota di Provinsi Lampung, 2025**, pada kolom **Persentase Penduduk Miskin - Maret**. Halaman sumber menampilkan data 2025 dan mencantumkan `...` untuk nilai kabupaten/kota pada kolom September.

Sumber: [Tabel Statistik BPS Provinsi Lampung](https://lampung.bps.go.id/id/statistics-table/3/UkVkWGJVZFNWakl6VWxKVFQwWjVWeTlSZDNabVFUMDkjMw%3D%3D/number-and-percentage-of-poor-people-by-regency-municipality-in-lampung-province--2019.html?year=2025).

| Wilayah | Tahun | Nilai API (%) | Nilai tabel BPS (%) | Hasil |
|---|---:|---:|---:|---|
| Lampung Barat | 2025 | 9.93 | 9.93 | Cocok |
| Tanggamus | 2025 | 10.10 | 10.10 | Cocok |
| Lampung Selatan | 2025 | 12.05 | 12.05 | Cocok |

Nilai cocok setelah menafsirkan koma pada tabel BPS sebagai tanda desimal. Untuk sampel ini, nilai tahunan API sama dengan kolom Maret pada tabel sumber.

## File raw dan hash

- `lampung-insight/data/raw/kemiskinan/kemiskinan_2021_2023_raw.json`: HTTP 200, JSON `OK`, `available`, 48 entri, SHA-256 `b37eb197918367c342b12015065d85c962720b79377ef8bb4adbe338d2211126`.
- `lampung-insight/data/raw/kemiskinan/kemiskinan_2024_2025_raw.json`: HTTP 200, JSON `OK`, `available`, 32 entri, SHA-256 `358e0e67e8838c13c5a2248ecc9f5c7715bba465c5eb9bfb1cad52df4278270b`.

File raw adalah body JSON asli API yang disimpan tanpa transformasi. SHA-256 dihitung atas byte file tersebut.

## Kendala

- Batas maksimal tiga tahun per request mengharuskan pemisahan menjadi dua batch.
- Respons BPS mencakup agregat Provinsi Lampung selain 15 kabupaten/kota. Agregat provinsi dikeluarkan dari CSV validasi.
- Label API untuk Bandar Lampung dan Metro tidak memakai awalan `Kota`; label CSV dipertahankan sesuai respons API.
