export type Category = "cartao" | "luz" | "internet" | "agua" | "aluguel" | "outros";

export interface User {
  id: string;
  name: string;
  initials: string;
  color: string;
}

export interface Expense {
  id: string;
  cat: Category;
  desc: string;
  amount: number;
  month: number;
  year: number;
  paid: boolean;
  day?: number;
}

export interface Split {
  userId: string;
  pct: number;
}

export interface Debt {
  id: string;
  title: string;
  total: number;
  month: number;
  year: number;
  paid: boolean;
  notes?: string;
  splits: Split[];
  paidBy?: string; // userId de quem pagou a conta
}

export interface Settlement {
  from: string;  // userId do devedor
  to: string;    // userId do credor
  amount: number;
}

export interface Group {
  id: string;
  name: string;
  splits: Split[];
  createdBy: string; // userId do admin/criador
}

export interface GroupInvite {
  id: string;
  groupId: string;
  groupName: string;
  invitedBy: string;
  invitedEmail: string;
  memberId?: string;   // member placeholder criado ao enviar o convite
  status: "pending" | "accepted" | "declined";
  createdAt: string;
  respondedAt?: string;
}
