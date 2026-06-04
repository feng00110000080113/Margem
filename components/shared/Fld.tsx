"use client";
import { ReactNode, CSSProperties } from "react";

interface Props {
  label: string;
  hint?: string;
  tone?: "default" | "error";
  style?: CSSProperties;
  children: ReactNode;
}

export function Fld({ label, hint, tone = "default", style, children }: Props) {
  const hintColor = tone === "error"
    ? "var(--color-text-danger)"
    : "var(--color-text-tertiary)";

  return (
    <div style={{ marginBottom: 14, ...style }}>
      <label style={{
        display: "block", fontSize: 10, fontWeight: 600,
        color: "var(--color-text-secondary)", marginBottom: 5,
        textTransform: "uppercase", letterSpacing: "0.08em",
        fontFamily: "var(--font-sans)",
      }}>
        {label}
      </label>
      {children}
      {hint && (
        <p style={{ fontSize: 11, color: hintColor, margin: "4px 0 0" }}>
          {hint}
        </p>
      )}
    </div>
  );
}
