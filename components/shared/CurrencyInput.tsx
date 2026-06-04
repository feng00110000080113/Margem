"use client";
import { useState, useRef, useCallback, useEffect } from "react";

/* ================================================================
   Máscara BRL — abordagem por acúmulo de centavos (da direita)
   Exemplo:
     digita "1"       → "0,01"
     digita "12"      → "0,12"
     digita "123"     → "1,23"
     digita "12345"   → "123,45"
     digita "123456"  → "1.234,56"
     apaga            → volta um dígito
   ================================================================ */

/** Formata uma string de dígitos bruta (ex: "123456") em "1.234,56" */
function digitsToDisplay(digits: string): string {
  if (!digits) return "";
  const cents = parseInt(digits, 10);
  return (cents / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Valor numérico em reais a partir dos dígitos brutos */
function digitsToFloat(digits: string): number {
  if (!digits) return 0;
  return parseInt(digits, 10) / 100;
}

/** Converte um valor float de reais de volta para string de dígitos */
function floatToDigits(value: number): string {
  if (!value) return "";
  return String(Math.round(value * 100));
}

/* ---------------------------------------------------------------- */

interface Props {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  tone?: "default" | "success" | "danger" | "warning";
  disabled?: boolean;
  id?: string;
  autoFocus?: boolean;
}

const FS   = { sm: 13, md: 15, lg: 20 } as const;
const PAD  = { sm: "7px 10px", md: "9px 12px", lg: "12px 16px" } as const;
const PFS  = { sm: 11, md: 13, lg: 15 } as const;

const BORDER = {
  default: "var(--color-border-secondary)",
  success: "var(--color-border-success)",
  danger:  "var(--color-border-danger)",
  warning: "var(--color-border-warning)",
} as const;

const RING = {
  default: "color-mix(in oklab, var(--accent) 15%, transparent)",
  success: "color-mix(in oklab, var(--color-border-success) 22%, transparent)",
  danger:  "color-mix(in oklab, var(--color-border-danger) 22%, transparent)",
  warning: "color-mix(in oklab, var(--color-border-warning) 22%, transparent)",
} as const;

export function CurrencyInput({
  value, onChange,
  placeholder = "0,00",
  size = "md", tone = "default",
  disabled = false, id, autoFocus = false,
}: Props) {
  const [digits,  setDigits]  = useState(() => floatToDigits(value));
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  /* sincroniza de fora → dentro quando value muda programaticamente */
  useEffect(() => {
    const external = floatToDigits(value);
    if (external !== digits) setDigits(external);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key >= "0" && e.key <= "9") {
      e.preventDefault();
      const next = (digits + e.key).replace(/^0+/, "") || "0";
      if (next.length > 13) return;           // limite: 99.999.999,99
      setDigits(next);
      onChange(digitsToFloat(next));
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = digits.slice(0, -1);
      setDigits(next);
      onChange(digitsToFloat(next));
      return;
    }
    if (e.key === "Delete") {
      e.preventDefault();
      setDigits("");
      onChange(0);
      return;
    }
    /* bloqueia qualquer outra tecla de caractere */
    if (e.key.length === 1) e.preventDefault();
  }, [digits, onChange]);

  /* bloqueia paste de não-números */
  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const raw    = e.clipboardData.getData("text").replace(/\D/g, "");
    const next   = (digits + raw).replace(/^0+/, "") || "0";
    const capped = next.slice(0, 13);
    setDigits(capped);
    onChange(digitsToFloat(capped));
  }, [digits, onChange]);

  const displayValue = focused || digits
    ? digitsToDisplay(digits)
    : "";

  const borderColor = focused
    ? (tone === "default" ? "var(--accent)" : BORDER[tone])
    : BORDER[tone];

  const shadow = focused ? `0 0 0 3px ${RING[tone]}` : "none";

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      style={{
        display: "flex", alignItems: "center", cursor: "text",
        background: disabled
          ? "var(--color-background-secondary)"
          : "var(--color-background-primary)",
        border: `0.5px solid ${borderColor}`,
        borderRadius: "var(--border-radius-md)",
        boxShadow: shadow,
        transition: "border-color .15s, box-shadow .15s",
        overflow: "hidden",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {/* Prefixo R$ — serif itálico bronze */}
      <span
        aria-hidden
        style={{
          padding: PAD[size], paddingRight: 6, flexShrink: 0,
          fontFamily: "var(--font-serif)", fontStyle: "italic",
          fontSize: PFS[size], lineHeight: 1,
          color: focused ? "var(--accent-deep)" : "var(--color-text-tertiary)",
          userSelect: "none", transition: "color .15s",
          borderRight: `0.5px solid ${focused ? "color-mix(in oklab, var(--accent) 20%, transparent)" : "var(--color-border-tertiary)"}`,
          marginRight: 8,
        }}
      >
        R$
      </span>

      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        autoFocus={autoFocus}
        value={displayValue}
        placeholder={placeholder}
        disabled={disabled}
        readOnly            /* teclado gerenciado pelo onKeyDown */
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={() => {}} /* silencia o aviso do React */
        style={{
          flex: 1, border: "none", outline: "none", background: "transparent",
          padding: PAD[size], paddingLeft: 0,
          fontFamily: "var(--font-mono)", fontSize: FS[size],
          fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em",
          color: "var(--color-text-primary)", width: "100%",
          caretColor: "var(--accent)",
        }}
      />

      {/* Valor humanizado à direita quando houver valor */}
      {digits && !focused && (
        <span style={{
          paddingRight: PAD[size].split(" ")[1] ?? "12px",
          fontFamily: "var(--font-mono)", fontSize: 10,
          color: "var(--color-text-tertiary)", letterSpacing: "0.04em",
          flexShrink: 0, textTransform: "uppercase",
          whiteSpace: "nowrap",
        }}>
          {digitsToFloat(digits) >= 1000
            ? `${(digitsToFloat(digits) / 1000).toFixed(1).replace(".", ",")}k`
            : ""}
        </span>
      )}
    </div>
  );
}

