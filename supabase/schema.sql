-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor → New query)

-- Budget settings per user
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  monthly_budget numeric(12, 2) not null default 0,
  balance numeric(12, 2) not null default 0,
  last_drop_timestamp bigint,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id)
);

-- Transactions per user
create table if not exists public.transactions (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('expense','income','daily-drop','setup')),
  amount numeric(12, 2) not null,
  label text not null,
  timestamp bigint not null,
  created_at timestamptz default now()
);

-- Row-level security
alter table public.budgets enable row level security;
alter table public.transactions enable row level security;

-- Policies: users can only access their own rows
create policy "Users manage own budget"
  on public.budgets for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own transactions"
  on public.transactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Index for fast per-user transaction queries
create index if not exists transactions_user_id_timestamp_idx
  on public.transactions(user_id, timestamp desc);
