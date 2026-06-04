"use client";
import { useMemo } from "react";
import { IconCircleCheck, IconClock, IconArrowsSplit2, IconTrendingUp, IconTrendingDown, IconPlus, IconListDetails, IconArrowRight, IconCircleCheckFilled } from "@tabler/icons-react";
import { CATS, MONTHS_SHORT, fmt, fmtShort } from "@/lib/constants";
import type { Expense, Debt, User } from "@/lib/types";
import type { Tab } from "@/components/layout/Rail";
import { calcSettlement } from "@/lib/settlement";
import { DisplayNum } from "@/components/shared/DisplayNum";
import { Money } from "@/components/shared/Money";
import { AvatarStack } from "@/components/shared/AvatarStack";
import { SectionRule } from "@/components/shared/SectionRule";
import { Tooltip } from "@/components/shared/Tooltip";

/* ---- Donut chart ---- */
function DonutChart({ slices, size = 148 }: {
  slices: { id: string; value: number; color: string }[];
  size?: number;
}) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total === 0) return null;

  const cx = size / 2, cy = size / 2;
  const R = size * 0.43, ri = size * 0.265;
  let cursor = -Math.PI / 2;

  const paths = slices.map(s => {
    const angle = (s.value / total) * 2 * Math.PI;
    const cos0 = Math.cos(cursor), sin0 = Math.sin(cursor);
    const cos1 = Math.cos(cursor + angle), sin1 = Math.sin(cursor + angle);
    const large = angle > Math.PI ? 1 : 0;
    const d = [
      `M ${cx + R * cos0} ${cy + R * sin0}`,
      `A ${R} ${R} 0 ${large} 1 ${cx + R * cos1} ${cy + R * sin1}`,
      `L ${cx + ri * cos1} ${cy + ri * sin1}`,
      `A ${ri} ${ri} 0 ${large} 0 ${cx + ri * cos0} ${cy + ri * sin0}`,
      "Z",
    ].join(" ");
    cursor += angle;
    return { ...s, d };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flexShrink: 0 }}>
      {paths.map(p => (
        <path key={p.id} d={p.d} fill={p.color}
          stroke="var(--color-background-primary)" strokeWidth={2} opacity={0.88} />
      ))}
      <text x={cx} y={cy - 4} textAnchor="middle" style={{
        fontFamily: "var(--font-serif)", fontSize: size * 0.17,
        fill: "var(--color-text-primary)", letterSpacing: "-0.02em",
      }}>
        {slices.length}
      </text>
      <text x={cx} y={cy + size * 0.115} textAnchor="middle" style={{
        fontFamily: "var(--font-mono)", fontSize: size * 0.065,
        fill: "var(--color-text-tertiary)", letterSpacing: "0.08em",
      }}>
        CAT.
      </text>
    </svg>
  );
}

