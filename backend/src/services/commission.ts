// src/services/commission.ts

export const COMMISSION_RATE = 0.10; // 10%

/**
 * Calculate commission breakdown for a fare
 */
export function calculateCommission(fare: number): {
  fare: number;
  commission: number;
  netAmount: number;
} {
  const commission = parseFloat((fare * COMMISSION_RATE).toFixed(2));
  const netAmount = parseFloat((fare - commission).toFixed(2));
  return { fare, commission, netAmount };
}

/**
 * Format commission summary for reports
 */
export function commissionSummary(rides: { fare: any; commission: any; netAmount: any }[]) {
  const totals = rides.reduce(
    (acc, ride) => ({
      totalFare: acc.totalFare + Number(ride.fare),
      totalCommission: acc.totalCommission + Number(ride.commission),
      totalNet: acc.totalNet + Number(ride.netAmount),
    }),
    { totalFare: 0, totalCommission: 0, totalNet: 0 }
  );
  return {
    rideCount: rides.length,
    totalFare: totals.totalFare.toFixed(2),
    totalCommission: totals.totalCommission.toFixed(2),
    totalNet: totals.totalNet.toFixed(2),
    commissionRate: `${COMMISSION_RATE * 100}%`,
  };
}
