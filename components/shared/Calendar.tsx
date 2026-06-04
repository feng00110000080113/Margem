"use client";
import { useState } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { MONTHS, MONTHS_SHORT } from "@/lib/constants";

const WEEKDAYS_SHORT = ["D", "S", "T", "Q", "Q", "S", "S"];
const WEEKDAYS_FULL  = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

interface Props {
  value?: Date;
  onChange?: (date: Date) => void;
  markedDates?: Date[];
  minDate?: Date;
  maxDate?: Date;
  card?: boolean;
  compact?: boolean;
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
         a.getMonth()    === b.getMonth()    &&
         a.getDate()     === b.getDate();
}
function startOfMonth(year: number, month: number) { return new Date(year, month, 1).getDay(); }
function daysInMonth(year: number, month: number)  { return new Date(year, month + 1, 0).getDate(); }

const PAGE = 16; // years per page (4 cols × 4 rows)

export function Calendar({ value, onChange, markedDates = [], minDate, maxDate, card = true, compact = false }: Props) {
  const today = new Date();
  const [viewYear,  setViewYear]  = useState(value?.getFullYear()  ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(value?.getMonth()     ?? today.getMonth());
  const [mode, setMode] = useState<"cal" | "year">("cal");
  const [yearPage, setYearPage] = useState(() => Math.floor((value?.getFullYear() ?? today.getFullYear()) / PAGE) * PAGE);

  const prevMonth = () => { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); } else setViewMonth(m => m - 1); };
  const nextMonth = () => { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); } else setViewMonth(m => m + 1); };
  const goToday   = () => { setViewYear(today.getFullYear()); setViewMonth(today.getMonth()); setMode("cal"); };

  const openYearPicker = () => {
    setYearPage(Math.floor(viewYear / PAGE) * PAGE);
    setMode("year");
  };
  const selectYear = (y: number) => { setViewYear(y); setMode("cal"); };

  /* --- Calendar cells --- */
  const firstDow  = startOfMonth(viewYear, viewMonth);
  const totalDays = daysInMonth(viewYear, viewMonth);
  const prevDays  = daysInMonth(viewYear, viewMonth === 0 ? 11 : viewMonth - 1);

  const cells: { day: number; month: "prev" | "curr" | "next" }[] = [];
  for (let i = firstDow - 1; i >= 0; i--) cells.push({ day: prevDays - i, month: "prev" });
  for (let d = 1; d <= totalDays; d++)    cells.push({ day: d, month: "curr" });
  while (cells.length < 42)              cells.push({ day: cells.length - totalDays - firstDow + 1, month: "next" });

  const isDisabled  = (d: number) => { const dt = new Date(viewYear, viewMonth, d); return (!!minDate && dt < minDate) || (!!maxDate && dt > maxDate); };
  const isMarked    = (d: number) => markedDates.some(md => isSameDay(md, new Date(viewYear, viewMonth, d)));
  const isSelected  = (d: number) => value ? isSameDay(value, new Date(viewYear, viewMonth, d)) : false;
  const isToday     = (d: number) => isSameDay(today, new Date(viewYear, viewMonth, d));
  const handleSelect = (d: number) => { if (!isDisabled(d)) onChange?.(new Date(viewYear, viewMonth, d)); };

  /* --- Year grid --- */
  const years = Array.from({ length: PAGE }, (_, i) => yearPage + i);

  /* ---- shared header button style ---- */
  const navBtn = (extra?: React.CSSProperties): React.CSSProperties => ({
    fontFamily: "var(--font-mono)", fontSize: 10,
    textTransform: "uppercase", letterSpacing: "0.08em",
    background: "color-mix(in oklab, var(--color-background-primary) 80%, transparent)",
    border: "0.5px solid var(--color-border-tertiary)",
    borderRadius: 999, padding: compact ? "3px 8px" : "4px 10px",
    color: "var(--color-text-secondary)", cursor: "pointer", transition: "all .15s",
    ...extra,
  });

  /* ---- YEAR PICKER view ---- */
  const yearView = (
    <div style={{ userSelect: "none" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: compact ? 10 : 16 }}>
        <span style={{
          fontFamily: "var(--font-mono)", fontSize: compact ? 10 : 11,
          color: "var(--color-text-tertiary)", letterSpacing: "0.08em",
        }}>
          {yearPage} – {yearPage + PAGE - 1}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: compact ? 2 : 4 }}>
          <button style={navBtn()} onClick={goToday}>Hoje</button>
          <button className="abtn" onClick={() => setYearPage(p => p - PAGE)} aria-label="Período anterior">
            <IconChevronLeft size={compact ? 13 : 15} />
          </button>
          <button className="abtn" onClick={() => setYearPage(p => p + PAGE)} aria-label="Próximo período">
            <IconChevronRight size={compact ? 13 : 15} />
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: compact ? 4 : 6 }}>
        {years.map(y => {
          const isCurrent  = y === today.getFullYear();
          const isViewYear = y === viewYear;
          return (
            <button
              key={y}
              onClick={() => selectYear(y)}
              style={{
                padding: compact ? "6px 2px" : "8px 4px",
                borderRadius: "var(--border-radius-md)",
                border: "none",
                fontFamily: isViewYear ? "var(--font-serif)" : "var(--font-mono)",
                fontStyle: isViewYear ? "italic" : "normal",
                fontSize: compact ? (isViewYear ? 12 : 11) : (isViewYear ? 15 : 13),
                letterSpacing: isViewYear ? "-0.01em" : "0.02em",
                cursor: "pointer",
                transition: "background .12s, color .12s, transform .1s",
                transform: isViewYear ? "scale(1.05)" : "scale(1)",
                background: isViewYear
                  ? "var(--accent-ink)"
                  : isCurrent
                  ? "color-mix(in oklab, var(--accent-soft) 80%, transparent)"
                  : "transparent",
                color: isViewYear
                  ? "var(--color-background-primary)"
                  : isCurrent
                  ? "var(--accent-deep)"
                  : "var(--color-text-primary)",
                boxShadow: isViewYear
                  ? "0 0 0 0.5px color-mix(in oklab, var(--accent) 30%, transparent)"
                  : isCurrent
                  ? "0 0 0 0.5px color-mix(in oklab, var(--accent) 25%, transparent)"
                  : "none",
              }}
            >
              {y}
            </button>
          );
        })}
      </div>
    </div>
  );

  /* ---- CALENDAR view ---- */
  const calView = (
    <div style={{ userSelect: "none" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: compact ? 10 : 20 }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {!compact && (
            <span style={{
              fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase",
              letterSpacing: "0.14em", color: "var(--color-text-tertiary)", marginBottom: 2,
              display: "flex", alignItems: "center", gap: 6,
            }}>
              <span style={{ width: 14, height: 1, background: "var(--accent)", display: "inline-block" }} />
              Calendário
            </span>
          )}
          <div style={{
            fontFamily: "var(--font-serif)", fontWeight: 400, lineHeight: 1,
            fontSize: compact ? 16 : 22, letterSpacing: compact ? "-0.01em" : "-0.015em",
            display: "flex", alignItems: "baseline", gap: 6,
          }}>
            {MONTHS[viewMonth]}
            <span
              role="button" tabIndex={0}
              onClick={openYearPicker}
              onKeyDown={e => e.key === "Enter" && openYearPicker()}
              title="Selecionar ano"
              style={{
                fontFamily: "var(--font-mono)", fontWeight: 400,
                fontSize: compact ? 11 : 13, color: "var(--color-text-tertiary)",
                cursor: "pointer",
                borderBottom: "0.5px dashed var(--color-border-secondary)",
                transition: "color .15s",
              }}
              onMouseEnter={e => (e.currentTarget.style.color = "var(--accent)")}
              onMouseLeave={e => (e.currentTarget.style.color = "var(--color-text-tertiary)")}
            >
              {viewYear}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: compact ? 2 : 4 }}>
          <button style={navBtn()} onClick={goToday}>Hoje</button>
          <button className="abtn" onClick={prevMonth} aria-label="Mês anterior">
            <IconChevronLeft size={compact ? 13 : 15} />
          </button>
          <button className="abtn" onClick={nextMonth} aria-label="Próximo mês">
            <IconChevronRight size={compact ? 13 : 15} />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: compact ? 3 : 6 }}>
        {WEEKDAYS_SHORT.map((d, i) => (
          <div key={i} style={{
            textAlign: "center", fontFamily: "var(--font-mono)", fontSize: 9,
            textTransform: "uppercase", letterSpacing: "0.08em",
            color: i === 0 || i === 6 ? "var(--accent-deep)" : "var(--color-text-tertiary)",
            paddingBottom: compact ? 3 : 6,
          }}>{d}</div>
        ))}
      </div>

      {/* Day grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: compact ? 1 : 3 }}>
        {cells.map((cell, idx) => {
          const isCurr    = cell.month === "curr";
          const selected  = isCurr && isSelected(cell.day);
          const todayCell = isCurr && isToday(cell.day);
          const disabled  = isCurr && isDisabled(cell.day);
          const marked    = isCurr && isMarked(cell.day);

          return (
            <button
              key={idx}
              disabled={!isCurr || disabled}
              onClick={() => isCurr && handleSelect(cell.day)}
              style={{
                position: "relative",
                width: "100%", ...(compact ? { height: 26 } : { aspectRatio: "1" }),
                display: "flex", alignItems: "center", justifyContent: "center",
                flexDirection: "column", gap: 2, border: "none",
                borderRadius: compact ? "var(--border-radius-sm)" : "var(--border-radius-md)",
                cursor: isCurr && !disabled ? "pointer" : "default",
                fontFamily: selected ? "var(--font-serif)" : "var(--font-mono)",
                fontStyle: selected ? "italic" : "normal",
                fontSize: compact ? (selected ? 12 : 11) : (selected ? 17 : 13),
                letterSpacing: selected ? "-0.02em" : "0.01em",
                transition: "background .12s, color .12s, transform .1s",
                transform: selected ? "scale(1.05)" : "scale(1)",
                background: selected ? "var(--accent-ink)" : todayCell ? "color-mix(in oklab, var(--accent-soft) 80%, transparent)" : "transparent",
                color: selected ? "var(--color-background-primary)" : !isCurr || disabled ? "var(--color-text-tertiary)" : todayCell ? "var(--accent-deep)" : "var(--color-text-primary)",
                boxShadow: selected
                  ? "0 0 0 0.5px color-mix(in oklab, var(--accent) 30%, transparent), 0 4px 12px -6px color-mix(in oklab, var(--accent-ink) 60%, transparent)"
                  : todayCell ? "0 0 0 0.5px color-mix(in oklab, var(--accent) 25%, transparent)" : "none",
              }}
              className={isCurr && !disabled ? "cal-day" : undefined}
              aria-label={isCurr ? `${cell.day} de ${MONTHS_SHORT[viewMonth]}` : undefined}
              aria-pressed={selected}
            >
              {cell.day}
              {marked && !selected && (
                <span style={{ position: "absolute", bottom: compact ? 2 : 4, width: 3, height: 3, borderRadius: "50%", background: "var(--accent)" }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Footer */}
      {value && !compact && (
        <div style={{ marginTop: 18, paddingTop: 14, borderTop: "0.5px solid var(--color-border-tertiary)", display: "flex", alignItems: "baseline", gap: 10 }}>
          <span style={{ fontFamily: "var(--font-serif)", fontStyle: "italic", fontSize: 28, fontWeight: 400, letterSpacing: "-0.03em", lineHeight: 1, color: "var(--color-text-primary)" }}>
            {String(value.getDate()).padStart(2, "0")}
          </span>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--color-text-tertiary)" }}>
              {MONTHS[value.getMonth()]} {value.getFullYear()}
            </span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.06em", color: "var(--accent-deep)" }}>
              {WEEKDAYS_FULL[value.getDay()]}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  const inner = mode === "year" ? yearView : calView;

  if (!card) return inner;

  return (
    <div style={{
      background: "color-mix(in oklab, var(--color-background-primary) 92%, transparent)",
      backdropFilter: "blur(6px) saturate(120%)",
      WebkitBackdropFilter: "blur(6px) saturate(120%)",
      border: "0.5px solid var(--color-border-tertiary)",
      borderRadius: "var(--border-radius-lg)",
      padding: compact ? "14px 16px" : "20px 22px",
      boxShadow: "0 1px 0 color-mix(in oklab, white 60%, transparent) inset, 0 8px 24px -16px rgba(20,18,14,.15)",
      width: "fit-content",
      minWidth: compact ? 240 : 300,
    }}>
      {inner}
    </div>
  );
}
