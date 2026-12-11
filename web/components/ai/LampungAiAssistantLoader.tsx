"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  sendAiQuery,
  type AiClientHistoryTurn,
} from "@/lib/ai-client/api-client";
import {
  buildPageAiContext,
  type PageAiContextView,
} from "@/lib/ai-client/page-context";
import type {
  AiChatMessage,
  AiServiceStatus,
} from "@/components/ai/LampungAiPanel";

const LazyLampungAiPanel = dynamic(
  () =>
    import("@/components/ai/LampungAiPanel").then((mod) => mod.LampungAiPanel),
  { ssr: false }
);

function AiSearchContextSync({
  onContextChange,
}: {
  readonly onContextChange: (ctx: PageAiContextView) => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    onContextChange(buildPageAiContext(pathname, searchParams));
  }, [pathname, searchParams, onContextChange]);

  return null;
}

/**
 * Lightweight global floating launcher mounted once in `RootLayout`.
 * - Zero heavy AI panel code loaded on initial page render (`next/dynamic`).
 * - Zero external network calls on page load.
 * - Preserves conversation state across client-side navigation among all 7 routes.
 * - Coordinates cleanly with `BackToTopButton` and restores keyboard focus on close.
 */
export function LampungAiAssistantLoader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hasLoadedPanel, setHasLoadedPanel] = useState(false);
  const [messages, setMessages] = useState<readonly AiChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [serviceStatus, setServiceStatus] = useState<AiServiceStatus>("idle");
  const [pageContextView, setPageContextView] = useState<PageAiContextView>(() =>
    buildPageAiContext(pathname, null)
  );

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const activeAbortRef = useRef<AbortController | null>(null);
  const wasOpenRef = useRef(false);
  const messagesRef = useRef<readonly AiChatMessage[]>(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Restore focus to launcher when dialog closes
  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      return;
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      launcherRef.current?.focus();
    }
  }, [open]);

  // Abort any in-flight request only on full unmount
  useEffect(() => {
    return () => {
      activeAbortRef.current?.abort();
    };
  }, []);

  const handleOpen = useCallback(() => {
    setHasLoadedPanel(true);
    setOpen(true);
  }, []);

  useEffect(() => {
    const onOpenRequest = () => {
      setHasLoadedPanel(true);
      setOpen(true);
    };
    window.addEventListener("li:open-ai", onOpenRequest);
    return () => window.removeEventListener("li:open-ai", onOpenRequest);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  const preloadPanel = useCallback(() => {
    void import("@/components/ai/LampungAiPanel");
  }, []);

  const handleNewConversation = useCallback(() => {
    activeAbortRef.current?.abort();
    activeAbortRef.current = null;
    setIsSending(false);
    setMessages([]);
  }, []);

  const executeQuery = useCallback(
    async (text: string, appendUserBubble: boolean) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      activeAbortRef.current?.abort();
      const controller = new AbortController();
      activeAbortRef.current = controller;

      // Build sanitized history from prior completed turns (never includes errors)
      const priorHistory: AiClientHistoryTurn[] = messagesRef.current
        .filter((m) => !m.error)
        .map((m) => ({
          role: m.role,
          content: m.response ? m.response.summary : m.content,
        }));

      if (appendUserBubble) {
        const userMessage: AiChatMessage = {
          id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: "user",
          content: trimmed,
        };
        setMessages((prev) => [...prev, userMessage]);
      } else {
        // Retry replaces the trailing error card cleanly
        setMessages((prev) => {
          if (prev.length > 0 && prev[prev.length - 1]?.error) {
            return prev.slice(0, -1);
          }
          return prev;
        });
      }

      setIsSending(true);

      const result = await sendAiQuery(
        {
          message: trimmed,
          history: priorHistory,
          pageContext: pageContextView.contextHint,
        },
        { signal: controller.signal }
      );

      if (activeAbortRef.current !== controller) {
        return;
      }
      activeAbortRef.current = null;
      setIsSending(false);

      if (result.ok) {
        if (result.data.mode === "llm_grounded") {
          setServiceStatus("connected_llm");
        } else if (
          result.data.mode === "deterministic_fallback" ||
          result.data.mode === "deterministic_primary"
        ) {
          setServiceStatus("deterministic_mode");
        }

        const assistantMessage: AiChatMessage = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: "assistant",
          content: result.data.summary,
          response: result.data,
          providerHeader: result.providerHeader,
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else if (result.code === "INVALID_INPUT") {
        const errorMessage: AiChatMessage = {
          id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: "assistant",
          content: result.message,
          error: {
            code: result.code,
            message: result.message,
            retryable: result.retryable,
            retryPrompt: trimmed,
          },
        };
        setMessages((prev) => [...prev, errorMessage]);
      } else {
        // Automatic dataset-grounded fallback whenever API key is missing, rate-limited (429),
        // timed out (> 10s), or backend fails — never expose raw error messages or stack traces.
        try {
          const { runClientDeterministicFallback } = await import(
            "@/lib/ai-client/deterministic-fallback"
          );
          const fallbackResponse = runClientDeterministicFallback(
            trimmed,
            pageContextView.contextHint
          );
          setServiceStatus("deterministic_mode");
          const assistantMessage: AiChatMessage = {
            id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            role: "assistant",
            content: fallbackResponse.summary,
            response: fallbackResponse,
            providerHeader: "deterministic",
          };
          setMessages((prev) => [...prev, assistantMessage]);
        } catch {
          setServiceStatus("unavailable");
          const safeErrorMessage: AiChatMessage = {
            id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            role: "assistant",
            content:
              "Maaf, asisten data sedang memproses ulang permintaan Anda. Silakan coba kembali.",
            error: {
              code: "FALLBACK_RETRY",
              message:
                "Maaf, asisten data sedang memproses ulang permintaan Anda. Silakan coba kembali.",
              retryable: true,
              retryPrompt: trimmed,
            },
          };
          setMessages((prev) => [...prev, safeErrorMessage]);
        }
      }
    },
    [pageContextView.contextHint]
  );

  const handleSendMessage = useCallback(
    (text: string) => {
      void executeQuery(text, true);
    },
    [executeQuery]
  );

  const handleRetryMessage = useCallback(
    (prompt: string) => {
      void executeQuery(prompt, false);
    },
    [executeQuery]
  );

  return (
    <div data-li-ai-root="true" data-li-ai-open={open ? "true" : "false"}>
      {/* Static-export-safe Suspense boundary for URL search-param context */}
      <Suspense fallback={null}>
        <AiSearchContextSync onContextChange={setPageContextView} />
      </Suspense>

      {/* Global Floating Launcher (bottom-right, >= 48x48px touch target, clears BackToTopButton) */}
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          onClick={handleOpen}
          onMouseEnter={preloadPanel}
          onFocus={preloadPanel}
          aria-label="Buka SigerScope AI — Tanya Data BPS"
          aria-expanded={open}
          aria-haspopup="dialog"
          data-testid="ai-assistant-launcher"
          className="li-pressable group fixed right-4 bottom-5 z-40 inline-flex min-h-12 min-w-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-li-gold/35 bg-li-navy px-3.5 text-li-inverse shadow-[0_14px_34px_-10px_rgba(11,45,91,0.52),0_0_0_1px_rgba(214,154,55,0.18)] transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-li-gold/75 hover:bg-li-navy-hover sm:right-6 sm:bottom-6 sm:px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-li-blue"
        >
          <span
            aria-hidden="true"
            className="relative inline-flex size-8 shrink-0 items-center justify-center"
          >
            <span className="li-ai-launcher-orb pointer-events-none absolute -inset-1 rounded-full border border-li-gold/55 bg-li-gold/18" />
            <span className="relative inline-flex size-8 items-center justify-center rounded-full bg-white/95 p-1 shadow-li-1 transition-transform duration-200 group-hover:scale-105">
              <Image
                src="/images/sigerscope-icon-448.png"
                alt=""
                width={28}
                height={28}
                className="size-full object-contain"
              />
            </span>
          </span>
          <span className="hidden text-left sm:flex sm:flex-col sm:leading-none">
            <span className="font-heading text-[12.5px] font-bold tracking-tight text-li-inverse">
              SigerScope AI
            </span>
            <span className="mt-0.5 text-[10px] font-medium text-li-inverse-muted">
              Tanya Data BPS
            </span>
          </span>
        </button>
      )}

      {/* Lazy-Loaded Assistant Panel */}
      {hasLoadedPanel && (
        <LazyLampungAiPanel
          open={open}
          onClose={handleClose}
          messages={messages}
          isSending={isSending}
          serviceStatus={serviceStatus}
          pageContextView={pageContextView}
          onSendMessage={handleSendMessage}
          onNewConversation={handleNewConversation}
          onRetryMessage={handleRetryMessage}
        />
      )}
    </div>
  );
}
