import { Component, type ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DownloadControl } from "@/components/ui/DownloadControl";
import { KPICard } from "@/components/ui/KPICard";
import { BackToTopButton } from "@/components/layout/BackToTopButton";
import { SiteFooter } from "@/components/layout/SiteFooter";
import ErrorPage from "@/app/error";
import GlobalErrorPage from "@/app/global-error";
import NotFoundPage from "@/app/not-found";
import {
  ChartEmptyState,
  ChartErrorState,
  ChartLoadingState,
} from "@/components/charts/ChartStates";
import { FisherJenksLegend } from "@/components/maps/FisherJenksLegend";
import { MapErrorState, MapLoadingState } from "@/components/maps/MapStates";
import { RegionDetailPanel } from "@/components/maps/RegionDetailPanel";
import {
  AnalyticalStoryFrame,
  CitationCopyBox,
  DataDownloadLinks,
  InsightsAndRecommendations,
  InteractiveDataTable,
  QuickRegionExplorer,
  RegionalComparator,
  RegionalTypologySection,
  RelatedIndicators,
  type ComparatorRegionRecord,
  type InteractiveDataTableRow,
  type QuickRegionProfile,
} from "@/components/pages";
import { getDerivedAnalytics } from "@/lib/data";
import { buildInteractiveMap2025Data } from "@/lib/maps/map-data";
import { SITE_IDENTITY } from "@/config/site.config";

