"use client";
import { useState, useMemo } from "react";
import { IconSearch, IconPlus, IconEdit, IconTrash, IconCircleCheck, IconClock, IconReceiptOff } from "@tabler/icons-react";
import { CATS, MONTHS, MONTHS_SHORT, WEEKDAYS, fmt } from "@/lib/constants";
import type { Expense } from "@/lib/types";
import { CatBadge } from "@/components/shared/CatBadge";
import { Money } from "@/components/shared/Money";

interface Props {
  expenses: Expense[];
  selMonth: number;
  selYear: number;
  onAdd: () => void;
  onEdit: (e: Expense) => void;
  onDel: (id: string) => void;
  onTog: (id: string) => void;
}

export function ExpView({ expenses, selMonth, selYear, onAdd, onEdit, onDel, onTog }: Props) {
  const [cat, setCat] = useState("all");
  const [st, setSt]   = useState("all");
  const [q, setQ]     = useState("");

  const fil = expenses.filter(e =>
    (cat === "all" || e.cat === cat) &&
    (st === "all" || (st === "paid" ? e.paid : !e.paid)) &&
    (q === "" || e.desc.toLowerCase().includes(q.toLowerCase()))
  ).sort((a, b) => (a.day ?? 31) - (b.day ?? 31));

  const grouped = useMemo(() => {
    const map = new Map<number, Expense[]>();
    fil.forEach(e => {
      const d = e.day ?? 0;
      if (!map.has(d)) map.set(d, []);
      map.get(d)!.push(e);
    });
    return Array.from(map.entries()).map(([day, items]) => ({ day, items }));
  }, [fil]);

  const tot     = fil.reduce((s, e) => s + e.amount, 0);
  const paidTot = fil.filter(e => e.paid).reduce((s, e) => s + e.amount, 0);

  return (
    <div className="fy">
      <div className="phdr" style={{ alignItems: "center", marginTop: 4, marginBottom: 22 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)" }}>
            Todos os movimentos de {MONTHS[selMonth]}, organizados em ordem cronológica como um livro-caixa.
          </p>
        </div>
        <button className="pbtn" onClick={onAdd}>
          <IconPlus size={14} /> Novo gasto
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: "1 1 220px", maxWidth: 320 }}>
          <IconSearch size={14} style={{
            position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)",
            color: "var(--color-text-tertiary)", pointerEvents: "none",
          }} />
          <input value={q} onChange={e => setQ(e.target.value)}
            placeholder="Buscar lançamento…"
            style={{ paddingLeft: 32, fontSize: 13 }} />
        </div>
        <div className="seg">
          {([["all","Todos"],["pending","Pendentes"],["paid","Pagos"]] as const).map(([k, l]) => (
            <button key={k} className={st === k ? "active" : ""} onClick={() => setSt(k)}>{l}</button>
          ))}
        </div>
        <span style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-text-tertiary)", letterSpacing: "0.04em" }}>
          {fil.length}/{expenses.length} ITENS · {fmt(paidTot)} / {fmt(tot)}
        </span>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 18 }}>
        <button className={`tag ${cat === "all" ? "active" : ""}`} onClick={() => setCat("all")}>
          Todas categorias
        </button>
        {CATS.map(c => (
          <button key={c.id} className={`tag ${cat === c.id ? "active" : ""}`} onClick={() => setCat(c.id)}>
            <span style={{ color: cat === c.id ? "inherit" : c.hue, fontSize: 10 }}>◆</span> {c.label}
          </button>
        ))}
      </div>

      {/* Ledger */}
      <div style={{
        background: "color-mix(in oklab, var(--color-background-primary) 92%, transparent)",
        backdropFilter: "blur(6px)", border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-lg)", padding: "8px 28px",
        boxShadow: "0 1px 0 color-mix(in oklab, white 60%, transparent) inset",
      }}>
        {fil.length === 0 ? (
          <div className="empty" style={{ border: "none", borderRadius: 0, padding: "40px 16px" }}>
            <IconReceiptOff size={32} style={{ color: "var(--color-text-tertiary)", display: "block", margin: "0 auto 8px" }} />
            <p>Nenhum lançamento encontrado</p>
            <button className="linkbtn" onClick={onAdd}>+ Adicionar gasto</button>
          </div>
        ) : (
          <div className="ledger">
            {grouped.map(({ day, items }) => {
              const date = day ? new Date(selYear, selMonth, day) : null;
              const wd = date ? WEEKDAYS[date.getDay()] : "—";
              const dayTot = items.reduce((s, e) => s + e.amount, 0);
              return (
                <div className="ledger-day" key={day}>
                  <div className="day-marker">
                    <span className="num">{String(day || "—").padStart(2, "0")}</span>
                    <span className="month">{MONTHS_SHORT[selMonth].toLowerCase()}</span>
                    <span className="weekday">{wd}</span>
                    <span style={{ marginTop: 8, fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--color-text-tertiary)", letterSpacing: "0.04em" }}>
                      {items.length} item · {fmt(dayTot)}
                    </span>
                  </div>

                  <div>
                    {items.map(e => (
                      <div key={e.id} className="ledger-item">
                        <div className="desc">{e.desc}</div>
                        <div><CatBadge cat={e.cat} /></div>
                        <Money value={e.amount} tone={e.paid ? "muted" : "primary"} />
                        <button className={`sbtn ${e.paid ? "paid" : "pending"}`} onClick={() => onTog(e.id)}>
                          {e.paid ? <IconCircleCheck size={11} /> : <IconClock size={11} />}
                          {e.paid ? "Pago" : "Pendente"}
                        </button>
                        <div style={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
                          <button className="abtn" onClick={() => onEdit(e)} aria-label="Editar"><IconEdit size={14} /></button>
                          <button className="abtn danger" onClick={() => onDel(e.id)} aria-label="Excluir"><IconTrash size={14} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {/* Footer total */}
            <div style={{
              display: "grid", gridTemplateColumns: "80px 1fr", gap: 24,
              padding: "16px 0 14px", borderTop: "1px solid var(--color-border-secondary)", marginTop: 4,
            }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--color-text-tertiary)", textTransform: "uppercase", letterSpacing: "0.14em" }}>
                Total
              </span>
              <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
                <span style={{ fontFamily: "var(--font-serif)", fontSize: 32, fontWeight: 400, letterSpacing: "-0.02em" }}>
                  {fmt(tot)}
                </span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-text-tertiary)" }}>
                  {tot > 0 ? Math.round(paidTot / tot * 100) : 0}% PAGO · {fmt(paidTot)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
