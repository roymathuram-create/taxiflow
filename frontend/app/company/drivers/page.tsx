// app/company/drivers/page.tsx
"use client";

import DashboardLayout from "@/components/dashboard-layout";
import { useQuery } from "@tanstack/react-query";
import { companyApi } from "@/lib/api";
import { Users, CheckCircle } from "lucide-react";

export default function CompanyDriversPage() {
  const { data: drivers = [], isLoading } = useQuery({
    queryKey: ["company-drivers"],
    queryFn: companyApi.drivers,
  });

  return (
    <DashboardLayout requiredRole="COMPANY">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Drivers</h1>
        <p className="text-slate-500 text-sm mt-1">{drivers.length} drivers registered</p>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array(3).fill(0).map((_, i) => <div key={i} className="bg-white border border-slate-100 rounded-xl h-16 animate-pulse" />)}
        </div>
      ) : drivers.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No drivers yet.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Name</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Email</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">License</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Rides</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((driver: any) => (
                <tr key={driver.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-3 px-4 font-medium text-slate-800">{driver.user?.name}</td>
                  <td className="py-3 px-4 text-slate-500">{driver.user?.email}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-400">{driver.licenseNo}</td>
                  <td className="py-3 px-4 text-right text-slate-600">{driver._count?.rides ?? 0}</td>
                  <td className="py-3 px-4">
                    <span className="flex items-center gap-1 text-xs text-green-600">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Active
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
