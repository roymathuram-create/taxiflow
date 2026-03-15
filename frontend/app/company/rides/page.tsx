// app/company/rides/page.tsx
"use client";

import DashboardLayout from "@/components/dashboard-layout";
import { useQuery } from "@tanstack/react-query";
import { ridesApi } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<string, string> = {
  COMPLETED:   "bg-green-100 text-green-700",
  IN_PROGRESS: "bg-yellow-100 text-yellow-700",
  CANCELLED:   "bg-slate-100 text-slate-500",
};

export default function CompanyRidesPage() {
  const { data: rides = [], isLoading } = useQuery({
    queryKey: ["rides"],
    queryFn: ridesApi.list,
  });

  const completed = rides.filter((r: any) => r.status === "COMPLETED");
  const totalFare = completed.reduce((s: number, r: any) => s + Number(r.fare), 0);
  const totalNet  = completed.reduce((s: number, r: any) => s + Number(r.netAmount), 0);

  return (
    <DashboardLayout requiredRole="COMPANY">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Rides</h1>
        <p className="text-slate-500 text-sm mt-1">{completed.length} completed · {formatCurrency(totalNet)} net</p>
      </div>

      {/* Totals bar */}
      {completed.length > 0 && (
        <div className="flex gap-6 mb-6 p-4 bg-white border border-slate-100 rounded-xl shadow-sm text-sm">
          <div>
            <span className="text-slate-400">Gross</span>
            <span className="ml-2 font-semibold text-slate-700">{formatCurrency(totalFare)}</span>
          </div>
          <div>
            <span className="text-slate-400">Commission (10%)</span>
            <span className="ml-2 font-semibold text-orange-500">−{formatCurrency(totalFare - totalNet)}</span>
          </div>
          <div>
            <span className="text-slate-400">Net</span>
            <span className="ml-2 font-semibold text-green-600">{formatCurrency(totalNet)}</span>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-2">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-white border border-slate-100 rounded-xl h-12 animate-pulse" />
          ))}
        </div>
      ) : rides.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No rides yet.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Date</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Driver</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Car</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Fare</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Commission</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Net</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rides.map((ride: any) => (
                <tr key={ride.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-3 px-4 text-slate-500 text-xs">{formatDate(ride.endedAt ?? ride.createdAt)}</td>
                  <td className="py-3 px-4 text-slate-700">{ride.driver?.user?.name}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-400">{ride.car?.plate}</td>
                  <td className="py-3 px-4 text-right text-slate-700">
                    {Number(ride.fare) > 0 ? formatCurrency(ride.fare) : "—"}
                  </td>
                  <td className="py-3 px-4 text-right text-orange-500 text-xs">
                    {Number(ride.commission) > 0 ? formatCurrency(ride.commission) : "—"}
                  </td>
                  <td className="py-3 px-4 text-right text-green-600 font-medium">
                    {Number(ride.netAmount) > 0 ? formatCurrency(ride.netAmount) : "—"}
                  </td>
                  <td className="py-3 px-4">
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", STATUS_STYLE[ride.status] ?? "")}>
                      {ride.status.replace("_", " ")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
