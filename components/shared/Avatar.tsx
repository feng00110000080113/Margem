"use client";
import type { User } from "@/lib/types";

interface Props {
  user?: Pick<User, "name" | "initials" | "color">;
  size?: number;
  ring?: boolean;
}

export function Avatar({ user, size = 36, ring = false }: Props) {
  return (
    <div
      style={{
        width: size, height: size, borderRadius: "50%",
        background: user?.color ?? "#888",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        fontSize: Math.round(size * 0.36), fontWeight: 600, color: "#fff", flexShrink: 0,
        boxShadow: ring ? "0 0 0 2px var(--color-background-primary)" : "none",
        letterSpacing: 0.2,
      }}
      title={user?.name}
    >
      {user?.initials ?? "?"}
    </div>
  );
}
