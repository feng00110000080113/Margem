"use client";
import { IconPlus, IconEdit, IconTrash, IconArrowsSplit2, IconCircleCheck, IconClock } from "@tabler/icons-react";
import { MONTHS, fmt } from "@/lib/constants";
import type { Debt, User } from "@/lib/types";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayNum } from "@/components/shared/DisplayNum";

function DebtCard({ d, users, onEdit, onDel, onTog }: {
  d: Debt; users: User[];
  onEdit: (d: Debt) => void;
  onDel: (id: string) => void;
  onTog: (id: string) => void;
}) {
  return (
    <div className={`debt-card ${d.paid ? "paid" : ""}`}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--color-text-tertiary)", marginBottom: 4 }}>
            {d.splits.length} participantes
          </div>
          <h3 style={{ fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 400, margin: 0, letterSpacing: "-0.015em", lineHeight: 1.1 }}>
            {d.title}
          </h3>
          {d.notes && (
            <p style={{ fontSize: 12, color: "var(--color-text-tertiary)", margin: "4px 0 0", fontStyle: "italic", fontFamily: "var(--font-serif)" }}>
              {d.notes}
            </p>
          )}
        </div>
        <div style={{ display: "flex", gap: 2 }}>
          <button className="abtn" onClick={() => onEdit(d)} aria-label="Editar"><IconEdit size={14} /></button>
          <button className="abtn danger" onClick={() => onDel(d.id)} aria-label="Excluir"><IconTrash size={14} /></button>
        </div>
      </div>

      <div style={{ margin: "14px 0 18px" }}>
        <DisplayNum value={d.total} size={36} />
      </div>

      {d.splits.map(sp => {
        const u = users.find(x => x.id === sp.userId);
        if (!u) return null;
        const share = d.total * sp.pct / 100;
        return (
          <div key={sp.userId} style={{ marginBottom: 11 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Avatar user={u} size={22} />
                <span style={{ fontSize: 13 }}>{u.name}</span>
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span className="num" style={{ fontSize: 13, fontWeight: 500 }}>{fmt(share)}</span>
                <span className="num" style={{
                  fontSize: 10, color: "var(--color-text-tertiary)",
                  padding: "1px 6px", borderRadius: 999,
                  border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)",
                }}>{sp.pct}%</span>
              </div>
            </div>
            <div style={{ height: 3, background: "var(--color-background-secondary)", borderRadius: 999, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${sp.pct}%`, background: u.color, borderRadius: 999, transition: "width .4s ease" }} />
            </div>
          </div>
        );
      })}

      <button onClick={() => onTog(d.id)} className={`sbtn ${d.paid ? "paid" : "pending"}`}
        style={{ width: "100%", marginTop: 14, padding: "10px 0", justifyContent: "center", borderRadius: "var(--border-radius-md)" }}>
        {d.paid ? <IconCircleCheck size={13} /> : <IconClock size={13} />}
        {d.paid ? "Quitada" : "Marcar como paga"}
      </button>
    </div>
  );
}

interface Props {
  debts: Debt[];
  users: User[];
  selMonth: number;
  onAdd: () => void;
  onEdit: (d: Debt) => void;
  onDel: (id: string) => void;
  onTog: (id: string) => void;
}

export function DebtsV({ debts, users, selMonth, onAdd, onEdit, onDel, onTog }: Props) {
  const tot  = debts.reduce((s, d) => s + d.total, 0);
  const open = debts.filter(d => !d.paid).reduce((s, d) => s + d.total, 0);

  return (
    <div className="fy">
      <div className="phdr" style={{ alignItems: "center", marginTop: 4, marginBottom: 22 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)" }}>
            Despesas divididas entre múltiplos usuários — cada um vê sua fatia exata e o histórico do que falta quitar.
          </p>
        </div>
        <button className="pbtn" onClick={onAdd}>
          <IconPlus size={14} /> Nova dívida
        </button>
      </div>

      {debts.length > 0 && (
        <div style={{
          display: "flex", gap: 36, alignItems: "baseline",
          padding: "0 0 22px", borderBottom: "0.5px solid var(--color-border-tertiary)", marginBottom: 22,
        }}>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--color-text-tertiary)", marginBottom: 4 }}>
              Total compartilhado
            </div>
            <DisplayNum value={tot} size={42} />
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--color-text-tertiary)", marginBottom: 4 }}>
              Em aberto
            </div>
            <DisplayNum value={open} size={32} tone={open > 0 ? "warning" : "success"} />
          </div>
          <div style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-text-tertiary)", letterSpacing: "0.06em" }}>
            {debts.length} DÍVIDA(S) EM {MONTHS[selMonth].toUpperCase()}
          </div>
        </div>
      )}

      {debts.length === 0 ? (
        <div className="empty">
          <IconArrowsSplit2 size={32} style={{ color: "var(--color-text-tertiary)", display: "block", margin: "0 auto 8px" }} />
          <p>Nenhuma dívida compartilhada neste período</p>
          <button className="linkbtn" onClick={onAdd}>+ Criar primeira dívida</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
          {debts.map(d => (
            <DebtCard key={d.id} d={d} users={users} onEdit={onEdit} onDel={onDel} onTog={onTog} />
          ))}
        </div>
      )}
    </div>
  );
}
