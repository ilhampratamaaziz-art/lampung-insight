# Penemuan Tabel Indikator Kemiskinan BPS — Lampung

Tanggal pemeriksaan: 25 November 2026  
Domain provinsi: Lampung (`1800`)  
Dokumentasi: [BPS Web API](https://webapi.bps.go.id/documentation/) dan [OpenAPI resmi](https://webapi.bps.go.id/documentation/openapi.yaml).

## Ringkasan

Katalog tabel statis domain `1800` memuat 124 entri pada 13 halaman; tidak ditemukan judul atau subjek yang mengandung kata “miskin”, “kemiskinan”, atau “poverty”. Katalog variabel dinamis memuat 602 entri pada 61 halaman. Dua variabel yang cocok langsung dengan indikator yang dicari adalah **Persentase Penduduk Miskin** (`var_id=36`) dan **Jumlah Penduduk Miskin** (`var_id=34`).

Keduanya memiliki metadata periode 2005–2026. Data aktual untuk 2021–2025 berhasil dikonfirmasi pada respons API, mencakup 15 kabupaten/kota Lampung untuk setiap tahun.

## Kandidat

| Nama resmi pada respons BPS | ID | Jenis | Satuan | Tahun pada daftar periode | 2021–2025 dan cakupan kabupaten/kota |
|---|---:|---|---|---|---|
| Persentase Penduduk Miskin | `var_id=36` | Dinamis | persen | 2005–2026 (22 periode) | Terkonfirmasi: kelima tahun tersedia untuk 15 kabupaten/kota |
| Jumlah Penduduk Miskin | `var_id=34` | Dinamis | ribu jiwa | 2005–2026 (22 periode) | Terkonfirmasi: kelima tahun tersedia untuk 15 kabupaten/kota |

Nama di atas adalah judul variabel dinamis dari BPS, bukan `table_id` tabel statis. Tidak ditemukan judul tabel statis gabungan “Persentase dan Jumlah Penduduk Miskin Menurut Kabupaten/Kota” pada daftar domain Lampung yang diperiksa.

## Validasi tahun dan wilayah

Daftar periode resmi untuk `var_id=34` dan `var_id=36` masing-masing diperiksa pada seluruh tiga halaman. Respons memetakan `th_id=105` sampai `126` ke tahun 2005 sampai 2026. Lima tahun berurutan yang divalidasi langsung melalui endpoint data adalah:

| Tahun | `th_id` |
|---:|---:|
| 2021 | 121 |
| 2022 | 122 |
| 2023 | 123 |
| 2024 | 124 |
| 2025 | 125 |

Untuk masing-masing variabel, endpoint data pada 2021–2023 dan 2024–2025 menjawab HTTP 200, JSON `status=OK`, dan `data-availability=available`. Respons memuat 48 entri untuk rentang tiga tahun dan 32 untuk rentang dua tahun. Metadata wilayah memuat 16 kategori: 15 kabupaten/kota dan agregat Provinsi Lampung. Jumlah entri tepat sama dengan 16 kategori wilayah untuk setiap tahun yang diuji, dan tidak ada nilai `null`; ini mengonfirmasi cakupan 15 kabupaten/kota untuk setiap tahun 2021–2025.

Wilayah kabupaten/kota yang dikembalikan respons BPS:

| Kode wilayah | Nama |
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

Agregat tambahan pada respons adalah Provinsi Lampung (`1899`), di luar 15 kabupaten/kota tersebut.

## Endpoint resmi

Endpoint pencarian katalog dan pemeriksaan yang digunakan (kredensial hanya disuplai dari environment variable `BPS_API_KEY` dan tidak dicatat):

- Daftar tabel statis: `GET /v1/api/list/model/statictable/domain/1800/key/{key}`
- Daftar variabel dinamis: `GET /v1/api/list/model/var/domain/1800/key/{key}`
- Daftar periode suatu variabel: `GET /v1/api/list/model/th/domain/1800/key/{key}?var=36` (ganti `var` menjadi `34` untuk jumlah penduduk miskin)
- Data persentase: `GET /v1/api/list/model/data/domain/1800/var/36/th/{th}/key/{key}`
- Data jumlah: `GET /v1/api/list/model/data/domain/1800/var/34/th/{th}/key/{key}`

Nilai `th` untuk 2021–2025 adalah `121`–`125`. OpenAPI BPS menyatakan `th` menerima satu ID, daftar ID, atau rentang; layanan membatasi maksimal tiga tahun dalam satu permintaan. Karena itu pemeriksaan lima tahun dilakukan sebagai dua permintaan, `121:123` dan `124:125`.

## Rekomendasi

Gunakan **Persentase Penduduk Miskin (`var_id=36`)** sebagai indikator utama Lampung Insight: judul dan satuannya tepat untuk tujuan pencarian, dan data aktual 2021–2025 terbukti mencakup seluruh 15 kabupaten/kota. Gunakan **Jumlah Penduduk Miskin (`var_id=34`)** sebagai indikator pendamping bila dibutuhkan.

## Kendala dan batas pemeriksaan

- Permintaan lima tahun sekaligus ditolak HTTP 400 karena batas API tiga tahun per request; pembagian menjadi rentang tiga tahun dan dua tahun berhasil.
- Permintaan awal halaman 59 katalog variabel menerima HTTP error sementara. Setelah jeda, halaman 59–61 berhasil dibaca; total seluruh katalog yang diperiksa tetap 602 variabel.
- Rentang periode 2005–2026 berasal dari daftar periode BPS. Nilai data aktual hanya diperiksa untuk 2021–2025 dan tidak disimpan dalam laporan.
- Tidak ada API Key atau URL dengan kredensial yang dicatat.
