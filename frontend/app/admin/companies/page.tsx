// app/admin/companies/page.tsx
"use client";

import DashboardLayout from "@/components/dashboard-layout";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api";
import { Building2, Car, Users, TrendingUp } from "lucide-react";

export default function AdminCompaniesPage() {
  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["admin-companies"],
    queryFn: adminApi.companies,
  });

  return (
    <DashboardLayout requiredRole="ADMIN">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Companies</h1>
        <p className="text-slate-500 text-sm mt-1">{companies.length} registered companies</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="bg-white border border-slate-100 rounded-xl h-32 animate-pulse" />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No companies registered yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companies.map((company: any) => (
            <div key={company.id} className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="font-semibold text-slate-800">{company.name}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{company.owner?.name} · {company.owner?.email}</p>
                </div>
                <div className="w-9 h-9 bg-teal-50 rounded-lg flex items-center justify-center">
                  <Building2 className="w-4 h-4 text-teal-600" />
                </div>
              </div>
              {company.address && (
                <p className="text-xs text-slate-400 mb-3">{company.address}</p>
              )}
              <div className="flex gap-4 pt-3 border-t border-slate-50">
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <Car className="w-3.5 h-3.5" /> {company._count?.cars ?? 0} cars
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <Users className="w-3.5 h-3.5" /> {company._count?.drivers ?? 0} drivers
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <TrendingUp className="w-3.5 h-3.5" /> {company._count?.rides ?? 0} rides
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
