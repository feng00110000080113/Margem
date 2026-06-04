"use client";
import { useState } from "react";
import { IconPlus, IconX, IconAlertTriangle, IconLock, IconLockOpen, IconUsersGroup } from "@tabler/icons-react";
import { MONTHS, fmt } from "@/lib/constants";
import type { Debt, User, Group, Split } from "@/lib/types";
import { Avatar } from "@/components/shared/Avatar";
import { MBox } from "@/components/shared/MBox";
import { Fld } from "@/components/shared/Fld";
import { CurrencyInput } from "@/components/shared/CurrencyInput";

interface DebtForm {
  title:  string;
  total:  number;
  notes:  string;
  paid:   boolean;
  month:  number;
  year:   number;
  paidBy: string;
}

interface Props {
  mode: "add" | "edit";
  initial?: Debt;
  users: User[];
  groups: Group[];
  currentUserId?: string;
  selMonth: number;
  selYear: number;
  onSave: (d: Omit<Debt, "id"> & { id?: string }) => void;
  onClose: () => void;
}

export function DebtModal({ mode, initial, users, groups, currentUserId, selMonth, selYear, onSave, onClose }: Props) {
  const defaultPaidBy = initial?.paidBy ?? currentUserId ?? (users[0]?.id ?? "");
  const [f, setF] = useState<DebtForm>(initial
    ? { title: initial.title, total: initial.total, notes: initial.notes ?? "", paid: initial.paid, month: initial.month, year: initial.year, paidBy: initial.paidBy ?? defaultPaidBy }
    : { title: "", total: 0, notes: "", paid: false, month: selMonth, year: selYear, paidBy: defaultPaidBy }
  );
  const [splits,         setSplits]         = useState<Split[]>(initial?.splits ?? []);
  const [appliedGroupId, setAppliedGroupId] = useState<string | null>(null);

  const set    = <K extends keyof DebtForm>(k: K, v: DebtForm[K]) => setF(p => ({ ...p, [k]: v }));
  const locked = appliedGroupId !== null;
  const sum    = splits.reduce((s, x) => s + Number(x.pct), 0);
  const sumOk  = Math.round(sum) === 100;
  const ok     = f.title.trim() !== "" && f.total > 0 && splits.length > 0 && sumOk;
  const avail  = users.filter(u => !splits.find(s => s.userId === u.id));

  const applyGroup = (gid: string) => {
    const g = groups.find(x => x.id === gid);
    if (!g) return;
    setSplits(g.splits.map(s => ({ ...s })));
    setAppliedGroupId(gid);
  };

  const unlockGroup = () => setAppliedGroupId(null);

  /* manual split ops — só disponíveis quando não há grupo aplicado */
  const addU = (id: string) =>
    setSplits(p => [...p, { userId: id, pct: Math.max(0, 100 - Math.round(sum)) }]);
  const remU = (id: string) =>
    setSplits(p => p.filter(s => s.userId !== id));
  const setP = (id: string, v: string) =>
    setSplits(p => p.map(s => s.userId === id ? { ...s, pct: Math.min(100, Math.max(0, Number(v))) } : s));

  const appliedGroup = appliedGroupId ? groups.find(g => g.id === appliedGroupId) : null;

  return (
    <MBox title={mode === "edit" ? "Editar dívida" : "Nova dívida compartilhada"} subtitle="Dívida" onClose={onClose} width={540}>
      <Fld label="Título">
        <input
          value={f.title}
          onChange={e => set("title", e.target.value)}
          placeholder="Ex: Conta de luz, jantar em grupo…"
          autoFocus
        />
      </Fld>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Fld label="Valor total">
          <CurrencyInput size="md" value={f.total} onChange={v => set("total", v)} />
        </Fld>
        <Fld label="Quem pagou?">
          <select value={f.paidBy} onChange={e => set("paidBy", e.target.value)}>
            {users.map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </Fld>
      </div>

      <Fld label="Observações">
        <input
          value={f.notes}
          onChange={e => set("notes", e.target.value)}
          placeholder="Ex: Vence dia 10"
        />
      </Fld>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Fld label="Mês">
          <select value={f.month} onChange={e => set("month", Number(e.target.value))}>
            {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>
        </Fld>
        <Fld label="Ano">
          <input type="number" value={f.year} onChange={e => set("year", Number(e.target.value))} min="2020" />
        </Fld>
      </div>

      {/* ---- Divisão ---- */}
      <div style={{ marginBottom: 14 }}>

        {/* Header da seção */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{
            fontSize: 11, fontWeight: 500, color: "var(--color-text-secondary)",
            textTransform: "uppercase", letterSpacing: "0.06em",
          }}>
            Divisão de responsabilidade
          </span>

          {/* Pill soma */}
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 500,
            padding: "3px 10px", borderRadius: 999,
            background: sumOk ? "var(--color-background-success)" : splits.length > 0 ? "var(--color-background-warning)" : "var(--color-background-secondary)",
            color:      sumOk ? "var(--color-text-success)"       : splits.length > 0 ? "var(--color-text-warning)"       : "var(--color-text-tertiary)",
            border: `0.5px solid ${sumOk ? "var(--color-border-success)" : splits.length > 0 ? "var(--color-border-warning)" : "var(--color-border-tertiary)"}`,
            transition: "all .2s",
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor", flexShrink: 0 }} />
            {Math.round(sum)}% / 100%
          </span>
        </div>

        {/* Seletor de grupo */}
        {groups.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            {!locked ? (
              /* Dropdown para selecionar grupo */
              <select
                value=""
                onChange={e => { if (e.target.value) applyGroup(e.target.value); }}
                style={{ fontSize: 12, padding: "7px 10px", width: "100%" }}
              >
                <option value="">⚡ Aplicar grupo pré-configurado…</option>
                {groups.map(g => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.splits.length} membros)
                  </option>
                ))}
              </select>
            ) : (
              /* Badge de grupo aplicado com botão para desvincular */
              <div style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "8px 14px",
                background: "color-mix(in oklab, var(--accent-soft) 60%, transparent)",
                border: "0.5px solid color-mix(in oklab, var(--accent) 30%, transparent)",
                borderRadius: "var(--border-radius-md)",
              }}>
                <IconUsersGroup size={15} style={{ color: "var(--accent-deep)", flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    margin: 0, fontSize: 13, fontWeight: 500,
                    color: "var(--accent-deep)", overflow: "hidden",
                    textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}>
                    {appliedGroup?.name}
                  </p>
                  <p style={{
                    margin: "2px 0 0", fontSize: 10, color: "var(--accent-deep)",
                    fontFamily: "var(--font-mono)", textTransform: "uppercase",
                    letterSpacing: "0.08em", opacity: 0.7,
                  }}>
                    Grupo aplicado · percentuais bloqueados
                  </p>
                </div>
                <IconLock size={13} style={{ color: "var(--accent-deep)", flexShrink: 0 }} />
                <button
                  type="button"
                  className="gbtn"
                  onClick={unlockGroup}
                  style={{
                    fontSize: 11, padding: "4px 10px", flexShrink: 0,
                    display: "flex", alignItems: "center", gap: 4,
                  }}
                >
                  <IconLockOpen size={12} /> Desvincular
                </button>
              </div>
            )}
          </div>
        )}

        {/* Lista de membros */}
        {splits.map(sp => {
          const u     = users.find(x => x.id === sp.userId);
          if (!u) return null;
          const share = f.total * sp.pct / 100;
          return (
            <div key={sp.userId} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "8px 12px", marginBottom: 7,
              background: "var(--color-background-secondary)",
              borderRadius: "var(--border-radius-md)",
              border: `0.5px solid ${locked ? "color-mix(in oklab, var(--accent) 15%, transparent)" : "var(--color-border-tertiary)"}`,
            }}>
              <Avatar user={u} size={28} />
              <span style={{ flex: 1, fontSize: 13 }}>{u.name}</span>

              {/* Valor calculado */}
              <span style={{
                fontFamily: "var(--font-mono)", fontSize: 12,
                color: "var(--color-text-secondary)", minWidth: 84, textAlign: "right",
              }}>
                {fmt(share)}
              </span>

              {/* Percentual — readonly quando grupo aplicado */}
              <div style={{
                display: "flex", alignItems: "center", gap: 4,
                background: locked ? "var(--color-background-secondary)" : "var(--color-background-primary)",
                border: `0.5px solid ${locked ? "var(--color-border-tertiary)" : "var(--color-border-secondary)"}`,
                borderRadius: "var(--border-radius-sm)",
                overflow: "hidden",
                opacity: locked ? 0.7 : 1,
              }}>
                <input
                  type="number"
                  value={sp.pct}
                  min="0" max="100"
                  readOnly={locked}
                  onChange={locked ? undefined : e => setP(sp.userId, e.target.value)}
                  style={{
                    width: 46, padding: "4px 6px", textAlign: "right",
                    fontFamily: "var(--font-mono)", fontSize: 13,
                    border: "none", outline: "none", background: "transparent",
                    cursor: locked ? "default" : "text",
                    color: "var(--color-text-primary)",
                  }}
                />
                <span style={{
                  paddingRight: 6, fontSize: 12,
                  color: "var(--color-text-tertiary)",
                  fontFamily: "var(--font-mono)",
                }}>%</span>
              </div>

              {/* Remover — oculto quando grupo aplicado */}
              {!locked && (
                <button className="abtn danger" onClick={() => remU(sp.userId)} aria-label="Remover">
                  <IconX size={14} />
                </button>
              )}
            </div>
          );
        })}

        {/* Adicionar participante manualmente — oculto quando grupo aplicado */}
        {!locked && avail.length > 0 && (
          <div style={{ marginTop: 10 }}>
            <p style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 7 }}>
              Adicionar participante:
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {avail.map(u => (
                <button
                  key={u.id} type="button" onClick={() => addU(u.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 7,
                    padding: "5px 11px 5px 5px",
                    background: "var(--color-background-primary)",
                    border: "0.5px solid var(--color-border-secondary)",
                    borderRadius: 999, cursor: "pointer", fontSize: 13,
                    color: "var(--color-text-primary)", fontFamily: "var(--font-sans)",
                  }}
                >
                  <Avatar user={u} size={18} />
                  <span>{u.name}</span>
                  <IconPlus size={11} style={{ color: "var(--color-text-secondary)" }} />
                </button>
              ))}
            </div>
          </div>
        )}

        {!sumOk && splits.length > 0 && (
          <p style={{
            fontSize: 12, color: "var(--color-text-warning)", marginTop: 10,
            display: "flex", alignItems: "center", gap: 5,
          }}>
            <IconAlertTriangle size={13} />
            A soma deve ser exatamente 100% — faltam {100 - Math.round(sum)}%
          </p>
        )}
      </div>

      <label className="chkrow" style={{ margin: "4px 0 22px" }}>
        <input type="checkbox" checked={f.paid} onChange={e => set("paid", e.target.checked)} />
        <span>Marcar como pago</span>
      </label>

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button className="gbtn" onClick={onClose}>Cancelar</button>
        <button
          className="pbtn" disabled={!ok}
          onClick={() => ok && onSave({
            title: f.title, total: f.total, notes: f.notes,
            paid: f.paid, month: f.month, year: f.year,
            paidBy: f.paidBy, splits, id: initial?.id,
          })}
        >
          {mode === "edit" ? "Salvar" : "Criar dívida"}
        </button>
      </div>
    </MBox>
  );
}
