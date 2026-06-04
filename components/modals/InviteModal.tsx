"use client";
import { useState } from "react";
import { IconMail, IconSend, IconCheck } from "@tabler/icons-react";
import { MBox } from "@/components/shared/MBox";
import { Fld } from "@/components/shared/Fld";
import { sendGroupInviteWithMember } from "@/lib/db";

interface Props {
  groupId: string;
  groupName: string;
  onClose: () => void;
}

export function InviteModal({ groupId, groupName, onClose }: Props) {
  const [email,   setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [sent,    setSent]    = useState(false);

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleSend = async () => {
    if (!isValid || loading) return;
    setLoading(true);
    setError("");
    try {
      await sendGroupInviteWithMember(groupId, groupName, email.trim(), 0);
      setSent(true);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erro ao enviar convite";
      if (msg.includes("si mesmo")) {
        setError("Você não pode convidar a si mesmo.");
      } else if (msg.includes("duplicate") || msg.includes("unique")) {
        setError("Já existe um convite pendente para este email neste grupo.");
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <MBox
      title={`Convidar para "${groupName}"`}
      subtitle="Convite"
      onClose={onClose}
      width={420}
    >
      {sent ? (
        /* Estado de sucesso */
        <div style={{ padding: "12px 0 4px", textAlign: "center" }}>
          <div style={{
            width: 50, height: 50, borderRadius: "50%",
            margin: "0 auto 16px",
            background: "var(--color-background-success)",
            border: "0.5px solid var(--color-border-success)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <IconCheck size={24} style={{ color: "var(--color-text-success)" }} />
          </div>
          <p style={{
            margin: "0 0 6px", fontSize: 15, fontWeight: 600,
            color: "var(--color-text-primary)",
          }}>
            Convite enviado!
          </p>
          <p style={{
            margin: "0 0 24px", fontSize: 13,
            color: "var(--color-text-secondary)", lineHeight: 1.5,
          }}>
            <strong>{email}</strong> receberá uma notificação no app para
            aceitar ou recusar o convite.
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            <button
              className="gbtn"
              onClick={() => { setSent(false); setEmail(""); }}
            >
              Convidar outro
            </button>
            <button className="pbtn" onClick={onClose}>
              Fechar
            </button>
          </div>
        </div>
      ) : (
        /* Formulário */
        <>
          <p style={{
            margin: "0 0 20px", fontSize: 13,
            color: "var(--color-text-secondary)", lineHeight: 1.55,
          }}>
            O usuário receberá uma notificação no Margem e poderá aceitar ou
            recusar o convite antes de ser adicionado ao grupo.
          </p>

          <Fld label="Email do usuário">
            <div style={{ position: "relative" }}>
              <IconMail
                size={15}
                style={{
                  position: "absolute", left: 10,
                  top: "50%", transform: "translateY(-50%)",
                  color: "var(--color-text-tertiary)", pointerEvents: "none",
                }}
              />
              <input
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setError(""); }}
                onKeyDown={e => e.key === "Enter" && handleSend()}
                placeholder="usuario@email.com"
                autoFocus
                style={{ paddingLeft: 32 }}
              />
            </div>
          </Fld>

          {error && (
            <p style={{
              margin: "-10px 0 16px",
              fontSize: 12, color: "var(--color-text-warning)",
              display: "flex", alignItems: "center", gap: 5,
            }}>
              {error}
            </p>
          )}

          <div style={{
            display: "flex", gap: 8,
            justifyContent: "flex-end", marginTop: 8,
          }}>
            <button className="gbtn" onClick={onClose}>Cancelar</button>
            <button
              className="pbtn"
              disabled={!isValid || loading}
              onClick={handleSend}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <IconSend size={14} />
              {loading ? "Enviando…" : "Enviar convite"}
            </button>
          </div>
        </>
      )}
    </MBox>
  );
}
