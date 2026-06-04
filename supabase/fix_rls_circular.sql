-- Fix: referência circular entre groups e group_members causava recursão infinita
-- groups SELECT checava group_members, group_members SELECT checava groups de volta.

drop policy if exists "owner_manage_members" on group_members;
drop policy if exists "self_insert_if_invited" on group_members;
drop policy if exists "self_view" on group_members;

-- Membro vê só os próprios registros (sem referência a groups = sem loop)
create policy "member_select" on group_members for select
  using (auth.uid() = user_id);

-- Membro se adiciona apenas se houver convite pendente para seu email
create policy "member_insert" on group_members for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from group_invites gi
      where gi.group_id = group_members.group_id
        and gi.invited_email = auth.email()
        and gi.status = 'pending'
    )
  );

-- Membro pode sair do grupo
create policy "member_delete" on group_members for delete
  using (auth.uid() = user_id);
