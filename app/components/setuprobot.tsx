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

      <button
        type="button"
        onClick={handleStartEngine}
        disabled={!isConnected || !tradeAmount}
        className={`w-full rounded-lg py-2 font-semibold text-white transition-colors ${
          isRunning
            ? "bg-orange-500 hover:bg-orange-600"
            : "bg-green-600 hover:bg-green-700"
        }`}
      >
        {isRunning ? "Engine Starting..." : "Start Engine"}
      </button>
    </div>
  );
}