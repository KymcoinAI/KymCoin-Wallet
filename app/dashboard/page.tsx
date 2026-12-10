"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const TWENTY_THREE_HOURS_MS = 23 * 60 * 60 * 1000;
const TRADE_CYCLE_SECONDS = 90;

function formatRuntime(ms: number): string {
  if (ms <= 0) {
    return "0h left";
  }

  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours === 0 && minutes === 0) {
    return `${seconds}s left`;
  }

  const pad = (n: number) => String(n).padStart(2, "0");
  return `${hours}h ${pad(minutes)}m ${pad(seconds)}s left`;
}

function formatTradeCountdown(secondsLeft: number): string {
  const clamped = Math.max(0, secondsLeft);
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawAmount = searchParams.get("amount")?.trim() ?? "";
  const symbol = searchParams.get("symbol")?.trim() || "ETH";
  const parsedAmount = Number(rawAmount);
  const hasValidAmount = rawAmount !== "" && !Number.isNaN(parsedAmount);

  const activePair = useMemo(() => {
    const paramPair = searchParams.get("pair")?.trim();
    if (paramPair) {
      return paramPair;
    }

    return "XAU/USD"; 
  }, [searchParams]);

  const formattedTradeAmount = hasValidAmount
    ? `${rawAmount} ${symbol}`
    : `0.00000000 ${symbol}`;

  const targetProfitValue = hasValidAmount ? parsedAmount * 0.08 : 0;
  const formattedTargetProfit = hasValidAmount
    ? `${targetProfitValue.toFixed(18).replace(/\.?0+$/, "")} ${symbol}`
    : `0.00000000 ${symbol}`;

  const endsAt = useMemo(() => {
    const paramEndsAt = Number(searchParams.get("endsAt"));
    if (!Number.isNaN(paramEndsAt) && paramEndsAt > 0) {
      return paramEndsAt;
    }

    if (typeof window !== "undefined") {
      const storedEndsAt = Number(
        window.sessionStorage.getItem("kymcoin_engine_ends_at")
      );
      if (!Number.isNaN(storedEndsAt) && storedEndsAt > 0) {
        return storedEndsAt;
      }

      const fallbackEndsAt = Date.now() + TWENTY_THREE_HOURS_MS;
      window.sessionStorage.setItem(
        "kymcoin_engine_ends_at",
        String(fallbackEndsAt)
      );
      return fallbackEndsAt;
    }

    return Date.now() + TWENTY_THREE_HOURS_MS;
  }, [searchParams]);

  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, endsAt - Date.now())
  );
  const [isEngineStopped, setIsEngineStopped] = useState<boolean>(false);
  const [nextTradeSeconds, setNextTradeSeconds] = useState<number>(TRADE_CYCLE_SECONDS);
  const [cyclesCompleted, setCyclesCompleted] = useState<number>(0);

  const stopEngine = useCallback(() => {
    setIsEngineStopped(true);
    setRemainingMs(0);
    setNextTradeSeconds(0);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("kymcoin_engine_ends_at");
    }
    router.push("/");
  }, [router]);

  useEffect(() => {
    if (isEngineStopped) return;

    const updateTick = () => {
      const nextRemaining = Math.max(0, endsAt - Date.now());
      setRemainingMs(nextRemaining);

      if (nextRemaining <= 0) {
        setIsEngineStopped(true);
        if (typeof window !== "undefined") {
          window.sessionStorage.removeItem("kymcoin_engine_ends_at");
        }
      }
    };

    updateTick();
    const interval = setInterval(updateTick, 1000);
    return () => clearInterval(interval);
  }, [endsAt, isEngineStopped]);

const isActive = !isEngineStopped && remainingMs > 0;

useEffect(() => {
    if (!isActive) return;

    const tradeInterval = setInterval(() => {
      setNextTradeSeconds((prev) => {
        if (prev <= 1) {
          setCyclesCompleted((c) => c + 1);
          return TRADE_CYCLE_SECONDS;
        }
        return prev - 1;
      }
         
      );
    }, 1000);

    return () => clearInterval(tradeInterval);
  }, [isActive]);

  useEffect(() => {
    if (!isEngineStopped || remainingMs > 0) return;
    const exitTimer = setTimeout(() => {
      router.push("/");
    }, 1500);
    return () => clearTimeout(exitTimer);
  }, [isEngineStopped, remainingMs, router]);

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
            onClick={stopEngine}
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
                {isActive ? "Robot is trading" : "Robot stopped"}
              </p>
              <div className="mt-1.5 flex items-center gap-2 sm:justify-end">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">
                  AU
                </span>
                <span className="text-lg font-bold tracking-tight text-neutral-900">
                  {activePair}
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
            <p className="mt-0.5 text-xl font-bold text-neutral-900">
              {isActive ? formatTradeCountdown(nextTradeSeconds) : "--:--"}
            </p>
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
           </div>

          {/* Footer Status Row */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium text-neutral-800">
              Status: {isActive ? "Running" : "Stopped"}
            </span>
            <span className="text-xs font-medium text-neutral-700">
              Bot runtime: {formatRuntime(remainingMs)}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-neutral-600">Loading dashboard...</div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
