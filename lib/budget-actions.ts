"use server";

import { createClient } from "@/lib/supabase/server";
import { auth } from "@/auth";
import type { BudgetState } from "@/hooks/useBudget";

async function getUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function loadBudgetFromDB(): Promise<BudgetState | null> {
  const userId = await getUserId();
  if (!userId) return null;

  const supabase = await createClient();

  const [{ data: budget }, { data: transactions }] = await Promise.all([
    supabase
      .from("budgets")
      .select("monthly_budget, balance, last_drop_timestamp")
      .eq("user_id", userId)
      .single(),
    supabase
      .from("transactions")
      .select("id, type, amount, label, timestamp")
      .eq("user_id", userId)
      .order("timestamp", { ascending: true }),
  ]);

  if (!budget) return null;

  return {
    monthlyBudget: Number(budget.monthly_budget),
    balance: Number(budget.balance),
    lastDropTimestamp: budget.last_drop_timestamp ?? null,
    transactions: (transactions ?? []).map((t) => ({
      id: t.id,
      type: t.type as BudgetState["transactions"][number]["type"],
      amount: Number(t.amount),
      label: t.label,
      timestamp: t.timestamp,
    })),
  };
}

export async function saveBudgetToDB(state: BudgetState): Promise<void> {
  const userId = await getUserId();
  if (!userId) return;

  const supabase = await createClient();

  // Upsert budget row
  await supabase.from("budgets").upsert(
    {
      user_id: userId,
      monthly_budget: state.monthlyBudget,
      balance: state.balance,
      last_drop_timestamp: state.lastDropTimestamp,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  // Upsert all transactions (idempotent via primary key)
  if (state.transactions.length > 0) {
    await supabase.from("transactions").upsert(
      state.transactions.map((tx) => ({
        id: tx.id,
        user_id: userId,
        type: tx.type,
        amount: tx.amount,
        label: tx.label,
        timestamp: tx.timestamp,
      })),
      { onConflict: "id" }
    );
  }
}
