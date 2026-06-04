"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  IconLayoutGrid, IconReceipt2, IconArrowsSplit2,
  IconUsersGroup, IconSettings, IconLogout,
} from "@tabler/icons-react";
import { signOut } from "@/lib/auth";
import { getBrowserClient } from "@/lib/supabase/browser";
import { Tooltip } from "@/components/shared/Tooltip";

export type Tab = "dashboard" | "expenses" | "debts" | "users" | "groups" | "settings";

const NAV = [
  { id: "dashboard" as Tab, label: "Dashboard",           Icon: IconLayoutGrid    },
  { id: "expenses"  as Tab, label: "Gastos",              Icon: IconReceipt2      },
  { id: "debts"     as Tab, label: "Dívidas partilhadas", Icon: IconArrowsSplit2  },
  { id: "groups"    as Tab, label: "Grupos",              Icon: IconUsersGroup    },
];

interface Props {
  tab: Tab;
  setTab: (t: Tab) => void;
}

export function Rail({ tab, setTab }: Props) {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    getBrowserClient().auth.getUser().then(
      (res: { data: { user: { email?: string } | null } }) => {
        if (res.data.user?.email) setEmail(res.data.user.email);
      }
    );
  }, []);

  const initials = email
    ? email.split("@")[0].split(/[._-]/).map(w => w[0]?.toUpperCase() ?? "").join("").slice(0, 2)
    : "?";

  const handleLogout = async () => {
    await signOut();
    router.replace("/login");
  };

  return (
    <aside className="rail">
      <div className="brand" title="Margem — onde suas contas respiram" aria-label="Margem">
        <svg viewBox="0 0 40 40" width="36" height="36" style={{ display: "block" }}>
          <line x1="10" y1="9" x2="10" y2="31" stroke="var(--accent)" strokeWidth="1" opacity="0.7" />
          <text
            x="25" y="29" textAnchor="middle"
            style={{
              fontFamily: "var(--font-serif)", fontStyle: "italic",
              fontSize: 24, fontWeight: 400, fill: "var(--accent)", letterSpacing: "-0.02em",
            }}
          >M</text>
        </svg>
      </div>

      <nav className="rail-nav">
        {NAV.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`rail-btn ${tab === id ? "active" : ""}`}
            onClick={() => setTab(id)}
            aria-label={label}
          >
            <Icon size={20} />
            <span className="tip">{label}</span>
          </button>
        ))}
      </nav>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {/* Avatar do usuário logado */}
        {email && (
          <Tooltip text={email} position="right" width={260}>
            <div style={{
              width: 30, height: 30, borderRadius: "50%",
              background: "var(--accent-soft)",
              border: "0.5px solid color-mix(in oklab, var(--accent) 35%, transparent)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "default", flexShrink: 0,
            }}>
              <span style={{
                fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700,
                color: "var(--accent-deep)", letterSpacing: "0.04em",
                pointerEvents: "none",
              }}>
                {initials}
              </span>
            </div>
          </Tooltip>
        )}

        <button
          className={`rail-btn ${tab === "settings" ? "active" : ""}`}
          aria-label="Configurações"
          onClick={() => setTab("settings")}
        >
          <IconSettings size={18} />
          <span className="tip">Configurações</span>
        </button>

        <button
          className="rail-btn"
          onClick={handleLogout}
          aria-label="Sair"
          style={{ color: "var(--color-text-tertiary)" }}
        >
          <IconLogout size={18} />
          <span className="tip">Sair</span>
        </button>

        <div style={{
          width: 6, height: 6, borderRadius: "50%",
          background: "var(--color-text-success)",
          boxShadow: "0 0 0 3px color-mix(in oklab, var(--color-text-success) 22%, transparent)",
        }} title="Sincronizado" />
      </div>
    </aside>
  );
}
