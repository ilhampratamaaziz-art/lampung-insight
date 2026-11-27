# Laporan Ekstraksi Rata-rata Lama Sekolah (Metode Baru) Lampung

Tanggal pengambilan: 25 November 2026  
Domain BPS: Lampung (`1800`)  
Indikator: Rata-rata Lama Sekolah (Metode Baru) (`var_id=243`)  
Jenis: dinamis  
Satuan: tahun  
Dokumentasi: [BPS Web API](https://webapi.bps.go.id/documentation/) dan [spesifikasi OpenAPI resmi](https://webapi.bps.go.id/documentation/openapi.yaml).

## Ringkasan ekstraksi

Data diambil hanya untuk `var_id=243`, dengan dua request sesuai batas maksimal tiga tahun per request. `BPS_API_KEY` tersedia di environment proses; nilainya tidak dicetak maupun disimpan.

| Batch | Endpoint tanpa kredensial | HTTP | JSON | Tahun | Kunci respons |
|---|---|---:|---|---|---:|
| 1 | `/v1/api/list/model/data/domain/1800/var/243/th/121:123/key/{key}` | 200 | `OK`, `available` | 2021-2023 | 48 |
| 2 | `/v1/api/list/model/data/domain/1800/var/243/th/124:125/key/{key}` | 200 | `OK`, `available` | 2024-2025 | 32 |

Respons mentah disimpan sebagai body JSON asli API. Tidak ada indikator lain yang diambil. Respons masing-masing batch mencakup agregat Provinsi Lampung; agregat itu tidak dimasukkan ke dataset kabupaten/kota.

## Identitas variabel dan periode

| Properti | Nilai |
|---|---|
| Nama resmi API/tabel BPS | Rata-rata Lama Sekolah (Metode Baru) |
| Variable ID | `243` |
| Domain ID | `1800` |
| Jenis data | Dinamis |
| Satuan metadata | `tahun` |
| Presisi metadata | 2 desimal |
| Periode | Tahunan (`turtahun`: `Tahun`), 2021-2025 |
| ID periode | 2021=`121`, 2022=`122`, 2023=`123`, 2024=`124`, 2025=`125` |
| Referensi metode | Metode Baru; bukan seri metode lama (`var_id=44`) |

Periode pada metadata API adalah tahun kalender, bukan periode Maret/September. Kedua batch memberi label tahunan yang sama.

## Validasi dataset

- Observasi: **75** (target 75).
- Kabupaten/kota: **15**; setiap tahun 2021-2025 memiliki 15 observasi.
- Tahun: **2021-2025**, lima tahun berturut-turut.
- Nilai kosong: **0**.
- Nilai nonnumerik atau tidak hingga: **0**.
- Duplikasi observasi: **0**; kunci JSON berulang: **0**.
- Seluruh nilai memiliki satuan `tahun` sesuai metadata BPS dan presisi paling banyak dua angka desimal.
- Nama wilayah pada CSV mengikuti label resmi `vervar` BPS. Agregat Provinsi Lampung dikecualikan.
- Konsistensi metode: kedua respons menamai variabel `Rata-rata Lama Sekolah (Metode Baru)`, ID `243`.
- Konsistensi periode referensi: seluruh observasi tahunan; tidak ada campuran periode Maret/September.

Cakupan wilayah: Lampung Barat, Tanggamus, Lampung Selatan, Lampung Timur, Lampung Tengah, Lampung Utara, Way Kanan, Tulang Bawang, Pesawaran, Pringsewu, Mesuji, Tulang Bawang Barat, Pesisir Barat, Bandar Lampung, Metro.

## Pemeriksaan silang tabel BPS

Tabel pembanding resmi: [Rata-rata Lama Sekolah (Metode Baru) (tahun), 2025 ? BPS Provinsi Lampung](https://lampung.bps.go.id/id/statistics-table/2/MjQzIzI%3D/rata-rata-lama-sekolah-). Tabel menampilkan nilai menurut wilayah untuk 2025 dan mengidentifikasi seri sebagai Metode Baru.

| Kabupaten/kota | Tahun | Nilai API | Nilai tabel BPS | Satuan | Hasil |
|---|---:|---:|---:|---|---|
| Lampung Barat | 2025 | 8.57 | 8.57 | tahun | Cocok |
| Tanggamus | 2025 | 7.63 | 7.63 | tahun | Cocok |
| Bandar Lampung | 2025 | 11.11 | 11.11 | tahun | Cocok |

Ketiga nilai pada tabel sumber BPS cocok dengan nilai API.

## File dan integritas

- `data/raw/rls/rls_2021_2023_raw.json` ? a5edb4c617f7c80cceca1ab71c68c624eab5954043bc63598d899362a62ccf96
- `data/raw/rls/rls_2024_2025_raw.json` ? 939a54081a64634d0591b83075676198ea162abdc37bbd3cb73b23c2c1c1c989

Hash SHA-256 dihitung atas byte file raw yang disimpan. CSV hasil validasi: `data/processed/rls_validation.csv`.

## Daftar masalah

Tidak ditemukan masalah pada status API, cakupan, kelengkapan, tipe nilai, satuan, metode, periode, pemeriksaan silang, atau integritas file.
