"use client";
import { useState, useEffect, useRef } from "react";
import {
  IconBell, IconBellRinging, IconCheck, IconX, IconUsersGroup,
} from "@tabler/icons-react";
import type { GroupInvite } from "@/lib/types";
import { fetchPendingInvites, acceptInvite, declineInvite } from "@/lib/db";

interface Props {
  onInviteAccepted: () => void;
}

export function NotificationBell({ onInviteAccepted }: Props) {
  const [open,       setOpen]       = useState(false);
  const [invites,    setInvites]    = useState<GroupInvite[]>([]);
  const [processing, setProcessing] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const load = async () => {
    try {
      const data = await fetchPendingInvites();
      setInvites(data);
    } catch {
      // silent — user may not be signed in yet
    }
  };

  useEffect(() => {
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, []);

  // Fecha ao clicar fora
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleAccept = async (invite: GroupInvite) => {
    setProcessing(invite.id);
    try {
      await acceptInvite(invite);
      setInvites(p => p.filter(i => i.id !== invite.id));
      onInviteAccepted();
    } finally {
      setProcessing(null);
    }
  };

  const handleDecline = async (invite: GroupInvite) => {
    setProcessing(invite.id);
    try {
      await declineInvite(invite.id);
      setInvites(p => p.filter(i => i.id !== invite.id));
    } finally {
      setProcessing(null);
    }
  };

  const count = invites.length;

  return (
    <div ref={wrapRef} style={{ position: "relative", flexShrink: 0 }}>
      {/* Botão sino */}
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="Notificações"
        aria-expanded={open}
        style={{
          position: "relative",
          display: "flex", alignItems: "center", justifyContent: "center",
          width: 32, height: 32, borderRadius: "50%",
          background: open
            ? "var(--color-background-secondary)"
            : "transparent",
          border: `0.5px solid ${open ? "var(--color-border-secondary)" : "transparent"}`,
          cursor: "pointer",
          color: count > 0 ? "var(--color-text-primary)" : "var(--color-text-tertiary)",
          transition: "background .15s, border-color .15s, color .15s",
        }}
      >
        {count > 0 ? <IconBellRinging size={17} /> : <IconBell size={17} />}

        {/* Badge */}
        {count > 0 && (
          <span style={{
            position: "absolute", top: -2, right: -2,
            minWidth: 14, height: 14, borderRadius: 999,
            background: "var(--accent)", color: "white",
            fontSize: 8, fontFamily: "var(--font-mono)", fontWeight: 700,
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "0 3px",
            border: "1.5px solid var(--color-background-primary)",
          }}>
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {/* Painel de notificações */}
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 10px)", right: 0,
          width: 340,
          maxHeight: 420, overflowY: "auto",
          background: "var(--color-background-primary)",
          border: "0.5px solid var(--color-border-secondary)",
          borderRadius: "var(--border-radius-lg)",
          boxShadow:
            "0 1px 0 color-mix(in oklab, white 60%, transparent) inset," +
            "0 16px 48px -12px rgba(20,18,14,.24)," +
            "0 4px 12px rgba(20,18,14,.08)",
          zIndex: 200,
        }}>
          {/* Header do painel */}
          <div style={{
            padding: "12px 16px 11px",
            borderBottom: "0.5px solid var(--color-border-tertiary)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            background: "var(--color-background-secondary)",
            borderRadius: "var(--border-radius-lg) var(--border-radius-lg) 0 0",
          }}>
            <span style={{
              fontFamily: "var(--font-mono)", fontSize: 10,
              textTransform: "uppercase", letterSpacing: "0.12em",
              color: "var(--color-text-secondary)",
            }}>
              Notificações
            </span>
            {count > 0 && (
              <span style={{
                fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 600,
                padding: "2px 8px", borderRadius: 999,
                background: "var(--accent-soft)",
                color: "var(--accent-deep)",
                border: "0.5px solid color-mix(in oklab, var(--accent) 30%, transparent)",
              }}>
                {count} pendente{count > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {/* Lista de convites */}
          {count === 0 ? (
            <div style={{
              padding: "36px 16px",
              textAlign: "center",
              color: "var(--color-text-tertiary)",
              fontSize: 13,
            }}>
              <IconBell
                size={26}
                style={{ margin: "0 auto 10px", display: "block", opacity: 0.35 }}
              />
              Nenhum convite pendente
            </div>
          ) : (
            invites.map((invite, i) => (
              <div key={invite.id} style={{
                padding: "14px 16px",
                borderBottom: i < count - 1
                  ? "0.5px solid var(--color-border-tertiary)"
                  : "none",
              }}>
                {/* Info do convite */}
                <div style={{
                  display: "flex", alignItems: "flex-start", gap: 10,
                  marginBottom: 12,
                }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
                    background: "var(--accent-soft)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    border: "0.5px solid color-mix(in oklab, var(--accent) 25%, transparent)",
                  }}>
                    <IconUsersGroup size={16} style={{ color: "var(--accent)" }} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{
                      margin: 0, fontSize: 13, fontWeight: 500,
                      color: "var(--color-text-primary)",
                      lineHeight: 1.3,
                    }}>
                      Convite para o grupo{" "}
                      <span style={{ color: "var(--accent)" }}>{invite.groupName}</span>
                    </p>
                    <p style={{
                      margin: "4px 0 0", fontSize: 11,
                      color: "var(--color-text-tertiary)",
                      fontFamily: "var(--font-mono)",
                    }}>
                      {new Date(invite.createdAt).toLocaleDateString("pt-BR", {
                        day: "2-digit", month: "short", year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                {/* Ações */}
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    onClick={() => handleAccept(invite)}
                    disabled={processing === invite.id}
                    style={{
                      flex: 1, padding: "7px 12px",
                      background: "var(--color-background-success)",
                      border: "0.5px solid var(--color-border-success)",
                      borderRadius: "var(--border-radius-sm)",
                      color: "var(--color-text-success)",
                      fontSize: 12, fontFamily: "var(--font-sans)", fontWeight: 600,
                      cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                      opacity: processing === invite.id ? 0.5 : 1,
                      transition: "opacity .15s",
                    }}
                  >
                    <IconCheck size={13} />
                    Aceitar
                  </button>
                  <button
                    onClick={() => handleDecline(invite)}
                    disabled={processing === invite.id}
                    style={{
                      flex: 1, padding: "7px 12px",
                      background: "var(--color-background-secondary)",
                      border: "0.5px solid var(--color-border-tertiary)",
                      borderRadius: "var(--border-radius-sm)",
                      color: "var(--color-text-secondary)",
                      fontSize: 12, fontFamily: "var(--font-sans)", fontWeight: 500,
                      cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                      opacity: processing === invite.id ? 0.5 : 1,
                      transition: "opacity .15s",
                    }}
                  >
                    <IconX size={13} />
                    Recusar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
