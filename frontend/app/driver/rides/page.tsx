// app/driver/rides/page.tsx
"use client";

import { useState } from "react";
import DashboardLayout from "@/components/dashboard-layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ridesApi, carsApi } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Play, CheckCircle, TrendingUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DriverRidesPage() {
  const qc = useQueryClient();
  const [selectedCar, setSelectedCar] = useState("");
  const [completeData, setCompleteData] = useState<{ id: string; fare: string; distance: string } | null>(null);

  const { data: rides = [], isLoading } = useQuery({ queryKey: ["rides"], queryFn: ridesApi.list });
  const { data: cars = [] } = useQuery({ queryKey: ["cars"], queryFn: carsApi.list });

  const startRide = useMutation({
    mutationFn: () => ridesApi.start(selectedCar),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["rides"] });
      setSelectedCar("");
    },
  });

  const completeRide = useMutation({
    mutationFn: () => ridesApi.complete(completeData!.id, Number(completeData!.fare), Number(completeData!.distance) || undefined),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["rides"] });
      qc.invalidateQueries({ queryKey: ["journal-stats"] });
      setCompleteData(null);
    },
  });

  const activeRide = rides.find((r: any) => r.status === "IN_PROGRESS");
  const completedRides = rides.filter((r: any) => r.status === "COMPLETED");

  return (
    <DashboardLayout requiredRole="DRIVER">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">My Rides</h1>
        <p className="text-slate-500 text-sm mt-1">{completedRides.length} completed rides</p>
      </div>

      {/* Active ride banner */}
      {activeRide ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-yellow-800">Ride in progress</p>
              <p className="text-xs text-yellow-600 mt-0.5">Car: {activeRide.car?.plate} — Started {new Date(activeRide.startedAt).toLocaleTimeString()}</p>
            </div>
            {completeData?.id === activeRide.id ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Fare ($)"
                  value={completeData.fare}
                  onChange={(e) => setCompleteData((d) => d ? { ...d, fare: e.target.value } : d)}
                  className="w-28 px-3 py-2 border border-yellow-200 rounded-lg text-sm"
                  step="0.01"
                  min="0"
                />
                <input
                  type="number"
                  placeholder="km (opt)"
                  value={completeData.distance}
                  onChange={(e) => setCompleteData((d) => d ? { ...d, distance: e.target.value } : d)}
                  className="w-24 px-3 py-2 border border-yellow-200 rounded-lg text-sm"
                  min="0"
                />
                <button
                  onClick={() => completeRide.mutate()}
                  disabled={completeRide.isPending || !completeData.fare}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 disabled:opacity-60 transition-colors"
                >
                  {completeRide.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  Complete
                </button>
                <button onClick={() => setCompleteData(null)} className="text-xs text-yellow-600 hover:underline">Cancel</button>
              </div>
            ) : (
              <button
                onClick={() => setCompleteData({ id: activeRide.id, fare: "", distance: "" })}
                className="px-4 py-2 bg-yellow-400 text-yellow-900 rounded-lg text-sm font-medium hover:bg-yellow-500 transition-colors"
              >
                End Ride
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Start ride */
        <div className="bg-white border border-slate-100 rounded-xl p-5 mb-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-700 mb-3">Start a new ride</p>
          <div className="flex gap-3">
            <select
              value={selectedCar}
              onChange={(e) => setSelectedCar(e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              <option value="">Select car…</option>
              {cars.map((car: any) => (
                <option key={car.id} value={car.id}>{car.plate} — {car.make} {car.model}</option>
              ))}
            </select>
            <button
              onClick={() => startRide.mutate()}
              disabled={startRide.isPending || !selectedCar}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm hover:bg-slate-700 disabled:opacity-60 transition-colors"
            >
              {startRide.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              Start
            </button>
          </div>
        </div>
      )}

      {/* Rides table */}
      {isLoading ? (
        <div className="space-y-2">
          {Array(5).fill(0).map((_, i) => <div key={i} className="bg-white border border-slate-100 rounded-xl h-16 animate-pulse" />)}
        </div>
      ) : completedRides.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No completed rides yet.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Date</th>
                <th className="text-left py-3 px-4 text-slate-500 font-medium">Car</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Fare</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Commission</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Your Net</th>
                <th className="text-right py-3 px-4 text-slate-500 font-medium">Distance</th>
              </tr>
            </thead>
            <tbody>
              {completedRides.map((ride: any) => (
                <tr key={ride.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-3 px-4 text-slate-600">{formatDate(ride.endedAt)}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">{ride.car?.plate}</td>
                  <td className="py-3 px-4 text-right text-slate-700">{formatCurrency(ride.fare)}</td>
                  <td className="py-3 px-4 text-right text-orange-500 text-xs">−{formatCurrency(ride.commission)}</td>
                  <td className="py-3 px-4 text-right text-green-600 font-semibold">{formatCurrency(ride.netAmount)}</td>
                  <td className="py-3 px-4 text-right text-slate-400 text-xs">{ride.distance ? `${ride.distance} km` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