/* ================================================================
   CurrencyDisplay — exibição somente leitura
   ================================================================ */
interface DisplayProps {
  value: number;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "display";
  tone?: "primary" | "success" | "danger" | "warning" | "muted";
  showSign?: boolean;
}

const DFS: Record<string, number> = {
  xs: 11, sm: 13, md: 15, lg: 18, xl: 24, display: 32,
};

const DTONE: Record<string, string> = {
  primary: "var(--color-text-primary)",
  success: "var(--color-text-success)",
  danger:  "var(--color-text-danger)",
  warning: "var(--color-text-warning)",
  muted:   "var(--color-text-secondary)",
};

export function CurrencyDisplay({
  value, size = "md", tone = "primary", showSign = false,
}: DisplayProps) {
  const abs  = Math.abs(value);
  const neg  = value < 0;
  const intP = Math.floor(abs).toLocaleString("pt-BR");
  const dec  = String(Math.round((abs - Math.floor(abs)) * 100)).padStart(2, "0");
  const color = DTONE[tone];
  const fs    = DFS[size];
  const sign  = showSign && !neg ? "+" : neg ? "−" : "";

  if (size === "display") {
    return (
      <span style={{
        fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: fs,
        letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums",
        lineHeight: 0.95, color, display: "inline-flex", alignItems: "baseline",
      }}>
        <span style={{
          fontStyle: "italic", fontSize: fs * 0.45, verticalAlign: "0.55em",
          marginRight: "0.1em", color: "var(--accent-deep)", letterSpacing: 0,
        }}>
          {sign}R$
        </span>
        {intP}
        <span style={{
          fontSize: fs * 0.36, verticalAlign: "0.7em", color: "var(--color-text-tertiary)",
          fontFamily: "var(--font-mono)", fontStyle: "normal",
          marginLeft: "0.08em", letterSpacing: 0,
        }}>
          ,{dec}
        </span>
      </span>
    );
  }

  return (
    <span style={{
      fontFamily: "var(--font-mono)", fontVariantNumeric: "tabular-nums",
      fontSize: fs, letterSpacing: "-0.01em", color, fontWeight: 500,
    }}>
      {sign}R$&nbsp;{intP},{dec}
    </span>
  );
}
