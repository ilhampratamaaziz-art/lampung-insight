"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import type { AiVerifiedResponse } from "@/lib/ai/types";
import {
  CLIENT_MAX_MESSAGE_CHARS,
  type AiServiceProviderHeader,
} from "@/lib/ai-client/api-client";
import {
  CORE_STARTER_PROMPTS,
  type PageAiContextView,
} from "@/lib/ai-client/page-context";
import { AiResponseContent } from "@/components/ai/AiResponseContent";

export type AiServiceStatus =
  | "idle"
  | "connected_llm"
  | "deterministic_mode"
  | "unavailable";

export interface AiChatMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly response?: AiVerifiedResponse;
  readonly providerHeader?: AiServiceProviderHeader;
  readonly error?: {
    readonly code: string;
    readonly message: string;
    readonly retryable: boolean;
    readonly retryPrompt: string;
  };
}

export interface LampungAiPanelProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly messages: readonly AiChatMessage[];
  readonly isSending: boolean;
  readonly serviceStatus: AiServiceStatus;
  readonly pageContextView: PageAiContextView;
  readonly onSendMessage: (message: string) => void;
  readonly onNewConversation: () => void;
  readonly onRetryMessage: (prompt: string) => void;
}

function getAvailabilityBadge(status: AiServiceStatus): {
  readonly dotClass: string;
  readonly label: string;
} {
  switch (status) {
    case "connected_llm":
      return {
        dotClass: "bg-li-green",
        label: "Terhubung · Terverifikasi BPS",
      };
    case "deterministic_mode":
      return {
        dotClass: "bg-li-blue",
        label: "Mode jawaban otomatis berbasis data",
      };
    case "unavailable":
      return {
        dotClass: "bg-li-error-fg",
        label: "Layanan AI Tidak Tersedia",
      };
    default:
      return {
        dotClass: "bg-li-blue-accent",
        label: "Siap Menganalisis · BPS 2021–2025",
      };
  }
}

