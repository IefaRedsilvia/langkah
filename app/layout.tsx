import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "Langkah — Papan Tugas",
  description: "Urus tugas harian anda dengan mudah.",
};

const DOT_COLORS = ["#D4A017", "#2D9D8F", "#E07040", "#4DB87A", "#D4A017", "#F0C040"];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms" className={jakarta.variable}>
      <body style={{ margin: 0, minHeight: "100vh" }}>
        {/* ── Sticky Header ── */}
        <header
          style={{
            background: "rgba(5, 28, 28, 0.88)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            borderBottom: "1px solid rgba(212, 160, 23, 0.22)",
            padding: "0 32px",
            height: 68,
            display: "flex",
            alignItems: "center",
            position: "sticky",
            top: 0,
            zIndex: 100,
            boxShadow: "0 4px 24px rgba(0,0,0,0.30)",
          }}
        >
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1 }}>
            <span style={{ fontSize: 22, color: "#D4A017", lineHeight: 1 }}>◆</span>
            <div>
              <div
                className="gradient-text"
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  lineHeight: 1,
                  fontFamily: "var(--font-jakarta), Georgia, sans-serif",
                }}
              >
                LANGKAH
              </div>
              <div
                style={{
                  fontSize: 8,
                  color: "rgba(212,160,23,0.60)",
                  letterSpacing: "0.22em",
                  marginTop: 3,
                  fontWeight: 600,
                  textTransform: "uppercase",
                }}
              >
                Papan Tugas Digital
              </div>
            </div>
          </div>

          {/* Batik dot strip decoration */}
          <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
            {DOT_COLORS.map((c, i) => (
              <div
                key={i}
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: c,
                  opacity: 0.55 + i * 0.07,
                  boxShadow: `0 0 6px ${c}60`,
                }}
              />
            ))}
          </div>
        </header>

        {/* Content */}
        <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
      </body>
    </html>
  );
}
