-- ============================================================
-- Margem — Schema Supabase
-- Execute este arquivo no SQL Editor do seu projeto Supabase.
-- ============================================================

-- Members (participantes da casa — não confundir com auth.users)
create table if not exists members (
  id          text primary key,
  owner_id    uuid references auth.users not null,
  name        text not null,
  initials    text not null,
  color       text not null
);
alter table members enable row level security;
create policy "owner_only" on members for all
  using  (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Groups (grupos de divisão de dívidas)
create table if not exists groups (
  id          text primary key,
  owner_id    uuid references auth.users not null,
  name        text not null,
  created_by  text not null references members
);
alter table groups enable row level security;
create policy "owner_only" on groups for all
  using  (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Group splits
create table if not exists group_splits (
  group_id    text references groups  on delete cascade,
  member_id   text references members on delete cascade,
  pct         integer not null,
  primary key (group_id, member_id)
);
alter table group_splits enable row level security;
create policy "owner_only" on group_splits for all
  using (
    exists (select 1 from groups where id = group_id and owner_id = auth.uid())
  )
  with check (
    exists (select 1 from groups where id = group_id and owner_id = auth.uid())
  );

-- Expenses
create table if not exists expenses (
  id          text primary key,
  owner_id    uuid references auth.users not null,
  cat         text not null,
  description text not null,
  amount      numeric(12, 2) not null,
  month       integer not null check (month between 0 and 11),
  year        integer not null,
  paid        boolean not null default false,
  day         integer
);
alter table expenses enable row level security;
create policy "owner_only" on expenses for all
  using  (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Debts
create table if not exists debts (
  id          text primary key,
  owner_id    uuid references auth.users not null,
  title       text not null,
  total       numeric(12, 2) not null,
  month       integer not null check (month between 0 and 11),
  year        integer not null,
  paid        boolean not null default false,
  notes       text,
  paid_by     text references members
);
alter table debts enable row level security;
create policy "owner_only" on debts for all
  using  (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Debt splits
create table if not exists debt_splits (
  debt_id     text references debts   on delete cascade,
  member_id   text references members on delete cascade,
  pct         integer not null,
  primary key (debt_id, member_id)
);
alter table debt_splits enable row level security;
create policy "owner_only" on debt_splits for all
  using (
    exists (select 1 from debts where id = debt_id and owner_id = auth.uid())
  )
  with check (
    exists (select 1 from debts where id = debt_id and owner_id = auth.uid())
  );
