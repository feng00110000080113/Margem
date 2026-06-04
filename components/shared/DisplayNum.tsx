"use client";

interface Props {
  value: number;
  size?: number;
  tone?: "success" | "warning" | "danger";
}

export function DisplayNum({ value, size = 80, tone }: Props) {
  const v = Math.abs(value || 0);
  const intPart = Math.floor(v).toLocaleString("pt-BR");
  const cents = String(Math.round((v - Math.floor(v)) * 100)).padStart(2, "0");
  const color = tone === "success" ? "var(--color-text-success)"
    : tone === "warning" ? "var(--color-text-warning)"
    : tone === "danger"  ? "var(--color-text-danger)"
    : "var(--color-text-primary)";
  return (
    <span className="display-num" style={{ fontSize: size, color }}>
      <span className="currency">R$</span>
      {value < 0 ? "−" : ""}{intPart}
      <span className="cents">,{cents}</span>
    </span>
  );
}
