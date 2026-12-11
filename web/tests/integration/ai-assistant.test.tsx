import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  LampungAiPanel,
  type AiChatMessage,
} from "@/components/ai/LampungAiPanel";
import { buildPageAiContext } from "@/lib/ai-client/page-context";
import type { AiVerifiedResponse } from "@/lib/ai/types";

const DETERMINISTIC_RESPONSE: AiVerifiedResponse = {
  status: "ok",
  capability: "regional_comparison",
  mode: "deterministic_fallback",
  summary:
    "Perbandingan 2 wilayah tahun 2025: Metro (6,44%) lebih rendah dibanding Lampung Utara (15,78%).",
  keyFindings: [
    {
      title: "Kemiskinan (%, 2025)",
      detail: "Metro: 6,44% · Lampung Utara: 15,78%",
      classification: "descriptive_fact",
    },
    {
      title: "Sinyal Prioritas",
      detail: "Lampung Utara berada di posisi beban tertinggi.",
      classification: "priority_signal",
    },
  ],
  evidence: [
    {
      evidenceId: "cmp:kemiskinan:1872:2025",
      indicatorId: "kemiskinan",
      indicatorOfficialName: "Persentase Penduduk Miskin",
      bpsVariableId: 36,
      regionCode: "1872",
      regionName: "Metro",
      period: "2025",
      numericValue: 6.44,
      formattedValue: "6,44%",
      unit: "%",
      calculationMethod: "Observasi langsung BPS",
      source: "BPS Provinsi Lampung",
    },
  ],
  comparisonTable: {
    caption: "Matriks Perbandingan Wilayah Tahun 2025",
    columns: ["Wilayah", "Kategori", "Kemiskinan (%)"],
    rows: [
      ["Metro", "Kota", "6,44% (#2)"],
      ["Lampung Utara", "Kabupaten", "15,78% (#15)"],
    ],
  },
  recommendations: [
    {
      targetArea: "Prioritas Kemiskinan — Lampung Utara (15,78%)",
      evidenceBasis: "Lampung Utara konsisten tertinggi 2021–2025.",
      suggestedInvestigation: "Lakukan pemetaan mikro tingkat kecamatan/desa.",
      requiredExternalData: ["DTKS / Regsosek tingkat kecamatan", "Rincian APBD"],
    },
  ],
  provenance: {
    datasetVersion: "v1.0.0-bps2021_2025-geo2025_1",
    sourceCsvSha256: "abc",
    sourceInstitution: "Badan Pusat Statistik (BPS) Provinsi Lampung",
    coveragePeriod: "2021–2025",
    regionCount: 15,
    methodologyNotes: ["Seri Maret"],
    limitations: ["Rata-rata sederhana 15 kabupaten/kota bukan agregat berbobot penduduk."],
  },
  followUpSuggestions: ["Bagaimana tren kemiskinan Pesawaran 2021–2025?"],
};

