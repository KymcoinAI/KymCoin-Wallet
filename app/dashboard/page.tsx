"use client";

import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm border border-gray-200">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Dashboard Page</h1>
            <p className="text-sm text-green-600 font-medium">● Engine Active (Target: 8%)</p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Stop Engine
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Trade Amount</p>
            <p className="mt-1 text-lg font-bold text-gray-900">Running</p>
          </div>
          <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Target Profit</p>
            <p className="mt-1 text-lg font-bold text-green-600">8.00%</p>
          </div>
          <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Status</p>
            <p className="mt-1 text-lg font-bold text-green-600">Scanning Pairs...</p>
          </div>

        </div>
      </div>
    </main>
  );
}