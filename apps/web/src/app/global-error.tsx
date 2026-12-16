"use client";

import { useEffect } from "react";

/**
 * Last-resort boundary. This replaces the root layout, so it carries its own
 * document and inline styles that do not depend on the site stylesheet.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Error reporting moves to Sentry in a later phase. Do not log user data.
    console.error("Application error", error.digest ?? error.name);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          padding: "24px",
          background: "#f7f4ec",
          color: "#1d211a",
          fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
          lineHeight: 1.5,
        }}
      >
        <main style={{ width: "100%", maxWidth: "32rem" }}>
          <p
            style={{
              margin: 0,
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#6d7465",
            }}
          >
            CANAVEDA
          </p>
          <h1
            style={{
              margin: "12px 0 0",
              fontSize: "clamp(2rem, 6vw, 3rem)",
              fontWeight: 400,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            The page could not be shown.
          </h1>
          <p style={{ margin: "16px 0 0", maxWidth: "28rem", color: "#5c6357" }}>
            Try the request again. If the problem continues, return to the store or come back later.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "28px" }}>
            <button
              type="button"
              onClick={reset}
              style={{
                appearance: "none",
                border: "1px solid #1d211a",
                borderRadius: "999px",
                background: "#1d211a",
                color: "#f7f4ec",
                cursor: "pointer",
                fontSize: "14px",
                padding: "11px 22px",
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                border: "1px solid #c9c7bd",
                borderRadius: "999px",
                color: "#1d211a",
                fontSize: "14px",
                padding: "11px 22px",
                textDecoration: "none",
              }}
            >
              Return home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
