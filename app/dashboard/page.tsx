"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

 function DashboardContent () {
  const router = useRouter();
  const searchParams = useSearchParams();

 const rawAmount = searchParams.get("amount")?.trim() ?? "";
 const symbol = searchParams.get("symbol")?.trim() || "ETH";
 const parsedAmount = Number(rawAmount);
 const hasValidAmount = rawAmount !== "" && !Number.isNaN(parsedAmount);

 const formattedTradeAmount = hasValidAmount
 ? `${rawAmount} ${symbol}`
 : `0.00000000 ${symbol}`;

 const targetProfitValue = hasValidAmount ? (parsedAmount * 0.08) : 0.00000000;
 const formattedTargetProfit = hasValidAmount
  ? `${targetProfitValue.toFixed(18).replace(/\.?0+$/, "")} ${symbol}`
  : `0.00000000 ${symbol}`;

  return (
    <main className="min-h-screen bg-neutral-100 p-4 sm:p-8 text-neutral-900">
      <div className="mx-auto max-w-4xl">
        {/* Header above the border */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-amber-500">
              Dashboard Page
            </h1>
          </div>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
          >
            Stop Engine
          </button>
        </div>

        {/* Single golden-bordered white container */}
        <div className="rounded-xl border border-amber-400 bg-white p-5 sm:p-6 shadow-sm">
          {/* Top Summary Row */}
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                TOTAL PROFIT
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
                  +$9,643.45
                </span>
                
                
              </div>
              <p className="mt-1 text-sm font-medium text-neutral-700">
                Total Profit
              </p>
              <p className="mt-2 text-xs text-neutral-600">
                Commission: 5% (from profits only)
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-sm font-medium text-neutral-700">
                Robot is trading
              </p>
              <div className="mt-1.5 flex items-center gap-2 sm:justify-end">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                  ◆
                </span>
                <span className="text-lg font-bold tracking-tight text-neutral-900">
                  ETC/USDT
                </span>
                <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  BUY
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-neutral-600">
                on BYBIT API
              </p>
            </div>
          </div>

          {/* Next Trade Countdown */}
          <div className="mt-6">
            <p className="text-xs font-medium text-neutral-600">Next trade in</p>
            <p className="mt-0.5 text-xl font-bold text-neutral-900">01:08</p>
          </div>

          {/* Key Metrics Rows */}
          <div className="mt-6 space-y-3.5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-neutral-700">
                <span className="font-semibold text-emerald-600">$</span>
                <span>Trade Amount:</span>
              </span>
              <span className="font-bold text-neutral-900 text-right">
                {formattedTradeAmount}
              </span>
            </div>

           

            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-neutral-700">
                <span className="text-emerald-600">◎</span>
                <span>Trading Strategy:</span>
              </span>
              <span className="font-bold text-neutral-900">Scalping</span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-neutral-700">
                <span className="text-neutral-700">↗</span>
                <span>Target Profit:</span>
              </span>
              <span className="font-bold text-emerald-600 text-right">
                {formattedTargetProfit}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-neutral-700">
                <span className="text-red-500">!</span>
                <span>Risk Level:</span>
              </span>
              <span className="font-bold text-neutral-900">Low Risk</span>
            </div>
          </div>

          {/* Footer Status Row */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium text-neutral-800">
              Status: Running
            </span>
            <span className="text-xs font-medium text-neutral-700">
              ⏱ Bot runtime: 23h left
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-neutral-600">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
