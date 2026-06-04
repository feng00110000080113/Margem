"use client";
import { CATS } from "@/lib/constants";
import type { Category } from "@/lib/types";
import {
  IconCreditCard, IconBolt, IconWifi, IconDroplet, IconHome, IconPackage,
} from "@tabler/icons-react";

const ICONS: Record<string, React.ElementType> = {
  cartao: IconCreditCard,
  luz: IconBolt,
  internet: IconWifi,
  agua: IconDroplet,
  aluguel: IconHome,
  outros: IconPackage,
};

interface Props {
  cat: Category;
  size?: "sm" | "lg";
}

export function CatBadge({ cat, size = "sm" }: Props) {
  const c = CATS.find(x => x.id === cat);
  const Icon = ICONS[cat] ?? IconPackage;
  return (
    <span
      className={`cbadge ${c?.cls ?? ""}`}
      style={size === "lg" ? { fontSize: 13, padding: "5px 11px" } : undefined}
    >
      <Icon size={12} aria-hidden />
      {c?.label ?? "?"}
    </span>
  );
}
