"use client";
import { IconPlus, IconEdit, IconTrash, IconUsersGroup, IconShieldCheck } from "@tabler/icons-react";
import type { Group, User } from "@/lib/types";
import { Avatar } from "@/components/shared/Avatar";
import { AvatarStack } from "@/components/shared/AvatarStack";

interface Props {
  groups: Group[];
  users: User[];
  authUserId: string;
  onAdd: () => void;
  onEdit: (g: Group) => void;
  onDel: (id: string) => void;
}

export function GruposV({ groups, users, authUserId, onAdd, onEdit, onDel }: Props) {
  const isAdmin = (g: Group) => g.createdBy === authUserId;

  return (
    <div className="fy">
      {/* Page header */}
      <div className="phdr" style={{ alignItems: "center", marginTop: 4, marginBottom: 22 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)" }}>
            Grupos de divisão reutilizáveis para dívidas compartilhadas.
            Apenas o <strong style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>admin</strong> de cada grupo pode editá-lo ou excluí-lo.
          </p>
        </div>
        <button className="pbtn" onClick={onAdd}>
          <IconPlus size={14} /> Novo grupo
        </button>
      </div>

      {/* Empty state */}
      {groups.length === 0 ? (
        <div className="empty">
          <IconUsersGroup
            size={36}
            style={{ color: "var(--color-text-tertiary)", display: "block", margin: "0 auto 10px" }}
          />
          <p>Nenhum grupo de divisão criado ainda</p>
          <button className="linkbtn" onClick={onAdd}>
            + Criar primeiro grupo
          </button>
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: 14,
        }}>
          {groups.map(g => {
            const admin      = isAdmin(g);
            const creator    = users.find(u => u.id === g.createdBy);
            const members    = g.splits.map(s => users.find(u => u.id === s.userId)).filter(Boolean) as User[];
            const totalPct   = g.splits.reduce((s, x) => s + x.pct, 0);
            const pctOk      = Math.round(totalPct) === 100;

            return (
              <div
                key={g.id}
                style={{
                  background: "color-mix(in oklab, var(--color-background-primary) 92%, transparent)",
                  backdropFilter: "blur(6px) saturate(120%)",
                  WebkitBackdropFilter: "blur(6px) saturate(120%)",
                  border: `0.5px solid ${admin ? "color-mix(in oklab, var(--accent) 35%, transparent)" : "var(--color-border-tertiary)"}`,
                  borderRadius: "var(--border-radius-lg)",
                  padding: "20px 22px",
                  boxShadow: admin
                    ? "0 1px 0 color-mix(in oklab, white 60%, transparent) inset, 0 8px 24px -16px color-mix(in oklab, var(--accent) 20%, transparent)"
                    : "0 1px 0 color-mix(in oklab, white 60%, transparent) inset, 0 8px 24px -16px rgba(20,18,14,.1)",
                  display: "flex", flexDirection: "column", gap: 0,
                }}
              >
                {/* Card header */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 14 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Eyebrow */}
                    <div style={{
                      fontFamily: "var(--font-mono)", fontSize: 10,
                      textTransform: "uppercase", letterSpacing: "0.12em",
                      color: "var(--color-text-tertiary)", marginBottom: 4,
                      display: "flex", alignItems: "center", gap: 6,
                    }}>
                      <AvatarStack users={members} size={16} />
                      {g.splits.length} {g.splits.length === 1 ? "membro" : "membros"}
                    </div>

                    {/* Título */}
                    <h3 style={{
                      fontFamily: "var(--font-serif)", fontSize: 20, fontWeight: 400,
                      letterSpacing: "-0.015em", lineHeight: 1.1, margin: 0,
                      color: "var(--color-text-primary)",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {g.name}
                    </h3>
                  </div>

                  {/* Badge Admin */}
                  {admin && (
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: 4, flexShrink: 0,
                      fontFamily: "var(--font-mono)", fontSize: 9,
                      textTransform: "uppercase", letterSpacing: "0.12em",
                      padding: "3px 9px", borderRadius: 999,
                      background: "var(--accent-soft)",
                      color: "var(--accent-deep)",
                      border: "0.5px solid color-mix(in oklab, var(--accent) 30%, transparent)",
                    }}>
                      <IconShieldCheck size={10} />
                      Admin
                    </span>
                  )}
                </div>

                {/* Membros + barras */}
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                  {g.splits.map(sp => {
                    const u = users.find(x => x.id === sp.userId);
                    if (!u) return null;
                    return (
                      <div key={sp.userId}>
                        <div style={{
                          display: "flex", alignItems: "center",
                          justifyContent: "space-between", marginBottom: 5,
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <Avatar user={u} size={22} />
                            <span style={{ fontSize: 13 }}>{u.name}</span>
                            {u.id === g.createdBy && (
                              <span style={{
                                fontFamily: "var(--font-mono)", fontSize: 8,
                                textTransform: "uppercase", letterSpacing: "0.1em",
                                color: "var(--accent-deep)", opacity: 0.7,
                              }}>
                                admin
                              </span>
                            )}
                          </div>
                          <span style={{
                            fontFamily: "var(--font-mono)", fontSize: 12,
                            fontWeight: 500, color: "var(--color-text-secondary)",
                            padding: "1px 7px", borderRadius: 999,
                            background: "var(--color-background-secondary)",
                            border: "0.5px solid var(--color-border-tertiary)",
                          }}>
                            {sp.pct}%
                          </span>
                        </div>
                        <div style={{
                          height: 3, background: "var(--color-background-secondary)",
                          borderRadius: 999, overflow: "hidden",
                        }}>
                          <div style={{
                            height: "100%", width: `${Math.min(sp.pct, 100)}%`,
                            background: u.color, borderRadius: 999,
                            transition: "width .4s ease",
                          }} />
                        </div>
                      </div>
                    );
                  })}

                  {/* Aviso se soma ≠ 100 */}
                  {!pctOk && (
                    <p style={{
                      fontSize: 11, color: "var(--color-text-warning)",
                      fontFamily: "var(--font-mono)", margin: 0,
                    }}>
                      ⚠ Soma: {Math.round(totalPct)}%
                    </p>
                  )}
                </div>

                {/* Rodapé com criador e ações */}
                <div style={{
                  paddingTop: 14,
                  borderTop: "0.5px solid var(--color-border-tertiary)",
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                }}>
                  {/* Quem criou */}
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    {creator && <Avatar user={creator} size={18} />}
                    <span style={{
                      fontFamily: "var(--font-mono)", fontSize: 10,
                      textTransform: "uppercase", letterSpacing: "0.08em",
                      color: "var(--color-text-tertiary)",
                    }}>
                      {creator ? creator.name.split(" ")[0] : "—"}
                    </span>
                  </div>

                  {/* Ações — visíveis apenas para o admin */}
                  {admin && (
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        className="gbtn"
                        onClick={() => onEdit(g)}
                        style={{ fontSize: 12, padding: "5px 12px", display: "flex", alignItems: "center", gap: 5 }}
                      >
                        <IconEdit size={13} /> Editar
                      </button>
                      <button
                        className="abtn danger"
                        onClick={() => onDel(g.id)}
                        aria-label="Excluir grupo"
                      >
                        <IconTrash size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
