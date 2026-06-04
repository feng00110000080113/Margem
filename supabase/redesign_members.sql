-- ============================================================
-- Margem — Redesign: membros via convite
-- Execute no SQL Editor do Supabase.
-- ============================================================

-- 1. Adicionar invited_email à tabela members (para lookup por email)
alter table members add column if not exists invited_email text;
create index if not exists members_owner_email_idx on members(owner_id, invited_email);

-- 2. Adicionar member_id ao group_invites (link para o membro placeholder)
alter table group_invites add column if not exists member_id text references members;

-- 3. Remover FK de groups.created_by (vai passar a guardar auth.uid como text)
alter table groups drop constraint if exists groups_created_by_fkey;
alter table groups alter column created_by drop not null;

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. Atualizar RLS de members: membros de grupos partilhados também podem ler

drop policy if exists "owner_only" on members;

create policy "owner_insert" on members for insert
  with check (auth.uid() = owner_id);

create policy "owner_update" on members for update
  using (auth.uid() = owner_id);

create policy "owner_delete" on members for delete
  using (auth.uid() = owner_id);

-- Leitura: dono OU membro de grupo que contém este member nos splits
create policy "owner_or_group_read" on members for select
  using (
    auth.uid() = owner_id
    or exists (
      select 1 from group_splits gs
      join group_members gm on gm.group_id = gs.group_id
      where gs.member_id = id and gm.user_id = auth.uid()
    )
  );
