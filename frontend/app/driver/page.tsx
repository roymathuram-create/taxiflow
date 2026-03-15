// app/driver/page.tsx
"use client";

import DashboardLayout from "@/components/dashboard-layout";
import { StatCard } from "@/components/stat-card";
import { useQuery } from "@tanstack/react-query";
import { journalApi, ridesApi } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { BookOpen, TrendingUp, Gauge, DollarSign } from "lucide-react";
import Link from "next/link";

export default function DriverDashboard() {
  const { data: stats } = useQuery({ queryKey: ["journal-stats"], queryFn: journalApi.stats });
  const { data: rides = [] } = useQuery({ queryKey: ["rides"], queryFn: ridesApi.list });

  const completedRides = rides.filter((r: any) => r.status === "COMPLETED");
  const todayEarnings = completedRides
    .filter((r: any) => new Date(r.endedAt).toDateString() === new Date().toDateString())
    .reduce((s: number, r: any) => s + Number(r.netAmount), 0);

  return (
    <DashboardLayout requiredRole="DRIVER">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Driver Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Your performance at a glance</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Today's Earnings" value={formatCurrency(todayEarnings)} icon={DollarSign} iconBg="bg-green-50"  iconColor="text-green-600" />
        <StatCard label="Total Rides"      value={completedRides.length}          icon={TrendingUp} iconBg="bg-purple-50" iconColor="text-purple-600" />
        <StatCard label="Total Mileage"    value={`${stats?.totalMileage ?? "0"} km`} icon={Gauge}   iconBg="bg-blue-50"   iconColor="text-blue-600" />
        <StatCard label="Avg/Day"          value={formatCurrency(stats?.avgEarningsPerDay ?? 0)} icon={TrendingUp} iconBg="bg-yellow-50" iconColor="text-yellow-600" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Link href="/driver/journal" className="bg-white border border-slate-100 hover:border-slate-200 rounded-xl p-5 shadow-sm transition-colors">
          <BookOpen className="w-8 h-8 text-blue-500 mb-3" />
          <p className="font-semibold text-slate-800">Driver Journal</p>
          <p className="text-sm text-slate-500 mt-1">Log today's mileage and earnings</p>
        </Link>
        <Link href="/driver/rides" className="bg-white border border-slate-100 hover:border-slate-200 rounded-xl p-5 shadow-sm transition-colors">
          <TrendingUp className="w-8 h-8 text-purple-500 mb-3" />
          <p className="font-semibold text-slate-800">My Rides</p>
          <p className="text-sm text-slate-500 mt-1">View completed rides and earnings</p>
        </Link>
      </div>
    </DashboardLayout>
  );
}
