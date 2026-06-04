"use client";
import { useState } from "react";
import { IconWallet, IconChartBar, IconDeviceFloppy, IconCircleCheck, IconPercentage, IconCurrencyReal, IconCheck } from "@tabler/icons-react";
import { fmt, fmtShort } from "@/lib/constants";
import { calcBudget, type BudgetMode } from "@/lib/settings";
import { CurrencyInput } from "@/components/shared/CurrencyInput";
import { SectionRule } from "@/components/shared/SectionRule";
import { useFontContext, FONTS } from "@/lib/fontContext";

interface Props {
  netIncome:   number;
  budgetMode:  BudgetMode;
  budgetValue: number;
  monthTotal:  number;
  onSave: (netIncome: number, budgetMode: BudgetMode, budgetValue: number) => void;
}

export function SettingsV({ netIncome, budgetMode, budgetValue, monthTotal, onSave }: Props) {
  const [income,  setIncome]  = useState(netIncome);
  const [mode,    setMode]    = useState<BudgetMode>(budgetMode);
  const [bValue,  setBValue]  = useState(budgetValue);
  const [saved,   setSaved]   = useState(false);

  /* orçamento calculado em tempo real */
  const budget    = calcBudget({ netIncome: income, budgetMode: mode, budgetValue: bValue });
  const committed = budget > 0 ? Math.min(monthTotal / budget * 100, 100) : 0;
  const margin    = budget - monthTotal;
  const pctLeft   = budget > 0 ? Math.max(0, 100 - committed) : 0;

  const handleSave = () => {
    onSave(income, mode, bValue);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const dirty = income !== netIncome || mode !== budgetMode || bValue !== budgetValue;
  const { font, setFont } = useFontContext();

  return (
    <div className="fy">
      <div className="phdr" style={{ marginTop: 4, marginBottom: 28 }}>
        <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)" }}>
          Personalize o Margem para o seu contexto financeiro.
        </p>
      </div>

      <SectionRule num="01" label="Orçamento mensal" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>

        {/* ─── Formulário ─── */}
        <div style={{
          background: "color-mix(in oklab, var(--color-background-primary) 92%, transparent)",
          backdropFilter: "blur(6px) saturate(120%)",
          WebkitBackdropFilter: "blur(6px) saturate(120%)",
          border: "0.5px solid var(--color-border-tertiary)",
          borderRadius: "var(--border-radius-lg)", padding: "24px 26px",
          boxShadow: "0 1px 0 color-mix(in oklab, white 60%, transparent) inset",
          display: "flex", flexDirection: "column", gap: 20,
        }}>

          {/* Renda líquida */}
          <div>
            <label style={{
              display: "flex", alignItems: "center", gap: 7, marginBottom: 8,
              fontSize: 11, fontWeight: 500, textTransform: "uppercase",
              letterSpacing: "0.07em", color: "var(--color-text-secondary)",
            }}>
              <IconWallet size={13} style={{ color: "var(--accent-deep)" }} />
              Renda / salário líquido mensal
            </label>
            <CurrencyInput
              size="lg"
              value={income}
              onChange={v => { setIncome(v); setSaved(false); }}
            />
            <p style={{ margin: "7px 0 0", fontSize: 12, color: "var(--color-text-tertiary)", lineHeight: 1.5 }}>
              Valor recebido por mês após impostos e descontos.
            </p>
          </div>

          {/* Separador */}
          <div style={{ height: "0.5px", background: "var(--color-border-tertiary)" }} />

          {/* Orçamento disponível */}
          <div>
            <label style={{
              display: "flex", alignItems: "center", gap: 7, marginBottom: 12,
              fontSize: 11, fontWeight: 500, textTransform: "uppercase",
              letterSpacing: "0.07em", color: "var(--color-text-secondary)",
            }}>
              <IconChartBar size={13} style={{ color: "var(--accent-deep)" }} />
              Quanto posso gastar por mês
            </label>

            {/* Toggle % / fixo */}
            <div className="seg" style={{ marginBottom: 12, width: "100%" }}>
              <button
                className={mode === "pct" ? "active" : ""}
                onClick={() => { setMode("pct"); setSaved(false); }}
                style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}
              >
                <IconPercentage size={13} /> % da renda
              </button>
              <button
                className={mode === "fixed" ? "active" : ""}
                onClick={() => { setMode("fixed"); setSaved(false); }}
                style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}
              >
                <IconCurrencyReal size={13} /> Valor fixo
              </button>
            </div>

            {mode === "pct" ? (
              <div>
                <div style={{
                  display: "flex", alignItems: "center",
                  background: "var(--color-background-primary)",
                  border: "0.5px solid var(--color-border-secondary)",
                  borderRadius: "var(--border-radius-md)", overflow: "hidden",
                }}>
                  <input
                    type="number" min="0" max="100" step="1"
                    value={bValue}
                    onChange={e => { setBValue(Math.min(100, Math.max(0, Number(e.target.value)))); setSaved(false); }}
                    style={{
                      flex: 1, border: "none", outline: "none", background: "transparent",
                      padding: "10px 14px", fontFamily: "var(--font-mono)",
                      fontSize: 20, fontVariantNumeric: "tabular-nums",
                      color: "var(--color-text-primary)",
                    }}
                  />
                  <span style={{
                    padding: "0 16px 0 4px", fontFamily: "var(--font-mono)",
                    fontSize: 20, color: "var(--color-text-tertiary)",
                  }}>%</span>
                </div>

                {/* Barra visual do percentual */}
                <div style={{ marginTop: 10 }}>
                  <div style={{ height: 6, background: "var(--color-background-secondary)", borderRadius: 999, overflow: "hidden" }}>
                    <div style={{
                      height: "100%", width: `${bValue}%`, borderRadius: 999,
                      background: "var(--accent)", transition: "width .25s ease",
                    }} />
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--color-text-secondary)" }}>
                    {income > 0
                      ? <>= <strong style={{ fontFamily: "var(--font-mono)" }}>{fmt(budget)}</strong> disponíveis</>
                      : "Configure a renda primeiro"}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <CurrencyInput
                  size="md"
                  value={bValue}
                  onChange={v => { setBValue(Math.min(v, income || v)); setSaved(false); }}
                />
                {income > 0 && bValue > 0 && (
                  <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--color-text-secondary)" }}>
                    = <strong style={{ fontFamily: "var(--font-mono)" }}>
                      {(bValue / income * 100).toFixed(1)}%
                    </strong> da renda líquida
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Botão salvar */}
          <button
            className="pbtn"
            onClick={handleSave}
            disabled={saved || !dirty}
            style={{ width: "100%", justifyContent: "center", gap: 7 }}
          >
            {saved
              ? <><IconCircleCheck size={15} /> Salvo</>
              : <><IconDeviceFloppy size={15} /> Salvar configuração</>}
          </button>
        </div>

        {/* ─── Prévia ─── */}
        <div style={{
          background: "color-mix(in oklab, var(--color-background-primary) 92%, transparent)",
          backdropFilter: "blur(6px) saturate(120%)",
          WebkitBackdropFilter: "blur(6px) saturate(120%)",
          border: "0.5px solid var(--color-border-tertiary)",
          borderRadius: "var(--border-radius-lg)", padding: "24px 26px",
          boxShadow: "0 1px 0 color-mix(in oklab, white 60%, transparent) inset",
        }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 7, marginBottom: 18,
            fontFamily: "var(--font-mono)", fontSize: 10,
            textTransform: "uppercase", letterSpacing: "0.12em",
            color: "var(--color-text-tertiary)",
          }}>
            <IconChartBar size={13} style={{ color: "var(--accent-deep)" }} />
            Prévia do mês atual
          </div>

          {income === 0 ? (
            <p style={{
              fontFamily: "var(--font-serif)", fontStyle: "italic",
              fontSize: 16, color: "var(--color-text-tertiary)", margin: 0, lineHeight: 1.5,
            }}>
              Configure sua renda para ver a comparação.
            </p>
          ) : (
            <>
              {/* Barra de comprometimento */}
              <div style={{ marginBottom: 20 }}>
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  alignItems: "baseline", marginBottom: 8,
                }}>
                  <span style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
                    Comprometido do orçamento
                  </span>
                  <span style={{
                    fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 600,
                    color: committed > 90 ? "var(--color-text-danger)"
                         : committed > 70 ? "var(--color-text-warning)"
                         : "var(--color-text-success)",
                  }}>
                    {committed.toFixed(1)}%
                  </span>
                </div>
                <div style={{ height: 8, background: "var(--color-background-secondary)", borderRadius: 999, overflow: "hidden" }}>
                  <div style={{
                    height: "100%", width: `${committed}%`, borderRadius: 999, transition: "width .5s ease",
                    background: committed > 90 ? "var(--color-text-danger)"
                               : committed > 70 ? "var(--color-text-warning)"
                               : "var(--color-text-success)",
                  }} />
                </div>
              </div>

              {/* Tabela de stats */}
              {[
                { label: "Renda líquida",       value: fmt(income),      color: "var(--color-text-primary)"  },
                { label: "Orçamento disponível", value: fmt(budget),      color: "var(--color-text-info)"     },
                { label: "Gastos no mês",        value: fmt(monthTotal),  color: "var(--color-text-warning)"  },
                {
                  label: margin >= 0 ? "Margem livre" : "Déficit",
                  value: fmt(Math.abs(margin)),
                  color: margin >= 0 ? "var(--color-text-success)" : "var(--color-text-danger)",
                },
              ].map((row, i, arr) => (
                <div key={row.label} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "baseline",
                  padding: "9px 0",
                  borderBottom: i < arr.length - 1 ? "0.5px dashed var(--color-border-tertiary)" : "none",
                }}>
                  <span style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{row.label}</span>
                  <span style={{
                    fontFamily: "var(--font-serif)", fontSize: 18,
                    fontWeight: 400, letterSpacing: "-0.02em", color: row.color,
                  }}>
                    {row.value}
                  </span>
                </div>
              ))}

              <p style={{
                marginTop: 16, fontSize: 13, lineHeight: 1.6,
                color: "var(--color-text-secondary)",
                fontFamily: "var(--font-serif)", fontStyle: "italic",
              }}>
                {margin >= 0
                  ? `${fmtShort(margin)} ainda disponíveis — ${pctLeft.toFixed(0)}% do orçamento livre.`
                  : `Gastos ultrapassam o orçamento em ${fmtShort(Math.abs(margin))}.`}
              </p>
            </>
          )}
        </div>
      </div>

      {/* ---- Seções futuras ---- */}
      <SectionRule num="02" label="Aparência" />

      {/* Tipografia */}
      <div style={{
        background: "color-mix(in oklab, var(--color-background-primary) 92%, transparent)",
        backdropFilter: "blur(6px) saturate(120%)",
        WebkitBackdropFilter: "blur(6px) saturate(120%)",
        border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-lg)", padding: "24px 26px",
        boxShadow: "0 1px 0 color-mix(in oklab, white 60%, transparent) inset",
      }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 7, marginBottom: 16,
          fontFamily: "var(--font-mono)", fontSize: 10,
          textTransform: "uppercase", letterSpacing: "0.12em",
          color: "var(--color-text-tertiary)",
        }}>
          <span style={{ fontFamily: "var(--font-serif)", fontStyle: "italic", fontSize: 13, color: "var(--accent-deep)" }}>Aa</span>
          Tipografia
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
          {FONTS.map(({ key, label, cssVar }) => {
            const active = font === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFont(key)}
                style={{
                  display: "flex", flexDirection: "column", alignItems: "flex-start",
                  gap: 8, padding: "16px 14px",
                  borderRadius: "var(--border-radius-md)",
                  border: `0.5px solid ${active ? "var(--color-border-primary)" : "var(--color-border-tertiary)"}`,
                  background: active ? "var(--color-background-secondary)" : "transparent",
                  cursor: "pointer", textAlign: "left", width: "100%",
                  transition: "border-color .15s, background .15s",
                  boxShadow: active
                    ? "0 0 0 2px color-mix(in oklab, var(--color-border-primary) 10%, transparent)"
                    : "none",
                  position: "relative",
                }}
              >
                {active && (
                  <span style={{
                    position: "absolute", top: 8, right: 8,
                    width: 16, height: 16, borderRadius: "50%",
                    background: "var(--accent-ink)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <IconCheck size={10} style={{ color: "var(--color-background-primary)" }} />
                  </span>
                )}

                {/* Preview grande */}
                <span style={{
                  fontFamily: cssVar, fontSize: 28, fontWeight: 400,
                  lineHeight: 1, letterSpacing: "-0.02em",
                  color: active ? "var(--color-text-primary)" : "var(--color-text-secondary)",
                }}>
                  Aa
                </span>

                {/* Nome da fonte */}
                <div>
                  <div style={{
                    fontFamily: cssVar, fontSize: 12, fontWeight: 600,
                    color: active ? "var(--color-text-primary)" : "var(--color-text-secondary)",
                    lineHeight: 1.2,
                  }}>
                    {label}
                  </div>
                  <div style={{
                    fontFamily: "var(--font-mono)", fontSize: 10,
                    color: "var(--color-text-tertiary)", marginTop: 2,
                    letterSpacing: "0.03em",
                  }}>
                    {key === "default" ? "Padrão do site" : "1.234,56"}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <SectionRule num="03" label="Dados" end="em breve" />
      <div style={{
        padding: "20px 26px",
        background: "color-mix(in oklab, var(--color-background-secondary) 50%, transparent)",
        border: "0.5px dashed var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-lg)",
        color: "var(--color-text-tertiary)", fontSize: 13,
        fontFamily: "var(--font-serif)", fontStyle: "italic",
      }}>
        Exportar CSV, importar lançamentos e backup — disponível em breve.
      </div>
    </div>
  );
}
