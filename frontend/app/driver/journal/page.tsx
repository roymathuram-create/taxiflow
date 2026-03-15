// app/driver/journal/page.tsx
"use client";

import { useState } from "react";
import DashboardLayout from "@/components/dashboard-layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { journalApi } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { BookOpen, Plus, Gauge, DollarSign, Calendar, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const today = new Date().toISOString().split("T")[0];

export default function JournalPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: today,
    startMileage: "",
    endMileage: "",
    earnings: "",
    notes: "",
  });

  const { data: entries = [], isLoading } = useQuery({ queryKey: ["journal"], queryFn: journalApi.list });
  const { data: stats } = useQuery({ queryKey: ["journal-stats"], queryFn: journalApi.stats });

  const save = useMutation({
    mutationFn: () =>
      journalApi.save({
        date: form.date,
        startMileage: Number(form.startMileage),
        endMileage: Number(form.endMileage),
        earnings: Number(form.earnings),
        notes: form.notes,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journal"] });
      qc.invalidateQueries({ queryKey: ["journal-stats"] });
      setShowForm(false);
      setForm({ date: today, startMileage: "", endMileage: "", earnings: "", notes: "" });
    },
  });

  const drivenToday = Number(form.endMileage || 0) - Number(form.startMileage || 0);

  return (
    <DashboardLayout requiredRole="DRIVER">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Driver Journal</h1>
          <p className="text-slate-500 text-sm mt-1">Daily mileage and earnings log</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm hover:bg-slate-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Log Entry
          {showForm ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      {/* Stats row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-slate-400 uppercase tracking-wide">Total Days</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{stats.entryCount}</p>
          </div>
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-slate-400 uppercase tracking-wide">Total km</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{stats.totalMileage}</p>
          </div>
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-slate-400 uppercase tracking-wide">Total Earnings</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(stats.totalEarnings)}</p>
          </div>
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-slate-400 uppercase tracking-wide">Avg / Day</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{formatCurrency(stats.avgEarningsPerDay)}</p>
          </div>
        </div>
      )}

      {/* Entry form */}
      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="font-semibold text-slate-800 mb-4">Log a Day</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Start Odometer (km)</label>
              <input
                type="number"
                value={form.startMileage}
                onChange={(e) => setForm((f) => ({ ...f, startMileage: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                placeholder="e.g. 48200"
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">End Odometer (km)</label>
              <input
                type="number"
                value={form.endMileage}
                onChange={(e) => setForm((f) => ({ ...f, endMileage: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                placeholder="e.g. 48560"
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Earnings ($)</label>
              <input
                type="number"
                step="0.01"
                value={form.earnings}
                onChange={(e) => setForm((f) => ({ ...f, earnings: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                placeholder="e.g. 154.50"
                min={0}
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">Notes (optional)</label>
              <input
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                placeholder="Any notes for today…"
              />
            </div>
          </div>

          {/* Live calc */}
          {drivenToday > 0 && (
            <div className="mb-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
              Distance today: <strong>{drivenToday.toFixed(1)} km</strong>
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => save.mutate()}
              disabled={save.isPending || !form.date || !form.startMileage || !form.endMileage}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm hover:bg-slate-700 disabled:opacity-60 transition-colors"
            >
              {save.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
              Save Entry
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Journal list */}
      {isLoading ? (
        <div className="space-y-2">
          {Array(5).fill(0).map((_, i) => <div key={i} className="bg-white border border-slate-100 rounded-xl h-16 animate-pulse" />)}
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No journal entries yet. Log your first day above.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Date</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Start km</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">End km</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Distance</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Earnings</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry: any) => (
                <tr key={entry.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-3 px-4 text-slate-700 font-medium flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {formatDate(entry.date)}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-500">{Number(entry.startMileage).toLocaleString()}</td>
                  <td className="py-3 px-4 text-right text-slate-500">{Number(entry.endMileage).toLocaleString()}</td>
                  <td className="py-3 px-4 text-right text-blue-600 font-medium">
                    <span className="flex items-center justify-end gap-1">
                      <Gauge className="w-3.5 h-3.5" />
                      {Number(entry.totalMileage).toFixed(1)} km
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-green-600 font-semibold">
                    <span className="flex items-center justify-end gap-1">
                      <DollarSign className="w-3.5 h-3.5" />
                      {formatCurrency(entry.earnings)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-xs italic">{entry.notes || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
