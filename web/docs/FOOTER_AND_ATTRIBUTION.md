# Dokumentasi Footer dan Atribusi (`web/docs/FOOTER_AND_ATTRIBUTION.md`) — Wave 4B

**Berkas Sumber:** `web/components/layout/SiteFooter.tsx`, `web/components/ui/SourceAttribution.tsx`, `web/config/site.config.ts`  
**Tipe Render:** **Server Component (RSC)** — nol overhead JavaScript klien.

---

## 1. Struktur Footer Global (`SiteFooter`)

`SiteFooter` dirender secara seragam pada `web/app/layout.tsx` dengan batas atas tegas `2px solid #102B46`, latar `#FFFFFF`, grid 3 kolom pada Desktop (`lg:grid-cols-12` — `5 / 3 / 4` kolom) yang beralih mulus ke 1 kolom pada Mobile/Tablet:

1. **Kolom 1 — Identitas Independen Wajib (*Approval Gate 1 #1*):**
   - Nama & subjudul: **Lampung Insight** — *Independent Regional Data Visualization Platform*.
   - Deskripsi wajib persis: *"Lampung Insight merupakan platform independen untuk eksplorasi dan visualisasi data pembangunan Provinsi Lampung yang menggunakan data resmi dari Badan Pusat Statistik (BPS)."*
   - Penafian non-afiliasi eksplisit tanpa mengarang nama perusahaan, universitas, atau instansi pemerintah.
2. **Kolom 2 — Navigasi 7 Destinasi & Tautan Metodologi:** Daftar penuh 7 rute resmi (`Beranda` aktif; 6 rute Wave 4D–4F berstatus *Segera* tanpa tautan 404).
3. **Kolom 3 — Atribusi Sumber Resmi BPS & Kontak Netral:** Tautan eksternal aman (`target="_blank" rel="noopener noreferrer"` + teks pembaca layar `(buka di tab baru)`) menuju `lampung.bps.go.id`, `sig.bps.go.id/peta-wilkerstat`, dan `bps.go.id/id/term-of-use`, disertai *placeholder* kontak netral (tanpa email atau nomor telepon fiktif).
4. **Baris Bawah:** Pernyataan hak cipta netral dan pemberitahuan privasi tanpa pelacakan analitik pengunjung pada rilis v1 (Keputusan Gate 1 #5).

---

## 2. Komponen Atribusi Reusable (`SourceAttribution`)

`web/components/ui/SourceAttribution.tsx` menyediakan blok atribusi seragam untuk setiap kartu data, grafik, dan peta pada Wave 4D–4F:
- **Props:** `sourceText?`, `referencePeriod?`, `includeWilkerstatDisclaimer?: boolean`, `className?`.
- Saat `includeWilkerstatDisclaimer={true}`, komponen secara otomatis merender kalimat wajib: *"Geometri menggunakan batas pemetaan statistik BPS Wilkerstat 2025 Periode 1 dan bukan penetapan batas wilayah administratif hukum definitif."*
