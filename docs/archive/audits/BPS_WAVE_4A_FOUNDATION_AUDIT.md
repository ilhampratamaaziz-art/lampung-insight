# Audit Fondasi Pra-Implementasi — Lampung Insight (Wave 4A)

**Dokumen:** `BPS_WAVE_4A_FOUNDATION_AUDIT.md`  
**Fase:** Wave 4A — Audit Wajib Pra-Implementasi & Validasi Toolchain  
**Tanggal Audit:** 26 November 2026  
**Direktori Proyek:** `C:\Users\LENOVO\Downloads\UIN2\lampung-insight`  
**Tujuan Aplikasi:** `C:\Users\LENOVO\Downloads\UIN2\lampung-insight\web`

---

## 1. Struktur Proyek Eksisting (Pra-Wave 4A)

Verifikasi langsung terhadap direktori akar `C:\Users\LENOVO\Downloads\UIN2\lampung-insight` mencatat **`146` berkas aktif** di luar `.venv` (seluruhnya telah direkam pada *snapshot* SHA-256 pra-implementasi `wave4a_preflight_hashes.json`):

- `BPS_*.md` (`54` berkas di direktori akar): `24` laporan Wave 1–3C.3 + `12` dokumen Wave 3D.1 + `18` dokumen Wave 3D.2 + `18` dokumen Wave 3D.3 (total `72` dokumen Markdown — koreksi jumlah tepat: `24 + 12 + 18 + 18 = 72` berkas Markdown).
- `data/`: `metadata.json`, `analysis/` (`23` CSV), `processed/` (`4` CSV + `geospatial/` `7` berkas), `raw/` (`6` JSON + `geospatial/` `9` berkas), `visualizations/` (`13` berkas `static/` + `7` berkas `geographic/`).
- `scripts/`: `3` skrip visualisasi Wave 3B & 3C.3.
- `requirements.txt`: dependensi Python (`pandas`, `numpy`).
- `config/` dan `tests/`: direktori kosong eksisting di akar proyek (tidak diubah pada Wave 4A).
- `.venv/`: lingkungan virtual Python `3.12.10` (`pandas 3.1.1`, `numpy 2.5.5`).

---

## 2. Status Workspace Aplikasi (`web/`)

- **Keberadaan `web/`:** **Belum ada** (`web exists: False`).
- **Status Next.js di akar proyek:** Proyek akar **bukan** aplikasi Next.js (`0` berkas `package.json`, `0` berkas `next.config.*`).
- **Kesimpulan keamanan inisialisasi:** Aman untuk menginisialisasi proyek Next.js baru secara bersih di dalam `web/` tanpa risiko menimpa aplikasi eksisting.

---

## 3. Hasil Verifikasi Ulang *Toolchain* Lokal

| Komponen | Versi Terverifikasi Aktual | Catatan Operasional |
|---|---|---|
| **Node.js (Host Windows)** | `v26.13.0` | Terpasang global; melampaui batas minimum Next.js (`>=20.9.0`), namun bukan cabang LTS produksi standar |
| **npm (Host Windows)** | `11.20.0` (via `npm.cmd`) | `npm.ps1` diblokir oleh PowerShell `ExecutionPolicy` sistem; seluruh perintah Wave 4A menggunakan **`npm.cmd`** tanpa melemahkan kebijakan eksekusi sistem |
| **Git** | `git version 2.56.1.windows.1` | Terpasang di host; direktori `lampung-insight` dan direktori induk `UIN2` **belum** merupakan repositori Git (`.git` tidak ditemukan) |
| **Python** | `Python 3.12.10` | Digunakan hanya untuk verifikasi *read-only* integritas SHA-256 |

---

## 4. Status Lockfile & Kontrol Versi (*Git*)

- **Package manager lockfile eksisting:** **Tidak ada** (`[]` — nol `package-lock.json`, `pnpm-lock.yaml`, atau `yarn.lock`).
- **Status repositori Git:** `git status` melaporkan `fatal: not a git repository (or any of the parent directories): .git`, dan `.gitignore` belum ada di direktori akar.
- **Keputusan Wave 4A:** Tidak menjalankan `git init`, tidak melakukan `git commit`, dan tidak mengubah struktur akar. Berkas `web/.gitignore` yang rapi tetap dibuat di dalam `web/` agar siap ketika repositori Git diinisialisasi oleh pemilik proyek.

