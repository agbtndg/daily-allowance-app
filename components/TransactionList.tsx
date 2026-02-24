"use client";

import { Transaction } from "@/hooks/useBudget";
import { ArrowUpCircle, ArrowDownCircle, Sunrise, PlusCircle } from "lucide-react";

interface TransactionListProps {
  transactions: Transaction[];
}

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  }).format(amount);

const formatTime = (ts: number): string =>
  new Date(ts).toLocaleTimeString("en-PH", {
    hour: "2-digit",
    minute: "2-digit",
  });

export default function TransactionList({ transactions }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400 dark:text-gray-600">
        <p className="text-base">No transactions yet today.</p>
        <p className="text-sm mt-1">Use the buttons above to log an entry.</p>
      </div>
    );
  }

  // Show newest first
  const sorted = [...transactions].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <ul className="space-y-2">
      {sorted.map((tx) => {
        const isPositive = tx.type === "income" || tx.type === "daily-drop" || tx.type === "setup";

        let Icon = ArrowUpCircle;
        let iconClass = "text-emerald-500";
        let bgClass = "bg-emerald-50 dark:bg-emerald-950/50";

        if (tx.type === "expense") {
          Icon = ArrowDownCircle;
          iconClass = "text-rose-500";
          bgClass = "bg-rose-50 dark:bg-rose-950/50";
        } else if (tx.type === "daily-drop") {
          Icon = Sunrise;
          iconClass = "text-amber-500";
          bgClass = "bg-amber-50 dark:bg-amber-950/50";
        } else if (tx.type === "setup") {
          Icon = PlusCircle;
          iconClass = "text-indigo-500";
          bgClass = "bg-indigo-50 dark:bg-indigo-950/50";
        }

        return (
          <li key={tx.id} className="flex items-center gap-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-4">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${bgClass}`}>
              <Icon className={`w-5 h-5 ${iconClass}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 dark:text-gray-200 truncate text-sm">{tx.label}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">{formatTime(tx.timestamp)}</p>
            </div>
            <span
              className={`font-bold text-sm flex-shrink-0 ${
                isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {isPositive ? "+" : "-"}{formatCurrency(tx.amount)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
