"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "Arial, sans-serif",
          color: "#142456",
          background: "#fffaf7",
        }}
      >
        <main
          style={{
            maxWidth: 720,
            minHeight: "70vh",
            margin: "0 auto",
            padding: "12vh 24px",
          }}
        >
          <p style={{ color: "#c94d00", fontWeight: 700 }}>
            500 · Something went wrong
          </p>
          <h1>We couldn’t load this page</h1>
          <p>
            Please try again. Contact the school office if the problem
            continues.
          </p>
          <button
            onClick={reset}
            style={{
              border: 0,
              borderRadius: 10,
              padding: "12px 20px",
              background: "#e36005",
              color: "white",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
