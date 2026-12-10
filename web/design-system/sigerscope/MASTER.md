# Design System Master File — SigerScope

> **LOGIC:** Global Source of Truth for **SigerScope — Regional Development Intelligence Platform (Provinsi Lampung)**. When editing or composing any route or component, strictly honor this specification and preserve every BPS data & CSP guardrail.

---

**Project:** SigerScope (`web/`)  
**Positioning:** Premium Regional Development Intelligence Platform (Lampung)  
**Design Archetype:** Swiss Editorial Data Intelligence · Enterprise Intelligence Gateway · Asymmetric Bento  
**Design Dials:** Variance 5/10 (Balanced Editorial) | Motion 5/10 (Purposeful & Instant-Fallback) | Density 5/10 (Scannable & Calm)

---

## 1. Brand Color System

Visual signature: **Deep Navy · Crisp White · Soft Gray · Burnished Siger Gold**.

| Role | Token (`:root`) | Tailwind (`@theme`) | Hex | Contrasts & Usage |
|---|---|---|---|---|
| **Deep Navy (Brand Anchor)** | `--li-navy-900` | `li-navy` | `#0B2D5B` | Headlines (`H1–H3`), primary buttons, footer anchor, selected map ring |
| **Navy Hover** | `--li-navy-800` | `li-navy-hover` | `#114386` | Hover state for Navy controls, primary map comparison bar |
| **Editorial White** | `--li-bg-surface` | `li-surface` | `#FFFFFF` | Analytical cards, ECharts plot frames, navbar surface, data tables |
| **Soft Gray Canvas** | `--li-bg-canvas` | `li-canvas` | `#F7F9FC` | Primary page canvas (`> 13:1` Navy contrast, neutral print feel) |
| **Soft Gray Inset Surface** | `--li-bg-surface-muted` | `li-surface-muted` | `#F1F5F9` | Inset KPI strips, formula specs, chart controls, table headers |
| **Siger Gold (Burnished)** | `--li-gold-accent` | `li-gold` | `#D69A37` | Heritage trim: split header rules, Tapis woven emblem, map tooltip crest |
| **Siger Gold Highlight** | `--li-gold-on-dark` | `li-gold-on-dark` | `#F8C846` | Gold highlight on Deep Navy dark surfaces (Welcome & Footer trim) |
| **Gold Soft / Border** | `--li-gold-soft` / `--li-gold-border` | `li-gold-soft` / `li-gold-border` | `#FDF8EC` / `#DFC07C` | Highlight pill tint & editorial callout borders |
| **Gold-Bronze Text (AA)** | `--li-amber-700` | `li-amber-text` | `#8A5A0A` | Accessible (`≥ 6.4:1`) gold-bronze text labels, kickers, UHH labels |
| **Primary Border / Soft** | `--li-border-default` / `--li-border-soft` | `li-border` / `li-border-soft` | `#DCE3EE` / `#E6ECF5` | Crisp Soft Gray structural card & table borders |
| **Strong Border** | `--li-border-strong` | `li-border-strong` | `#B8C7DC` | Select controls, secondary outlines, dividers |

### Data & Semantic Indicators (Color + Shape/Text Redundancy)
- **Kemiskinan (Poverty %):** `#1976D2` / text `#1158A6` / soft `#E6F1FF` — Shape: Circle (`circle`)
- **Pendidikan (RLS Tahun):** `#10B981` / text `#047857` / soft `#ECFDF5` — Shape: Square (`rect`)
- **Kesehatan (UHH Tahun):** `#FFC107` / border `#683D05` / text `#8A5A0A` / soft `#FFF8DB` — Shape: Triangle (`triangle`)
- **Sea Canvas (`LeafletMapCanvas`):** `#E6F1FF` / `#EAF2F8` (offline vector waters — never pastel-washed across regular UI cards)

---

## 2. Typography System (Self-Hosted Build-Time Only)

All fonts are bundled statically via `next/font/google` in `web/app/layout.tsx` (`0` external runtime CDN calls; `font-src 'self'`).

| Role | Font Family | Variable | Sizes / Tracking |
|---|---|---|---|
| **Editorial Emphasis** | **Fraunces** (`600`, `700`, normal/italic) | `--li-font-display` | `.li-hero-emphasis`, welcome display accent, optical editorial serif |
| **Headings & Numbers** | **Plus Jakarta Sans** (`400..800`) | `--li-font-heading` | `.li-hero-title` (`34→56px`, `-0.03em`), `.li-h1..h4`, `.li-numeric` (`28→36px`, `tabular-nums`) |
| **UI & Editorial Body** | **Plus Jakarta Sans** (`400..800`) | `--li-font-body` | `15px` (`0.9375rem`), `leading-[1.62]`, max reading measure `66ch` |
| **Technical & Monospace** | **JetBrains Mono** (`400..600`) | `--li-font-mono` | `.li-kicker`, BPS codes (`BPS 1872`), variable IDs (`var_id=36`), ranks (`#1/15`), methodology formulas |

---

## 3. Lampung Cultural Craftsmanship (Anti-Template Signature)

- **Kain Tapis Geometric Motif:** Subtle woven diamond-and-chevron inline SVG emblem centered in section `Divider` (`#0B2D5B` Navy & `#D69A37` Burnished Gold) — quiet architectural heritage, zero visual clutter.
- **Signature 72/28 Navy-Gold Anchor Rule (`.li-editorial-rule`):** Crisp horizontal accent (`72% Deep Navy → 28% Burnished Siger Gold`) crowning primary analytical dossiers (`Pertanyaan Analisis`, `Ringkasan Data` map card, `Metodologi`, and `SiteFooter`).
- **Tactile Hierarchy (`White` Card on `Soft Gray` Canvas):** Clean `rounded-2xl` / `rounded-xl` geometry, subtle top-tier Soft Gray controls, never loud neon gradients or generic dark glass clones.

---

## 4. Charts, Maps & Accessibility Guardrails

- **No Color-Only Meaning:** ECharts line/scatter/bar series pair colors with distinct shapes (`circle`, `rect`, `triangle`, `diamond`) and accessible collapsible data tables.
- **Tooltip Authority:** White cards, crisp `#B8C7DC` borders, Deep Navy / Siger Gold top trim bar, Indonesian decimal formatting (`formatChartNumber`, typographic minus `\u2212`).
- **Offline Zero-Tile Geospasial:** Choropleth geometries load locally (`/geojson/lampung_indicators_2025.geojson`, 15 MultiPolygon Kab/Kota) on `#E6F1FF` sea canvas with crisp `#102B46` focus/selected stroke.
- **Touch & Motion Compliance:** `>= 44×44px` interactive controls (`min-h-11`), `:focus-visible` `2px` ring with `2px` offset, complete `@media (prefers-reduced-motion: reduce)` instant state fallback.
