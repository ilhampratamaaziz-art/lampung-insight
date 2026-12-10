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
    console.error("[SigerScope] Global application error:", error);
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
          backgroundColor: "#F7F9FC",
          color: "#142744",
          fontFamily:
            '"Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, Arial, sans-serif',
          lineHeight: 1.6,
        }}
      >
        <main
          style={{
            width: "100%",
            maxWidth: "600px",
            backgroundColor: "#FFFFFF",
            border: "1px solid #D6E3F4",
            borderTop: "3px solid #0B2D5B",
            borderRadius: "16px",
            padding: "32px",
            boxShadow:
              "0 4px 16px rgba(11, 45, 91, 0.08), 0 12px 28px rgba(11, 45, 91, 0.06)",
          }}
        >
          <p
            style={{
              margin: 0,
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: "9999px",
              backgroundColor: "#E6F1FF",
              color: "#0B2D5B",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            Pemulihan Aplikasi · SigerScope
          </p>

          <h1
            style={{
              margin: "16px 0 0",
              fontSize: "26px",
              lineHeight: 1.22,
              fontWeight: 800,
              color: "#0B2D5B",
            }}
          >
            Aplikasi Mengalami Kendala Tak Terduga
          </h1>

          <p
            style={{
              margin: "12px 0 0",
              fontSize: "15px",
              color: "#4C6078",
            }}
          >
            Maaf, tampilan utama SigerScope mengalami kendala saat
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
                border: "1px solid #0B2D5B",
                backgroundColor: "#0B2D5B",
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
                border: "1px solid #AEC5E3",
                backgroundColor: "#FFFFFF",
                color: "#0B2D5B",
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
                border: "1px solid #DCE3EE",
                backgroundColor: "#F7F9FC",
                fontSize: "12px",
                color: "#4C6078",
              }}
            >
              <summary
                style={{
                  cursor: "pointer",
                  fontWeight: 600,
                  color: "#0B2D5B",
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
