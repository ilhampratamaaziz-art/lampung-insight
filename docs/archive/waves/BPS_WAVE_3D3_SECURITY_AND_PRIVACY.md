# Arsitektur Keamanan dan Privasi — Lampung Insight (Wave 3D.3)

**Dokumen:** `BPS_WAVE_3D3_SECURITY_AND_PRIVACY.md`  
**Fase:** Wave 3D.3 — Fase 9 (Security and Privacy Architecture)  
**Tanggal Penyusunan:** 26 November 2026  
**Referensi Utama:** `BPS_WAVE_3D1_NON_FUNCTIONAL_REQUIREMENTS.md`, `BPS_WAVE_3D2_DEVELOPER_HANDOFF.md`, Keputusan *Approval Gate 1* (#1, #2, #5)

---

## 1. Profil Keamanan & Privasi *Static-First*

**Lampung Insight** adalah platform data publik baca-saja (*read-only static-first*) yang melayani data statistik terbuka BPS melalui **Cloudflare Pages**. Arsitektur ini secara mendasar menghilangkan seluruh kategori kerentanan *server-side* (seperti *SQL injection*, pembajakan sesi autentikasi, dan eksploitasi API backend).

**Prinsip Privasi Ketat (Keputusan Gate 1 #5):**
- **Nol autentikasi / nol akun pengguna** yang tidak perlu.
- **Nol pengumpulan data pribadi (*zero PII collection*)** — tidak ada formulir pendaftaran, cookie pelacakan, atau *fingerprinting*.
- **Nol analitik pengunjung pada rilis awal v1** — tidak ada skrip Google Analytics, Meta Pixel, maupun Cloudflare Web Analytics yang ditanam pada v1.

---

## 2. Dua Belas Kontrol Keamanan Wajib

| No. | Kontrol Keamanan | Kebijakan & Implementasi Teknis Wave 4 |
|---:|---|---|
| 1 | **Nol Paparan API Key Publik** | Aplikasi web tidak memanggil BPS Web API saat runtime; `0` kunci API (`BPS_API_KEY`) pernah berada di kode frontend, berkas JSON, maupun `out/`. |
| 2 | **Nol Kredensial di Kode Sumber** | Pemindaian rahasia (*secret scanning*) dijalankan sebelum *commit* dan pada CI untuk memastikan tidak ada token, password, atau kunci privat di repositori Git. |
| 3 | **Nol Kredensial di Aset Publik** | Gerbang `Gate 8` memverifikasi folder `web/public/` hanya berisi berkas dalam daftar putih resmi (tidak ada `.env`, kunci, atau log kerja). |
| 4 | **Kebijakan Variabel Lingkungan** | Jika skrip ekstraksi data *offline* Python memerlukan `BPS_API_KEY`, variabel hanya disimpan di `.env.local` (terdaftar di `.gitignore`). **Larangan mutlak** menamai variabel rahasia dengan prefiks `NEXT_PUBLIC_*`. Aplikasi web v1 tidak memerlukan variabel lingkungan rahasia apa pun saat build Cloudflare Pages. |
| 5 | **Keamanan Dependensi (*Supply Chain*)** | Mengunci seluruh versi paket di `package-lock.json`, menggunakan dependensi seminimal mungkin, dan menjalankan `npm.cmd audit --omit=dev` pada setiap CI build (gerbang gagal bila ada kerentanan tingkat *High* atau *Critical*). |
| 6 | **Content Security Policy (CSP)** | Ditetapkan melalui berkas **`web/public/_headers`** standar Cloudflare Pages (lihat Bagian 3) dengan `default-src 'self'`, `connect-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, dan **nol domain pelacakan/tile/font eksternal** (karena font *self-hosted* dan peta tanpa *basemap*). |
| 7 | **Tautan Eksternal Aman** | Seluruh tautan eksternal (`bps.go.id`, `lampung.bps.go.id`, `sig.bps.go.id/peta-wilkerstat`) wajib menggunakan `target="_blank" rel="noopener noreferrer"` dan berasal dari konstanta terpusat di `config/site.config.ts`. |
| 8 | **Validasi Masukan Pencarian & Filter** | Kotak pencarian nama wilayah dan filter tabel dibatasi panjangnya (`maxLength: 60`), dicocokkan sebagai *plain substring* (bukan `new RegExp(userInput)` yang rentan ReDoS), dan tidak pernah dirender lewat `dangerouslySetInnerHTML`. |
| 9 | **Validasi Parameter URL (*Whitelist*)** | Modul `lib/url/query-params.ts` hanya menerima nilai yang cocok persis dengan enumerasi tertutup (`indikator`, `tahun`, `wilayah`, `bandingkan`, `pasangan`, `mode`). Nilai di luar daftar putih langsung dibuang dan jatuh balik aman ke *default*. |
| 10 | **Validasi Berkas Unduhan** | Tombol `DownloadControl` hanya menautkan daftar putih statis dari `config/downloads.config.ts` (tidak ada konstruksi path dinamis dari parameter URL); setiap berkas unduhan diverifikasi hash SHA-256-nya saat build. |
| 11 | **Keamanan Hosting Statis (Cloudflare Pages)** | Enkripsi HTTPS penuh (*Always Use HTTPS*), header `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Permissions-Policy` (menonaktifkan kamera, mikrofon, geolokasi). |
| 12 | **Sanitasi Pesan Galat & Metadata** | Pesan galat di antarmuka hanya menampilkan keterangan ramah Bahasa Indonesia (nol *stack trace* teknis). Kompilator `metadata-public.json` **wajib membersihkan seluruh path sistem berkas lokal** (seperti `C:\Users\LENOVO\...`) sebelum disalin ke `public/data/`. |

---

## 3. Rekomendasi Konfigurasi Header Keamanan (`web/public/_headers`)

Karena `next.config` `headers()` diabaikan oleh mode `output: 'export'`, header berikut didefinisikan pada `web/public/_headers` saat Wave 4A/4G:

```text
/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
```

*(Catatan teknis untuk verifikasi Wave 4A/4G: Next.js static export menyertakan skrip inline kecil untuk hidrasi RSC payload. Saat pengujian staging Wave 4G, tim wajib memverifikasi kecocokan `script-src` dengan keluaran aktual Next.js—menggunakan SHA-256 script hashes bila memungkinkan—dan mendokumentasikan hasilnya tanpa mengendurkan larangan `'unsafe-eval'` maupun domain eksternal).*

---

## 4. Pemisahan Tegas: Aset Publik Terproses vs Berkas Internal Mentah

| Kategori | Lokasi Repositori | Status Publikasi Web (v1) | Contoh Berkas |
|---|---|---|---|
| **Aset Publik Terproses (Diizinkan Unduh)** | Disalin tervalidasi saat build ke `web/public/data/` & `web/public/geojson/` | **PUBLIK** (lengkap atribusi, satuan, tahun, & sanitasi path lokal) | `lampung_insight_dataset.csv`, `kemiskinan_validation.csv`, `rls_validation.csv`, `ahh_validation.csv`, `lampung_indicator_2025_joined.csv`, `lampung_{poverty,education,health}_2025.geojson`, `metadata-public.json` |
| **Aset Internal Mentah & Kerja (Dilarang Diekspos)** | `data/raw/`, `.env*`, `.venv/`, `scripts/`, log lokal | **TIDAK PERNAH** disalin ke `web/public/` atau `web/out/` | `data/raw/{kemiskinan,rls,ahh}/*.json`, `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson`, berkas `.env.local`, berkas *scratch* |
