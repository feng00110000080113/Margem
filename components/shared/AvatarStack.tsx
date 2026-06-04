"use client";
import { Avatar } from "./Avatar";
import type { User } from "@/lib/types";

interface Props {
  users: (User | undefined)[];
  size?: number;
  max?: number;
}

export function AvatarStack({ users, size = 22, max = 4 }: Props) {
  const shown = users.slice(0, max);
  const extra = users.length - shown.length;
  return (
    <div style={{ display: "inline-flex", alignItems: "center" }}>
      {shown.map((u, i) => (
        <div key={u?.id ?? i} style={{ marginLeft: i > 0 ? -6 : 0 }}>
          <Avatar user={u} size={size} ring />
        </div>
      ))}
      {extra > 0 && (
        <div style={{
          marginLeft: -6, width: size, height: size, borderRadius: "50%",
          background: "var(--color-background-secondary)",
          border: "0.5px solid var(--color-border-tertiary)",
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          fontSize: Math.round(size * 0.4), color: "var(--color-text-secondary)", fontWeight: 600,
        }}>
          +{extra}
        </div>
      )}
    </div>
  );
}
