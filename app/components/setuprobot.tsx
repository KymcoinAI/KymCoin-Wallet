"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount, useBalance } from "wagmi";
import { formatUnits } from "viem";

const RUNTIME_MS = 23 * 60 * 60 * 1000; // 23 hours in milliseconds

export default function SetupRobot() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const { data: balanceData, isLoading: isBalanceLoading } = useBalance({
    address,
    query: { enabled: Boolean(address) },
  });

  const [tradeAmount, setTradeAmount] = useState<string>("");
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Format the balance safely using viem's formatUnits
  useEffect(() => {
    if (balanceData && balanceData.value !== undefined && !tradeAmount) {
      const formatted = formatUnits(balanceData.value, balanceData.decimals);
      setTradeAmount(formatted);
    }
  }, [balanceData, tradeAmount]);

  useEffect(() => {
    if (!isRunning) return;
    
    const cleanAmount = tradeAmount.trim();
    const cleanSymbol = balanceData?.symbol ?? "ETH";
    const endsAt = Date.now() + RUNTIME_MS;

    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("kymcoin_trade_amount", cleanAmount);
      window.sessionStorage.setItem("kymcoin_trade_symbol", cleanSymbol);
      window.sessionStorage.setItem("kymcoin_trade_engine_ends_at", String(endsAt));
    }
    const timer = setTimeout(() => {
      const params = new URLSearchParams({
        amount: cleanAmount,
        symbol: cleanSymbol,
        endsAt: String(endsAt),
      });
      router.push(`/dashboard?${params.toString()}`);
    }, 2000);

    return () => clearTimeout(timer);
  }, [isRunning, router, tradeAmount, balanceData?.symbol]);

  const handleStartEngine = () => {
    if (!isConnected || !tradeAmount.trim()) return;
    setIsRunning((true) );
  };

  return (
    <div className="space-y-4 p-4 border border-gray-200 rounded-xl bg-white shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Wallet Balance</span>
        <span className="text-sm font-semibold">
          {!isConnected
            ? "Not connected"
            : isBalanceLoading
              ? "Loading..."
              : `${balanceData?.value !== undefined ? formatUnits(balanceData.value, balanceData.decimals) : "0"} ${balanceData?.symbol ?? ""}`}
        </span>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Trade Amount</label>
        <input
          type="text"
          value={tradeAmount}
          onChange={(e) => setTradeAmount(e.target.value)}
          placeholder="Enter trade amount"
          className="w-full rounded-lg border px-3 py-2 text-black"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Target Profit</label>
        <input
          type="text"
          value="8%"
          readOnly
          className="w-full rounded-lg border bg-gray-100 px-3 py-2 text-black cursor-not-allowed"
        />
      </div>

{isRunning ? (
        <p className="w-full py-2 text-center text-lg font-bold text-orange-600">
          Engine Starting...
        </p>
      ) : (
        <button
          type="button"
          onClick={handleStartEngine}
          disabled={!isConnected || !tradeAmount}
          className="w-full rounded-lg bg-green-600 py-2 font-semibold text-white transition-colors hover:bg-green-700 disabled:opacity-50"
        >
          Start Engine
        </button>
      )}
    </div>
  );
}

