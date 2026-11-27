# Discovery Angka Harapan Hidup Lampung

Tanggal pemeriksaan: 25 November 2026  
Domain: Provinsi Lampung (`1800`)  
Dokumentasi: [BPS Web API](https://webapi.bps.go.id/documentation/) dan [OpenAPI resmi](https://webapi.bps.go.id/documentation/openapi.yaml).

## Ringkasan

`BPS_API_KEY` tersedia di environment proses Codex. Nilainya tidak dicetak atau disimpan.

Katalog variabel dinamis domain `1800`, subjek `Indeks Pembangunan Manusia` (`subject=26`), dengan filter tahun 2021 dan wilayah, memuat dua kandidat AHH/UHH. Kandidat yang mencakup seluruh tahun sasaran dan direkomendasikan adalah **`var_id=241`, “Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)”**. Satuan BPS adalah **tahun**.

## Kandidat variabel

| Nama resmi API | ID | Metode/basis | Satuan | Periode dari API | Kesesuaian 2021–2025 |
|---|---:|---|---|---|---|
| Umur Harapan Hidup Saat Lahir (UHH) (SP2010) | `43` | Metode lama; data dasar SP2010 | tahun | 2009–2024 (16 periode, 2 halaman) | Tidak memenuhi seluruh rentang karena 2025 tidak tersedia |
| Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020) | `241` | Metode baru; data dasar LF SP2020 | tahun | 2020–2026 (7 periode, 1 halaman) | Memenuhi rentang: 2021–2025 tersedia |

Metadata katalog menyebut sumber BPS Provinsi Lampung untuk kedua seri. API menamai indikator sebagai **UHH**; laporan ini mengaitkannya dengan istilah AHH yang diminta tanpa mengubah nama resmi variabel.

ID periode untuk kandidat yang direkomendasikan (`var_id=241`):

| Tahun | `th_id` |
|---:|---:|
| 2021 | 121 |
| 2022 | 122 |
| 2023 | 123 |
| 2024 | 124 |
| 2025 | 125 |

## Metodologi dan sumber resmi

Catatan metadata BPS untuk `var_id=43` menyatakan metode lama dengan data dasar hasil Sensus Penduduk 2010 (SP2010). Catatan untuk `var_id=241` menyatakan metode baru dengan data dasar hasil Long Form SP2020 (LF SP2020). Karena itu kedua seri tidak boleh digabung. BPS juga menyatakan tabel IPM 2020–2023 menggunakan UHH hasil LF SP2020, sementara seri IPM 2023 yang menggunakan UHH SP2010 tetap tersedia sebagai seri terpisah.

- Tabel sumber variabel terpilih: [Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020) — BPS Provinsi Lampung](https://lampung.bps.go.id/id/statistics-table/2/MjQxIzI%3D/umur-harapan-hidup-saat-lahir--uhh---lf-sp2020-.html).
- Catatan metode BPS: [IPM menurut Kabupaten/Kota Lampung, 2021](https://lampung.bps.go.id/id/statistics-table/3/V25GaFNHaExaMnhITm1sWmRrUlJZelJzYUc1SGR6MDkjMw%3D%3D/human-development-index-by-regency-municipality-in-lampung-province--2021.html?year=2021).

## Endpoint resmi yang diperiksa

Dokumentasi OpenAPI mengidentifikasi operasi `List variables`, `List periods`, dan `Get data`. Parameter `subject`, `year`, dan `area` dapat dipakai untuk membatasi daftar variabel; `var` dipakai untuk daftar periode; `th` menerima ID periode pada endpoint data.

- Katalog variabel: `GET /v1/api/list/model/var/domain/1800/key/{key}?subject=26&year=2021&area=1` — HTTP 200, JSON `OK`, satu halaman, 10 variabel; dua kandidat UHH di atas.
- Periode seri lama: `GET /v1/api/list/model/th/domain/1800/key/{key}?var=43` — HTTP 200, JSON `OK`, dua halaman, 16 periode.
- Periode seri baru: `GET /v1/api/list/model/th/domain/1800/key/{key}?var=241` — HTTP 200, JSON `OK`, satu halaman, 7 periode.
- Uji data terbatas seri baru: `GET /v1/api/list/model/data/domain/1800/var/241/th/125/key/{key}` — hanya satu tahun (2025), tidak disimpan.

Placeholder `{key}` hanya menunjukkan posisi parameter autentikasi; kredensial tidak dicantumkan.

## Hasil uji data terbatas dan cakupan

Respons uji 2025 untuk `var_id=241` berstatus HTTP `200`, JSON `status=OK`, dan `data-availability=available`. Metadata respons mengonfirmasi nama resmi variabel, ID `241`, unit `tahun`, presisi 2 desimal, serta tahun `2025` (`th_id=125`).

Field wilayah memuat semua 15 kabupaten/kota Lampung dan satu agregat Provinsi Lampung. Respons memiliki 16 kunci `datacontent`; nilai statistik tidak dicetak, disimpan, atau dimasukkan ke dataset.

Cakupan kabupaten/kota yang muncul pada respons:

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

## Kesesuaian Gelombang 1 dan rekomendasi

`var_id=241` **layak dipilih untuk tahap ekstraksi Gelombang 1** karena daftar periode resmi mencakup lima tahun berturut-turut 2021–2025, metadata menetapkan metode LF SP2020 dan satuan tahun, tabel sumber BPS dapat diidentifikasi, serta uji respons tahun 2025 memuat seluruh 15 kabupaten/kota.

Discovery ini tidak mengambil seluruh 75 observasi. Ketersediaan daftar periodenya diverifikasi untuk setiap tahun target; cakupan wilayah diuji secara terbatas pada tahun 2025. Kelengkapan matriks 15 wilayah × 5 tahun tetap perlu divalidasi pada tahap ekstraksi tanpa mencampurkan `var_id=43`.

**Rekomendasi:** gunakan hanya `var_id=241` — “Umur Harapan Hidup Saat Lahir (UHH) (LF SP2020)”. Jangan gunakan `var_id=43` untuk rentang target dan jangan mencampur metode SP2010 dengan LF SP2020.
