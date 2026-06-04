"use client";
import { useState } from "react";
import { CATS } from "@/lib/constants";
import type { Expense, Category } from "@/lib/types";
import { MBox } from "@/components/shared/MBox";
import { Fld } from "@/components/shared/Fld";
import { CurrencyInput } from "@/components/shared/CurrencyInput";
import { DatePicker } from "@/components/shared/DatePicker";

interface ExpForm {
  cat:    Category;
  desc:   string;
  amount: number;
  paid:   boolean;
  month:  number;
  year:   number;
  day:    number;
}

interface Props {
  mode: "add" | "edit";
  initial?: Expense;
  selMonth: number;
  selYear:  number;
  onSave: (e: Omit<Expense, "id"> & { id?: string }) => void;
  onClose: () => void;
}

const inputFont: React.CSSProperties = {
  fontFamily: "var(--font-sans)",
  fontSize: 13,
};

export function ExpModal({ mode, initial, selMonth, selYear, onSave, onClose }: Props) {
  const today = new Date();
  const [f, setF] = useState<ExpForm>(initial
    ? { cat: initial.cat, desc: initial.desc, amount: initial.amount, paid: initial.paid, month: initial.month, year: initial.year, day: initial.day ?? today.getDate() }
    : { cat: "cartao", desc: "", amount: 0, paid: false, month: selMonth, year: selYear, day: today.getDate() }
  );

  const set = <K extends keyof ExpForm>(k: K, v: ExpForm[K]) => setF(p => ({ ...p, [k]: v }));
  const ok  = f.desc.trim() !== "" && f.amount > 0;

  const dateValue = new Date(f.year, f.month, f.day);
  const handleDate = (d: Date) =>
    setF(p => ({ ...p, day: d.getDate(), month: d.getMonth(), year: d.getFullYear() }));

  return (
    <MBox title={mode === "edit" ? "Editar gasto" : "Novo gasto"} subtitle="Lançamento" onClose={onClose} width={460}>

      {/* Descrição */}
      <Fld label="Descrição">
        <input
          value={f.desc}
          onChange={e => set("desc", e.target.value)}
          placeholder="Supermercado, almoço, livro…"
          style={{ fontFamily: "var(--font-sans)", fontSize: 12, padding: "6px 10px" }}
          autoFocus
        />
      </Fld>

      {/* Categoria */}
      <Fld label="Categoria">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
          {CATS.map(c => (
            <button
              key={c.id} type="button"
              onClick={() => set("cat", c.id as Category)}
              style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "7px 10px",
                borderRadius: "var(--border-radius-md)",
                border: `0.5px solid ${f.cat === c.id ? "var(--color-border-primary)" : "var(--color-border-tertiary)"}`,
                background: f.cat === c.id ? "var(--color-background-secondary)" : "transparent",
                cursor: "pointer",
                fontFamily: "var(--font-sans)", fontSize: 12,
                fontWeight: f.cat === c.id ? 600 : 400,
                color: "var(--color-text-primary)",
                textAlign: "left",
                transition: "border-color .15s, background .15s, font-weight .1s",
                width: "100%",
                boxShadow: f.cat === c.id
                  ? "0 0 0 2px color-mix(in oklab, var(--color-border-primary) 10%, transparent)"
                  : "none",
              }}
            >
              <span style={{ fontSize: 10, color: c.hue, flexShrink: 0 }}>◆</span>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {c.label}
              </span>
            </button>
          ))}
        </div>
      </Fld>

      {/* Valor + Vencimento — mesma linha */}
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 10 }}>
        <Fld label="Valor">
          <CurrencyInput size="sm" value={f.amount} onChange={v => set("amount", v)} />
        </Fld>
        <Fld label="Vencimento">
          <DatePicker value={dateValue} onChange={handleDate} />
        </Fld>
      </div>

      {/* Divider */}
      <div style={{ height: "0.5px", background: "var(--color-border-tertiary)", margin: "4px 0 14px" }} />

      {/* Pago */}
      <label className="chkrow" style={{ marginBottom: 20, fontFamily: "var(--font-sans)", fontSize: 13 }}>
        <input type="checkbox" checked={f.paid} onChange={e => set("paid", e.target.checked)} />
        <span style={{ color: "var(--color-text-primary)" }}>Marcar como pago</span>
        <span style={{
          marginLeft: "auto", fontSize: 10, fontWeight: 700,
          color: f.paid ? "var(--color-text-success)" : "var(--color-text-tertiary)",
          fontFamily: "var(--font-sans)", letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}>
          {f.paid ? "Pago" : "Pendente"}
        </span>
      </label>

      {/* Ações */}
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button className="gbtn" style={inputFont} onClick={onClose}>Cancelar</button>
        <button
          className="pbtn"
          style={inputFont}
          disabled={!ok}
          onClick={() => ok && onSave({
            cat: f.cat, desc: f.desc, amount: f.amount,
            paid: f.paid, month: f.month, year: f.year, day: f.day,
            id: initial?.id,
          })}
        >
          {mode === "edit" ? "Salvar" : "Adicionar gasto"}
        </button>
      </div>
    </MBox>
  );
}
