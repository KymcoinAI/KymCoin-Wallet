"use client";

import { useEffect, useState } from "react";
import { useAccount, useBalance } from "wagmi";
import { formatUnits } from "viem";

export default function SetupRobot() {
  const { address, isConnected } = useAccount();
  const { data: balanceData, isLoading: isBalanceLoading } = useBalance({
    address,
    query: { enabled: Boolean(address) },
  });

  const [tradeAmount, setTradeAmount] = useState<string>("");
  const [targetProfit, setTargetProfit] = useState<string>("8%");
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Format the balance safely using viem's formatUnits
  useEffect(() => {
    if (balanceData && balanceData.value !== undefined && !tradeAmount) {
      const formatted = formatUnits(balanceData.value, balanceData.decimals);
      setTradeAmount(formatted);
    }
  }, [balanceData, tradeAmount]);

  const handleStartEngine = () => {
    if (!isConnected) return;
    setIsRunning((prev) => !prev);
  };

  return (
    <div className="space-y-4 rounded-xl border p-4 bg-white shadow-md">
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
          value={targetProfit}
          onChange={(e) => setTargetProfit(e.target.value)}
          placeholder="e.g. 8%"
          className="w-full rounded-lg border px-3 py-2 text-black"
        />
      </div>

      <button
        type="button"
        onClick={handleStartEngine}
        disabled={!isConnected || !tradeAmount}
        className="w-full rounded-lg bg-green-600 px-4 py-2 text-white font-bold disabled:opacity-50 transition-colors"
      >
        {isRunning ? "Stop Engine" : "Start Engine"}
      </button>
    </div>
  );
}