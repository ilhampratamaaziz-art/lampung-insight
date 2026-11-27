# Pustaka Komponen Inti (`web/docs/CORE_COMPONENT_LIBRARY.md`) — Wave 4B

**Direktori:** `web/components/ui/` (diekspor melalui `web/components/ui/index.ts`)  
**Total Modul Terimplementasi:** `15` modul komponen inti generik bebas data BPS (nol dependensi pihak ketiga tambahan).

---

## Inventaris Lengkap 15 Komponen UI Inti

| No. | Komponen | Berkas | Tipe | Varian, Props & Perilaku Terimplementasi |
|---:|---|---|---|---|
| 1 | **`Button`** | `Button.tsx` | RSC-compatible | Varian: `primary`, `secondary`, `outline`, `ghost`, `destructive`; ukuran: `sm`, `md`, `lg`; status: default, hover, focus-visible, active, `disabled`, `loading` (`aria-busy`, spinner); tinggi minimal `44px`. |
| 2 | **`AppLink`** | `AppLink.tsx` | RSC-compatible | Otomatis membedakan tautan internal (`next/link`) vs eksternal (`target="_blank" rel="noopener noreferrer"` + ikon `↗` + `sr-only`). |
| 3 | **`Card`** | `Card.tsx` | RSC | Varian: `default`, `interactive`, `bordered`, `muted`; aksen kiri opsional `4px` (`navy`/`poverty`/`education`/`health`); padding `sm`/`md`/`lg`. |
| 4 | **`Badge`** | `Badge.tsx` | RSC | Varian semantik: `neutral`, `primary`, `success`, `warning`, `error`; kontras WCAG 2.2 AA. |
| 5 | **`KPICard`** | `KPICard.tsx` | RSC | Props: `label`, `value`, `unit?`, `referenceYear`, `contextualNote?`, `sourceLabel?`, `accent?`, `isFixture?`; memakai `.li-numeric` (`tabular-nums`) dan teks aksen aksesibel (`#8A5A0A` untuk Kesehatan). Belum terhubung ke dataset BPS pada Wave 4B. |
| 6 | **`Tooltip`** | `Tooltip.tsx` | `'use client'` | Muncul pada *hover* dan *keyboard focus* (`aria-describedby`), dapat ditutup dengan `Escape`; hanya untuk keterangan pelengkap. |
| 7 | **`Breadcrumb`** | `Breadcrumb.tsx` | RSC | `<nav aria-label="Breadcrumb">`, item akhir `aria-current="page"`, pembungkus fleksibel untuk layar kecil. |
| 8 | **`Tabs`** | `Tabs.tsx` | `'use client'` | Pola ARIA lengkap (`tablist`/`tab`/`tabpanel`), dukungan keyboard `ArrowLeft`, `ArrowRight`, `Home`, `End`, opsi tab `disabled`, mode *controlled* & *uncontrolled*. |
| 9 | **`FormControls`** | `FormControls.tsx` | RSC-compatible | Mencakup `SelectField`, `TextInputField`, `SearchField`, `CheckboxField`, dan `RadioGroupField` dengan `<label htmlFor>`, `aria-describedby`, `aria-invalid`, pesan galat `role="alert"`, serta tinggi minimal `44px`. |
| 10 | **`DownloadControl`** | `DownloadControl.tsx` | RSC-compatible | Fondasi visual kontrol unduhan (`title`, `formatLabel`, `fileSizeLabel?`, `attributionNote`, `href?`, `disabledReason`). Pada Wave 4B tampil nonaktif terjelaskan tanpa tautan CSV/GeoJSON fiktif; siap disambungkan pada Wave 4C. |
| 11 | **`Alert`** | `Alert.tsx` | RSC | Varian: `info`, `success`, `warning`, `error`; batas kiri `4px`, `role="alert"` (error) / `role="status"` (lainnya). |
| 12 | **`Skeleton`** | `Skeleton.tsx` | RSC | Varian tinggi tetap: `text`, `card`, `chart`, `map`, `table`; `aria-busy="true"`, menghormati `prefers-reduced-motion`. |
| 13 | **`EmptyState`** | `EmptyState.tsx` | RSC | Batas putus-putus `#94A6B8`, pesan jelas, dan slot tombol pemulihan. |
| 14 | **`ErrorState`** | `ErrorState.tsx` | RSC | Permukaan galat `role="alert"` terisolasi beserta slot tombol coba ulang. |
| 15 | **`SourceAttribution`** | `SourceAttribution.tsx` | RSC | Blok atribusi netral BPS + opsi `includeWilkerstatDisclaimer` untuk penyangkalan batas statistik Wilkerstat. |
