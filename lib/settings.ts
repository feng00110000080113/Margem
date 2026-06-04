export type BudgetMode = "pct" | "fixed";

export interface AppSettings {
  netIncome:   number;      // renda líquida mensal em reais
  budgetMode:  BudgetMode;  // "pct" = % da renda | "fixed" = valor fixo
  budgetValue: number;      // percentual (0-100) ou valor em reais
}

export const DEFAULTS: AppSettings = {
  netIncome:   0,
  budgetMode:  "pct",
  budgetValue: 100,
};

const key = (uid: string) => `margem_settings_${uid}`;

export function loadSettings(uid: string): AppSettings {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(key(uid));
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function saveSettings(uid: string, s: Partial<AppSettings>): void {
  const current = loadSettings(uid);
  localStorage.setItem(key(uid), JSON.stringify({ ...current, ...s }));
}

/** Calcula o orçamento disponível com base nas configurações */
export function calcBudget(s: AppSettings): number {
  if (s.netIncome <= 0) return 0;
  if (s.budgetMode === "pct") return s.netIncome * Math.min(s.budgetValue, 100) / 100;
  return Math.min(s.budgetValue, s.netIncome);
}
