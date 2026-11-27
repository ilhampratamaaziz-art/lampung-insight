# Laporan Ekstraksi Umur Harapan Hidup Saat Lahir (UHH) Lampung

Tanggal pengambilan data: 25 November 2026  
Tanggal sinkronisasi dokumentasi: 26 November 2026  
Domain: Lampung (`1800`)  
Variable ID: `241`  
Nama indikator: Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)  
Metode: **LF SP2020 (Metode Baru)**  
Satuan: `tahun`  
Dokumentasi: [BPS Web API](https://webapi.bps.go.id/documentation/) dan [OpenAPI resmi](https://webapi.bps.go.id/documentation/openapi.yaml).

## Ringkasan ekstraksi

`BPS_API_KEY` tersedia di environment proses saat ekstraksi; nilainya tidak dicetak atau disimpan. Data diambil dari endpoint dinamis resmi BPS hanya untuk `var_id=241`. Kedua respons berstatus HTTP 200, JSON `OK`, dan `data-availability=available`.

| Batch | Endpoint tanpa kredensial | Tahun | Kunci respons |
|---|---|---|---:|
| 1 | `/v1/api/list/model/data/domain/1800/var/241/th/121:123/key/{key}` | 2021–2023 | 48 |
| 2 | `/v1/api/list/model/data/domain/1800/var/241/th/124:125/key/{key}` | 2024–2025 | 32 |

Respons raw disimpan sebagai byte body API tanpa transformasi. Masing-masing respons berisi 15 kabupaten/kota dan agregat Provinsi Lampung; agregat provinsi tidak dimasukkan ke CSV. Tidak ada nilai yang berasal dari seri SP2010 (`var_id=43`).

## Validasi data

| Pemeriksaan | Hasil |
|---|---:|
| Baris/observasi target | 75 / 75 |
| Kabupaten/kota | 15 / 15 |
| Tahun berturut-turut | 2021–2025 |
| Kelengkapan wilayah × tahun | 15 dari 15 wilayah memiliki lima tahun lengkap |
| Nilai kosong | 0 |
| Duplikasi kombinasi wilayah–tahun–indikator | 0 |
| Nilai nonnumerik/tidak hingga | 0 |
| Satuan | `tahun` pada metadata API dan CSV |
| Metode | Konsisten: `var_id=241`, LF SP2020 |
| Tahun di atas 2026 | 0 |
| Sumber pada setiap baris | Ya; BPS Web API/domain/variable ID dicatat |
| Nomenklatur wilayah konsisten dengan CSV sebelumnya | Ya; kemiskinan dan RLS |

Jumlah data valid per tahun: 2021: 15, 2022: 15, 2023: 15, 2024: 15, 2025: 15.

Cakupan: Lampung Barat, Tanggamus, Lampung Selatan, Lampung Timur, Lampung Tengah, Lampung Utara, Way Kanan, Tulang Bawang, Pesawaran, Pringsewu, Mesuji, Tulang Bawang Barat, Pesisir Barat, Bandar Lampung, dan Metro.

## Cross-check publikasi resmi BPS

Halaman tabel UHH LF SP2020 BPS Provinsi Lampung yang semula diuji menampilkan konten tertanam untuk 2026 saat diminta 2025. Cross-check diselesaikan menggunakan publikasi resmi BPS Provinsi Lampung **Indeks Pembangunan Manusia Provinsi Lampung 2025**, terbit 24 April 2026. Tahun publikasi dibedakan dari tahun observasi: Gambar 3.2 secara eksplisit menyajikan nilai tahun 2025.

- **Metode:** LF SP2020 dijelaskan pada halaman tercetak 9.
- **Pembanding:** Gambar 3.2, “Angka Umur Harapan Hidup Kabupaten/Kota di Provinsi Lampung, 2025”, halaman tercetak 33.
- **Satuan:** tahun.
- **Sumber resmi:** [Indeks Pembangunan Manusia Provinsi Lampung 2025 — BPS Provinsi Lampung](https://lampung.bps.go.id/id/publication/2026/04/24/b10b8dce41a081d3ca0e3dea/indeks-pembangunan-manusia-provinsi-lampung-2025.html).

| Kabupaten/kota | Tahun | Nilai API (tahun) | Nilai publikasi (tahun) | Selisih absolut (tahun) | Status |
|---|---:|---:|---:|---:|---|
| Lampung Barat | 2025 | 74,24 | 74,24 | 0,00 | Cocok |
| Tanggamus | 2025 | 74,39 | 74,39 | 0,00 | Cocok |
| Bandar Lampung | 2025 | 75,21 | 75,21 | 0,00 | Cocok |

Publikasi menulis label wilayah terakhir sebagai “Kota Bandar Lampung”; label tersebut dipadankan dengan “Bandar Lampung” pada CSV API. Tidak ada nilai API yang diubah. Cross-check **VERIFIED** untuk tiga observasi yang dibandingkan.

## Hash SHA-256 file raw

Hash dihitung atas byte file raw yang disimpan:

- `data/raw/ahh/ahh_2021_2023_raw.json`: `80aacb67e160ca2509842e4c8eaead9df3e54b58ac8092f89c3b6370f403a205`
- `data/raw/ahh/ahh_2024_2025_raw.json`: `01812192bbd7014121d3aeb855b5b6fd64ae3dbd463bc0bd0fc0f5e252cac652`

Kedua hash tetap sesuai dengan `data/metadata.json`.

## Daftar masalah

Tidak ditemukan masalah pada status API, cakupan, kelengkapan, tipe nilai, satuan, metode, periode, hasil cross-check tiga nilai, atau integritas file raw. Kendala halaman tabel yang sebelumnya menampilkan tahun 2026 telah ditangani dengan pembandingan terhadap publikasi resmi BPS yang mencantumkan tahun observasi 2025.

## Kesimpulan

**LOLOS** — validasi ekstraksi 75 observasi memenuhi kriteria, dan cross-check resmi tiga nilai UHH LF SP2020 tahun 2025 berstatus **VERIFIED**.
