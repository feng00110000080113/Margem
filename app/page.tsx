"use client";
import { useState, useEffect, useMemo } from "react";
import { uid, CM, CY } from "@/lib/constants";
import { loadSettings, saveSettings, calcBudget, DEFAULTS, type BudgetMode } from "@/lib/settings";
import { getBrowserClient } from "@/lib/supabase/browser";
import type { Expense, Debt, Group, User } from "@/lib/types";
import { fetchMembers, fetchExpenses, saveExp, deleteExp, toggleExp, fetchDebts, saveDbt, deleteDbt, toggleDbt, fetchGroups, saveGrp, deleteGrp } from "@/lib/db";
import { Rail, type Tab } from "@/components/layout/Rail";
import { TopBar } from "@/components/layout/TopBar";
import { Dashboard } from "@/components/views/Dashboard";
import { ExpView } from "@/components/views/ExpView";
import { DebtsV } from "@/components/views/DebtsV";
import { GruposV } from "@/components/views/GruposV";
import { SettingsV } from "@/components/views/SettingsV";
import { Overlay } from "@/components/shared/Overlay";
import { Spinner } from "@/components/shared/Spinner";
import { ExpModal } from "@/components/modals/ExpModal";
import { DebtModal } from "@/components/modals/DebtModal";
import { GrupoModal } from "@/components/modals/GrupoModal";
import { AuthGuard } from "@/components/shared/AuthGuard";

type ExpModalState  = { mode: "add" } | { mode: "edit"; data: Expense };
type DebtModalState = { mode: "add" } | { mode: "edit"; data: Debt };
type GrupModalState = { mode: "add" } | { mode: "edit"; data: Group };

