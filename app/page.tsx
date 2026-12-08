"use client";

import { AppKitButton, AppKitNetworkButton, useAppKitAccount } from "@reown/appkit/react";
import { useAccount, useBalance } from "wagmi";
import { formatUnits } from "viem";
import SetupRobot from "./components/setuprobot";

export default function Home() {
  const { address, isConnected, caipAddress } = useAppKitAccount();

  const { address: evmAddress, chainId: evmChainId, isConnected: isEvmConnected } = useAccount();
  const isEvm = caipAddress?.startsWith("eip155:");

  const { data: balance, isLoading, isError } = useBalance({
    address: evmAddress,
    chainId: evmChainId,
    query: { enabled: Boolean(isEvmConnected && isEvm) },
  });

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <h1 className="text-3xl font-bold text-amber-500 mb-6">KymCoin Wallet</h1>

      <div className="flex flex-wrap items-center justify-center gap-3 bg-amber-800 p-3 rounded-2xl shadow-md">
        <AppKitButton />
        <AppKitNetworkButton />
      </div>

      {isConnected && address && (
        <div className="mt-6 w-full max-w-md space-y-6">
          <div className="p-5 border border-amber-200 rounded-xl bg-white shadow-sm text-center">
            <p className="text-sm text-gray-600 break-all mb-2">
              {address}
            </p>
            {isEvm && (
              <p className="text-sm font-semibold text-gray-800">
                {isLoading
                  ? "Loading balance..."
                  : isError
                    ? "Error loading balance"
                    : `${balance?.value !== undefined ? formatUnits(balance.value, balance.decimals) : "0"} ${balance?.symbol ?? ""}`}
              </p>
            )}
          </div>

          <SetupRobot />
        </div>
      )}
    </div>
  );
}