describe("Integration: UI, Layout, Chart & Map Components", () => {
  it("renders DownloadControl enabled and disabled states with 44px touch target", () => {
    const { rerender } = render(
      <DownloadControl
        title="Dataset Utama Lampung"
        formatLabel="CSV"
        fileSizeLabel="27,3 KB"
        href="/data/lampung_insight_dataset.csv"
      />
    );
    const link = screen.getByRole("link", { name: /Unduh CSV/i });
    expect(link).toHaveAttribute("href", "/data/lampung_insight_dataset.csv");
    expect(link).toHaveAttribute("download");
    expect(link.className).toContain("min-h-11");

    rerender(
      <DownloadControl
        title="Arsip Tertunda"
        formatLabel="ZIP"
        disabledReason="Belum tersedia"
      />
    );
    const btn = screen.getByRole("button", { name: /Arsip Tertunda/i });
    expect(btn).toBeDisabled();
  });

  it("renders SiteFooter with mandatory BPS attribution, non-affiliation, and transparent platform scope notice", () => {
    render(<SiteFooter />);
    expect(
      screen.getByText(SITE_IDENTITY.mandatoryFooterDescription)
    ).toBeInTheDocument();
    expect(
      screen.getByText(SITE_IDENTITY.nonAffiliationNotice)
    ).toBeInTheDocument();
    expect(screen.queryByText(/rilis awal/i)).not.toBeInTheDocument();
    expect(
      screen.getByText(SITE_IDENTITY.platformScopeNotice)
    ).toBeInTheDocument();
    expect(screen.queryByText(/peluncuran publik/i)).not.toBeInTheDocument();

    const externalLinks = screen
      .getAllByRole("link")
      .filter((a) => a.getAttribute("href")?.startsWith("https://"));
    expect(externalLinks.length).toBeGreaterThanOrEqual(3);
    for (const a of externalLinks) {
      expect(a).toHaveAttribute("target", "_blank");
      expect(a).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("renders ChartStates loading, empty, and error states with retry callback accessibly", () => {
    const onRetry = vi.fn();
    render(
      <div>
        <ChartLoadingState label="Memuat grafik uji..." />
        <ChartEmptyState title="Kosong" description="Tidak ada data" />
        <ChartErrorState
          title="Gagal"
          message="Kanvas tidak dapat dimuat"
          onRetry={onRetry}
        />
      </div>
    );
    expect(screen.getByRole("status", { name: "Memuat grafik uji..." })).toBeInTheDocument();
    expect(screen.getByText("Kosong")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Kanvas tidak dapat dimuat");
    fireEvent.click(screen.getByRole("button", { name: /Muat Ulang Grafik/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders RegionalTypologySection with transparent 2025 median rules, exact 2-region 3-dim count, and non-BPS attribution", () => {
    const derived = getDerivedAnalytics();
    render(<RegionalTypologySection derived={derived} />);
    expect(
      screen.getAllByText(/Wilayah dengan tantangan pada tiga dimensi indikator/i)
        .length
    ).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText(/Pesawaran/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Tanggamus/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/9,59%/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/8,17 tahun/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/74,54 tahun/).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(/Dihitung oleh SigerScope dari data BPS, bukan rilis resmi BPS\./i)
        .length
    ).toBeGreaterThanOrEqual(1);
  });

  it("renders cleanly separated DataDownloadLinks derived section with mandatory header", () => {
    render(<DataDownloadLinks includeDerived />);
    expect(
      screen.getByText("Data Turunan — Hasil Perhitungan SigerScope dari Data BPS.")
    ).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    const hrefs = links.map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/data/lampung_insight_dataset.csv");
    expect(hrefs).toContain("/data/derived/lampung_kesenjangan_cv_gap_2021_2025.csv");
    expect(hrefs).toContain("/data/derived/lampung_konvergensi_2021_2025.csv");
    expect(hrefs).toContain("/data/derived/lampung_tipologi_wilayah_2025.csv");
    expect(hrefs).toContain("/data/derived/lampung_derived_analytics_2021_2025.json");
  });

  it("integrates FisherJenksLegend with real 2025 DAL counts and interactive class filter", () => {
    const mapData = buildInteractiveMap2025Data();
    const onToggle = vi.fn();

    const { rerender } = render(
      <FisherJenksLegend
        indicatorId="kemiskinan"
        classCounts={mapData.indicatorSummaries.kemiskinan.classCounts}
        activeClassFilter={null}
        onToggleClass={onToggle}
      />
    );

    expect(screen.getByText(/GVF = 0,9509/)).toBeInTheDocument();
    expect(screen.getByText(/gabungan data 5 tahun/i)).toBeInTheDocument();
    const k5Button = screen.getByRole("button", { name: /16,36% – 19,63%/ });
    expect(k5Button).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(k5Button);
    expect(onToggle).toHaveBeenCalledWith("K5");

    rerender(
      <FisherJenksLegend
        indicatorId="kemiskinan"
        classCounts={mapData.indicatorSummaries.kemiskinan.classCounts}
        activeClassFilter="K5"
        onToggleClass={onToggle}
      />
    );
    const resetBtn = screen.getByRole("button", {
      name: /Tampilkan Semua Kelas/i,
    });
    fireEvent.click(resetBtn);
    expect(onToggle).toHaveBeenCalledWith(null);
  });

  it("integrates RegionDetailPanel in No-Selection and Selected-Region modes with real 2025 DAL data", () => {
    const mapData = buildInteractiveMap2025Data();
    const metro = mapData.regions.find((r) => r.kodeWilayah === "1872")!;
    const onFocus = vi.fn();
    const onClear = vi.fn();

    const { rerender } = render(
      <RegionDetailPanel
        indicatorId="kemiskinan"
        selectedRegion={null}
        activeSummary={mapData.indicatorSummaries.kemiskinan}
        onFocusSelected={onFocus}
        onClearSelection={onClear}
      />
    );

    expect(screen.getByText(/Pilih Kabupaten\/Kota pada Peta/)).toBeInTheDocument();
    expect(screen.getByText("9,55%")).toBeInTheDocument();
    expect(
      screen.queryByText(/Akses Cepat Wilayah Perkotaan/i)
    ).not.toBeInTheDocument();

    rerender(
      <RegionDetailPanel
        indicatorId="kemiskinan"
        activeYear={2021}
        selectedRegion={metro}
        activeSummary={mapData.indicatorSummariesByYear[2021].kemiskinan}
        onFocusSelected={onFocus}
        onClearSelection={onClear}
      />
    );
    expect(screen.getByText("8,93%")).toBeInTheDocument();
    expect(screen.getByText("10,97 Tahun")).toBeInTheDocument();
    expect(screen.getByText("74,73 Tahun")).toBeInTheDocument();

    rerender(
      <RegionDetailPanel
        indicatorId="kemiskinan"
        activeYear={2025}
        selectedRegion={metro}
        activeSummary={mapData.indicatorSummaries.kemiskinan}
        onFocusSelected={onFocus}
        onClearSelection={onClear}
      />
    );

    expect(screen.getByText("Kota Metro")).toBeInTheDocument();
    expect(screen.getByText("BPS 1872")).toBeInTheDocument();
    expect(screen.getByText("PUM 18.72")).toBeInTheDocument();
    expect(screen.getByText("6,44%")).toBeInTheDocument();
    expect(screen.getByText("11,19 Tahun")).toBeInTheDocument();
    expect(screen.getByText("75,86 Tahun")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Sparkline tren 2021/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Fokus ke Wilayah/i }));
    expect(onFocus).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: /Reset Pilihan/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("renders MapLoadingState and MapErrorState with retry callback", () => {
    const onRetry = vi.fn();
    render(
      <div>
        <MapLoadingState />
        <MapErrorState message="Koneksi terputus" onRetry={onRetry} />
      </div>
    );
    expect(screen.getAllByRole("status").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("alert")).toHaveTextContent("Koneksi terputus");
    fireEvent.click(screen.getByRole("button", { name: /Muat Ulang Peta/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("integrates QuickRegionExplorer region switching and deep map link", () => {
    const profiles: QuickRegionProfile[] = [
      {
        bpsCode: "1801",
        canonicalName: "Lampung Barat",
        category: "Kabupaten",
        kemiskinan2025: "10,16%",
        kemiskinanDelta: "-2,36 pp",
        rls2025: "8,36 Tahun",
        rlsDelta: "+0,44 Tahun",
        uhh2025: "74,25 Tahun",
        uhhDelta: "+0,85 Tahun",
      },
      {
        bpsCode: "1806",
        canonicalName: "Lampung Utara",
        category: "Kabupaten",
        kemiskinan2025: "15,78%",
        kemiskinanDelta: "-3,41 pp",
        rls2025: "8,44 Tahun",
        rlsDelta: "+0,33 Tahun",
        uhh2025: "74,31 Tahun",
        uhhDelta: "+0,85 Tahun",
      },
      {
        bpsCode: "1872",
        canonicalName: "Kota Metro",
        category: "Kota",
        kemiskinan2025: "6,44%",
        kemiskinanDelta: "-2,64 pp",
        rls2025: "11,19 Tahun",
        rlsDelta: "+0,27 Tahun",
        uhh2025: "75,86 Tahun",
        uhhDelta: "+1,13 Tahun",
      },
    ];

    render(<QuickRegionExplorer profiles={profiles} />);
    expect(screen.getByText("10,16%")).toBeInTheDocument();

    const select = screen.getByLabelText(/Pilih Kabupaten\/Kota untuk Pratinjau/i);
    fireEvent.change(select, { target: { value: "1806" } });
    expect(screen.getByText("15,78%")).toBeInTheDocument();

    const metroButtons = screen.getAllByRole("button", { name: /Kota Metro/i });
    fireEvent.click(metroButtons[0]!);
    expect(screen.getByText("6,44%")).toBeInTheDocument();
    expect(screen.getByText("11,19 Tahun")).toBeInTheDocument();
    expect(screen.getByText("75,86 Tahun")).toBeInTheDocument();
    const mapLink = screen.getByRole("link", { name: /Fokus di Peta/i });
    expect(mapLink.getAttribute("href")).toMatch(
      /^\/peta-interaktif\/?\?wilayah=1872$/
    );
    const compareLink = screen.getByRole("link", { name: /Bandingkan Wilayah/i });
    expect(compareLink.getAttribute("href")).toMatch(
      /^\/analisis-data\/?\?wilayah=1872#pembanding-wilayah$/
    );
  });

  it("integrates RegionalComparator presets, <2 empty state, and zero-composite boundary", () => {
    const makeRecord = (
      bpsCode: ComparatorRegionRecord["bpsCode"],
      canonicalName: string,
      category: "Kabupaten" | "Kota",
      pov2025: string,
      rls2025: string,
      uhh2025: string
    ): ComparatorRegionRecord => ({
      bpsCode,
      canonicalName,
      category,
      indicators: {
        kemiskinan: {
          value2021: "12,00%",
          value2025: pov2025,
          deltaLabel: "-2,00 pp",
          rank2025: 1,
          series: [
            { year: 2021, value: 12 },
            { year: 2025, value: 10 },
          ],
        },
        rls: {
          value2021: "8,00 Tahun",
          value2025: rls2025,
          deltaLabel: "+0,30 Tahun",
          rank2025: 2,
          series: [
            { year: 2021, value: 8 },
            { year: 2025, value: 8.3 },
          ],
        },
        uhh: {
          value2021: "73,50 Tahun",
          value2025: uhh2025,
          deltaLabel: "+0,90 Tahun",
          rank2025: 3,
          series: [
            { year: 2021, value: 73.5 },
            { year: 2025, value: 74.4 },
          ],
        },
      },
    });

    const regions: ComparatorRegionRecord[] = [
      makeRecord("1806", "Lampung Utara", "Kabupaten", "15,78%", "8,44 Tahun", "74,31 Tahun"),
      makeRecord("1811", "Mesuji", "Kabupaten", "5,92%", "7,30 Tahun", "74,16 Tahun"),
      makeRecord("1871", "Kota Bandar Lampung", "Kota", "7,00%", "11,11 Tahun", "75,55 Tahun"),
      makeRecord("1872", "Kota Metro", "Kota", "6,44%", "11,19 Tahun", "75,86 Tahun"),
    ];

    render(<RegionalComparator regions={regions} />);
    expect(screen.getByText("3/4 Wilayah Dipilih")).toBeInTheDocument();
    expect(
      screen.getByText(/Catatan Perbandingan Tanpa Skor Gabungan/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Kosongkan" }));
    expect(screen.getByText("Pilih minimal 2 kabupaten/kota")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Muat Preset Perbandingan Utama/i })
    );
    expect(screen.getByText("4/4 Wilayah Dipilih")).toBeInTheDocument();
    expect(screen.getByText("15,78%")).toBeInTheDocument();
    expect(screen.getByText("5,92%")).toBeInTheDocument();
  });

  it("integrates InteractiveDataTable search, category filter, column sorting, and empty-state reset", () => {
    const rows: InteractiveDataTableRow[] = [
      {
        bpsCode: "1806",
        canonicalName: "Lampung Utara",
        category: "Kabupaten",
        yearValues: { 2021: { text: "19,19%", raw: 19.19 }, 2025: { text: "15,78%", raw: 15.78 } },
        changeText: "-3,41 pp",
        changeRaw: -3.41,
      },
      {
        bpsCode: "1811",
        canonicalName: "Mesuji",
        category: "Kabupaten",
        yearValues: { 2021: { text: "7,10%", raw: 7.1 }, 2025: { text: "5,92%", raw: 5.92 } },
        changeText: "-1,18 pp",
        changeRaw: -1.18,
      },
      {
        bpsCode: "1872",
        canonicalName: "Kota Metro",
        category: "Kota",
        yearValues: { 2021: { text: "9,08%", raw: 9.08 }, 2025: { text: "6,44%", raw: 6.44 } },
        changeText: "-2,64 pp",
        changeRaw: -2.64,
      },
    ];

    const { rerender } = render(
      <InteractiveDataTable
        indicatorId="rls"
        rows={rows}
        years={[2021, 2025]}
        firstYear={2021}
        latestYear={2025}
        tableCaption="Tabel Kemiskinan Uji"
        sourceFooterText="Sumber: BPS Provinsi Lampung"
      />
    );

    expect(screen.getByText("3/3 wilayah")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Lampung Utara/i }).getAttribute("href")
    ).toMatch(/^\/peta-interaktif\/?\?wilayah=1806&indikator=pendidikan$/);

    rerender(
      <InteractiveDataTable
        indicatorId="uhh"
        rows={rows}
        years={[2021, 2025]}
        firstYear={2021}
        latestYear={2025}
        tableCaption="Tabel Kesehatan Uji"
        sourceFooterText="Sumber: BPS Provinsi Lampung"
      />
    );
    expect(
      screen.getByRole("link", { name: /Kota Metro/i }).getAttribute("href")
    ).toMatch(/^\/peta-interaktif\/?\?wilayah=1872&indikator=kesehatan$/);

    rerender(
      <InteractiveDataTable
        indicatorId="kemiskinan"
        rows={rows}
        years={[2021, 2025]}
        firstYear={2021}
        latestYear={2025}
        tableCaption="Tabel Kemiskinan Uji"
        sourceFooterText="Sumber: BPS Provinsi Lampung"
      />
    );
    expect(
      screen.getByRole("link", { name: /Mesuji/i }).getAttribute("href")
    ).toMatch(/^\/peta-interaktif\/?\?wilayah=1811&indikator=kemiskinan$/);

    const searchInput = screen.getByLabelText(/Cari Kabupaten\/Kota atau Kode BPS/i);
    fireEvent.change(searchInput, { target: { value: "Metro" } });
    expect(screen.getByText("1/3 wilayah")).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "tidak-ada-wilayah" } });
    expect(screen.getByText("Wilayah tidak ditemukan")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset Pencarian" }));
    expect(screen.getByText("3/3 wilayah")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Kota (2)" }));
    expect(screen.getByText("1/3 wilayah")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Semua (15)" }));
    expect(screen.getByText("3/3 wilayah")).toBeInTheDocument();

    const year2025Btn = screen.getByRole("button", { name: "2025" });
    fireEvent.click(year2025Btn);
    expect(year2025Btn.closest("th")).toHaveAttribute("aria-sort", "descending");
    fireEvent.click(year2025Btn);
    expect(year2025Btn.closest("th")).toHaveAttribute("aria-sort", "ascending");
  });

  it("renders InsightsAndRecommendations, AnalyticalStoryFrame, and CitationCopyBox accessibly", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const { container } = render(
      <div>
        <InsightsAndRecommendations mode="full" />
        <AnalyticalStoryFrame indicatorId="kemiskinan" accent="poverty" />
        <CitationCopyBox datasetVersion="v1.0" extractionDate="2026-01-01" />
      </div>
    );

    expect(screen.queryByText("3 Insight Terverifikasi")).not.toBeInTheDocument();
    expect(screen.getByText("4 Rekomendasi Terarah")).toBeInTheDocument();
    expect(screen.getAllByText(/Data Pendukung Lanjutan:/i)).toHaveLength(4);
    expect(
      Array.from(container.querySelectorAll("details")).every(
        (el) => !el.hasAttribute("open")
      )
    ).toBe(true);
    expect(screen.getAllByText(/Pesawaran/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Tanggamus/).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/Konfirmasi Substansi/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/pemilik proyek/i)).not.toBeInTheDocument();
    expect(screen.getByText("1. Masalah yang Dibahas")).toBeInTheDocument();
    expect(screen.getByText("6. Keterbatasan Interpretasi")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Salin Sitasi BPS/i }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0]?.[0]).toContain("ekstraksi 1 Januari 2026");
    expect(writeText.mock.calls[0]?.[0]).not.toContain("2026-01-01");
    expect(
      await screen.findByText(/Teks sitasi berhasil disalin ke papan klip/i)
    ).toBeInTheDocument();
  });

  it("formats KPICard percentage units attached without space while keeping word units consistent", () => {
    render(
      <div>
        <KPICard
          label="Rata-rata Kemiskinan"
          value="9,55"
          unit="%"
          referenceYear="Tahun 2025"
        />
        <KPICard
          label="Rata-rata RLS"
          value="8,54"
          unit="Tahun"
          referenceYear="Tahun 2025"
        />
      </div>
    );
    expect(screen.getByText("9,55%")).toBeInTheDocument();
    expect(screen.getByText("8,54")).toBeInTheDocument();
    expect(screen.getByText("Tahun")).toBeInTheDocument();
  });

  it("renders Indonesian NotFoundPage with primary and secondary navigation links", () => {
    render(<NotFoundPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Halaman Tidak Ditemukan" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Kembali ke Beranda" })
    ).toHaveAttribute("href", "/");
    expect(
      screen.getByRole("link", { name: "Buka Peta Interaktif" })
    ).toHaveAttribute("href", "/peta-interaktif");
  });

  it("reveals BackToTopButton only after deep scroll, suppresses over tables, and scrolls to top accessibly", async () => {
    const scrollToSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((cb) => {
        cb(0);
        return 1;
      });
    Object.defineProperty(window, "innerWidth", { value: 360, writable: true, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 800, writable: true, configurable: true });
    Object.defineProperty(window, "scrollY", { value: 0, writable: true, configurable: true });

    const { rerender } = render(
      <div>
        <BackToTopButton />
      </div>
    );
    expect(
      screen.queryByRole("button", { name: /Kembali ke bagian atas halaman/i })
    ).not.toBeInTheDocument();

    Object.defineProperty(window, "scrollY", { value: 1200, writable: true, configurable: true });
    fireEvent.scroll(window);
    const btn = screen.getByRole("button", {
      name: /Kembali ke bagian atas halaman/i,
    });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(scrollToSpy).toHaveBeenCalledWith(
      expect.objectContaining({ top: 0 })
    );

    // Suppresses automatically when a data table overlaps the bottom-right button zone
    rerender(
      <div>
        <div role="region" aria-label="Tabel uji" data-testid="table-region">
          <table>
            <tbody>
              <tr>
                <td>Lampung Utara</td>
              </tr>
            </tbody>
          </table>
        </div>
        <BackToTopButton />
      </div>
    );
    const regionEl = screen.getByTestId("table-region");
    vi.spyOn(regionEl, "getBoundingClientRect").mockReturnValue({
      top: 500,
      bottom: 790,
      left: 16,
      right: 344,
      width: 328,
      height: 290,
      x: 16,
      y: 500,
      toJSON: () => ({}),
    });
    fireEvent.scroll(window);
    expect(
      screen.queryByRole("button", { name: /Kembali ke bagian atas halaman/i })
    ).not.toBeInTheDocument();

    rafSpy.mockRestore();
    scrollToSpy.mockRestore();
  });

  it("renders route ErrorPage and GlobalErrorPage with recovery actions and real React ErrorBoundary catch", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const onReset = vi.fn();

    class TestBoundary extends Component<
      { readonly children: ReactNode; readonly onReset: () => void },
      { readonly err: Error | null }
    > {
      override state: { readonly err: Error | null } = { err: null };
      static getDerivedStateFromError(err: Error) {
        return { err };
      }
      override render() {
        if (this.state.err) {
          return (
            <ErrorPage
              error={this.state.err}
              reset={() => {
                this.props.onReset();
                this.setState({ err: null });
              }}
            />
          );
        }
        return this.props.children;
      }
    }

    let shouldThrow = true;
    function FaultyChild() {
      if (shouldThrow) {
        throw new Error("Simulasi galat render komponen");
      }
      return <p>Konten pulih</p>;
    }

    render(
      <TestBoundary onReset={onReset}>
        <FaultyChild />
      </TestBoundary>
    );

    expect(
      screen.getByText(/Terjadi Kendala Saat Memuat Halaman/i)
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/Simulasi galat render komponen/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByRole("link", { name: /Kembali ke Beranda/i })
    ).toHaveAttribute("href", "/");

    shouldThrow = false;
    fireEvent.click(screen.getByRole("button", { name: /Coba Muat Ulang/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Konten pulih")).toBeInTheDocument();

    // Verify GlobalErrorPage recovery contract
    const globalReset = vi.fn();
    const { container } = render(
      <GlobalErrorPage
        error={Object.assign(new Error("Simulasi global error"), {
          digest: "ERR-TEST-01",
        })}
        reset={globalReset}
      />
    );
    expect(
      screen.getByText(/Aplikasi Mengalami Kendala Tak Terduga/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Kode galat: ERR-TEST-01/i)).toBeInTheDocument();
    const globalBtn = container.querySelector("button");
    expect(globalBtn).not.toBeNull();
    fireEvent.click(globalBtn!);
    expect(globalReset).toHaveBeenCalledTimes(1);

    consoleSpy.mockRestore();
  });

  it("exposes /analisis-data/ and /metodologi/ cleanly in RelatedIndicators without self-links", () => {
    const pages = [
      "/kemiskinan/",
      "/pendidikan/",
      "/kesehatan/",
      "/peta-interaktif/",
      "/analisis-data/",
      "/metodologi/",
    ] as const;

    const seenTargets = new Set<string>();
    for (const current of pages) {
      const { unmount } = render(
        <RelatedIndicators excludeHref={current} maxItems={3} />
      );
      const links = screen.getAllByRole("link");
      expect(links).toHaveLength(3);
      for (const link of links) {
        const normalizedHref = (link.getAttribute("href") ?? "").replace(
          /\/+$/,
          ""
        );
        expect(normalizedHref).not.toBe(current.replace(/\/+$/, ""));
        seenTargets.add(normalizedHref);
      }
      unmount();
    }

    expect(seenTargets.has("/analisis-data")).toBe(true);
    expect(seenTargets.has("/metodologi")).toBe(true);
    expect(seenTargets.has("/peta-interaktif")).toBe(true);
  });
});
