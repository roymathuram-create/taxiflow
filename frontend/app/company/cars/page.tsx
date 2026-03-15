// app/company/cars/page.tsx
"use client";

import { useState, useRef } from "react";
import DashboardLayout from "@/components/dashboard-layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { carsApi } from "@/lib/api";
import { Car, Upload, Plus, Trash2, CheckCircle, AlertCircle, FileSpreadsheet, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CompanyCarsPage() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);
  const [form, setForm] = useState({ plate: "", make: "", model: "", year: new Date().getFullYear() });

  const { data: cars = [], isLoading } = useQuery({ queryKey: ["cars"], queryFn: carsApi.list });

  const addCar = useMutation({
    mutationFn: carsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cars"] });
      setShowAddForm(false);
      setForm({ plate: "", make: "", model: "", year: new Date().getFullYear() });
    },
  });

  const deleteCar = useMutation({
    mutationFn: carsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cars"] }),
  });

  const importCars = useMutation({
    mutationFn: (file: File) => carsApi.import(file),
    onSuccess: (result) => {
      setImportResult(result);
      qc.invalidateQueries({ queryKey: ["cars"] });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) importCars.mutate(file);
    e.target.value = "";
  };

  return (
    <DashboardLayout requiredRole="COMPANY">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Fleet Management</h1>
          <p className="text-slate-500 text-sm mt-1">{cars.length} cars registered</p>
        </div>
        <div className="flex gap-2">
          <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleFileChange} className="hidden" />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={importCars.isPending}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-60"
          >
            {importCars.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
            Import Excel
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm hover:bg-slate-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Car
          </button>
        </div>
      </div>

      {/* Import result */}
      {importResult && (
        <div className={cn("mb-6 p-4 rounded-lg border text-sm", importResult.errors?.length ? "bg-yellow-50 border-yellow-200" : "bg-green-50 border-green-200")}>
          <div className="flex items-center gap-2 font-medium mb-1">
            {importResult.errors?.length ? <AlertCircle className="w-4 h-4 text-yellow-600" /> : <CheckCircle className="w-4 h-4 text-green-600" />}
            Import complete: {importResult.imported} imported, {importResult.skipped} skipped
          </div>
          {importResult.errors?.length > 0 && (
            <ul className="mt-2 space-y-1 text-yellow-700">
              {importResult.errors.map((e: string, i: number) => <li key={i}>• {e}</li>)}
            </ul>
          )}
          <button onClick={() => setImportResult(null)} className="mt-2 text-xs text-slate-400 hover:text-slate-600">Dismiss</button>
        </div>
      )}

      {/* Excel format hint */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
        <p className="font-medium mb-1">Excel import format</p>
        <p>Your <code className="bg-blue-100 px-1 rounded">.xlsx</code> file should have columns: <strong>plate | make | model | year</strong></p>
      </div>

      {/* Add car form */}
      {showAddForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="font-semibold text-slate-800 mb-4">Add New Car</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            {(["plate", "make", "model"] as const).map((field) => (
              <div key={field}>
                <label className="block text-xs font-medium text-slate-500 mb-1 capitalize">{field}</label>
                <input
                  value={form[field]}
                  onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                  placeholder={field === "plate" ? "NYC-1234" : field === "make" ? "Toyota" : "Camry"}
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Year</label>
              <input
                type="number"
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: Number(e.target.value) }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                min={2000}
                max={new Date().getFullYear() + 1}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => addCar.mutate(form)}
              disabled={addCar.isPending || !form.plate || !form.make || !form.model}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm hover:bg-slate-700 disabled:opacity-60 transition-colors"
            >
              {addCar.isPending ? "Saving…" : "Save Car"}
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Cars list */}
      {isLoading ? (
        <div className="space-y-2">
          {Array(3).fill(0).map((_, i) => <div key={i} className="bg-white border border-slate-100 rounded-xl h-16 animate-pulse" />)}
        </div>
      ) : cars.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Car className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No cars yet. Add one manually or import from Excel.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Plate</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Make / Model</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Year</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Status</th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody>
              {cars.map((car: any) => (
                <tr key={car.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-semibold text-slate-800">{car.plate}</td>
                  <td className="py-3 px-4 text-slate-600">{car.make} {car.model}</td>
                  <td className="py-3 px-4 text-slate-500">{car.year}</td>
                  <td className="py-3 px-4">
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", car.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500")}>
                      {car.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => { if (confirm("Delete this car?")) deleteCar.mutate(car.id); }}
                      className="p-1.5 text-slate-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
