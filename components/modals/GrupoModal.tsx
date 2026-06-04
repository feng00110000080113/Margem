"use client";
import { useState, useEffect, useRef } from "react";
import {
  IconEqual, IconX, IconAlertTriangle, IconMail, IconUserPlus,
  IconClock, IconCheck, IconCircleX,
} from "@tabler/icons-react";
import type { Group, Split, GroupInvite, User } from "@/lib/types";
import { Avatar } from "@/components/shared/Avatar";
import { MBox } from "@/components/shared/MBox";
import { Fld } from "@/components/shared/Fld";
import { fetchGroupInvites, fetchMembers, sendGroupInviteWithMember, ensureOwnerMember } from "@/lib/db";
import { uid } from "@/lib/constants";

interface PendingInvite { email: string; pct: number }

interface Props {
  mode: "add" | "edit";
  initial?: Group;
  onSave: (g: Omit<Group, "id"> & { id?: string }) => Promise<void>;
  onClose: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STATUS_LABEL: Record<GroupInvite["status"], { label: string; color: string }> = {
  pending:  { label: "Pendente",  color: "var(--color-text-tertiary)"  },
  accepted: { label: "Aceito",    color: "var(--color-text-success)"   },
  declined: { label: "Recusado",  color: "var(--color-text-warning)"   },
};

export function GrupoModal({ mode, initial, onSave, onClose }: Props) {
  const groupId = useRef(initial?.id ?? uid()).current;

  const [name,           setName]           = useState(initial?.name ?? "");
  const [splits,         setSplits]         = useState<Split[]>(initial?.splits ?? []);
  const [ownerMemberId,  setOwnerMemberId]  = useState<string>("");
  const [members,        setMembers]        = useState<User[]>([]);
  const [sentInvites,    setSentInvites]    = useState<GroupInvite[]>([]);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [inviteEmail,    setInviteEmail]    = useState("");
  const [invitePct,      setInvitePct]      = useState<number | "">("");
  const [busy,           setBusy]           = useState(false);
  const [inviteErr,      setInviteErr]      = useState("");
  const ownerInitialized = useRef(false);

  useEffect(() => {
    fetchMembers().then(setMembers).catch(() => {});
    if (mode === "edit") {
      fetchGroupInvites(groupId).then(setSentInvites).catch(() => {});
    }
    if (ownerInitialized.current) return;
    ownerInitialized.current = true;

    ensureOwnerMember().then(owner => {
      setOwnerMemberId(owner.id);
      setMembers(prev => prev.find(m => m.id === owner.id) ? prev : [owner, ...prev]);
      if (mode === "add") {
        setSplits(prev =>
          prev.find(s => s.userId === owner.id)
            ? prev
            : [{ userId: owner.id, pct: 100 }, ...prev]
        );
      }
    }).catch(() => {});
  }, [groupId, mode]);

  // Deduplica por segurança (evita race condition de double-add)
  const uniqSplits = splits.filter((sp, i, arr) => arr.findIndex(s => s.userId === sp.userId) === i);

  const totalPct =
    uniqSplits.reduce((s, x) => s + Number(x.pct), 0) +
    pendingInvites.reduce((s, x) => s + x.pct, 0);
  const hasAny = uniqSplits.length > 0 || pendingInvites.length > 0;
  const sumOk  = !hasAny || Math.round(totalPct) === 100;
  const diff   = Math.round(100 - totalPct);
  const ok     = name.trim() !== "" && sumOk;

  const setPct = (uid: string, v: string) =>
    setSplits(p => p.map(s => s.userId === uid
      ? { ...s, pct: Math.min(100, Math.max(0, Number(v))) }
      : s));

  const remSplit = (uid: string) =>
    setSplits(p => p.filter(s => s.userId !== uid));

  const splitEvenly = () => {
    const total = splits.length + pendingInvites.length;
    if (!total) return;
    const each = Math.floor(100 / total);
    const rest  = 100 - each * total;
    setSplits(splits.map((s, i) => ({ ...s, pct: each + (i === 0 ? rest : 0) })));
    setPendingInvites(pendingInvites.map(p => ({ ...p, pct: each })));
  };

  const addInvite = () => {
    const email = inviteEmail.trim().toLowerCase();
    if (!EMAIL_RE.test(email)) { setInviteErr("Email inválido"); return; }
    if (pendingInvites.find(p => p.email === email) ||
        sentInvites.find(s => s.invitedEmail === email && s.status !== "declined")) {
      setInviteErr("Este email já foi convidado"); return;
    }
    const pct = Number(invitePct) || Math.max(0, diff - pendingInvites.reduce((a,p) => a + p.pct, 0));
    setPendingInvites(p => [...p, { email, pct }]);
    setInviteEmail("");
    setInvitePct("");
    setInviteErr("");
  };

  const remPendingInvite = (email: string) =>
    setPendingInvites(p => p.filter(x => x.email !== email));

  const setPendingPct = (email: string, v: string) =>
    setPendingInvites(p => p.map(x => x.email === email
      ? { ...x, pct: Math.min(100, Math.max(0, Number(v))) }
      : x));

  const handleSave = async () => {
    if (!ok || busy) return;
    setBusy(true);
    try {
      await onSave({ id: groupId, name: name.trim(), splits: uniqSplits, createdBy: "" });
      for (const inv of pendingInvites) {
        await sendGroupInviteWithMember(groupId, name.trim(), inv.email, inv.pct);
      }
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <MBox
      title={mode === "edit" ? "Editar grupo" : "Novo grupo de divisão"}
      subtitle="Grupo"
      onClose={onClose}
      width={520}
    >
      {/* Nome */}
      <Fld label="Nome do grupo">
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Ex: Grupo Casa, República, Casal…"
          autoFocus
        />
      </Fld>

      {/* Splits existentes (edit mode) */}
      {uniqSplits.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <div style={{
            display: "flex", justifyContent: "space-between",
            alignItems: "center", marginBottom: 10,
          }}>
            <span style={{
              fontFamily: "var(--font-mono)", fontSize: 10,
              textTransform: "uppercase", letterSpacing: "0.1em",
              color: "var(--color-text-secondary)",
            }}>
              Membros atuais
            </span>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button
                type="button" className="gbtn" onClick={splitEvenly}
                style={{ fontSize: 11, padding: "4px 10px", display: "flex", alignItems: "center", gap: 4 }}
              >
                <IconEqual size={12} /> Igualar
              </button>
              <SumPill sum={totalPct} ok={sumOk} />
            </div>
          </div>

          {uniqSplits.map(sp => {
            const u = members.find(x => x.id === sp.userId);
            const isOwner = sp.userId === ownerMemberId;
            return (
              <div key={sp.userId} style={{ marginBottom: 8 }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "8px 12px",
                  background: isOwner
                    ? "color-mix(in oklab, var(--accent-soft) 55%, var(--color-background-secondary))"
                    : "var(--color-background-secondary)",
                  border: `0.5px solid ${isOwner
                    ? "color-mix(in oklab, var(--accent) 25%, transparent)"
                    : "var(--color-border-tertiary)"}`,
                  borderRadius: "var(--border-radius-md)",
                }}>
                  {u && <Avatar user={u} size={26} />}
                  <span style={{ flex: 1, fontSize: 13 }}>
                    {u?.name ?? sp.userId}
                    {isOwner && (
                      <span style={{
                        marginLeft: 7,
                        fontFamily: "var(--font-mono)", fontSize: 9,
                        textTransform: "uppercase", letterSpacing: "0.1em",
                        color: "var(--accent-deep)", opacity: 0.8,
                      }}>você</span>
                    )}
                  </span>
                  <PctInput value={sp.pct} onChange={v => setPct(sp.userId, v)} />
                  {!isOwner && (
                    <button className="abtn danger" onClick={() => remSplit(sp.userId)}>
                      <IconX size={14} />
                    </button>
                  )}
                  {isOwner && <div style={{ width: 26 }} />}
                </div>
                {u && (
                  <div style={{ height: 3, background: "var(--color-background-secondary)", borderRadius: 999, overflow: "hidden", marginTop: 4 }}>
                    <div style={{ height: "100%", width: `${Math.min(sp.pct, 100)}%`, background: u.color, borderRadius: 999, transition: "width .3s" }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Convites pendentes locais (a serem enviados) */}
      {pendingInvites.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <div style={{
            display: "flex", justifyContent: "space-between",
            alignItems: "center", marginBottom: 10,
          }}>
            <span style={{
              fontFamily: "var(--font-mono)", fontSize: 10,
              textTransform: "uppercase", letterSpacing: "0.1em",
              color: "var(--color-text-secondary)",
            }}>
              A convidar
            </span>
            {uniqSplits.length === 0 && <SumPill sum={totalPct} ok={sumOk} />}
          </div>

          {pendingInvites.map(inv => (
            <div key={inv.email} style={{ marginBottom: 6 }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "8px 12px",
                background: "color-mix(in oklab, var(--accent-soft) 60%, transparent)",
                border: "0.5px solid color-mix(in oklab, var(--accent) 20%, transparent)",
                borderRadius: "var(--border-radius-md)",
              }}>
                <IconMail size={15} style={{ color: "var(--accent)", flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: 13, color: "var(--color-text-secondary)" }}>
                  {inv.email}
                </span>
                <PctInput value={inv.pct} onChange={v => setPendingPct(inv.email, v)} />
                <button className="abtn danger" onClick={() => remPendingInvite(inv.email)}>
                  <IconX size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Aviso de soma */}
      {hasAny && !sumOk && (
        <p style={{
          fontSize: 12, marginBottom: 14,
          color: "var(--color-text-warning)",
          display: "flex", alignItems: "center", gap: 5,
        }}>
          <IconAlertTriangle size={13} />
          {diff > 0
            ? `Faltam ${diff}% para completar 100%`
            : `Excede em ${Math.abs(diff)}% — reduza algum percentual`}
        </p>
      )}

      {/* Seção de convite por email */}
      <div style={{
        padding: "14px 16px",
        background: "var(--color-background-secondary)",
        border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-md)",
        marginBottom: 16,
      }}>
        <span style={{
          display: "block", marginBottom: 10,
          fontFamily: "var(--font-mono)", fontSize: 10,
          textTransform: "uppercase", letterSpacing: "0.1em",
          color: "var(--color-text-secondary)",
        }}>
          Convidar membro por email
        </span>

        <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <div style={{ flex: 1, position: "relative" }}>
            <IconMail size={14} style={{
              position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)",
              color: "var(--color-text-tertiary)", pointerEvents: "none",
            }} />
            <input
              type="email"
              value={inviteEmail}
              onChange={e => { setInviteEmail(e.target.value); setInviteErr(""); }}
              onKeyDown={e => e.key === "Enter" && addInvite()}
              placeholder="email@exemplo.com"
              style={{ paddingLeft: 30, width: "100%" }}
            />
          </div>

          <div style={{
            display: "flex", alignItems: "center",
            background: "var(--color-background-primary)",
            border: "0.5px solid var(--color-border-secondary)",
            borderRadius: "var(--border-radius-sm)", overflow: "hidden",
            flexShrink: 0,
          }}>
            <input
              className="pct-input"
              type="number"
              value={invitePct}
              min={0} max={100}
              onChange={e => setInvitePct(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="0"
              style={{
                width: 40, padding: "7px 4px 7px 8px", textAlign: "right",
                fontFamily: "var(--font-mono)", fontSize: 13,
                border: "none", outline: "none", background: "transparent",
                color: "var(--color-text-primary)",
              }}
            />
            <span style={{
              padding: "0 8px 0 2px", fontSize: 12, lineHeight: 1,
              color: "var(--color-text-tertiary)", fontFamily: "var(--font-mono)",
              userSelect: "none",
            }}>%</span>
          </div>

          <button
            type="button"
            className="pbtn"
            onClick={addInvite}
            disabled={!EMAIL_RE.test(inviteEmail.trim())}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", flexShrink: 0 }}
          >
            <IconUserPlus size={14} /> Adicionar
          </button>
        </div>

        {inviteErr && (
          <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--color-text-warning)" }}>
            {inviteErr}
          </p>
        )}
      </div>

      {/* Convites já enviados (edit mode) */}
      {sentInvites.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <span style={{
            display: "block", marginBottom: 8,
            fontFamily: "var(--font-mono)", fontSize: 10,
            textTransform: "uppercase", letterSpacing: "0.1em",
            color: "var(--color-text-tertiary)",
          }}>
            Convites enviados
          </span>
          {sentInvites.map(inv => {
            const st = STATUS_LABEL[inv.status];
            return (
              <div key={inv.id} style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "7px 12px", marginBottom: 4,
                background: "var(--color-background-primary)",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: "var(--border-radius-sm)",
              }}>
                {inv.status === "pending"  && <IconClock   size={13} style={{ color: "var(--color-text-tertiary)", flexShrink: 0 }} />}
                {inv.status === "accepted" && <IconCheck   size={13} style={{ color: "var(--color-text-success)",  flexShrink: 0 }} />}
                {inv.status === "declined" && <IconCircleX size={13} style={{ color: "var(--color-text-warning)",  flexShrink: 0 }} />}
                <span style={{ flex: 1, fontSize: 12, color: "var(--color-text-secondary)" }}>{inv.invitedEmail}</span>
                <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: st.color }}>{st.label}</span>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <button className="gbtn" onClick={onClose} disabled={busy}>Cancelar</button>
        <button
          className="pbtn"
          disabled={!ok || busy}
          onClick={handleSave}
        >
          {busy
            ? "Salvando…"
            : mode === "edit" ? "Salvar alterações" : "Criar grupo"}
        </button>
      </div>
    </MBox>
  );
}

function SumPill({ sum, ok }: { sum: number; ok: boolean }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 500,
      padding: "3px 10px", borderRadius: 999,
      background: ok ? "var(--color-background-success)" : "var(--color-background-warning)",
      color: ok ? "var(--color-text-success)" : "var(--color-text-warning)",
      border: `0.5px solid ${ok ? "var(--color-border-success)" : "var(--color-border-warning)"}`,
      transition: "all .2s",
    }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: "currentColor", flexShrink: 0 }} />
      {Math.round(sum)}%
    </span>
  );
}

function PctInput({ value, onChange }: { value: number; onChange: (v: string) => void }) {
  return (
    <div style={{
      display: "flex", alignItems: "center",
      background: "var(--color-background-primary)",
      border: "0.5px solid var(--color-border-secondary)",
      borderRadius: "var(--border-radius-sm)", overflow: "hidden",
      flexShrink: 0,
    }}>
      <style>{`
        .pct-input::-webkit-inner-spin-button,
        .pct-input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        .pct-input { -moz-appearance: textfield; }
      `}</style>
      <input
        className="pct-input"
        type="number"
        value={value}
        min={0} max={100}
        onChange={e => onChange(e.target.value)}
        style={{
          width: 40, padding: "5px 4px 5px 8px", textAlign: "right",
          fontFamily: "var(--font-mono)", fontSize: 13,
          border: "none", outline: "none", background: "transparent",
          color: "var(--color-text-primary)",
        }}
      />
      <span style={{
        padding: "0 8px 0 2px", fontSize: 12, lineHeight: 1,
        color: "var(--color-text-tertiary)", fontFamily: "var(--font-mono)",
        userSelect: "none",
      }}>%</span>
    </div>
  );
}