export function LampungAiPanel({
  open,
  onClose,
  messages,
  isSending,
  serviceStatus,
  pageContextView,
  onSendMessage,
  onNewConversation,
  onRetryMessage,
}: LampungAiPanelProps) {
  const [draft, setDraft] = useState("");
  const [entered, setEntered] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [inputHint, setInputHint] = useState<string | null>(null);

  const mounted = open || exiting;
  const visible = open && entered;

  const requestClose = useCallback(() => {
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      setExiting(true);
    }
    setInputHint(null);
    onClose();
  }, [onClose]);

  const headingId = useId();
  const inputId = useId();
  const hintId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const latestMessageRef = useRef<HTMLDivElement | null>(null);
  const followActiveTurnRef = useRef(true);
  const programmaticScrollTargetRef = useRef<number | null>(null);
  const lastScrollTopRef = useRef(0);
  const prevMessageCountRef = useRef(messages.length);
  const prevLastMessageIdRef = useRef<string | null>(
    messages.length > 0 ? messages[messages.length - 1]!.id : null
  );
  const prevIsSendingRef = useRef(false);

  // Trigger smooth CSS entrance on open via rAF (no synchronous setState in effect)
  useEffect(() => {
    if (!open) return undefined;
    const raf = window.requestAnimationFrame(() => {
      setExiting(false);
      setEntered(true);
    });
    return () => {
      window.cancelAnimationFrame(raf);
      setEntered(false);
    };
  }, [open]);

  useEffect(() => {
    if (!exiting) return undefined;
    const timer = window.setTimeout(() => setExiting(false), 200);
    return () => window.clearTimeout(timer);
  }, [exiting]);

  // Body scroll lock on mobile + focus trap + Escape close
  useEffect(() => {
    if (!open) return undefined;

    const prevOverflow = document.body.style.overflow;
    const isMobileViewport =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(max-width: 639px)").matches
        : false;
    if (isMobileViewport) {
      document.body.style.overflow = "hidden";
    }

    // Focus input on open for immediate keyboard usability
    const focusTimer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 20);

    const getFocusable = (): HTMLElement[] => {
      const container = panelRef.current;
      if (!container) return [];
      const selectors = [
        "button:not([disabled])",
        "textarea:not([disabled])",
        "input:not([disabled])",
        "a[href]",
        "summary",
        '[tabindex]:not([tabindex="-1"])',
      ].join(", ");
      return Array.from(container.querySelectorAll<HTMLElement>(selectors)).filter(
        (el) =>
          !el.hasAttribute("aria-hidden") &&
          el.tabIndex >= 0 &&
          el.offsetParent !== null
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        requestClose();
        return;
      }

      if (event.key === "Tab") {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        const active = document.activeElement as HTMLElement | null;

        if (!active || !panelRef.current?.contains(active)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
          return;
        }
        if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, requestClose]);

  // Track manual scroll so reading older messages is never interrupted
  const handleConversationScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const currentTop = el.scrollTop;
    const prevTop = lastScrollTopRef.current;
    lastScrollTopRef.current = currentTop;

    const distanceToBottom = el.scrollHeight - currentTop - el.clientHeight;
    const programmaticTarget = programmaticScrollTargetRef.current;

    if (programmaticTarget !== null) {
      if (Math.abs(currentTop - programmaticTarget) <= 4) {
        programmaticScrollTargetRef.current = null;
        return;
      }

      const advancingTowardTarget =
        (programmaticTarget > prevTop &&
          currentTop > prevTop &&
          currentTop <= programmaticTarget + 4) ||
        (programmaticTarget < prevTop &&
          currentTop < prevTop &&
          currentTop >= programmaticTarget - 4);

      if (advancingTowardTarget) {
        return;
      }

      // User scrolled away or interrupted smooth scroll manually
      programmaticScrollTargetRef.current = null;
    }

    followActiveTurnRef.current = distanceToBottom < 96;
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;

    if (!open || !el) {
      programmaticScrollTargetRef.current = null;
      lastScrollTopRef.current = 0;
      prevMessageCountRef.current = messages.length;
      prevLastMessageIdRef.current =
        messages.length > 0 ? messages[messages.length - 1]!.id : null;
      prevIsSendingRef.current = isSending;
      return;
    }

    // QA-2C-01: Never auto-scroll the initial welcome state to the bottom.
    // Only reset scrollTop to 0 when transitioning back from a conversation.
    if (messages.length === 0) {
      if (prevMessageCountRef.current > 0 && el.scrollTop !== 0) {
        el.scrollTop = 0;
      }
      programmaticScrollTargetRef.current = null;
      lastScrollTopRef.current = el.scrollTop;
      followActiveTurnRef.current = true;
      prevMessageCountRef.current = 0;
      prevLastMessageIdRef.current = null;
      prevIsSendingRef.current = isSending;
      return;
    }

    const latestMessage = messages[messages.length - 1]!;
    const isNewMessage = latestMessage.id !== prevLastMessageIdRef.current;
    const startedSending = isSending && !prevIsSendingRef.current;

    prevMessageCountRef.current = messages.length;
    prevLastMessageIdRef.current = latestMessage.id;
    prevIsSendingRef.current = isSending;

    // Avoid unnecessary scroll effects on unrelated renders or when user is reading older messages
    if ((!isNewMessage && !startedSending) || !followActiveTurnRef.current) {
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = prefersReduced ? "auto" : "smooth";

    const maxScrollTop =
      el.clientHeight > 0
        ? Math.max(0, el.scrollHeight - el.clientHeight)
        : Math.max(0, el.scrollHeight);

    let targetTop = maxScrollTop;

    // QA-2C-02: When a new assistant response arrives, align the scroll viewport
    // to the beginning of the newest assistant message so its summary is visible first.
    if (isNewMessage && latestMessage.role === "assistant" && latestMessageRef.current) {
      const latestEl = latestMessageRef.current;
      const containerRect = el.getBoundingClientRect();
      const messageRect = latestEl.getBoundingClientRect();
      const hasMeasuredRect =
        messageRect.top !== 0 ||
        containerRect.top !== 0 ||
        messageRect.height !== 0;

      const relativeTop = hasMeasuredRect
        ? el.scrollTop + (messageRect.top - containerRect.top)
        : latestEl.offsetTop;

      const desiredTop = Math.max(0, Math.round(relativeTop - 12));
      targetTop =
        el.clientHeight > 0 ? Math.min(desiredTop, maxScrollTop) : desiredTop;
    }

    const isScrollingToPendingTurn =
      isSending && (!isNewMessage || latestMessage.role === "user");
    programmaticScrollTargetRef.current =
      behavior === "smooth" && isScrollingToPendingTurn ? targetTop : null;

    if (typeof el.scrollTo === "function") {
      el.scrollTo({
        top: targetTop,
        behavior,
      });
    } else {
      el.scrollTop = targetTop;
    }
  }, [open, messages, isSending]);

  // Auto-grow multiline textarea smoothly up to 120px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [draft]);

  if (!mounted) return null;

  const trimmedDraft = draft.trim();
  const canSubmit =
    !isSending &&
    trimmedDraft.length > 0 &&
    trimmedDraft.length <= CLIENT_MAX_MESSAGE_CHARS;

  const submitDraft = () => {
    if (isSending) return;
    if (trimmedDraft.length === 0) {
      setInputHint("Tulis pertanyaan singkat terlebih dahulu sebelum mengirim.");
      textareaRef.current?.focus();
      return;
    }
    if (trimmedDraft.length > CLIENT_MAX_MESSAGE_CHARS) {
      setInputHint(
        `Pertanyaan melebihi batas maksimal ${CLIENT_MAX_MESSAGE_CHARS} karakter.`
      );
      textareaRef.current?.focus();
      return;
    }
    const text = trimmedDraft;
    setDraft("");
    setInputHint(null);
    followActiveTurnRef.current = true;
    onSendMessage(text);
  };

  const handleTextareaKeyDown = (
    event: ReactKeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitDraft();
    }
  };

  const handlePromptSelect = (prompt: string) => {
    if (isSending) return;
    setInputHint(null);
    followActiveTurnRef.current = true;
    onSendMessage(prompt);
  };

  const handleRetryClick = (prompt: string) => {
    if (isSending) return;
    followActiveTurnRef.current = true;
    onRetryMessage(prompt);
  };

  const availability = getAvailabilityBadge(serviceStatus);
  const remainingChars = CLIENT_MAX_MESSAGE_CHARS - draft.length;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-end sm:p-5 ${
        !open ? "pointer-events-none" : ""
      }`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!open || undefined}
      aria-labelledby={headingId}
      data-testid="ai-assistant-dialog"
    >
      {/* Subtle Navy Radial Scrim (click outside to dismiss) */}
      <div
        aria-hidden="true"
        onClick={requestClose}
        className={`li-ai-scrim fixed inset-0 bg-[radial-gradient(circle_at_90%_90%,rgba(11,45,91,0.44)_0%,rgba(11,45,91,0.30)_58%,rgba(11,45,91,0.22)_100%)] backdrop-blur-[2px] ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Responsive Assistant Surface: spring-eased opening with Siger Gold ignition */}
      <div
        ref={panelRef}
        data-ai-state={visible ? "open" : "closed"}
        className={`li-ai-panel-surface relative z-10 flex h-dvh w-full flex-col overflow-hidden bg-li-surface shadow-[0_24px_60px_-14px_rgba(11,45,91,0.34),0_0_0_1px_rgba(214,154,55,0.20)] sm:h-[min(700px,calc(100dvh-2.5rem))] sm:w-[min(456px,calc(100vw-2.5rem))] sm:rounded-2xl sm:border sm:border-li-border ${
          visible
            ? "translate-y-0 scale-100 opacity-100 sm:translate-x-0"
            : "translate-y-6 scale-[0.94] opacity-0 sm:translate-x-4 sm:translate-y-5"
        }`}
      >
        {/* A. Header with Gold Meridian Sweep, Optical Sheen & Siger Emblem Pulse */}
        <header className="relative shrink-0 overflow-hidden border-b border-li-divider bg-li-surface/98 px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3">
          <div
            aria-hidden="true"
            className="li-ai-gold-sweep pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-[linear-gradient(90deg,var(--li-gold-accent)_0%,var(--li-gold-on-dark)_55%,var(--li-navy-700)_100%)]"
          />
          <div
            aria-hidden="true"
            className="li-ai-header-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-2/3 -skew-x-12 bg-[linear-gradient(90deg,transparent_0%,rgba(214,154,55,0.12)_48%,rgba(11,45,91,0.06)_68%,transparent_100%)]"
          />

          <div className="relative flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="relative inline-flex size-9 shrink-0 items-center justify-center"
              >
                <span className="li-ai-emblem-ping-1 pointer-events-none absolute inset-0 rounded-xl border border-li-gold/65" />
                <span className="li-ai-emblem-ping-2 pointer-events-none absolute inset-0 rounded-xl border border-li-blue/45" />
                <span className="relative inline-flex size-9 items-center justify-center rounded-xl border border-li-border bg-white p-1 shadow-li-0">
                  <Image
                    src="/images/sigerscope-logo.png"
                    alt=""
                    width={36}
                    height={27}
                    className="h-5.5 w-7.25 object-contain"
                  />
                </span>
              </span>
              <div className="min-w-0">
                <h2
                  id={headingId}
                  className="truncate font-heading text-[15px] leading-tight font-extrabold tracking-tight text-li-navy"
                >
                  SigerScope AI
                </h2>
                <p className="truncate text-[11.5px] font-medium text-li-secondary">
                  Regional Development Intelligence
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={onNewConversation}
                  disabled={isSending}
                  aria-label="Mulai percakapan baru"
                  title="Percakapan baru"
                  className="li-pressable inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl border border-li-border bg-li-surface px-2.5 text-xs font-semibold text-li-navy hover:border-li-border-strong hover:bg-li-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <svg
                    aria-hidden="true"
                    width="15"
                    height="15"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M10 4v12M4 10h12" />
                  </svg>
                  <span className="ml-1 hidden sm:inline">Baru</span>
                </button>
              )}

              <button
                type="button"
                onClick={requestClose}
                aria-label="Tutup panel SigerScope AI"
                className="li-pressable inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl border border-li-border bg-li-surface text-li-navy hover:border-li-border-strong hover:bg-li-surface-muted"
              >
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="5" y1="5" x2="15" y2="15" />
                  <line x1="15" y1="5" x2="5" y2="15" />
                </svg>
              </button>
            </div>
          </div>

          {/* Truthful Status + Active Page Context Bar */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-li-border-soft bg-li-canvas px-2.5 py-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-li-text">
              <span
                aria-hidden="true"
                className={`size-2 shrink-0 rounded-full ${availability.dotClass}`}
              />
              <span>{availability.label}</span>
            </span>
            <span
              className="truncate font-semibold text-li-blue-text"
              title={pageContextView.contextSummary}
            >
              {pageContextView.pageLabel}
            </span>
          </div>
        </header>

        {/* B & C. Scrollable Welcome & Conversation Area */}
        <div
          ref={scrollContainerRef}
          onScroll={handleConversationScroll}
          aria-live="polite"
          aria-busy={isSending}
          data-testid="ai-scroll-container"
          className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain bg-li-canvas/60 px-4 py-4"
        >
          {messages.length === 0 ? (
            <div className="space-y-4" data-testid="ai-welcome-state">
              {/* Welcome Card */}
              <div className="li-ai-stage-welcome rounded-xl border border-li-border bg-li-surface p-4 shadow-li-1">
                <p className="font-heading text-[12px] font-bold tracking-tight text-li-blue-text">
                  Understand the Data. Discover the Insight. Shape the Future.
                </p>
                <h3 className="mt-1 font-heading text-[15px] font-bold text-li-navy">
                  Asisten Analisis Statistik Provinsi Lampung
                </h3>
                <p className="mt-1.5 text-[13px] leading-[1.6] text-li-secondary">
                  Ajukan pertanyaan tentang{" "}
                  <strong className="font-semibold text-li-navy">
                    Kemiskinan (%)
                  </strong>
                  ,{" "}
                  <strong className="font-semibold text-li-navy">
                    Rata-rata Lama Sekolah (Tahun)
                  </strong>
                  , dan{" "}
                  <strong className="font-semibold text-li-navy">
                    Umur Harapan Hidup (Tahun)
                  </strong>{" "}
                  pada 15 kabupaten/kota periode 2021–2025. Seluruh angka
                  dihitung langsung dari data resmi BPS.
                </p>
                <p className="mt-2 rounded-lg bg-li-soft-blue/70 px-2.5 py-1.5 text-[11.5px] text-li-blue-text">
                  {pageContextView.contextSummary}
                </p>
              </div>

              {/* Core Starter Prompts */}
              <div>
                <p className="mb-2 text-[11.5px] font-semibold text-li-secondary">
                  Mulai dengan pertanyaan analitik
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {CORE_STARTER_PROMPTS.map((prompt, index) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={isSending}
                      onClick={() => handlePromptSelect(prompt)}
                      style={{ "--ai-stagger": index } as CSSProperties}
                      className="li-pressable li-ai-stage-prompt flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-li-border bg-li-surface px-3.5 py-2.5 text-left text-[13px] font-medium text-li-navy shadow-li-1 hover:border-li-blue hover:bg-li-soft-blue/50 disabled:cursor-not-allowed disabled:opacity-55"
                    >
                      <span>{prompt}</span>
                      <svg
                        aria-hidden="true"
                        width="14"
                        height="14"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="shrink-0 text-li-blue"
                      >
                        <path d="M5 10h10m0 0-4-4m4 4-4 4" />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>

              {/* Page-Contextual Quick Prompts */}
              {pageContextView.contextualPrompts.length > 0 && (
                <div className="li-ai-stage-context">
                  <p className="mb-2 text-[11.5px] font-semibold text-li-secondary">
                    Relevan dengan {pageContextView.pageLabel}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {pageContextView.contextualPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={isSending}
                        onClick={() => handlePromptSelect(prompt)}
                        className="li-pressable min-h-11 cursor-pointer rounded-lg border border-li-info-border bg-li-info-bg/70 px-3 py-2 text-left text-[12px] font-medium text-li-info-fg hover:bg-li-info-bg disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, index) => {
                const isLatest = index === messages.length - 1;

                if (msg.role === "user") {
                  return (
                    <div
                      key={msg.id}
                      ref={isLatest ? latestMessageRef : undefined}
                      data-message-role="user"
                      data-message-id={msg.id}
                      className="flex justify-end"
                    >
                      <div className="max-w-[88%] rounded-2xl rounded-br-sm bg-li-navy px-3.5 py-2.5 text-[13.5px] leading-[1.58] text-li-inverse shadow-li-1">
                        <p className="whitespace-pre-wrap wrap-break-words">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  );
                }

                if (msg.error) {
                  return (
                    <div
                      key={msg.id}
                      ref={isLatest ? latestMessageRef : undefined}
                      data-message-role="assistant"
                      data-message-id={msg.id}
                      className="flex justify-start"
                    >
                      <div
                        role="alert"
                        className="w-full rounded-2xl rounded-bl-sm border border-li-error-border bg-li-error-bg p-3.5 text-[13px] text-li-error-fg"
                      >
                        <p className="font-heading text-[12.5px] font-bold">
                          Permintaan Tidak Dapat Diproses
                        </p>
                        <p className="mt-1 leading-[1.55]">
                          {msg.error.message}
                        </p>
                        {msg.error.retryable && (
                          <button
                            type="button"
                            disabled={isSending}
                            onClick={() =>
                              handleRetryClick(msg.error!.retryPrompt)
                            }
                            className="li-pressable mt-2.5 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-li-error-border bg-li-surface px-3 py-1.5 text-xs font-semibold text-li-error-fg hover:bg-li-error-bg/50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Coba Lagi
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    ref={isLatest ? latestMessageRef : undefined}
                    data-message-role="assistant"
                    data-message-id={msg.id}
                    className="flex justify-start"
                  >
                    <div className="w-full rounded-2xl rounded-bl-sm border border-li-border bg-li-surface p-3.5 shadow-li-1">
                      {msg.response ? (
                        <AiResponseContent
                          response={msg.response}
                          providerHeader={msg.providerHeader ?? "unknown"}
                          onFollowUpClick={handlePromptSelect}
                          previousUserPrompt={(() => {
                            for (let j = index - 1; j >= 0; j -= 1) {
                              if (messages[j]?.role === "user") {
                                return messages[j]!.content;
                              }
                            }
                            return undefined;
                          })()}
                          disabled={isSending}
                        />
                      ) : (
                        <p className="text-[13.5px] leading-[1.6] text-li-text">
                          {msg.content}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Loading State */}
              {isSending && (
                <div className="flex justify-start" role="status">
                  <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-bl-sm border border-li-border bg-li-surface px-3.5 py-2.5 text-[12.5px] font-medium text-li-secondary shadow-li-1">
                    <span
                      aria-hidden="true"
                      className="size-3.5 animate-spin rounded-full border-2 border-li-border-strong border-t-li-navy"
                    />
                    <span>Memverifikasi data BPS Lampung…</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* D. Input Composer */}
        <footer className="li-ai-stage-composer shrink-0 border-t border-li-divider bg-li-surface px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitDraft();
            }}
          >
            <label htmlFor={inputId} className="sr-only">
              Tulis pertanyaan analisis data Provinsi Lampung
            </label>
            <div
              className={`flex items-end gap-2 rounded-xl border bg-li-canvas p-1.5 focus-within:bg-li-surface focus-within:ring-2 ${
                inputHint
                  ? "border-li-error-fg focus-within:border-li-error-fg focus-within:ring-li-error-fg/20"
                  : "border-li-border focus-within:border-li-blue focus-within:ring-li-blue/20"
              }`}
            >
              <textarea
                ref={textareaRef}
                id={inputId}
                name="aiPrompt"
                autoComplete="off"
                rows={1}
                value={draft}
                disabled={isSending}
                maxLength={CLIENT_MAX_MESSAGE_CHARS}
                aria-invalid={Boolean(inputHint) || undefined}
                aria-describedby={inputHint ? hintId : undefined}
                onChange={(event) => {
                  setDraft(event.target.value);
                  if (inputHint) setInputHint(null);
                }}
                onKeyDown={handleTextareaKeyDown}
                placeholder="Tanyakan tren, perbandingan, anomali, atau korelasi data Lampung…"
                className="max-h-30 min-h-11 flex-1 resize-none bg-transparent px-2.5 py-2 text-[13.5px] leading-[1.45] text-li-text placeholder:text-li-muted focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!canSubmit}
                aria-busy={isSending || undefined}
                aria-label={isSending ? "Mengirim pertanyaan…" : "Kirim pertanyaan"}
                className="li-pressable inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-li-navy px-3 text-li-inverse hover:bg-li-navy-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isSending ? (
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                  />
                ) : (
                  <svg
                    aria-hidden="true"
                    width="17"
                    height="17"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17 3L9 11" />
                    <path d="M17 3l-5 14-3-6-6-3 14-5Z" />
                  </svg>
                )}
              </button>
            </div>

            {inputHint && (
              <p
                id={hintId}
                role="status"
                aria-live="polite"
                className="mt-1.5 px-1 text-[11.5px] font-medium text-li-error-fg"
              >
                {inputHint}
              </p>
            )}

            <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] text-li-muted">
              <span>Enter kirim · Shift+Enter baris baru</span>
              <span
                className={`tabular-nums ${
                  remainingChars < 60
                    ? "font-semibold text-li-warning-fg"
                    : "text-li-muted"
                }`}
              >
                {draft.length}/{CLIENT_MAX_MESSAGE_CHARS}
              </span>
            </div>
            <p className="mt-1.5 rounded-lg border border-li-warning-border/60 bg-li-soft-amber/40 px-2.5 py-1 text-[11px] font-medium text-li-navy">
              Jawaban AI bisa keliru. Periksa angka di dashboard.
            </p>
          </form>
        </footer>
      </div>
    </div>
  );
}
