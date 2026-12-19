"use client";

interface GlobalErrorProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
  retry?: () => void;
}

export default function GlobalError({
  error,
  reset,
  retry
}: GlobalErrorProps) {
  return (
    <html lang="en">
      <head>
        <title>Something went wrong | Bechedaw</title>
      </head>

      <body
        style={{
          margin: 0,
          fontFamily: "Arial, sans-serif",
          background: "#f7faf8",
          color: "#172033"
        }}
      >
        <main
          style={{
            display: "flex",
            minHeight: "100dvh",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            boxSizing: "border-box"
          }}
        >
          <div
            role="alert"
            style={{
              width: "100%",
              maxWidth: "440px",
              padding: "40px 24px",
              boxSizing: "border-box",
              borderRadius: "24px",
              textAlign: "center",
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              boxShadow:
                "0 20px 60px rgba(7,94,70,0.08)"
            }}
          >
            <div
              style={{
                width: "70px",
                height: "70px",
                margin: "0 auto 24px",
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                background: "#e8fff2",
                color: "#075e46",
                fontSize: "36px",
                fontWeight: 700
              }}
            >
              !
            </div>

            <strong
              style={{
                color: "#075e46",
                fontSize: "18px"
              }}
            >
              Bechedaw.com
            </strong>

            <h1
              style={{
                margin: "16px 0",
                fontSize: "28px",
                lineHeight: 1.25
              }}
            >
              Something went wrong
            </h1>

            <p
              style={{
                color: "#64748b",
                fontSize: "15px",
                lineHeight: 1.7
              }}
            >
              We encountered an unexpected problem.
              Please try again or reload the website.
            </p>

            {error.digest && (
              <p
                style={{
                  fontSize: "12px",
                  color: "#64748b",
                  overflowWrap: "anywhere"
                }}
              >
                Reference ID — {error.digest}
              </p>
            )}

            <button
              type="button"
              onClick={retry ?? reset}
              style={{
                width: "100%",
                marginTop: "20px",
                padding: "15px",
                background: "#075e46",
                color: "#ffffff",
                border: "none",
                borderRadius: "12px",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              Try Again
            </button>

            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                width: "100%",
                marginTop: "12px",
                padding: "15px",
                background: "#ffffff",
                color: "#075e46",
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              Reload Website
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}