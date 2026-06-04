"use client";
import { ReactNode, useRef, useState } from "react";

/* ================================================================
   Tooltip — Margem design system
   ----------------------------------------------------------------
   Uso:
     <Tooltip text="Explicação curta aqui.">
       <span>Label</span>
     </Tooltip>

     // Com posição customizada
     <Tooltip text="..." position="bottom" width={240}>
       <button>?</button>
     </Tooltip>
   ================================================================ */

interface Props {
  /** Texto exibido no tooltip */
  text: string;
  /** Elemento que dispara o tooltip ao hover */
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  /** Largura máxima do balão em px (default 220) */
  width?: number;
}

const OFFSET = 10; // distância do balão ao trigger

export function Tooltip({ text, children, position = "top", width = 220 }: Props) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  /* Posicionamento do balão */
  const bubblePos: React.CSSProperties = (() => {
    const half = "50%";
    switch (position) {
      case "bottom": return { top:    `calc(100% + ${OFFSET}px)`, left: half, transform: "translateX(-50%)" };
      case "left":   return { right:  `calc(100% + ${OFFSET}px)`, top:  half, transform: "translateY(-50%)" };
      case "right":  return { left:   `calc(100% + ${OFFSET}px)`, top:  half, transform: "translateY(-50%)" };
      default:       return { bottom: `calc(100% + ${OFFSET}px)`, left: half, transform: "translateX(-50%)" };
    }
  })();

  /* Seta (caret) alinhada ao lado correto */
  const caretStyle: React.CSSProperties = (() => {
    const size = 5;
    const bg   = "var(--color-border-tertiary)";
    const fill = "var(--color-background-primary)";
    switch (position) {
      case "bottom": return {
        bottom: "100%", left: "50%", transform: "translateX(-50%)",
        borderLeft: `${size}px solid transparent`,
        borderRight: `${size}px solid transparent`,
        borderBottom: `${size}px solid ${bg}`,
      };
      case "left": return {
        left: "100%", top: "50%", transform: "translateY(-50%)",
        borderTop: `${size}px solid transparent`,
        borderBottom: `${size}px solid transparent`,
        borderLeft: `${size}px solid ${bg}`,
      };
      case "right": return {
        right: "100%", top: "50%", transform: "translateY(-50%)",
        borderTop: `${size}px solid transparent`,
        borderBottom: `${size}px solid transparent`,
        borderRight: `${size}px solid ${bg}`,
      };
      default: return {
        top: "100%", left: "50%", transform: "translateX(-50%)",
        borderLeft: `${size}px solid transparent`,
        borderRight: `${size}px solid transparent`,
        borderTop: `${size}px solid ${bg}`,
      };
    }
    void fill;
  })();

  return (
    <span
      ref={ref}
      style={{ position: "relative", display: "inline-flex", alignItems: "center" }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {/* Trigger — highlight visual */}
      <span style={{
        display: "inline-flex", alignItems: "center", gap: 4,
        cursor: "help",
        transition: "color .15s",
        color: visible ? "var(--accent-deep)" : "inherit",
      }}>
        {children}
      </span>

      {/* Balão */}
      {visible && (
        <span
          role="tooltip"
          style={{
            ...bubblePos,
            position: "absolute",
            zIndex: 60,
            width,
            maxWidth: "90vw",
            pointerEvents: "none",

            /* Glass card — tema Margem */
            background: "var(--color-background-primary)",
            backdropFilter: "blur(10px) saturate(130%)",
            WebkitBackdropFilter: "blur(10px) saturate(130%)",
            border: "0.5px solid var(--color-border-tertiary)",
            borderLeft: "2px solid var(--accent)",
            borderRadius: "var(--border-radius-md)",
            boxShadow:
              "0 1px 0 color-mix(in oklab, white 70%, transparent) inset," +
              "0 8px 24px -8px rgba(20,18,14,.18)",

            /* Tipografia */
            fontFamily: "var(--font-sans)",
            fontSize: 12,
            lineHeight: 1.55,
            letterSpacing: "0.01em",
            color: "var(--color-text-secondary)",
            padding: "9px 13px",

            /* Animação */
            animation: "tt-in .12s ease forwards",
          }}
        >
          {text}

          {/* Seta */}
          <span style={{ position: "absolute", width: 0, height: 0, ...caretStyle }} />
        </span>
      )}

      <style>{`
        @keyframes tt-in {
          from { opacity: 0; transform: ${
            position === "bottom" ? "translateX(-50%) translateY(-4px)" :
            position === "left"   ? "translateY(-50%) translateX(4px)"  :
            position === "right"  ? "translateY(-50%) translateX(-4px)" :
                                    "translateX(-50%) translateY(4px)"
          }; }
          to   { opacity: 1; transform: ${
            position === "bottom" ? "translateX(-50%) translateY(0)" :
            position === "left"   ? "translateY(-50%) translateX(0)" :
            position === "right"  ? "translateY(-50%) translateX(0)" :
                                    "translateX(-50%) translateY(0)"
          }; }
        }
      `}</style>
    </span>
  );
}
