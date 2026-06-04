"use client";
import { fmt } from "@/lib/constants";

interface Props {
  value: number;
  tone?: "success" | "danger" | "warning" | "muted" | "primary";
  size?: "xl" | "lg" | "md" | "sm";
}

export function Money({ value, tone, size }: Props) {
  const color = tone === "success" ? "var(--color-text-success)"
    : tone === "danger"  ? "var(--color-text-danger)"
    : tone === "warning" ? "var(--color-text-warning)"
    : tone === "muted"   ? "var(--color-text-secondary)"
    : "var(--color-text-primary)";
  const fontSize = size === "xl" ? 32 : size === "lg" ? 22 : size === "md" ? 16 : 14;
  return (
    <span className="money" style={{ color, fontSize, fontWeight: 500 }}>
      {fmt(value)}
    </span>
  );
}
