"use client";
import { IconChevronLeft, IconChevronRight, IconArrowLeft } from "@tabler/icons-react";
import { MONTHS, MONTHS_SHORT } from "@/lib/constants";
import { NotificationBell } from "./NotificationBell";
import type { Tab } from "./Rail";

const TAB_MAP: Record<Tab, { crumb: string; title: string; italic: string }> = {
  dashboard: { crumb: "Visão geral",  title: "Resumo",       italic: "mensal"      },
  expenses:  { crumb: "Lançamentos",  title: "Diário",        italic: "de gastos"   },
  debts:     { crumb: "Coletivo",     title: "Dívidas",       italic: "partilhadas" },
  users:     { crumb: "Pessoas",      title: "Quem",          italic: "divide"      },
  groups:    { crumb: "Divisões",     title: "Grupos",        italic: "de dívida"   },
  settings:  { crumb: "Preferências", title: "Configurações", italic: ""            },
};

const NO_NAV: Tab[] = ["settings"];

interface Props {
  tab:               Tab;
  sm:                number;
  sy:                number;
  setSm:             (m: number) => void;
  setSy:             (y: number) => void;
  prevTab?:          Tab | null;
  onBack?:           () => void;
  onInviteAccepted?: () => void;
}

export function TopBar({ tab, sm, sy, setSm, setSy, prevTab, onBack, onInviteAccepted }: Props) {
  const prev = () => {
    if (sm === 0) { setSm(11); setSy(sy - 1); } else setSm(sm - 1);
  };
  const next = () => {
    if (sm === 11) { setSm(0); setSy(sy + 1); } else setSm(sm + 1);
  };
  const goToday = () => {
    const now = new Date();
    setSm(now.getMonth()); setSy(now.getFullYear());
  };

  const t       = TAB_MAP[tab];
  const showNav = !NO_NAV.includes(tab);

  return (
    <div className="topbar">
      <div className="period-block">
        <div className="crumb" style={{ display: "flex", alignItems: "center", gap: 8 }}>

          {/* Botão voltar */}
          {prevTab && onBack && (
            <button
              onClick={onBack}
              aria-label={`Voltar para ${TAB_MAP[prevTab].title}`}
              style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                padding: "3px 10px 3px 7px",
                background: "var(--color-background-secondary)",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: 999, cursor: "pointer",
                fontFamily: "var(--font-mono)", fontSize: 10,
                textTransform: "uppercase", letterSpacing: "0.08em",
                color: "var(--color-text-secondary)",
                transition: "background .15s, color .15s",
                flexShrink: 0,
              }}
            >
              <IconArrowLeft size={11} />
              {TAB_MAP[prevTab].title}
            </button>
          )}

          <span>{t.crumb}</span>

          {showNav && (
            <>
              <span style={{ width: 4, height: 4, borderRadius: "50%", background: "var(--color-text-tertiary)", display: "inline-block" }} />
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-secondary)" }}>
                {MONTHS[sm]} · {sy}
              </span>
            </>
          )}
        </div>

        <h2 className="period-title">
          {t.title}{t.italic && <> <em>{t.italic}</em></>}
        </h2>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        {showNav && (
          <div className="month-nav" role="group" aria-label="Navegação de mês">
            <button onClick={prev} aria-label="Mês anterior">
              <IconChevronLeft size={15} />
            </button>
            <button className="today" onClick={goToday}>
              {MONTHS_SHORT[sm]} {sy}
            </button>
            <button onClick={next} aria-label="Próximo mês">
              <IconChevronRight size={15} />
            </button>
          </div>
        )}
        <NotificationBell onInviteAccepted={onInviteAccepted ?? (() => {})} />
      </div>
    </div>
  );
}
