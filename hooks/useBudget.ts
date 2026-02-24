"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { loadBudgetFromDB, saveBudgetToDB } from "@/lib/budget-actions";

export type TransactionType = "expense" | "income" | "daily-drop" | "setup";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  label: string;
  timestamp: number;
}

export interface BudgetState {
  monthlyBudget: number;
  balance: number;
  transactions: Transaction[];
  lastDropTimestamp: number | null;
}

const STORAGE_KEY = "budget_app_state";

function getDaysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

function getMidnight(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function loadFromLocalStorage(): BudgetState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as BudgetState) : null;
  } catch {
    return null;
  }
}

function saveToLocalStorage(state: BudgetState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const DEFAULT_STATE: BudgetState = {
  monthlyBudget: 0,
  balance: 0,
  transactions: [],
  lastDropTimestamp: null,
};

function applyDailyDrops(stored: BudgetState): BudgetState {
  const now = new Date();
  if (stored.monthlyBudget <= 0) return stored;

  const dailyAllowance = stored.monthlyBudget / getDaysInMonth(now);
  const lastDropDate = stored.lastDropTimestamp
    ? new Date(stored.lastDropTimestamp)
    : null;

  let checkDate = lastDropDate
    ? new Date(lastDropDate.getTime() + 24 * 60 * 60 * 1000)
    : getMidnight(now);

  const todayMidnight = getMidnight(now);
  const newTransactions: Transaction[] = [];

  while (checkDate <= todayMidnight) {
    if (!lastDropDate || !isSameDay(checkDate, lastDropDate)) {
      newTransactions.push({
        id: `drop-${checkDate.getTime()}`,
        type: "daily-drop",
        amount: dailyAllowance,
        label: `Daily Drop — ${checkDate.toLocaleDateString("en-PH", {
          month: "short",
          day: "numeric",
        })}`,
        timestamp: checkDate.getTime(),
      });
    }
    checkDate = new Date(checkDate.getTime() + 24 * 60 * 60 * 1000);
  }

  if (newTransactions.length === 0) return stored;

  const addedBalance = newTransactions.reduce((s, t) => s + t.amount, 0);
  return {
    ...stored,
    balance: stored.balance + addedBalance,
    transactions: [...stored.transactions, ...newTransactions],
    lastDropTimestamp: todayMidnight.getTime(),
  };
}

export function useBudget(isLoggedIn: boolean) {
  const [state, setState] = useState<BudgetState>(DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = useCallback(
    (next: BudgetState) => {
      setState(next);
      saveToLocalStorage(next);

      if (isLoggedIn) {
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(() => {
          saveBudgetToDB(next).catch(console.error);
        }, 800);
      }
    },
    [isLoggedIn]
  );

  useEffect(() => {
    async function hydrate() {
      let loaded: BudgetState | null = null;

      if (isLoggedIn) {
        loaded = await loadBudgetFromDB();
      }

      if (!loaded) {
        loaded = loadFromLocalStorage();
      }

      const withDrops = applyDailyDrops(loaded ?? DEFAULT_STATE);

      if (withDrops !== (loaded ?? DEFAULT_STATE)) {
        saveToLocalStorage(withDrops);
        if (isLoggedIn) {
          saveBudgetToDB(withDrops).catch(console.error);
        }
      }

      setState(withDrops);
      setIsLoaded(true);
    }

    hydrate();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  const setMonthlyBudget = useCallback(
    (amount: number) => {
      const now = new Date();
      const todayMidnight = getMidnight(now);
      const dailyAllowance = amount / getDaysInMonth(now);

      const setupTransaction: Transaction = {
        id: `setup-${Date.now()}`,
        type: "setup",
        amount: dailyAllowance,
        label: `Budget set — first daily drop (${now.toLocaleDateString("en-PH", {
          month: "short",
          day: "numeric",
        })})`,
        timestamp: Date.now(),
      };

      const next: BudgetState = {
        monthlyBudget: amount,
        balance: dailyAllowance,
        transactions: [setupTransaction],
        lastDropTimestamp: todayMidnight.getTime(),
      };
      persist(next);
    },
    [persist]
  );

  const addTransaction = useCallback(
    (type: "income" | "expense", amount: number, label: string) => {
      const delta = type === "income" ? amount : -amount;
      const tx: Transaction = {
        id: `tx-${Date.now()}`,
        type,
        amount,
        label: label.trim() || (type === "income" ? "Income" : "Expense"),
        timestamp: Date.now(),
      };
      const next: BudgetState = {
        ...state,
        balance: state.balance + delta,
        transactions: [...state.transactions, tx],
      };
      persist(next);
    },
    [state, persist]
  );

  const resetBudget = useCallback(() => {
    persist(DEFAULT_STATE);
  }, [persist]);

  const dailyAllowance =
    state.monthlyBudget > 0
      ? state.monthlyBudget / getDaysInMonth(new Date())
      : 0;

  const todayTransactions = state.transactions.filter((tx) =>
    isSameDay(new Date(tx.timestamp), new Date())
  );

  return {
    isLoaded,
    monthlyBudget: state.monthlyBudget,
    balance: state.balance,
    dailyAllowance,
    transactions: state.transactions,
    todayTransactions,
    setMonthlyBudget,
    addTransaction,
    resetBudget,
  };
}
