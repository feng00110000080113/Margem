import type { User, Expense, Debt, Group } from "./types";

export const MONTHS = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
export const MONTHS_SHORT = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
export const WEEKDAYS = ["DOM","SEG","TER","QUA","QUI","SEX","SÁB"];

export const CATS = [
  { id: "cartao",   label: "Cartão de crédito",   cls: "cat-cartao",   hue: "#6c63d9" },
  { id: "luz",      label: "Conta de luz",         cls: "cat-luz",      hue: "#c98a2c" },
  { id: "internet", label: "Internet / telefone",  cls: "cat-internet", hue: "#3784c8" },
  { id: "agua",     label: "Conta de água",        cls: "cat-agua",     hue: "#2ba37b" },
  { id: "aluguel",  label: "Aluguel",              cls: "cat-aluguel",  hue: "#c95c39" },
  { id: "outros",   label: "Outros",               cls: "cat-outros",   hue: "#7a7568" },
] as const;

export const AVCOLORS = ["#1D9E75","#BA7517","#378ADD","#D85A30","#7F77DD","#D4537E","#639922","#A32D2D"];

export const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v || 0);

export const fmtShort = (v: number) => {
  const abs = Math.abs(v || 0);
  if (abs >= 1000) return "R$ " + (v / 1000).toFixed(1).replace(".", ",") + "k";
  return fmt(v);
};

export const uid = () => Math.random().toString(36).slice(2, 9);

const NOW = new Date();
export const CY = NOW.getFullYear();
export const CM = NOW.getMonth();

/* ---------- Sample data ---------- */

export const SEED_USERS: User[] = [
  { id: "u1", name: "João Silva",  initials: "JS", color: "#1D9E75" },
  { id: "u2", name: "Maria Costa", initials: "MC", color: "#BA7517" },
  { id: "u3", name: "Pedro Lima",  initials: "PL", color: "#7F77DD" },
];

export const SEED_GROUPS: Group[] = [
  { id: "g1", name: "Grupo Casa",          createdBy: "u1", splits: [{ userId: "u1", pct: 50 }, { userId: "u2", pct: 30 }, { userId: "u3", pct: 20 }] },
  { id: "g2", name: "Casal (João & Maria)", createdBy: "u1", splits: [{ userId: "u1", pct: 60 }, { userId: "u2", pct: 40 }] },
];

export const SEED_EXPENSES: Expense[] = [
  { id: uid(), cat: "cartao",   desc: "Supermercado Extra",  amount: 487.50,  month: CM, year: CY, paid: true,  day: 3  },
  { id: uid(), cat: "cartao",   desc: "Amazon — eletrônico", amount: 320.00,  month: CM, year: CY, paid: false, day: 8  },
  { id: uid(), cat: "luz",      desc: "CPFL Energia",        amount: 198.40,  month: CM, year: CY, paid: true,  day: 5  },
  { id: uid(), cat: "internet", desc: "Vivo Fibra 400MB",    amount: 109.90,  month: CM, year: CY, paid: false, day: 12 },
  { id: uid(), cat: "agua",     desc: "SABESP",              amount: 72.30,   month: CM, year: CY, paid: true,  day: 4  },
  { id: uid(), cat: "aluguel",  desc: "Apartamento centro",  amount: 1800.00, month: CM, year: CY, paid: false, day: 10 },
  { id: uid(), cat: "outros",   desc: "Academia Smart Fit",  amount: 99.90,   month: CM, year: CY, paid: true,  day: 2  },
  { id: uid(), cat: "outros",   desc: "Streaming + apps",    amount: 64.80,   month: CM, year: CY, paid: true,  day: 6  },
  { id: uid(), cat: "cartao",   desc: "Supermercado",        amount: 412.10,  month: (CM + 11) % 12, year: CM === 0 ? CY - 1 : CY, paid: true,  day: 3  },
  { id: uid(), cat: "luz",      desc: "CPFL Energia",        amount: 187.00,  month: (CM + 11) % 12, year: CM === 0 ? CY - 1 : CY, paid: true,  day: 5  },
  { id: uid(), cat: "aluguel",  desc: "Apartamento centro",  amount: 1800.00, month: (CM + 11) % 12, year: CM === 0 ? CY - 1 : CY, paid: true,  day: 10 },
];

export const SEED_DEBTS: Debt[] = [
  { id: uid(), title: "Aluguel compartilhado", total: 1800,   month: CM, year: CY, paid: false, notes: "Vence dia 10", paidBy: "u1", splits: [{ userId: "u1", pct: 50 }, { userId: "u2", pct: 30 }, { userId: "u3", pct: 20 }] },
  { id: uid(), title: "Conta de luz",          total: 198.40, month: CM, year: CY, paid: true,  notes: "",             paidBy: "u1", splits: [{ userId: "u1", pct: 60 }, { userId: "u2", pct: 40 }] },
  { id: uid(), title: "Internet residencial",  total: 109.90, month: CM, year: CY, paid: false, notes: "Vivo Fibra",   paidBy: "u2", splits: [{ userId: "u1", pct: 33 }, { userId: "u2", pct: 33 }, { userId: "u3", pct: 34 }] },
];
