// app/admin/page.tsx
"use client";

import DashboardLayout from "@/components/dashboard-layout";
import { StatCard } from "@/components/stat-card";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Users, Building2, Car, DollarSign, TrendingUp, Percent } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: adminApi.dashboard,
  });

  const { data: commissionData } = useQuery({
    queryKey: ["admin-commission"],
    queryFn: () => adminApi.commission(),
  });

  // Build chart data from recent rides
  const chartData = commissionData?.rides
    ? Object.entries(
        commissionData.rides.slice(0, 30).reduce((acc: Record<string, number>, ride: any) => {
          const date = new Date(ride.endedAt ?? ride.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
          acc[date] = (acc[date] ?? 0) + Number(ride.fare);
          return acc;
        }, {})
      )
        .map(([date, total]) => ({ date, total }))
        .reverse()
    : [];

  return (
    <DashboardLayout requiredRole="ADMIN">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">System overview and commission summary</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-white border border-slate-100 rounded-xl p-5 h-24 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <StatCard label="Total Users"    value={data?.users ?? 0}     icon={Users}    iconBg="bg-blue-50"   iconColor="text-blue-600" />
          <StatCard label="Companies"      value={data?.companies ?? 0} icon={Building2} iconBg="bg-teal-50"  iconColor="text-teal-600" />
          <StatCard label="Cars"           value={data?.cars ?? 0}      icon={Car}       iconBg="bg-yellow-50" iconColor="text-yellow-600" />
          <StatCard label="Total Rides"    value={data?.rideCount ?? 0} icon={TrendingUp} iconBg="bg-purple-50" iconColor="text-purple-600" />
          <StatCard label="Total Revenue"  value={formatCurrency(data?.totalFare ?? 0)} icon={DollarSign} iconBg="bg-green-50" iconColor="text-green-600" />
          <StatCard label="Commission (10%)" value={formatCurrency(data?.totalCommission ?? 0)} icon={Percent} iconBg="bg-orange-50" iconColor="text-orange-600" />
        </div>
      )}

      {/* Commission chart */}
      {chartData.length > 0 && (
        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm mb-8">
          <h2 className="text-base font-semibold text-slate-700 mb-4">Recent Revenue (last 30 rides)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="total" fill="#fbbf24" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Commission breakdown table */}
      {commissionData?.rides?.length > 0 && (
        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-700 mb-4">Recent Rides & Commission</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-2 px-3 text-slate-500 font-medium">Driver</th>
                  <th className="text-left py-2 px-3 text-slate-500 font-medium">Company</th>
                  <th className="text-right py-2 px-3 text-slate-500 font-medium">Fare</th>
                  <th className="text-right py-2 px-3 text-slate-500 font-medium">Commission</th>
                  <th className="text-right py-2 px-3 text-slate-500 font-medium">Net</th>
                </tr>
              </thead>
              <tbody>
                {commissionData.rides.slice(0, 10).map((ride: any) => (
                  <tr key={ride.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-slate-700">{ride.driver?.user?.name}</td>
                    <td className="py-2.5 px-3 text-slate-500">{ride.company?.name}</td>
                    <td className="py-2.5 px-3 text-right text-slate-700">{formatCurrency(ride.fare)}</td>
                    <td className="py-2.5 px-3 text-right text-orange-500">{formatCurrency(ride.commission)}</td>
                    <td className="py-2.5 px-3 text-right text-green-600 font-medium">{formatCurrency(ride.netAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
