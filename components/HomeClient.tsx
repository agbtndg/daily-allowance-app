"use client";

import { useState } from "react";
import { Plus, Minus, Settings, TrendingUp, Calendar, Sun, Moon, LogIn } from "lucide-react";
import Link from "next/link";
import { useBudget } from "@/hooks/useBudget";
import { useTheme } from "@/components/ThemeProvider";
import BudgetSetup from "@/components/BudgetSetup";
import ActionModal from "@/components/ActionModal";
import TransactionList from "@/components/TransactionList";
import UserMenu from "@/components/UserMenu";

interface HomeClientProps {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
}

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  }).format(amount);

export default function HomeClient({ user }: HomeClientProps) {
  const {
    isLoaded,
    monthlyBudget,
    balance,
    dailyAllowance,
    todayTransactions,
    setMonthlyBudget,
    addTransaction,
    resetBudget,
  } = useBudget(!!user);

  const { theme, toggleTheme } = useTheme();
  const [modal, setModal] = useState<"income" | "expense" | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
        <p className="text-gray-400 dark:text-gray-500 text-base font-medium animate-pulse">
          Loading…
        </p>
      </div>
    );
  }

  if (monthlyBudget === 0) {
    return <BudgetSetup onSetBudget={setMonthlyBudget} />;
  }

  const today = new Date().toLocaleDateString("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const isLow = balance < dailyAllowance * 0.5;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-200">
      {/* ── Nav Bar ── */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 sticky top-0 z-20">
        <div className="max-w-md mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-indigo-600 dark:text-indigo-400 font-black text-xl">₱</span>
            <span className="font-bold text-gray-900 dark:text-white text-lg tracking-tight">
              Daily Allowance
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            {user ? (
              <UserMenu name={user.name} email={user.email} image={user.image} />
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline ml-1"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 py-6 space-y-4">
        {/* ── Balance Card ── */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4">
            Available to Spend
          </p>
          <div className="mb-1 flex items-center gap-3 flex-wrap">
            <span
              className={`text-5xl font-extrabold tracking-tight ${
                isLow ? "text-rose-500" : "text-gray-900 dark:text-white"
              }`}
            >
              {formatCurrency(balance)}
            </span>
            {isLow && (
              <span className="text-xs bg-rose-50 dark:bg-rose-950 text-rose-500 px-2.5 py-1 rounded-full font-semibold">
                Low balance
              </span>
            )}
          </div>
          <p className="text-sm text-gray-400 dark:text-gray-500 mb-5">{today}</p>
          <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="text-sm font-semibold">{formatCurrency(dailyAllowance)} / day</span>
          </div>
        </div>

        {/* ── Action Buttons ── */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setModal("expense")}
            className="flex items-center justify-center gap-2.5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 hover:border-rose-200 dark:hover:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-gray-700 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 rounded-2xl py-4 font-semibold transition-all shadow-sm active:scale-95"
          >
            <div className="w-7 h-7 bg-rose-100 dark:bg-rose-900/50 rounded-full flex items-center justify-center">
              <Minus className="w-4 h-4 text-rose-500" strokeWidth={2.5} />
            </div>
            Expense
          </button>
          <button
            onClick={() => setModal("income")}
            className="flex items-center justify-center gap-2.5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 hover:border-emerald-200 dark:hover:border-emerald-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-gray-700 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-2xl py-4 font-semibold transition-all shadow-sm active:scale-95"
          >
            <div className="w-7 h-7 bg-emerald-100 dark:bg-emerald-900/50 rounded-full flex items-center justify-center">
              <Plus className="w-4 h-4 text-emerald-500" strokeWidth={2.5} />
            </div>
            Income
          </button>
        </div>

        {/* ── Stats Card ── */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-gray-400 dark:text-gray-500" />
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
              This Month
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">Monthly Budget</p>
              <p className="text-base font-bold text-gray-900 dark:text-white">
                {formatCurrency(monthlyBudget)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">Daily Drop</p>
              <p className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                {formatCurrency(dailyAllowance)}
              </p>
            </div>
          </div>
        </div>

        {/* ── Today's Activity ── */}
        <div>
          <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3">
            Today&apos;s Activity
          </h2>
          <TransactionList transactions={todayTransactions} />
        </div>
      </main>

      {/* ── Modals ── */}
      {modal && (
        <ActionModal
          type={modal}
          onConfirm={(amount, label) => addTransaction(modal, amount, label)}
          onClose={() => setModal(null)}
        />
      )}

      {/* ── Reset Confirm ── */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-6">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-gray-100 dark:border-gray-800">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Reset Budget?</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              This will clear all data and let you set a new monthly budget.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-3 rounded-2xl border-2 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetBudget();
                  setShowResetConfirm(false);
                }}
                className="flex-1 py-3 rounded-2xl bg-rose-500 text-white font-semibold hover:bg-rose-600 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
