"use client";
import { ReactNode } from "react";
import { IconX } from "@tabler/icons-react";

interface Props {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  width?: number;
}

export function MBox({ title, subtitle, onClose, children, width = 480 }: Props) {
  return (
    <div
      className="pop"
      style={{
        position: "relative",
        width: "100%", maxWidth: width,
        maxHeight: "90vh", overflowY: "auto",
        borderRadius: "var(--border-radius-xl)",
        border: "0.5px solid var(--color-border-tertiary)",
        background: "var(--color-background-primary)",
        overflow: "hidden",
        boxShadow:
          "0 1px 0 color-mix(in oklab, white 72%, transparent) inset," +
          "0 0 0 0.5px color-mix(in oklab, var(--accent) 10%, transparent) inset," +
          "0 40px 80px -16px rgba(20,18,14,.36)," +
          "0 16px 32px -10px rgba(20,18,14,.16)," +
          "0 3px 8px rgba(20,18,14,.07)",
      }}
    >
      {/* Noise texture */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: "var(--noise)", opacity: 0.55, borderRadius: "inherit",
      }} />

      {/* Top accent stripe */}
      <div style={{
        position: "relative", zIndex: 1, height: 2,
        background: "linear-gradient(90deg, var(--accent) 0%, var(--accent-emerald) 55%, transparent 100%)",
        opacity: 0.85,
      }} />

      {/* Header */}
      <div style={{
        position: "sticky", top: 0, zIndex: 2,
        padding: "16px 24px 14px",
        borderBottom: "0.5px solid var(--color-border-tertiary)",
        display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12,
        background: `linear-gradient(160deg,
          color-mix(in oklab, var(--color-background-secondary) 90%, var(--accent-soft)) 0%,
          var(--color-background-primary) 100%)`,
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}>
        <div>
          {subtitle && (
            <span style={{
              display: "flex", alignItems: "center", gap: 5, marginBottom: 4,
              fontFamily: "var(--font-mono)", fontSize: 9,
              textTransform: "uppercase", letterSpacing: "0.16em",
              color: "var(--color-text-tertiary)",
            }}>
              <span style={{ width: 10, height: "0.5px", background: "var(--accent)", display: "inline-block" }} />
              {subtitle}
            </span>
          )}
          <h3 style={{
            margin: 0, fontSize: 15, fontWeight: 700,
            letterSpacing: "-0.01em",
            fontFamily: "var(--font-sans)", color: "var(--color-text-primary)",
          }}>
            {title}
          </h3>
        </div>

        <button
          className="abtn"
          onClick={onClose}
          aria-label="Fechar"
          style={{ marginTop: 2, flexShrink: 0 }}
        >
          <IconX size={16} />
        </button>
      </div>

      {/* Content */}
      <div style={{ position: "relative", zIndex: 1, padding: "20px 24px" }}>
        {children}
      </div>
    </div>
  );
}
