"use client";

import { useState } from "react";
import { Plus, Minus, X, Check } from "lucide-react";

interface ActionModalProps {
  type: "income" | "expense";
  onConfirm: (amount: number, label: string) => void;
  onClose: () => void;
}

export default function ActionModal({ type, onConfirm, onClose }: ActionModalProps) {
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("");

  const isIncome = type === "income";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!parsed || parsed <= 0) return;
    onConfirm(parsed, label);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 rounded-t-3xl p-6 pb-10 shadow-xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isIncome ? "bg-emerald-100 dark:bg-emerald-950" : "bg-rose-100 dark:bg-rose-950"
              }`}
            >
              {isIncome ? (
                <Plus className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Minus className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              )}
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {isIncome ? "Add Income" : "Log Expense"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Amount (₱)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg font-semibold">
                ₱
              </span>
              <input
                autoFocus
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-4 text-2xl font-bold border-2 border-gray-200 dark:border-gray-700 bg-transparent text-gray-900 dark:text-white rounded-2xl focus:outline-none focus:border-indigo-400 dark:focus:border-indigo-500 transition-colors"
                required
              />
            </div>
          </div>

          {/* Label */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Label <span className="text-gray-400 dark:text-gray-500">(optional)</span>
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={isIncome ? "e.g. Gift, Bonus…" : "e.g. Jeep fare, Lunch…"}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 bg-transparent text-gray-900 dark:text-white rounded-2xl focus:outline-none focus:border-indigo-400 dark:focus:border-indigo-500 transition-colors placeholder:text-gray-300 dark:placeholder:text-gray-600"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className={`w-full py-4 rounded-2xl text-white font-bold text-lg flex items-center justify-center gap-2 transition-all active:scale-95 ${
              isIncome
                ? "bg-emerald-500 hover:bg-emerald-600"
                : "bg-rose-500 hover:bg-rose-600"
            }`}
          >
            <Check className="w-5 h-5" />
            {isIncome ? "Add to Balance" : "Deduct from Balance"}
          </button>
        </form>
      </div>
    </div>
  );
}
