"use client";
import { IconPlus, IconPencil, IconTrash } from "@tabler/icons-react";
import { fmt } from "@/lib/constants";
import type { User, Debt } from "@/lib/types";
import { Avatar } from "@/components/shared/Avatar";

interface Props {
  users: User[];
  debts: Debt[];
  currentUserId: string;
  onAdd: () => void;
  onEdit: (u: User) => void;
  onDel: (id: string) => void;
}

export function UsersV({ users, debts, currentUserId, onAdd, onEdit, onDel }: Props) {
  const userStat = (uid: string) => {
    let total = 0, count = 0, open = 0;
    debts.forEach(d => {
      if (!d.splits.some(s => s.userId === currentUserId)) return;
      const s = d.splits.find(x => x.userId === uid);
      if (s) {
        const share = d.total * s.pct / 100;
        total += share; count++;
        if (!d.paid) open += share;
      }
    });
    return { total, count, open };
  };

  return (
    <div className="fy">
      <div className="phdr" style={{ marginTop: 4, marginBottom: 22 }}>
        <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)" }}>
          Membros da casa. Edite quem compartilha gastos com você.
        </p>
        <button className="pbtn" onClick={onAdd} style={{ gap: 6 }}>
          <IconPlus size={14} /> Novo membro
        </button>
      </div>

      {users.length === 0 && (
        <div className="empty">
          <p>Nenhum membro cadastrado. Adicione o primeiro membro para começar.</p>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
        {users.map(u => {
          const st = userStat(u.id);
          return (
            <div key={u.id} className="user-card">
              <div className="ring" style={{ background: u.color }} />
              <div style={{ position: "relative", display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 18 }}>
                <Avatar user={u} size={56} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontFamily: "var(--font-serif)", fontSize: 20, fontWeight: 400, margin: 0, letterSpacing: "-0.01em", lineHeight: 1.1 }}>
                    {u.name}
                  </p>
                  <p style={{ fontSize: 10, color: "var(--color-text-tertiary)", margin: "4px 0 0", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.12em" }}>
                    @{u.initials.toLowerCase()} · {st.count} dívida(s)
                  </p>
                </div>
                <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                  <button
                    className="abtn"
                    onClick={() => onEdit(u)}
                    aria-label={`Editar ${u.name}`}
                  >
                    <IconPencil size={14} />
                  </button>
                  <button
                    className="abtn"
                    onClick={() => onDel(u.id)}
                    aria-label={`Remover ${u.name}`}
                    style={{ color: "var(--color-text-danger)" }}
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
              </div>

              <div style={{
                display: "grid", gridTemplateColumns: "1fr 1fr",
                padding: "12px 0 0", borderTop: "0.5px solid var(--color-border-tertiary)",
              }}>
                <div>
                  <p style={{ fontSize: 9, color: "var(--color-text-tertiary)", margin: 0, textTransform: "uppercase", letterSpacing: "0.12em", fontFamily: "var(--font-mono)" }}>
                    Em aberto
                  </p>
                  <p style={{
                    fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 400, margin: "3px 0 0", letterSpacing: "-0.02em",
                    color: st.open > 0 ? "var(--color-text-warning)" : "var(--color-text-success)",
                  }}>
                    {fmt(st.open)}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: 9, color: "var(--color-text-tertiary)", margin: 0, textTransform: "uppercase", letterSpacing: "0.12em", fontFamily: "var(--font-mono)" }}>
                    Acumulado
                  </p>
                  <p style={{ fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 400, margin: "3px 0 0", letterSpacing: "-0.02em" }}>
                    {fmt(st.total)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
