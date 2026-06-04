-- ============================================================
-- Margem — Migração: Convites para grupos partilhados
-- Execute este arquivo no SQL Editor do Supabase.
-- ============================================================

-- Convites para grupos partilhados
create table if not exists group_invites (
  id            text primary key,
  group_id      text references groups on delete cascade not null,
  group_name    text not null,
  invited_by    uuid references auth.users not null,
  invited_email text not null,
  status        text not null default 'pending'
                check (status in ('pending', 'accepted', 'declined')),
  created_at    timestamptz not null default now(),
  responded_at  timestamptz
);

alter table group_invites enable row level security;

-- Índice único: impede duplicar convite pendente para o mesmo email no mesmo grupo
create unique index if not exists group_invites_pending_unique
  on group_invites (group_id, invited_email)
  where status = 'pending';

-- Quem convida pode inserir, ver e deletar seus convites enviados
create policy "inviter_insert" on group_invites for insert
  with check (auth.uid() = invited_by);

create policy "inviter_select" on group_invites for select
  using (auth.uid() = invited_by);

create policy "inviter_delete" on group_invites for delete
  using (auth.uid() = invited_by);

-- O convidado pode ver convites para seu email
create policy "invited_view" on group_invites for select
  using (invited_email = auth.email());

-- O convidado pode atualizar o status (aceitar/recusar) apenas convites pendentes para seu email
create policy "invited_respond" on group_invites for update
  using  (invited_email = auth.email() and status = 'pending')
  with check (invited_email = auth.email() and status in ('accepted', 'declined'));

-- ─────────────────────────────────────────────────────────────────────────────

-- Membros reais de grupos (auth.users que aceitaram convite)
create table if not exists group_members (
  group_id  text references groups on delete cascade,
  user_id   uuid references auth.users on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

alter table group_members enable row level security;

-- Owner do grupo pode ver e gerenciar todos os membros
create policy "owner_manage_members" on group_members for all
  using  (exists (select 1 from groups where id = group_id and owner_id = auth.uid()))
  with check (exists (select 1 from groups where id = group_id and owner_id = auth.uid()));

-- O próprio usuário pode se inserir (ao aceitar convite) — desde que exista convite pendente
create policy "self_insert_if_invited" on group_members for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from group_invites gi
      where gi.group_id = group_id
      and gi.invited_email = auth.email()
      and gi.status = 'pending'
    )
  );

-- Membro pode ver sua própria participação
create policy "self_view" on group_members for select
  using (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- Atualizar RLS de groups: membros convidados também podem ler

drop policy if exists "owner_only" on groups;

create policy "owner_insert" on groups for insert
  with check (auth.uid() = owner_id);

create policy "owner_update" on groups for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "owner_delete" on groups for delete
  using (auth.uid() = owner_id);

create policy "owner_or_member_read" on groups for select
  using (
    auth.uid() = owner_id
    or exists (
      select 1 from group_members gm
      where gm.group_id = id and gm.user_id = auth.uid()
    )
  );

-- ─────────────────────────────────────────────────────────────────────────────
-- Atualizar RLS de group_splits: membros convidados também podem ler

drop policy if exists "owner_only" on group_splits;

create policy "owner_insert_splits" on group_splits for insert
  with check (
    exists (select 1 from groups where id = group_id and owner_id = auth.uid())
  );

create policy "owner_update_splits" on group_splits for update
  using (
    exists (select 1 from groups where id = group_id and owner_id = auth.uid())
  );

create policy "owner_delete_splits" on group_splits for delete
  using (
    exists (select 1 from groups where id = group_id and owner_id = auth.uid())
  );

create policy "owner_or_member_read_splits" on group_splits for select
  using (
    exists (
      select 1 from groups g
      where g.id = group_id
      and (
        g.owner_id = auth.uid()
        or exists (
          select 1 from group_members gm
          where gm.group_id = g.id and gm.user_id = auth.uid()
        )
      )
    )
  );