---

## 5. Daftar Berkas Dilindungi (*Protected Files*)

Seluruh **`146` berkas eksisting** di luar `.venv` berstatus **DILINDUNGI (*Read-Only*)** dan tidak boleh dipindahkan, diubah nama, atau dimodifikasi selama Wave 4A, mencakup:
- `data/processed/lampung_insight_dataset.csv` (SHA-256: `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe`)
- `data/metadata.json` (SHA-256: `1d90b3d7bb94bbc07d1420df6667b9ee412cf6a937bce0de66d12b94b7240637`)
- `data/raw/geospatial/wilkerstat_kabupaten_2025_1_18.geojson` (SHA-256: `7cc8e31e3cd7b2f13b0d4fec3dc223217469ec11d2b1689b37d6af47e84dc64d`)
- `data/processed/geospatial/wilkerstat_kabupaten_2025_1_18_repaired.geojson` (SHA-256: `9eb07062e13b98144002f8ce9afaf627233473c9feb6c8c6aeea344abff3b1d6`)
- Seluruh `23` berkas `data/analysis/*.csv`, `data/raw/*`, `data/visualizations/*`, `scripts/*`, `requirements.txt`, dan `72` dokumen `BPS_*.md` Wave 1–3D.3.

---

## 6. Evaluasi Kompatibilitas & Pemilihan Versi Node.js LTS

Verifikasi dokumentasi resmi dan metadata registri npm (26 November 2026) menghasilkan temuan faktual:

1. **Next.js (`16.4.6`):** Metadata `engines` mensyaratkan **`node >= 20.9.0`**.
2. **Cloudflare Pages (Build System V3):** Menggunakan **Node.js `22` LTS** sebagai default untuk proyek baru dan membaca berkas `.nvmrc` (format angka semantik tanpa prefiks `v`, mis. `22`).
3. **Tailwind CSS v4 (`4.3.5`):** Integrasi resmi Next.js menggunakan `@tailwindcss/postcss` di `postcss.config.mjs` dan direktif CSS-first `@import "tailwindcss";` di `app/globals.css`.
4. **Keputusan Versi Node.js Terpilih:**
   - `web/.nvmrc`: **`22`** (Node.js 22 LTS — selaras penuh dengan default Cloudflare Pages V3 dan memenuhi syarat `>=20.9.0` Next.js 16).
   - `web/package.json` `engines.node`: **`>=20.9.0`** (mendukung Node.js 20.9+, Node.js 22 LTS produksi, serta Node.js `v26.13.0` pada mesin pengembangan lokal tanpa kegagalan engine).

---

## 7. Risiko Pra-Implementasi Wave 4A

1. **Kompatibilitas *Peer Dependencies* (ESLint / TypeScript):** Versi mayor baru (`eslint 10.x`, `typescript 7.x`) wajib diperiksa kecocokannya terhadap `peerDependencies` resmi `next@16.4.6` dan `eslint-config-next@16.4.6` sebelum instalasi agar tidak terjadi konflik *peer dependency*.
2. **Kebijakan Eksekusi PowerShell (`npm.ps1`):** Seluruh eksekusi CLI pada host Windows wajib memanggil `npm.cmd` agar stabil tanpa mengubah kebijakan keamanan OS.
3. **Font Eksternal saat Build:** Sesuai Bagian 8.2, Wave 4A menggunakan *fallback stack* aman (`'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif`) pada CSS tanpa membuat permintaan jaringan font jarak jauh wajib yang dapat mengganggu build *offline*/terbatas; *self-hosted font loading* penuh disiapkan pada tahap UI/aset Wave 4B.
4. **Header CSP pada Cloudflare Pages:** Sesuai Bagian 13, tidak memasang CSP ketat yang belum diuji terhadap hidrasi Next.js static export pada Wave 4A; validasi CSP penuh ditangguhkan ke fase keamanan/staging Wave 4G.
