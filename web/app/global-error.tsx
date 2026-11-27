"use client";

import { useEffect } from "react";

interface GlobalErrorPageProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function GlobalErrorPage({
  error,
  reset,
}: GlobalErrorPageProps) {
  useEffect(() => {
    console.error("[Lampung Insight] Global application error:", error);
  }, [error]);

  const showDevDetails = process.env.NODE_ENV !== "production";

  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          backgroundColor: "#F5F8FC",
          color: "#172B42",
          fontFamily:
            '"Inter", "Segoe UI", system-ui, -apple-system, Arial, sans-serif',
          lineHeight: 1.6,
        }}
      >
        <main
          style={{
            width: "100%",
            maxWidth: "600px",
            backgroundColor: "#FFFFFF",
            border: "1px solid #DCE5EE",
            borderTop: "3px solid #102B4E",
            borderRadius: "16px",
            padding: "32px",
            boxShadow:
              "0 4px 16px rgba(16, 43, 78, 0.08), 0 12px 28px rgba(16, 43, 78, 0.06)",
          }}
        >
          <p
            style={{
              margin: 0,
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: "9999px",
              backgroundColor: "#EAF2F9",
              color: "#174A78",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            Pemulihan Aplikasi · Lampung Insight
          </p>

          <h1
            style={{
              margin: "16px 0 0",
              fontSize: "26px",
              lineHeight: 1.22,
              fontWeight: 800,
              color: "#102B4E",
            }}
          >
            Aplikasi Mengalami Kendala Tak Terduga
          </h1>

          <p
            style={{
              margin: "12px 0 0",
              fontSize: "15px",
              color: "#53667A",
            }}
          >
            Maaf, tampilan utama Lampung Insight mengalami kendala saat
            ditampilkan. Silakan muat ulang tampilan atau kembali ke halaman
            Beranda untuk melanjutkan eksplorasi data Provinsi Lampung.
          </p>

          <div
            style={{
              marginTop: "24px",
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <button
              type="button"
              onClick={() => reset()}
              style={{
                minHeight: "44px",
                padding: "0 20px",
                borderRadius: "12px",
                border: "1px solid #102B4E",
                backgroundColor: "#102B4E",
                color: "#FFFFFF",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Coba Muat Ulang
            </button>

            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                minHeight: "44px",
                padding: "0 20px",
                borderRadius: "12px",
                border: "1px solid #B6C7D8",
                backgroundColor: "#FFFFFF",
                color: "#102B4E",
                fontSize: "14px",
                fontWeight: 600,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              Kembali ke Beranda
            </a>
          </div>

          {showDevDetails && (
            <details
              style={{
                marginTop: "20px",
                padding: "14px",
                borderRadius: "12px",
                border: "1px solid #DCE5EE",
                backgroundColor: "#F5F8FC",
                fontSize: "12px",
                color: "#53667A",
              }}
            >
              <summary
                style={{
                  cursor: "pointer",
                  fontWeight: 600,
                  color: "#102B4E",
                }}
              >
                Detail Teknis (Mode Pengembangan)
              </summary>
              <p style={{ marginTop: "8px", fontFamily: "monospace" }}>
                {error.message || "Galat tidak memiliki pesan detail."}
              </p>
              {error.digest && (
                <p style={{ marginTop: "4px", fontFamily: "monospace" }}>
                  Kode galat: {error.digest}
                </p>
              )}
            </details>
          )}
        </main>
      </body>
    </html>
  );
}
