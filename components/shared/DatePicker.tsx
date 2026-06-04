"use client";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { IconCalendar } from "@tabler/icons-react";
import { Calendar } from "./Calendar";
import { MONTHS_SHORT } from "@/lib/constants";

interface Props {
  value: Date;
  onChange: (d: Date) => void;
}

export function DatePicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const toggle = () => {
    if (!open && btnRef.current) setRect(btnRef.current.getBoundingClientRect());
    setOpen(v => !v);
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e: PointerEvent) => {
      if (
        popRef.current && !popRef.current.contains(e.target as Node) &&
        btnRef.current  && !btnRef.current.contains(e.target as Node)
      ) setOpen(false);
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [open]);

  /* Close on Escape */
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);

  const label = `${String(value.getDate()).padStart(2, "0")} ${MONTHS_SHORT[value.getMonth()]} ${value.getFullYear()}`;

  /* Compute popover position — flip above if not enough space below */
  const popStyle: React.CSSProperties = rect
    ? (() => {
        const spaceBelow = window.innerHeight - rect.bottom - 8;
        const popH = 290;
        const top = spaceBelow >= popH
          ? rect.bottom + 6
          : rect.top - popH - 6;
        return {
          position: "fixed",
          top,
          left: rect.left,
          width: Math.max(rect.width, 240),
          zIndex: 9999,
        };
      })()
    : { display: "none" };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          width: "100%",
          background: "var(--color-background-primary)",
          border: `0.5px solid ${open ? "var(--accent)" : "var(--color-border-secondary)"}`,
          borderRadius: "var(--border-radius-md)",
          padding: "7px 10px",
          fontFamily: "var(--font-sans)", fontSize: 13,
          color: "var(--color-text-primary)",
          cursor: "pointer",
          transition: "border-color .15s, box-shadow .15s",
          boxShadow: open
            ? "0 0 0 3px color-mix(in oklab, var(--accent) 15%, transparent)"
            : "none",
        }}
      >
        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0, flex: 1 }}>{label}</span>
        <IconCalendar
          size={15}
          style={{ color: open ? "var(--accent)" : "var(--color-text-tertiary)", flexShrink: 0 }}
        />
      </button>

      {open && typeof document !== "undefined" && createPortal(
        <div
          ref={popRef}
          role="dialog"
          aria-label="Escolher data"
          className="pop"
          style={{
            ...popStyle,
            background: "var(--color-background-primary)",
            border: "0.5px solid var(--color-border-tertiary)",
            borderRadius: "var(--border-radius-lg)",
            boxShadow: "0 8px 32px -8px rgba(20,18,14,.28), 0 2px 8px -2px rgba(20,18,14,.12)",
          }}
        >
          <div style={{ padding: "12px 14px" }}>
            <Calendar
              value={value}
              onChange={d => { onChange(d); setOpen(false); }}
              card={false}
              compact
            />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