/* ---- Trend line chart ---- */
function TrendLine({ data }: { data: { label: string; value: number; current: boolean }[] }) {
  const w = 1000;
  const h = 168;
  const padTop = 30, padBottom = 38, padLeft = 82, padRight = 24;
  const max = Math.max(...data.map(d => d.value), 1);
  const chartW = w - padLeft - padRight;
  const chartH = h - padTop - padBottom;
  const baseline = padTop + chartH;

  const pts = data.map((d, i) => ({
    x: padLeft + (i * chartW) / Math.max(data.length - 1, 1),
    y: padTop + (1 - d.value / max) * chartH,
    ...d,
  }));

  const path = pts.length > 1
    ? pts.reduce((acc, p, i, a) => {
        if (i === 0) return `M ${p.x} ${p.y}`;
        const p0 = a[i - 1];
        const cp1x = p0.x + (p.x - p0.x) * 0.5;
        return `${acc} C ${cp1x} ${p0.y}, ${cp1x} ${p.y}, ${p.x} ${p.y}`;
      }, "")
    : "";

  const last = pts[pts.length - 1];
  const area = last ? `${path} L ${last.x} ${baseline} L ${pts[0].x} ${baseline} Z` : "";

  const yTicks = [0, 0.25, 0.5, 0.75, 1.0];

  return (
    <>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "auto", display: "block" }}>
        <defs>
          <linearGradient id="trendArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%"   stopColor="var(--accent)" stopOpacity=".22" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="trendStroke" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%"   stopColor="var(--accent-deep)" />
            <stop offset="100%" stopColor="var(--accent)" />
          </linearGradient>
        </defs>

        {/* Y-axis grid + labels */}
        {yTicks.map(t => {
          const y = padTop + (1 - t) * chartH;
          return (
            <g key={t}>
              <line
                x1={padLeft} x2={w - padRight} y1={y} y2={y}
                stroke="var(--color-border-tertiary)"
                strokeDasharray={t === 0 ? undefined : "3 6"}
                strokeWidth={t === 0 ? 1.2 : 0.8}
              />
              <text x={padLeft - 10} y={y + 4} textAnchor="end" style={{
                fontFamily: "var(--font-mono)", fontSize: 10,
                fill: "var(--color-text-tertiary)", letterSpacing: "0.03em",
              }}>
                {t === 0 ? "0" : fmtShort(t * max)}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path d={area} fill="url(#trendArea)" />

        {/* Trend line */}
        <path d={path} fill="none" stroke="url(#trendStroke)"
          strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />

        {/* Points + labels */}
        {pts.map((p, i) => (
          <g key={i}>
            {p.value > 0 && (
              <text x={p.x} y={p.y - 11} textAnchor="middle" style={{
                fontFamily: "var(--font-mono)",
                fontSize: p.current ? 11 : 9.5,
                fill: p.current ? "var(--color-text-primary)" : "var(--color-text-tertiary)",
                fontWeight: p.current ? 600 : 400,
              }}>
                {fmtShort(p.value)}
              </text>
            )}
            <circle cx={p.x} cy={p.y} r={p.current ? 5 : 3}
              fill={p.current ? "var(--accent-deep)" : "var(--color-background-primary)"}
              stroke={p.current ? "var(--color-background-primary)" : "var(--accent-deep)"}
              strokeWidth={p.current ? 2.5 : 1.5}
            />
            <text x={p.x} y={h - 10} textAnchor="middle" style={{
              fontFamily: "var(--font-mono)", fontSize: 11,
              fill: p.current ? "var(--color-text-primary)" : "var(--color-text-tertiary)",
              fontWeight: p.current ? 500 : 400, letterSpacing: "0.06em",
            }}>
              {p.label}
            </text>
          </g>
        ))}
      </svg>

      {/* Legend */}
      <div style={{
        display: "flex", alignItems: "center", gap: 20,
        padding: "2px 6px 10px", justifyContent: "flex-end",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <svg width={24} height={8} style={{ flexShrink: 0 }}>
            <line x1={0} y1={4} x2={24} y2={4}
              stroke="var(--accent)" strokeWidth={2.5} strokeLinecap="round" />
            <circle cx={12} cy={4} r={3}
              fill="var(--color-background-primary)"
              stroke="var(--accent-deep)" strokeWidth={1.5} />
          </svg>
          <span style={{
            fontFamily: "var(--font-mono)", fontSize: 10,
            color: "var(--color-text-tertiary)", textTransform: "uppercase", letterSpacing: "0.08em",
          }}>
            Gastos mensais
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <svg width={10} height={10} style={{ flexShrink: 0 }}>
            <circle cx={5} cy={5} r={4}
              fill="var(--accent-deep)"
              stroke="var(--color-background-primary)" strokeWidth={1.5} />
          </svg>
          <span style={{
            fontFamily: "var(--font-mono)", fontSize: 10,
            color: "var(--color-text-tertiary)", textTransform: "uppercase", letterSpacing: "0.08em",
          }}>
            Mês atual
          </span>
        </div>
      </div>
    </>
  );
}

/* ---- Dashboard ---- */
interface Props {
  expenses: Expense[];
  debts: Debt[];
  allExpenses: Expense[];
  users: User[];
  netIncome: number;
  currentUserId: string;
  setTab: (t: Tab) => void;
  selMonth: number;
  selYear: number;
  onAddExp: () => void;
}

export function Dashboard({ expenses, debts, allExpenses, users, netIncome, currentUserId, setTab, selMonth, selYear, onAddExp }: Props) {
  // ── Gastos pessoais ──────────────────────────────────────────────
  const expTotal  = expenses.reduce((s, e) => s + e.amount, 0);
  const expPaid   = expenses.filter(e => e.paid).reduce((s, e) => s + e.amount, 0);
  const expPend   = expTotal - expPaid;

  // ── Minha fatia das dívidas do mês (pagas + em aberto) ───────────
  const myShareTotal = debts.reduce((s, d) => {
    const sp = d.splits.find(x => x.userId === currentUserId);
    return sp ? s + (d.total * sp.pct / 100) : s;
  }, 0);
  const mySharePaid = debts.filter(d => d.paid).reduce((s, d) => {
    const sp = d.splits.find(x => x.userId === currentUserId);
    return sp ? s + (d.total * sp.pct / 100) : s;
  }, 0);
  const myShareOpen = myShareTotal - mySharePaid;
  const myDebtsOpen = debts.filter(d => !d.paid && d.splits.some(x => x.userId === currentUserId)).length;

  // ── Totais consolidados (pessoal + compartilhado) ────────────────
  const grandTotal   = expTotal + myShareTotal;
  const grandPaid    = expPaid  + mySharePaid;
  const grandPend    = expPend  + myShareOpen;
  const grandPaidPct = grandTotal > 0 ? Math.round(grandPaid / grandTotal * 100) : 0;

  // ── Orçamento ────────────────────────────────────────────────────
  const committed = netIncome > 0 ? Math.min(Math.round(grandTotal / netIncome * 100), 100) : null;
  const margin    = netIncome > 0 ? netIncome - grandTotal : null;

  const catT = CATS.map(c => ({
    ...c,
    total: expenses.filter(e => e.cat === c.id).reduce((s, e) => s + e.amount, 0),
    count: expenses.filter(e => e.cat === c.id).length,
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  const trend = useMemo(() => {
    const out = [];
    for (let i = 5; i >= 0; i--) {
      let m = selMonth - i, y = selYear;
      while (m < 0) { m += 12; y -= 1; }
      const t = allExpenses.filter(e => e.month === m && e.year === y).reduce((s, e) => s + e.amount, 0);
      out.push({ label: MONTHS_SHORT[m].toLowerCase(), value: t, current: i === 0 });
    }
    return out;
  }, [allExpenses, selMonth, selYear]);

  let pm = selMonth - 1, py = selYear;
  if (pm < 0) { pm = 11; py -= 1; }
  const prevTotal = allExpenses.filter(e => e.month === pm && e.year === py).reduce((s, e) => s + e.amount, 0);
  const delta = prevTotal > 0 ? Math.round(((grandTotal - prevTotal) / prevTotal) * 100) : null;

  const upcoming   = expenses.filter(e => !e.paid).sort((a, b) => (a.day ?? 31) - (b.day ?? 31));
  const avgTrend   = trend.reduce((s, t) => s + t.value, 0) / (trend.filter(t => t.value > 0).length || 1);
  const settlements = useMemo(() => calcSettlement(debts), [debts]);

  return (
    <div className="fy">

      {/* HERO */}
      <section style={{
        display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(220px,1fr)",
        gap: 40, alignItems: "stretch", padding: "20px 0 16px",
      }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: 11,
            textTransform: "uppercase", letterSpacing: "0.14em",
            color: "var(--color-text-tertiary)",
            display: "flex", alignItems: "center", gap: 10, marginBottom: 14,
          }}>
            <span style={{ width: 22, height: 1, background: "var(--accent)" }} />
            Total no mês
            {delta !== null && (
              <span style={{
                marginLeft: 6, padding: "3px 9px", borderRadius: 999,
                background: delta > 0 ? "var(--color-background-warning)" : "var(--color-background-success)",
                color: delta > 0 ? "var(--color-text-warning)" : "var(--color-text-success)",
                border: `0.5px solid ${delta > 0 ? "var(--color-border-warning)" : "var(--color-border-success)"}`,
                fontSize: 10, letterSpacing: "0.04em",
                display: "inline-flex", alignItems: "center", gap: 3,
              }}>
                {delta > 0 ? <IconTrendingUp size={11} /> : <IconTrendingDown size={11} />}
                {delta > 0 ? "+" : ""}{delta}% vs {MONTHS_SHORT[pm].toLowerCase()}
              </span>
            )}
          </div>

          <DisplayNum value={grandTotal} size={92} />

          <p style={{ margin: "18px 0 22px", fontSize: 14, color: "var(--color-text-secondary)", maxWidth: "44ch", lineHeight: 1.55 }}>
            <strong style={{ fontFamily: "var(--font-serif)", fontStyle: "italic", fontWeight: 400, color: "var(--color-text-primary)", fontSize: 16 }}>
              {expenses.length} gastos pessoais{debts.length > 0 ? ` e ${debts.length} dívida${debts.length > 1 ? "s" : ""}` : ""}
            </strong>
            {" "}— {grandPaidPct}% pago, restando{" "}
            <span className="money" style={{ color: "var(--color-text-warning)" }}>{fmt(grandPend)}</span>
            {" "}a quitar este mês.
          </p>

          <div className="quick-actions">
            <button className="qa-btn" onClick={onAddExp}>
              <IconPlus size={13} style={{ color: "var(--accent-deep)" }} />
              Adicionar gasto
            </button>
            <button className="qa-btn" onClick={() => setTab("debts")}>
              <IconArrowsSplit2 size={13} style={{ color: "var(--accent-deep)" }} />
              Nova dívida
            </button>
            <button className="qa-btn" onClick={() => setTab("expenses")}>
              <IconListDetails size={13} style={{ color: "var(--accent-deep)" }} />
              Ver lançamentos
            </button>
          </div>
        </div>

        <div style={{
          background: "color-mix(in oklab, var(--color-background-primary) 92%, transparent)",
          backdropFilter: "blur(6px)",
          border: "0.5px solid var(--color-border-tertiary)",
          borderRadius: "var(--border-radius-lg)", padding: "6px 22px",
          boxShadow: "0 1px 0 color-mix(in oklab, white 60%, transparent) inset, 0 8px 24px -16px rgba(20,18,14,.15)",
        }}>
          {/* Pago — pessoal + compartilhado quitado */}
          <div className="vstat">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Tooltip
                text="Gastos pessoais já quitados somados à sua fatia nas dívidas compartilhadas pagas este mês."
                position="right"
                width={210}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 5, fontWeight: 600, fontSize: 12, color: "var(--color-text-primary)" }}>
                  <IconCircleCheck size={11} style={{ color: "var(--color-text-success)" }} />
                  Pago
                </span>
              </Tooltip>
              <span className="meta">{grandPaidPct}% do total</span>
            </div>
            <div className="value" style={{ color: "var(--color-text-success)" }}>{fmt(grandPaid)}</div>
            <div style={{ height: 3, background: "var(--color-background-secondary)", borderRadius: 999, overflow: "hidden", marginTop: 4 }}>
              <div className="pbar" style={{ height: "100%", width: `${grandPaidPct}%`, background: "var(--color-text-success)" }} />
            </div>
          </div>

          {/* A pagar — pessoal em aberto + minha parte das dívidas abertas */}
          <div className="vstat">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Tooltip
                text="Gastos pessoais pendentes mais a sua parte nas dívidas compartilhadas ainda não quitadas."
                position="right"
                width={210}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 5, fontWeight: 600, fontSize: 12, color: "var(--color-text-primary)" }}>
                  <IconClock size={11} style={{ color: "var(--color-text-warning)" }} />
                  A pagar
                </span>
              </Tooltip>
              <span className="meta">{expenses.filter(e => !e.paid).length} gastos{myDebtsOpen > 0 ? ` + ${myDebtsOpen} dív.` : ""}</span>
            </div>
            <div className="value" style={{ color: "var(--color-text-warning)" }}>{fmt(grandPend)}</div>
            {myShareOpen > 0 && (
              <div className="meta" style={{ marginTop: 2 }}>
                inclui {fmt(myShareOpen)} em dívidas
              </div>
            )}
          </div>

          {/* Compartilhado — minha fatia total das dívidas do mês */}
          {myShareTotal > 0 && (
            <div className="vstat">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Tooltip
                  text="Apenas a sua fatia no total das dívidas partilhadas — já incluída nos valores acima."
                  position="right"
                  width={210}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 5, fontWeight: 600, fontSize: 12, color: "var(--color-text-primary)" }}>
                    <IconArrowsSplit2 size={11} style={{ color: "var(--color-text-info)" }} />
                    Compartilhado
                  </span>
                </Tooltip>
                <span className="meta">{debts.filter(d => d.splits.some(x => x.userId === currentUserId)).length} dív.</span>
              </div>
              <div className="value" style={{ color: "var(--color-text-info)" }}>{fmt(myShareTotal)}</div>
              <div className="meta" style={{ marginTop: 2 }}>minha parte do total</div>
            </div>
          )}

          {/* Bloco de renda — só exibe se configurado */}
          {committed !== null && margin !== null && (
            <div className="vstat" style={{ borderTop: "0.5px solid var(--color-border-tertiary)", marginTop: 6, paddingTop: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <Tooltip
                  text="Percentual do seu orçamento mensal comprometido com gastos pessoais e sua parte nas dívidas."
                  position="right"
                  width={210}
                >
                  <span style={{
                    fontWeight: 600, fontSize: 12,
                    color: committed > 90 ? "var(--color-text-danger)"
                         : committed > 70 ? "var(--color-text-warning)"
                         : "var(--color-text-success)",
                  }}>
                    {committed}% comprometido
                  </span>
                </Tooltip>
                <button
                  className="linkbtn"
                  onClick={() => setTab("settings")}
                  style={{ fontSize: 10 }}
                >
                  editar →
                </button>
              </div>
              <div style={{ height: 4, background: "var(--color-background-secondary)", borderRadius: 999, overflow: "hidden", marginBottom: 8 }}>
                <div style={{
                  height: "100%", width: `${committed}%`, borderRadius: 999,
                  transition: "width .5s ease",
                  background: committed > 90 ? "var(--color-text-danger)"
                             : committed > 70 ? "var(--color-text-warning)"
                             : "var(--color-text-success)",
                }} />
              </div>
              <div className="value" style={{
                color: margin >= 0 ? "var(--color-text-success)" : "var(--color-text-danger)",
              }}>
                {margin >= 0 ? "+" : "−"}{fmt(Math.abs(margin))}
              </div>
              <div className="meta" style={{ marginTop: 2 }}>
                {margin >= 0 ? "de margem livre" : "acima da renda"}
              </div>
            </div>
          )}

          {/* CTA para configurar renda se ainda não foi feito */}
          {committed === null && (
            <div style={{ padding: "14px 0 6px" }}>
              <button
                className="gbtn"
                onClick={() => setTab("settings")}
                style={{ width: "100%", fontSize: 11, justifyContent: "center" }}
              >
                Configurar renda mensal →
              </button>
            </div>
          )}
        </div>
      </section>

      {/* TREND */}
      <SectionRule num="01" label="Pulso mensal" end={`média ${fmtShort(avgTrend)}`} />
      <div style={{
        background: "color-mix(in oklab, var(--color-background-primary) 88%, transparent)",
        border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)",
        padding: "14px 18px 0", backdropFilter: "blur(6px)",
        boxShadow: "0 1px 0 color-mix(in oklab, white 60%, transparent) inset",
      }}>
        <TrendLine data={trend} />
      </div>

      {/* CATEGORIES */}
      <SectionRule num="02" label="Por categoria" end={`${catT.length} ativas`} />
      {catT.length === 0 ? (
        <div className="empty" style={{ padding: "32px 16px" }}>
          <p>Nenhum gasto neste mês</p>
        </div>
      ) : (
        <div style={{
          display: "flex", gap: 0, alignItems: "stretch",
          background: "color-mix(in oklab, var(--color-background-primary) 92%, transparent)",
          border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)",
          overflow: "hidden", backdropFilter: "blur(6px)",
          boxShadow: "0 1px 0 color-mix(in oklab, white 60%, transparent) inset",
        }}>
          {/* Donut + label */}
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 6, padding: "20px 24px",
            borderRight: "0.5px solid var(--color-border-tertiary)",
            background: "color-mix(in oklab, var(--color-background-secondary) 40%, transparent)",
            flexShrink: 0,
          }}>
            <DonutChart slices={catT.map(c => ({ id: c.id, value: c.total, color: c.hue }))} />
            <span style={{
              fontFamily: "var(--font-mono)", fontSize: 9.5,
              color: "var(--color-text-tertiary)", textTransform: "uppercase", letterSpacing: "0.1em",
            }}>
              Distribuição
            </span>
          </div>

          {/* Category rows */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {catT.slice(0, 6).map((c, i) => {
              const p = expTotal > 0 ? Math.round(c.total / expTotal * 100) : 0;
              return (
                <div key={c.id} style={{
                  display: "grid", gridTemplateColumns: "32px 1fr auto",
                  alignItems: "center", gap: 14, padding: "13px 20px",
                  borderBottom: i < Math.min(catT.length, 6) - 1
                    ? "0.5px solid var(--color-border-tertiary)" : "none",
                }}>
                  {/* Icon */}
                  <span style={{
                    width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    background: `color-mix(in oklab, ${c.hue} 16%, transparent)`, color: c.hue,
                  }}>
                    <span style={{ fontSize: 14 }}>◆</span>
                  </span>

                  {/* Name + bar */}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 5 }}>
                      <span style={{
                        fontSize: 12, fontFamily: "var(--font-mono)", textTransform: "uppercase",
                        letterSpacing: "0.07em", color: "var(--color-text-secondary)",
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      }}>
                        {c.label}
                      </span>
                      <span style={{
                        fontFamily: "var(--font-mono)", fontSize: 10,
                        color: "var(--color-text-tertiary)", letterSpacing: "0.04em", flexShrink: 0, marginLeft: 8,
                      }}>
                        {c.count}× · {p}%
                      </span>
                    </div>
                    <div style={{ height: 3, background: "var(--color-background-secondary)", borderRadius: 999, overflow: "hidden" }}>
                      <div className="pbar" style={{ height: "100%", width: `${p}%`, background: c.hue, borderRadius: 999 }} />
                    </div>
                  </div>

                  {/* Value */}
                  <div style={{
                    fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 400,
                    letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums",
                    lineHeight: 1, flexShrink: 0,
                  }}>
                    {fmtShort(c.total)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* UPCOMING + DEBTS */}
      <SectionRule num="03" label="Próximos a pagar & dívidas" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ fontFamily: "var(--font-serif)", fontSize: 20, fontWeight: 400, margin: 0, letterSpacing: "-0.01em" }}>A vencer</h3>
            <button className="linkbtn" onClick={() => setTab("expenses")}>
              Ver tudo →
            </button>
          </div>
          {upcoming.length === 0 ? (
            <p style={{ color: "var(--color-text-secondary)", padding: "20px 0", textAlign: "center", fontFamily: "var(--font-serif)", fontStyle: "italic", fontSize: 16, margin: 0 }}>
              Tudo pago neste mês.
            </p>
          ) : upcoming.slice(0, 5).map((e, i) => {
            const c = CATS.find(x => x.id === e.cat);
            return (
              <div key={e.id} style={{
                display: "grid", gridTemplateColumns: "44px 1fr auto", alignItems: "center", gap: 12,
                padding: "12px 0",
                borderBottom: i < Math.min(4, upcoming.length - 1) ? "0.5px dashed var(--color-border-tertiary)" : "none",
              }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: "var(--font-serif)", fontSize: 26, fontWeight: 400, lineHeight: 1, letterSpacing: "-0.03em" }}>
                    {String(e.day ?? "—").padStart(2, "0")}
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--color-text-tertiary)", textTransform: "uppercase", letterSpacing: "0.1em", marginTop: 2 }}>
                    {MONTHS_SHORT[e.month].toLowerCase()}
                  </div>
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.desc}</p>
                  <p style={{ margin: "3px 0 0", fontSize: 11, color: "var(--color-text-tertiary)", display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ color: c?.hue }}>◆</span> {c?.label}
                  </p>
                </div>
                <Money value={e.amount} tone="warning" size="md" />
              </div>
            );
          })}
        </div>

        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ fontFamily: "var(--font-serif)", fontSize: 20, fontWeight: 400, margin: 0, letterSpacing: "-0.01em" }}>Partilhadas</h3>
            <button className="linkbtn" onClick={() => setTab("debts")}>
              Ver tudo →
            </button>
          </div>
          {debts.length === 0 ? (
            <p style={{ color: "var(--color-text-secondary)", padding: "20px 0", textAlign: "center", fontFamily: "var(--font-serif)", fontStyle: "italic", margin: 0 }}>
              Nada compartilhado neste mês.
            </p>
          ) : debts.slice(0, 4).map((d, i) => (
            <div key={d.id} style={{
              display: "flex", alignItems: "center", gap: 14, padding: "12px 0",
              borderBottom: i < Math.min(3, debts.length - 1) ? "0.5px dashed var(--color-border-tertiary)" : "none",
            }}>
              <AvatarStack users={d.splits.map(s => users.find(u => u.id === s.userId))} size={24} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.title}</p>
                <p style={{ margin: "2px 0 0", fontSize: 11, color: "var(--color-text-tertiary)" }}>
                  {d.splits.length} pessoas · {d.notes || (d.paid ? "quitada" : "em aberto")}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <Money value={d.total} tone={d.paid ? "success" : "primary"} size="md" />
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: d.paid ? "var(--color-text-success)" : "var(--color-text-warning)", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 2 }}>
                  {d.paid ? "quitada" : "em aberto"}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BALANÇO */}
      <SectionRule num="04" label="Balanço entre pessoas" end={settlements.length === 0 ? "tudo quitado" : `${settlements.length} transferência(s)`} />
      {settlements.length === 0 ? (
        <div style={{
          display: "flex", alignItems: "center", gap: 16,
          padding: "24px 28px",
          background: "color-mix(in oklab, var(--color-background-success) 60%, transparent)",
          border: "0.5px solid var(--color-border-success)",
          borderRadius: "var(--border-radius-lg)",
        }}>
          <IconCircleCheckFilled size={28} style={{ color: "var(--color-text-success)", flexShrink: 0 }} />
          <div>
            <p style={{ margin: 0, fontSize: 15, fontFamily: "var(--font-serif)", fontWeight: 400, color: "var(--color-text-success)" }}>
              Tudo em ordem — nenhuma transferência pendente.
            </p>
            <p style={{ margin: "3px 0 0", fontSize: 12, color: "var(--color-text-success)", opacity: 0.75, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Todas as dívidas compartilhadas estão quitadas
            </p>
          </div>
        </div>
      ) : (
        <div style={{
          background: "color-mix(in oklab, var(--color-background-primary) 92%, transparent)",
          backdropFilter: "blur(6px)", border: "0.5px solid var(--color-border-tertiary)",
          borderRadius: "var(--border-radius-lg)", overflow: "hidden",
          boxShadow: "0 1px 0 color-mix(in oklab, white 60%, transparent) inset",
        }}>
          {settlements.map((s, i) => {
            const from = users.find(u => u.id === s.from);
            const to   = users.find(u => u.id === s.to);
            if (!from || !to) return null;
            return (
              <div key={i} style={{
                display: "grid",
                gridTemplateColumns: "1fr auto 1fr auto",
                alignItems: "center", gap: 16,
                padding: "18px 28px",
                borderBottom: i < settlements.length - 1
                  ? "0.5px solid var(--color-border-tertiary)"
                  : "none",
              }}>
                {/* Devedor */}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: "50%",
                    background: from.color,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 600,
                    color: "#fff", flexShrink: 0,
                    boxShadow: `0 0 0 2px var(--color-background-primary), 0 0 0 3px ${from.color}`,
                  }}>
                    {from.initials}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>{from.name}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 10, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--color-text-warning)" }}>
                      deve pagar
                    </p>
                  </div>
                </div>

                {/* Seta + valor */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <span style={{
                    fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 400,
                    letterSpacing: "-0.02em", color: "var(--color-text-primary)",
                    whiteSpace: "nowrap",
                  }}>
                    {fmt(s.amount)}
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ width: 40, height: 1, background: "var(--color-border-secondary)" }} />
                    <IconArrowRight size={14} style={{ color: "var(--accent)" }} />
                    <div style={{ width: 40, height: 1, background: "var(--color-border-secondary)" }} />
                  </div>
                </div>

                {/* Credor */}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: "50%",
                    background: to.color,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 600,
                    color: "#fff", flexShrink: 0,
                    boxShadow: `0 0 0 2px var(--color-background-primary), 0 0 0 3px ${to.color}`,
                  }}>
                    {to.initials}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>{to.name}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 10, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--color-text-success)" }}>
                      a receber
                    </p>
                  </div>
                </div>

                {/* Botão quitar */}
                <button
                  className="gbtn"
                  onClick={() => setTab("debts")}
                  style={{ fontSize: 12, whiteSpace: "nowrap" }}
                >
                  Ver dívidas →
                </button>
              </div>
            );
          })}

          {/* Rodapé com total a movimentar */}
          <div style={{
            padding: "14px 28px",
            borderTop: "0.5px solid var(--color-border-tertiary)",
            background: "color-mix(in oklab, var(--color-background-secondary) 60%, transparent)",
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--color-text-tertiary)" }}>
              Total a movimentar
            </span>
            <span style={{ fontFamily: "var(--font-serif)", fontSize: 20, fontWeight: 400, letterSpacing: "-0.02em" }}>
              {fmt(settlements.reduce((s, x) => s + x.amount, 0))}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
