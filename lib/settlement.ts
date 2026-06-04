import type { Debt, Settlement } from "./types";

/**
 * Calcula o conjunto mínimo de transferências para zerar todas as dívidas abertas.
 * Algoritmo: balanço líquido por pessoa → emparceira maiores credores com maiores devedores.
 */
export function calcSettlement(debts: Debt[]): Settlement[] {
  // 1. Acumula balanço líquido por userId
  //    positivo = é credor (tem dinheiro a receber)
  //    negativo = é devedor (precisa pagar)
  const balance: Record<string, number> = {};

  for (const debt of debts) {
    if (debt.paid || !debt.paidBy) continue;
    const payer = debt.paidBy;

    for (const split of debt.splits) {
      if (split.userId === payer) continue;
      const amount = debt.total * split.pct / 100;
      balance[payer]       = (balance[payer]       ?? 0) + amount;
      balance[split.userId] = (balance[split.userId] ?? 0) - amount;
    }
  }

  // 2. Separa em credores e devedores
  const creditors = Object.entries(balance)
    .filter(([, v]) => v > 0.005)
    .map(([id, amt]) => ({ id, amt }))
    .sort((a, b) => b.amt - a.amt);

  const debtors = Object.entries(balance)
    .filter(([, v]) => v < -0.005)
    .map(([id, amt]) => ({ id, amt: -amt }))
    .sort((a, b) => b.amt - a.amt);

  // 3. Emparceira greedy: maior devedor → maior credor até zerar
  const settlements: Settlement[] = [];
  let ci = 0, di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const cr = creditors[ci];
    const db = debtors[di];
    const amount = Math.min(cr.amt, db.amt);

    if (amount > 0.005) {
      settlements.push({ from: db.id, to: cr.id, amount: Math.round(amount * 100) / 100 });
    }

    cr.amt -= amount;
    db.amt -= amount;

    if (cr.amt < 0.005) ci++;
    if (db.amt < 0.005) di++;
  }

  return settlements;
}
