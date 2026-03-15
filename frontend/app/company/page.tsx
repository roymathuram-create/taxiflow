// app/company/page.tsx
"use client";

import DashboardLayout from "@/components/dashboard-layout";
import { StatCard } from "@/components/stat-card";
import { useQuery } from "@tanstack/react-query";
import { companyApi } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Car, Users, DollarSign, TrendingUp } from "lucide-react";
import Link from "next/link";

export default function CompanyDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["company-dashboard"],
    queryFn: companyApi.dashboard,
  });

  return (
    <DashboardLayout requiredRole="COMPANY">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">{data?.company?.name ?? "Company Dashboard"}</h1>
        <p className="text-slate-500 text-sm mt-1">Fleet and earnings overview</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          {Array(4).fill(0).map((_, i) => <div key={i} className="bg-white border border-slate-100 rounded-xl p-5 h-24 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Cars"         value={data?.company?._count?.cars ?? 0}    icon={Car}       iconBg="bg-yellow-50" iconColor="text-yellow-600" />
          <StatCard label="Drivers"      value={data?.company?._count?.drivers ?? 0} icon={Users}     iconBg="bg-blue-50"   iconColor="text-blue-600" />
          <StatCard label="Total Rides"  value={data?.rideCount ?? 0}                icon={TrendingUp} iconBg="bg-purple-50" iconColor="text-purple-600" />
          <StatCard label="Net Earnings" value={formatCurrency(data?.totalNet ?? 0)} icon={DollarSign} iconBg="bg-green-50"  iconColor="text-green-600" />
        </div>
      )}

      {/* Commission summary */}
      {data && (
        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm mb-6">
          <h2 className="text-base font-semibold text-slate-700 mb-4">Earnings Breakdown</h2>
          <div className="grid grid-cols-3 gap-6">
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide">Gross Revenue</p>
              <p className="text-xl font-bold text-slate-800 mt-1">{formatCurrency(data.totalFare ?? 0)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide">Commission (10%)</p>
              <p className="text-xl font-bold text-orange-500 mt-1">{formatCurrency(data.totalCommission ?? 0)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide">Net Payout</p>
              <p className="text-xl font-bold text-green-600 mt-1">{formatCurrency(data.totalNet ?? 0)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-4">
        <Link href="/company/cars" className="bg-white border border-slate-100 hover:border-slate-200 rounded-xl p-5 shadow-sm group transition-colors">
          <Car className="w-8 h-8 text-yellow-500 mb-3" />
          <p className="font-semibold text-slate-800">Manage Fleet</p>
          <p className="text-sm text-slate-500 mt-1">Add cars, import from Excel</p>
        </Link>
        <Link href="/company/drivers" className="bg-white border border-slate-100 hover:border-slate-200 rounded-xl p-5 shadow-sm group transition-colors">
          <Users className="w-8 h-8 text-blue-500 mb-3" />
          <p className="font-semibold text-slate-800">Manage Drivers</p>
          <p className="text-sm text-slate-500 mt-1">View and manage your drivers</p>
        </Link>
      </div>
    </DashboardLayout>
  );
}
