"use client";

interface Props {
  size?: "sm" | "md" | "lg";
  label?: string;
  overlay?: boolean;
}

const SIZE_MAP = { sm: 20, md: 32, lg: 48 };
const STROKE_MAP = { sm: 2, md: 2.5, lg: 3 };

export function Spinner({ size = "md", label, overlay = false }: Props) {
  const px = SIZE_MAP[size];
  const sw = STROKE_MAP[size];
  const r  = (px - sw * 2) / 2;
  const c  = px / 2;
  const circumference = 2 * Math.PI * r;

  const inner = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <svg
        width={px} height={px}
        viewBox={`0 0 ${px} ${px}`}
        style={{ display: "block" }}
        role="status"
        aria-label={label ?? "Carregando…"}
      >
        <style>{`
          @keyframes margem-spin {
            from { transform: rotate(0deg); }
            to   { transform: rotate(360deg); }
          }
          @keyframes margem-dash {
            0%   { stroke-dashoffset: ${circumference}; }
            50%  { stroke-dashoffset: ${circumference * 0.25}; }
            100% { stroke-dashoffset: ${circumference}; }
          }
          .margem-spinner-track  { opacity: 0.15; }
          .margem-spinner-arc {
            stroke-dasharray: ${circumference};
            stroke-dashoffset: ${circumference * 0.7};
            transform-origin: center;
            animation:
              margem-spin ${size === "sm" ? "0.9" : "1.1"}s linear infinite,
              margem-dash ${size === "sm" ? "1.8" : "2.2"}s ease-in-out infinite;
          }
        `}</style>
        {/* Track */}
        <circle
          className="margem-spinner-track"
          cx={c} cy={c} r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={sw}
        />
        {/* Arc */}
        <circle
          className="margem-spinner-arc"
          cx={c} cy={c} r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={sw}
          strokeLinecap="round"
        />
      </svg>

      {label && (
        <span style={{
          fontFamily: "var(--font-mono)",
          fontSize: size === "lg" ? 12 : 10,
          textTransform: "uppercase",
          letterSpacing: "0.14em",
          color: "var(--color-text-tertiary)",
        }}>
          {label}
        </span>
      )}
    </div>
  );

  if (!overlay) return inner;

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "color-mix(in oklab, var(--color-background-tertiary) 85%, transparent)",
      backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 200,
    }}>
      <div style={{
        background: "color-mix(in oklab, var(--color-background-primary) 92%, transparent)",
        backdropFilter: "blur(12px) saturate(140%)",
        border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-lg)",
        padding: "32px 40px",
        boxShadow:
          "0 1px 0 color-mix(in oklab, white 60%, transparent) inset, 0 24px 48px -20px rgba(20,18,14,.22)",
      }}>
        {inner}
      </div>
    </div>
  );
}

/* Inline skeleton bar — for placeholder loading states */
export function SkeletonLine({ width = "100%", height = 14 }: { width?: string | number; height?: number }) {
  return (
    <div style={{
      width, height, borderRadius: 4,
      background: "var(--color-background-secondary)",
      position: "relative", overflow: "hidden",
    }}>
      <style>{`
        @keyframes margem-shimmer {
          from { transform: translateX(-100%); }
          to   { transform: translateX(100%);  }
        }
        .margem-shimmer::after {
          content: "";
          position: absolute; inset: 0;
          background: linear-gradient(90deg,
            transparent 0%,
            color-mix(in oklab, var(--accent-soft) 60%, transparent) 50%,
            transparent 100%);
          animation: margem-shimmer 1.4s ease-in-out infinite;
        }
      `}</style>
      <div className="margem-shimmer" style={{ position: "absolute", inset: 0 }} />
    </div>
  );
}
