// app/admin/commission/page.tsx
"use client";

import { useState } from "react";
import DashboardLayout from "@/components/dashboard-layout";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DollarSign, Percent, TrendingUp, Filter } from "lucide-react";

export default function AdminCommissionPage() {
  const [from, setFrom] = useState("");
  const [to,   setTo]   = useState("");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["commission", from, to],
    queryFn: () => adminApi.commission(from || undefined, to || undefined),
  });

  return (
    <DashboardLayout requiredRole="ADMIN">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Commission Report</h1>
        <p className="text-slate-500 text-sm mt-1">Platform earnings at 10% per ride</p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 p-4 bg-white border border-slate-100 rounded-xl shadow-sm">
        <Filter className="w-4 h-4 text-slate-400" />
        <span className="text-sm text-slate-600">Filter by date:</span>
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
          className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
        <span className="text-slate-400 text-sm">→</span>
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)}
          className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
        {(from || to) && (
          <button onClick={() => { setFrom(""); setTo(""); }} className="text-xs text-slate-400 hover:text-slate-600">
            Clear
          </button>
        )}
      </div>

      {/* Summary cards */}
      {data?.summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-slate-400 uppercase tracking-wide">Rides</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{data.summary.rideCount}</p>
          </div>
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-slate-400 uppercase tracking-wide">Gross Fare</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{formatCurrency(data.summary.totalFare)}</p>
          </div>
          <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-orange-400 uppercase tracking-wide flex items-center gap-1">
              <Percent className="w-3 h-3" /> Commission (10%)
            </p>
            <p className="text-2xl font-bold text-orange-600 mt-1">{formatCurrency(data.summary.totalCommission)}</p>
          </div>
          <div className="bg-green-50 border border-green-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-green-400 uppercase tracking-wide">Net to Companies</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(data.summary.totalNet)}</p>
          </div>
        </div>
      )}

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2">
          {Array(6).fill(0).map((_, i) => <div key={i} className="bg-white border border-slate-100 rounded-xl h-12 animate-pulse" />)}
        </div>
      ) : data?.rides?.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No rides found for this period.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Date</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Driver</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Company</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Fare</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Commission</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Net</th>
              </tr>
            </thead>
            <tbody>
              {data?.rides?.map((ride: any) => (
                <tr key={ride.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-3 px-4 text-slate-500 text-xs">{formatDate(ride.endedAt ?? ride.createdAt)}</td>
                  <td className="py-3 px-4 text-slate-700">{ride.driver?.user?.name}</td>
                  <td className="py-3 px-4 text-slate-500">{ride.company?.name}</td>
                  <td className="py-3 px-4 text-right text-slate-700">{formatCurrency(ride.fare)}</td>
                  <td className="py-3 px-4 text-right text-orange-500 font-medium">{formatCurrency(ride.commission)}</td>
                  <td className="py-3 px-4 text-right text-green-600 font-medium">{formatCurrency(ride.netAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
