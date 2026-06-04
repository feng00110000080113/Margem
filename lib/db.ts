import { getBrowserClient } from "./supabase/browser";
import { uid } from "./constants";
import type { User, Expense, Debt, Group, GroupInvite } from "./types";

async function ownerId(): Promise<string> {
  const { data: { user } } = await getBrowserClient().auth.getUser();
  if (!user) throw new Error("Não autenticado");
  return user.id;
}

// ── MEMBERS ──────────────────────────────────────────────────────────────────

export async function fetchMembers(): Promise<User[]> {
  const { data, error } = await getBrowserClient()
    .from("members")
    .select("id, name, initials, color")
    .order("name");
  if (error) throw error;
  return data as User[];
}

export async function saveM(m: User): Promise<void> {
  const owner_id = await ownerId();
  const { error } = await getBrowserClient()
    .from("members")
    .upsert({ ...m, owner_id });
  if (error) throw error;
}

export async function deleteM(id: string): Promise<void> {
  const { error } = await getBrowserClient()
    .from("members")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

// ── EXPENSES ─────────────────────────────────────────────────────────────────

export async function fetchExpenses(): Promise<Expense[]> {
  const { data, error } = await getBrowserClient()
    .from("expenses")
    .select("*")
    .order("year").order("month").order("day", { nullsFirst: false });
  if (error) throw error;
  return (data as Array<{
    id: string; cat: string; description: string;
    amount: string | number; month: number; year: number;
    paid: boolean; day: number | null;
  }>).map(r => ({
    id: r.id,
    cat: r.cat as Expense["cat"],
    desc: r.description,
    amount: Number(r.amount),
    month: r.month,
    year: r.year,
    paid: r.paid,
    day: r.day ?? undefined,
  }));
}

export async function saveExp(e: Expense): Promise<void> {
  const owner_id = await ownerId();
  const { error } = await getBrowserClient()
    .from("expenses")
    .upsert({
      id: e.id,
      owner_id,
      cat: e.cat,
      description: e.desc,
      amount: e.amount,
      month: e.month,
      year: e.year,
      paid: e.paid,
      day: e.day ?? null,
    });
  if (error) throw error;
}

export async function deleteExp(id: string): Promise<void> {
  const { error } = await getBrowserClient()
    .from("expenses")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

export async function toggleExp(id: string, paid: boolean): Promise<void> {
  const { error } = await getBrowserClient()
    .from("expenses")
    .update({ paid })
    .eq("id", id);
  if (error) throw error;
}

// ── DEBTS ─────────────────────────────────────────────────────────────────────

type DebtRow = {
  id: string; title: string; total: string | number;
  month: number; year: number; paid: boolean;
  notes: string | null; paid_by: string | null;
  debt_splits: { member_id: string; pct: number }[];
};

export async function fetchDebts(): Promise<Debt[]> {
  const { data, error } = await getBrowserClient()
    .from("debts")
    .select("*, debt_splits(member_id, pct)")
    .order("year").order("month");
  if (error) throw error;
  return (data as DebtRow[]).map(r => ({
    id: r.id,
    title: r.title,
    total: Number(r.total),
    month: r.month,
    year: r.year,
    paid: r.paid,
    notes: r.notes ?? undefined,
    paidBy: r.paid_by ?? undefined,
    splits: r.debt_splits.map(s => ({ userId: s.member_id, pct: s.pct })),
  }));
}

export async function saveDbt(d: Debt): Promise<void> {
  const owner_id = await ownerId();
  const sb = getBrowserClient();

  const { error: dErr } = await sb.from("debts").upsert({
    id: d.id,
    owner_id,
    title: d.title,
    total: d.total,
    month: d.month,
    year: d.year,
    paid: d.paid,
    notes: d.notes ?? null,
    paid_by: d.paidBy ?? null,
  });
  if (dErr) throw dErr;

  const { error: delErr } = await sb.from("debt_splits").delete().eq("debt_id", d.id);
  if (delErr) throw delErr;

  if (d.splits.length > 0) {
    const { error: splErr } = await sb.from("debt_splits").insert(
      d.splits.map(s => ({ debt_id: d.id, member_id: s.userId, pct: s.pct }))
    );
    if (splErr) throw splErr;
  }
}

export async function deleteDbt(id: string): Promise<void> {
  const { error } = await getBrowserClient()
    .from("debts")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

export async function toggleDbt(id: string, paid: boolean): Promise<void> {
  const { error } = await getBrowserClient()
    .from("debts")
    .update({ paid })
    .eq("id", id);
  if (error) throw error;
}

// ── GROUPS ────────────────────────────────────────────────────────────────────

type GroupRow = {
  id: string; name: string; created_by: string;
  group_splits: { member_id: string; pct: number }[];
};

export async function fetchGroups(): Promise<Group[]> {
  const { data, error } = await getBrowserClient()
    .from("groups")
    .select("*, group_splits(member_id, pct)")
    .order("name");
  if (error) throw error;
  return (data as GroupRow[]).map(r => ({
    id: r.id,
    name: r.name,
    createdBy: r.created_by,
    splits: r.group_splits.map(s => ({ userId: s.member_id, pct: s.pct })),
  }));
}

export async function saveGrp(g: Group): Promise<void> {
  const { data: { user } } = await getBrowserClient().auth.getUser();
  if (!user) throw new Error("Não autenticado");
  const sb = getBrowserClient();

  const { error: gErr } = await sb.from("groups").upsert({
    id: g.id,
    owner_id: user.id,
    name: g.name,
    created_by: user.id,   // auth.uid como texto
  });
  if (gErr) throw gErr;

  const { error: delErr } = await sb.from("group_splits").delete().eq("group_id", g.id);
  if (delErr) throw delErr;

  if (g.splits.length > 0) {
    const { error: splErr } = await sb.from("group_splits").insert(
      g.splits.map(s => ({ group_id: g.id, member_id: s.userId, pct: s.pct }))
    );
    if (splErr) throw splErr;
  }
}

export async function deleteGrp(id: string): Promise<void> {
  const { error } = await getBrowserClient()
    .from("groups")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

// ── INVITES ───────────────────────────────────────────────────────────────────

function deriveFromEmail(email: string): { name: string; initials: string; color: string } {
  const COLORS = ["#1D9E75","#BA7517","#378ADD","#D85A30","#7F77DD","#D4537E","#639922","#A32D2D"];
  const local = email.split("@")[0].replace(/[._-]/g, " ");
  const name = local.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ").trim();
  const words = name.split(" ").filter(Boolean);
  const initials = words.length > 1
    ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
  const colorIdx = email.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length;
  return { name, initials, color: COLORS[colorIdx] };
}

export async function ensureOwnerMember(): Promise<User> {
  const { data: { user } } = await getBrowserClient().auth.getUser();
  if (!user?.email) throw new Error("Não autenticado");
  const sb = getBrowserClient();

  const { data: existing } = await sb
    .from("members")
    .select("id, name, initials, color")
    .eq("owner_id", user.id)
    .eq("invited_email", user.email)
    .maybeSingle();

  if (existing) return existing as User;

  const { name, initials, color } = deriveFromEmail(user.email);
  const memberId = uid();
  const { error } = await sb.from("members").insert({
    id: memberId, owner_id: user.id,
    name, initials, color, invited_email: user.email,
  });
  if (error) throw error;
  return { id: memberId, name, initials, color };
}

export async function sendGroupInviteWithMember(
  groupId: string,
  groupName: string,
  email: string,
  pct: number,
): Promise<string> {
  const { data: { user } } = await getBrowserClient().auth.getUser();
  if (!user) throw new Error("Não autenticado");

  const normalized = email.toLowerCase().trim();
  if (user.email?.toLowerCase() === normalized) throw new Error("Você não pode convidar a si mesmo.");

  const sb = getBrowserClient();

  // Reutiliza placeholder existente para o mesmo email
  const { data: existing } = await sb
    .from("members")
    .select("id")
    .eq("owner_id", user.id)
    .eq("invited_email", normalized)
    .maybeSingle();

  let memberId: string;
  if (existing) {
    memberId = existing.id;
  } else {
    const { name, initials, color } = deriveFromEmail(normalized);
    memberId = uid();
    const { error: mErr } = await sb.from("members").insert({
      id: memberId, owner_id: user.id,
      name, initials, color, invited_email: normalized,
    });
    if (mErr) throw mErr;
  }

  // Upsert split
  await sb.from("group_splits").upsert({ group_id: groupId, member_id: memberId, pct });

  // Cria convite (ignora se já houver um pendente)
  const { error: invErr } = await sb.from("group_invites").insert({
    id: uid(), group_id: groupId, group_name: groupName,
    invited_by: user.id, invited_email: normalized, member_id: memberId,
  });
  if (invErr && !invErr.message?.includes("duplicate") && invErr.code !== "23505") throw invErr;

  return memberId;
}

export async function fetchGroupInvites(groupId: string): Promise<GroupInvite[]> {
  const { data: { user } } = await getBrowserClient().auth.getUser();
  if (!user) return [];

  const { data, error } = await getBrowserClient()
    .from("group_invites")
    .select("id, group_id, group_name, invited_by, invited_email, status, created_at, responded_at, member_id")
    .eq("group_id", groupId)
    .eq("invited_by", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((r: {
    id: string; group_id: string; group_name: string;
    invited_by: string; invited_email: string; member_id: string | null;
    status: string; created_at: string; responded_at: string | null;
  }) => ({
    id: r.id, groupId: r.group_id, groupName: r.group_name,
    invitedBy: r.invited_by, invitedEmail: r.invited_email,
    memberId: r.member_id ?? undefined,
    status: r.status as GroupInvite["status"],
    createdAt: r.created_at, respondedAt: r.responded_at ?? undefined,
  }));
}

export async function fetchPendingInvites(): Promise<GroupInvite[]> {
  const { data: { user } } = await getBrowserClient().auth.getUser();
  if (!user) return [];

  const { data, error } = await getBrowserClient()
    .from("group_invites")
    .select("id, group_id, group_name, invited_by, invited_email, status, created_at, responded_at, member_id")
    .neq("invited_by", user.id)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((r: {
    id: string; group_id: string; group_name: string;
    invited_by: string; invited_email: string; member_id: string | null;
    status: string; created_at: string; responded_at: string | null;
  }) => ({
    id: r.id, groupId: r.group_id, groupName: r.group_name,
    invitedBy: r.invited_by, invitedEmail: r.invited_email,
    memberId: r.member_id ?? undefined,
    status: r.status as GroupInvite["status"],
    createdAt: r.created_at, respondedAt: r.responded_at ?? undefined,
  }));
}

export async function acceptInvite(invite: GroupInvite): Promise<void> {
  const { data: { user } } = await getBrowserClient().auth.getUser();
  if (!user) throw new Error("Não autenticado");
  const sb = getBrowserClient();

  const { error: memberErr } = await sb.from("group_members").upsert({
    group_id: invite.groupId, user_id: user.id,
  });
  if (memberErr) throw memberErr;

  const { error: invErr } = await sb
    .from("group_invites")
    .update({ status: "accepted", responded_at: new Date().toISOString() })
    .eq("id", invite.id);
  if (invErr) throw invErr;
}

export async function declineInvite(inviteId: string): Promise<void> {
  const { error } = await getBrowserClient()
    .from("group_invites")
    .update({ status: "declined", responded_at: new Date().toISOString() })
    .eq("id", inviteId);
  if (error) throw error;
}
