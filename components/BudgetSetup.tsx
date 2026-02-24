"use client";

import { useState } from "react";
import { Wallet, Sun, Moon } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

interface BudgetSetupProps {
  onSetBudget: (amount: number) => void;
}

export default function BudgetSetup({ onSetBudget }: BudgetSetupProps) {
  const [value, setValue] = useState("");
  const { theme, toggleTheme } = useTheme();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(value);
    if (!parsed || parsed <= 0) return;
    onSetBudget(parsed);
  };

  const quickAmounts = [5000, 8000, 10000, 15000, 20000];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col transition-colors duration-200">
      {/* Top bar */}
      <header className="flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-indigo-600 dark:text-indigo-400 font-black text-xl">₱</span>
          <span className="font-bold text-gray-900 dark:text-white text-lg tracking-tight">Daily Allowance</span>
        </div>
        <button
          onClick={toggleTheme}
          className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Toggle dark mode"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-800">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950 rounded-2xl flex items-center justify-center">
              <Wallet className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-2xl font-extrabold text-center text-gray-900 dark:text-white mb-1">
            Set Monthly Budget
          </h1>
          <p className="text-sm text-center text-gray-500 dark:text-gray-400 mb-6">
            We&apos;ll calculate your daily allowance automatically.
          </p>

          {/* Quick picks */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {quickAmounts.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setValue(String(amt))}
                className={`py-2 rounded-xl text-sm font-semibold border-2 transition-colors ${
                  value === String(amt)
                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400"
                    : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-indigo-300 dark:hover:border-indigo-700"
                }`}
              >
                ₱{(amt / 1000).toFixed(0)}k
              </button>
            ))}
          </div>

          {/* Custom input */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl font-bold">
                ₱
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="1"
                step="0.01"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Custom amount"
                className="w-full pl-10 pr-4 py-4 text-2xl font-bold border-2 border-gray-200 dark:border-gray-700 bg-transparent text-gray-900 dark:text-white rounded-2xl focus:outline-none focus:border-indigo-400 dark:focus:border-indigo-500 transition-colors placeholder:text-gray-300 dark:placeholder:text-gray-600"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg rounded-2xl transition-all active:scale-95"
            >
              Start Budgeting →
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