export default function App() {
  const [history, setHistory] = useState<Tab[]>(["dashboard"]);
  const tab     = history[history.length - 1];
  const prevTab = history.length > 1 ? history[history.length - 2] : null;

  const setTab = (t: Tab) =>
    setHistory(h => h[h.length - 1] === t ? h : [...h, t]);
  const goBack = () => setHistory(h => h.length > 1 ? h.slice(0, -1) : h);

  const [sm,          setSm]          = useState(CM);
  const [sy,          setSy]          = useState(CY);
  const [loading,     setLoading]     = useState(true);
  const [userId,      setUserId]      = useState<string>("");
  const [users,       setUsers]       = useState<User[]>([]);
  const [expenses,    setExpenses]    = useState<Expense[]>([]);
  const [debts,       setDebts]       = useState<Debt[]>([]);
  const [groups,      setGroups]      = useState<Group[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [netIncome,   setNetIncome]   = useState<number>(DEFAULTS.netIncome);
  const [budgetMode,  setBudgetMode]  = useState<BudgetMode>(DEFAULTS.budgetMode);
  const [budgetValue, setBudgetValue] = useState<number>(DEFAULTS.budgetValue);
  const budget = calcBudget({ netIncome, budgetMode, budgetValue });

  const [expM,  setExpM]  = useState<ExpModalState  | null>(null);
  const [debtM, setDebtM] = useState<DebtModalState | null>(null);
  const [grupM, setGrupM] = useState<GrupModalState | null>(null);

  useEffect(() => {
    const sb = getBrowserClient();
    sb.auth.getUser().then(({ data }: { data: { user: { id: string; email?: string } | null } }) => {
      const user = data.user;
      if (user) {
        setUserId(user.id);
        const s = loadSettings(user.id);
        setNetIncome(s.netIncome);
        setBudgetMode(s.budgetMode);
        setBudgetValue(s.budgetValue);
      }
    });

    Promise.all([fetchMembers(), fetchExpenses(), fetchDebts(), fetchGroups()])
      .then(([m, e, d, g]) => {
        setUsers(m);
        setExpenses(e);
        setDebts(d);
        setGroups(g);
        if (m.length > 0) setCurrentUserId(m[0].id);
      })
      .catch(err => console.error("Erro ao carregar dados:", err))
      .finally(() => setLoading(false));
  }, []);

  const mExp = useMemo(() => expenses.filter(e => e.month === sm && e.year === sy), [expenses, sm, sy]);
  const mDbt = useMemo(() => debts.filter(d => d.month === sm && d.year === sy), [debts, sm, sy]);

  /* Expense CRUD */
  const svExp = async (d: Omit<Expense, "id"> & { id?: string }) => {
    const e: Expense = { ...d, id: d.id || uid() };
    await saveExp(e);
    setExpenses(p => d.id ? p.map(x => x.id === d.id ? e : x) : [...p, e]);
    setExpM(null);
  };
  const dlExp = async (id: string) => {
    await deleteExp(id);
    setExpenses(p => p.filter(e => e.id !== id));
  };
  const tgExp = async (id: string) => {
    const e = expenses.find(x => x.id === id);
    if (!e) return;
    await toggleExp(id, !e.paid);
    setExpenses(p => p.map(x => x.id === id ? { ...x, paid: !x.paid } : x));
  };

  /* Debt CRUD */
  const svDbt = async (d: Omit<Debt, "id"> & { id?: string }) => {
    const debt: Debt = { ...d, id: d.id || uid() };
    await saveDbt(debt);
    setDebts(p => d.id ? p.map(x => x.id === d.id ? debt : x) : [...p, debt]);
    setDebtM(null);
  };
  const dlDbt = async (id: string) => {
    await deleteDbt(id);
    setDebts(p => p.filter(d => d.id !== id));
  };
  const tgDbt = async (id: string) => {
    const d = debts.find(x => x.id === id);
    if (!d) return;
    await toggleDbt(id, !d.paid);
    setDebts(p => p.map(x => x.id === id ? { ...x, paid: !x.paid } : x));
  };

  /* Group CRUD — o modal chama onClose() por conta própria após salvar */
  const svGrp = async (d: Omit<Group, "id"> & { id?: string }) => {
    const g: Group = { ...d, id: d.id || uid(), createdBy: userId };
    await saveGrp(g);
    setGroups(p => d.id ? p.map(x => x.id === d.id ? g : x) : [...p, g]);
  };
  const dlGrp = async (id: string) => {
    await deleteGrp(id);
    setGroups(p => p.filter(g => g.id !== id));
  };

  /* Recarrega grupos e membros após aceitar convite */
  const reloadAfterInvite = async () => {
    try {
      const [m, g] = await Promise.all([fetchMembers(), fetchGroups()]);
      setUsers(m);
      setGroups(g);
      if (m.length > 0 && !currentUserId) setCurrentUserId(m[0].id);
    } catch (err) {
      console.error("Erro ao recarregar após convite:", err);
    }
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setExpM(null); setDebtM(null); setGrupM(null); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const anyModal = expM || debtM || grupM;

  if (loading) {
    return (
      <AuthGuard>
        <div style={{
          minHeight: "100vh", display: "flex",
          alignItems: "center", justifyContent: "center",
          background: `var(--orb-1), var(--orb-2), var(--color-background-tertiary)`,
        }}>
          <Spinner size="md" label="Carregando dados…" />
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <h1 className="sr-only">Margem — controle de gastos mensais com divisão de dívidas</h1>
      <div className="app" style={{ overflow: anyModal ? "hidden" : undefined }}>
        <Rail tab={tab} setTab={setTab} />

        <div className="main">
          <TopBar
            tab={tab} sm={sm} sy={sy} setSm={setSm} setSy={setSy}
            prevTab={prevTab} onBack={goBack}
            onInviteAccepted={reloadAfterInvite}
          />

          <div className="content" key={tab}>
            {tab === "dashboard" && (
              <Dashboard
                expenses={mExp} debts={mDbt} allExpenses={expenses}
                users={users} netIncome={budget} currentUserId={currentUserId}
                setTab={setTab} selMonth={sm} selYear={sy}
                onAddExp={() => setExpM({ mode: "add" })}
              />
            )}
            {tab === "expenses" && (
              <ExpView
                expenses={mExp} selMonth={sm} selYear={sy}
                onAdd={() => setExpM({ mode: "add" })}
                onEdit={e => setExpM({ mode: "edit", data: e })}
                onDel={dlExp} onTog={tgExp}
              />
            )}
            {tab === "debts" && (
              <DebtsV
                debts={mDbt} users={users} selMonth={sm}
                onAdd={() => setDebtM({ mode: "add" })}
                onEdit={d => setDebtM({ mode: "edit", data: d })}
                onDel={dlDbt} onTog={tgDbt}
              />
            )}
            {tab === "settings" && (
              <SettingsV
                netIncome={netIncome}
                budgetMode={budgetMode}
                budgetValue={budgetValue}
                monthTotal={mExp.reduce((s, e) => s + e.amount, 0)}
                onSave={(inc, bMode, bVal) => {
                  setNetIncome(inc);
                  setBudgetMode(bMode);
                  setBudgetValue(bVal);
                  if (userId) saveSettings(userId, { netIncome: inc, budgetMode: bMode, budgetValue: bVal });
                }}
              />
            )}
            {tab === "groups" && (
              <GruposV
                groups={groups} users={users}
                authUserId={userId}
                onAdd={() => setGrupM({ mode: "add" })}
                onEdit={g => setGrupM({ mode: "edit", data: g })}
                onDel={dlGrp}
              />
            )}
          </div>
        </div>

        {expM && (
          <Overlay onClose={() => setExpM(null)}>
            <ExpModal
              mode={expM.mode}
              initial={expM.mode === "edit" ? expM.data : undefined}
              selMonth={sm} selYear={sy}
              onSave={svExp} onClose={() => setExpM(null)}
            />
          </Overlay>
        )}
        {debtM && (
          <Overlay onClose={() => setDebtM(null)}>
            <DebtModal
              mode={debtM.mode}
              initial={debtM.mode === "edit" ? debtM.data : undefined}
              users={users} groups={groups}
              currentUserId={currentUserId}
              selMonth={sm} selYear={sy}
              onSave={svDbt} onClose={() => setDebtM(null)}
            />
          </Overlay>
        )}
        {grupM && (
          <Overlay onClose={() => setGrupM(null)}>
            <GrupoModal
              mode={grupM.mode}
              initial={grupM.mode === "edit" ? grupM.data : undefined}
              onSave={svGrp}
              onClose={() => setGrupM(null)}
            />
          </Overlay>
        )}
      </div>
    </AuthGuard>
  );
}