describe("LampungAiPanel & AiResponseContent integration tests (Phase 2C)", () => {
  it("renders product identity, 4 starter prompts, page context, and sends prompt on click or Enter", () => {
    const onSend = vi.fn();
    const onClose = vi.fn();

    render(
      <LampungAiPanel
        open={true}
        onClose={onClose}
        messages={[]}
        isSending={false}
        serviceStatus="idle"
        pageContextView={buildPageAiContext("/kemiskinan/")}
        onSendMessage={onSend}
        onNewConversation={vi.fn()}
        onRetryMessage={vi.fn()}
      />
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("SigerScope AI")).toBeInTheDocument();
    expect(screen.getByText("Regional Development Intelligence")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Understand the Data. Discover the Insight. Shape the Future."
      )
    ).toBeInTheDocument();
    expect(screen.getByText("Sektor Kemiskinan")).toBeInTheDocument();
    expect(
      screen.getByText("Jawaban AI bisa keliru. Periksa angka di dashboard.")
    ).toBeInTheDocument();

    // Starter prompt click triggers send
    fireEvent.click(
      screen.getByRole("button", {
        name: "Bagaimana perkembangan kemiskinan di Lampung?",
      })
    );
    expect(onSend).toHaveBeenCalledWith(
      "Bagaimana perkembangan kemiskinan di Lampung?"
    );

    // Keyboard Enter sends; Shift+Enter does not send
    const textarea = screen.getByLabelText(/Tulis pertanyaan analisis data/i);
    fireEvent.change(textarea, {
      target: { value: "Berapa UHH Metro 2025?" },
    });
    expect(screen.getByText("22/600")).toBeInTheDocument();

    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: true });
    expect(onSend).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: false });
    expect(onSend).toHaveBeenCalledWith("Berapa UHH Metro 2025?");

    // Escape closes dialog
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders deterministic fallback response table, evidence details, recommendations, loading, and retryable error states", () => {
    const onSend = vi.fn();
    const onRetry = vi.fn();
    const onNew = vi.fn();

    const messages: AiChatMessage[] = [
      { id: "u1", role: "user", content: "Bandingkan Metro dan Lampung Utara" },
      {
        id: "a1",
        role: "assistant",
        content: DETERMINISTIC_RESPONSE.summary,
        response: DETERMINISTIC_RESPONSE,
        providerHeader: "deterministic",
      },
      {
        id: "e1",
        role: "assistant",
        content: "Batas permintaan tercapai.",
        error: {
          code: "RATE_LIMITED",
          message: "Batas permintaan tercapai. Mohon tunggu 60 detik.",
          retryable: true,
          retryPrompt: "Ulangi pertanyaan",
        },
      },
    ];

    render(
      <LampungAiPanel
        open={true}
        onClose={vi.fn()}
        messages={messages}
        isSending={false}
        serviceStatus="deterministic_mode"
        pageContextView={buildPageAiContext("/analisis-data/")}
        onSendMessage={onSend}
        onNewConversation={onNew}
        onRetryMessage={onRetry}
      />
    );

    expect(
      screen.getAllByText("Jawaban otomatis dari data").length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/Gemini|Groq|Versi/i)).not.toBeInTheDocument();
    expect(
      screen.getByText("Matriks Perbandingan Wilayah Tahun 2025")
    ).toBeInTheDocument();
    expect(screen.getByText("15,78% (#15)")).toBeInTheDocument();
    expect(
      screen.getByText("DTKS / Regsosek tingkat kecamatan")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Bukti Data, Sumber BPS/i)
    ).toBeInTheDocument();

    // Follow-up click sends suggestion
    fireEvent.click(
      screen.getByRole("button", {
        name: "Bagaimana tren kemiskinan Pesawaran 2021–2025?",
      })
    );
    expect(onSend).toHaveBeenCalledWith(
      "Bagaimana tren kemiskinan Pesawaran 2021–2025?"
    );

    // Retry button calls onRetryMessage
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(onRetry).toHaveBeenCalledWith("Ulangi pertanyaan");

    // New conversation button calls onNewConversation
    fireEvent.click(
      screen.getByRole("button", { name: "Mulai percakapan baru" })
    );
    expect(onNew).toHaveBeenCalledTimes(1);
  });

  it("QA-2C-01: does not auto-scroll welcome state away from top on initial open", () => {
    const scrollToSpy = vi.fn();
    const originalScrollTo = HTMLElement.prototype.scrollTo;
    HTMLElement.prototype.scrollTo = scrollToSpy;

    try {
      render(
        <LampungAiPanel
          open={true}
          onClose={vi.fn()}
          messages={[]}
          isSending={false}
          serviceStatus="idle"
          pageContextView={buildPageAiContext("/")}
          onSendMessage={vi.fn()}
          onNewConversation={vi.fn()}
          onRetryMessage={vi.fn()}
        />
      );

      const scrollContainer = screen.getByTestId("ai-scroll-container");
      expect(scrollContainer.scrollTop).toBe(0);
      expect(scrollToSpy).not.toHaveBeenCalled();
      expect(screen.getByTestId("ai-welcome-state")).toBeInTheDocument();
      expect(
        screen.getByText("Asisten Analisis Statistik Provinsi Lampung")
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          "Understand the Data. Discover the Insight. Shape the Future."
        )
      ).toBeInTheDocument();
    } finally {
      HTMLElement.prototype.scrollTo = originalScrollTo;
    }
  });

  it("QA-2C-02: scrolls to beginning of newest assistant message and does not jump while user reads older messages", () => {
    const scrollToSpy = vi.fn();
    const originalScrollTo = HTMLElement.prototype.scrollTo;
    const originalGetRect = HTMLElement.prototype.getBoundingClientRect;

    HTMLElement.prototype.scrollTo = scrollToSpy;
    HTMLElement.prototype.getBoundingClientRect = function mockRect(
      this: HTMLElement
    ): DOMRect {
      if (this.dataset.testid === "ai-scroll-container") {
        return {
          top: 100,
          bottom: 520,
          left: 0,
          right: 456,
          width: 456,
          height: 420,
          x: 0,
          y: 100,
          toJSON: () => ({}),
        };
      }
      if (this.dataset.messageId === "a1") {
        return {
          top: 380,
          bottom: 1280,
          left: 0,
          right: 420,
          width: 420,
          height: 900,
          x: 0,
          y: 380,
          toJSON: () => ({}),
        };
      }
      return originalGetRect.call(this);
    };

    try {
      const userMsg: AiChatMessage = {
        id: "u1",
        role: "user",
        content: "Bandingkan Metro dan Lampung Utara",
      };
      const assistantMsg: AiChatMessage = {
        id: "a1",
        role: "assistant",
        content: DETERMINISTIC_RESPONSE.summary,
        response: DETERMINISTIC_RESPONSE,
        providerHeader: "deterministic",
      };

      const { rerender } = render(
        <LampungAiPanel
          open={true}
          onClose={vi.fn()}
          messages={[userMsg]}
          isSending={true}
          serviceStatus="idle"
          pageContextView={buildPageAiContext("/kemiskinan/")}
          onSendMessage={vi.fn()}
          onNewConversation={vi.fn()}
          onRetryMessage={vi.fn()}
        />
      );

      const scrollContainer = screen.getByTestId("ai-scroll-container");
      Object.defineProperty(scrollContainer, "scrollHeight", {
        configurable: true,
        value: 1400,
      });
      Object.defineProperty(scrollContainer, "clientHeight", {
        configurable: true,
        value: 420,
      });
      scrollContainer.scrollTop = 0;
      scrollToSpy.mockClear();

      // New long assistant message arrives -> must scroll to beginning of a1 (280 - 12 = 268), NOT bottom (980 / 1400)
      rerender(
        <LampungAiPanel
          open={true}
          onClose={vi.fn()}
          messages={[userMsg, assistantMsg]}
          isSending={false}
          serviceStatus="deterministic_mode"
          pageContextView={buildPageAiContext("/kemiskinan/")}
          onSendMessage={vi.fn()}
          onNewConversation={vi.fn()}
          onRetryMessage={vi.fn()}
        />
      );

      expect(scrollToSpy).toHaveBeenCalledTimes(1);
      expect(scrollToSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ top: 268 })
      );

      // User manually scrolls up to read older messages (distanceToBottom = 1400 - 40 - 420 = 940 >= 96)
      scrollToSpy.mockClear();
      scrollContainer.scrollTop = 40;
      fireEvent.scroll(scrollContainer);

      // Unrelated state updates (page context & service status) must NOT trigger scrolling
      rerender(
        <LampungAiPanel
          open={true}
          onClose={vi.fn()}
          messages={[userMsg, assistantMsg]}
          isSending={false}
          serviceStatus="connected_llm"
          pageContextView={buildPageAiContext("/pendidikan/")}
          onSendMessage={vi.fn()}
          onNewConversation={vi.fn()}
          onRetryMessage={vi.fn()}
        />
      );
      expect(scrollToSpy).not.toHaveBeenCalled();

      // Another message arriving while user reads older content must NOT hijack scroll position
      const assistantMsg2: AiChatMessage = {
        id: "a2",
        role: "assistant",
        content: "Pembaruan lanjutan",
      };
      rerender(
        <LampungAiPanel
          open={true}
          onClose={vi.fn()}
          messages={[userMsg, assistantMsg, assistantMsg2]}
          isSending={false}
          serviceStatus="connected_llm"
          pageContextView={buildPageAiContext("/pendidikan/")}
          onSendMessage={vi.fn()}
          onNewConversation={vi.fn()}
          onRetryMessage={vi.fn()}
        />
      );
      expect(scrollToSpy).not.toHaveBeenCalled();
    } finally {
      HTMLElement.prototype.scrollTo = originalScrollTo;
      HTMLElement.prototype.getBoundingClientRect = originalGetRect;
    }
  });

  it("QA-2C-03: renders responsive mobile-only table scroll hint and non-obscuring right-edge fade preserving desktop layout", () => {
    const messages: AiChatMessage[] = [
      { id: "u1", role: "user", content: "Bandingkan wilayah" },
      {
        id: "a1",
        role: "assistant",
        content: DETERMINISTIC_RESPONSE.summary,
        response: DETERMINISTIC_RESPONSE,
        providerHeader: "deterministic",
      },
    ];

    render(
      <LampungAiPanel
        open={true}
        onClose={vi.fn()}
        messages={messages}
        isSending={false}
        serviceStatus="deterministic_mode"
        pageContextView={buildPageAiContext("/analisis-data/")}
        onSendMessage={vi.fn()}
        onNewConversation={vi.fn()}
        onRetryMessage={vi.fn()}
      />
    );

    const mobileHint = screen.getByTestId("ai-table-mobile-scroll-hint");
    expect(mobileHint).toHaveTextContent(
      "Geser tabel ke kanan untuk melihat kolom lainnya"
    );
    expect(mobileHint.className).toContain("sm:hidden");

    const fadeOverlay = screen.getByTestId("ai-table-scroll-fade");
    expect(fadeOverlay).toHaveAttribute("aria-hidden", "true");
    expect(fadeOverlay.className).toContain("pointer-events-none");
    expect(fadeOverlay.className).toContain("sm:hidden");
    expect(fadeOverlay.className).toContain("motion-reduce:transition-none");

    const scrollRegion = screen.getByTestId("ai-table-scroll-region");
    expect(scrollRegion.className).toContain("overflow-x-auto");
    expect(scrollRegion.className).toContain("overscroll-x-contain");
  });

  it("renders clarification with single question + Kemiskinan/RLS/UHH buttons and ZERO Temuan Utama or Batasan Metodologi", () => {
    const onSend = vi.fn();
    const clarificationResponse: AiVerifiedResponse = {
      status: "clarification_required",
      capability: "insight_generator",
      mode: "clarification",
      summary:
        "Indikator mana yang ingin Anda lihat dari data BPS Lampung (Kemiskinan, RLS, atau UHH)?",
      keyFindings: [],
      evidence: [],
      provenance: DETERMINISTIC_RESPONSE.provenance,
      followUpSuggestions: ["Kemiskinan", "RLS", "UHH"],
    };

    const messages: AiChatMessage[] = [
      { id: "u1", role: "user", content: "Wilayah mana yang paling tinggi?" },
      {
        id: "a1",
        role: "assistant",
        content: clarificationResponse.summary,
        response: clarificationResponse,
        providerHeader: "deterministic",
      },
    ];

    render(
      <LampungAiPanel
        open={true}
        onClose={vi.fn()}
        messages={messages}
        isSending={false}
        serviceStatus="deterministic_mode"
        pageContextView={buildPageAiContext("/")}
        onSendMessage={onSend}
        onNewConversation={vi.fn()}
        onRetryMessage={vi.fn()}
      />
    );

    expect(screen.getByText("Perlu Klarifikasi")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Indikator mana yang ingin Anda lihat dari data BPS Lampung (Kemiskinan, RLS, atau UHH)?"
      )
    ).toBeInTheDocument();
    expect(screen.queryByText("Temuan Utama")).not.toBeInTheDocument();
    expect(screen.queryByText(/Batasan Metodologi/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Detail Statistik/i)).not.toBeInTheDocument();

    const btnGroup = screen.getByTestId("ai-clarification-indicator-buttons");
    expect(btnGroup).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kemiskinan" }));
    expect(onSend).toHaveBeenCalledWith(
      "Wilayah mana yang paling tinggi? (indikator: Kemiskinan)"
    );
  });
});
