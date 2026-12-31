import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  IndianRupee,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { NegotiationPool, PoolNegotiationStatus } from '../adminTypes';
import { formatAdminINR, formatAdminLakhs } from '../adminData';
import { AdminAnalyticsCharts } from './AdminAnalyticsCharts';

interface OverviewSectionProps {
  pools: NegotiationPool[];
  totalLivePoolsCount: number;
  totalDepositsHeld: number;
  totalDepositBuyers: number;
  pendingRefundsCount: number;
  searchQuery: string;
  onUpdateQuoteClick: (pool: NegotiationPool) => void;
  onNavigateRefunds: () => void;
}

type TableFilter = 'All' | 'Ready' | 'Quoted';

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  pools,
  totalLivePoolsCount,
  totalDepositsHeld,
  totalDepositBuyers,
  pendingRefundsCount,
  searchQuery,
  onUpdateQuoteClick,
  onNavigateRefunds,
}) => {
  const [tableFilter, setTableFilter] = useState<TableFilter>('All');

  const readyPoolsCount = useMemo(
    () =>
      pools.filter(
        (p) =>
          p.bookedBuyers >= p.targetBuyers && p.status === 'Ready for Negotiation'
      ).length,
    [pools]
  );

  const filteredPools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pools.filter((pool) => {
      if (tableFilter === 'Ready' && pool.status !== 'Ready for Negotiation') {
        return false;
      }
      if (
        tableFilter === 'Quoted' &&
        pool.status !== 'Quote Updated' &&
        pool.status !== 'Deal Locked'
      ) {
        return false;
      }

      if (!q) return true;
      const hay = `${pool.id} ${pool.vehicleModel} ${pool.variant} ${pool.city} ${
        pool.assignedDealer ?? ''
      }`.toLowerCase();
      return hay.includes(q);
    });
  }, [pools, tableFilter, searchQuery]);

  const getStatusStyle = (status: PoolNegotiationStatus) => {
    switch (status) {
      case 'Ready for Negotiation':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Quote Updated':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Deal Locked':
        return 'bg-[#0B192C] text-white border-[#0B192C]';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Row (4 equal metric cards) */}
      <section
        aria-label="Operations KPI Summary"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
      >
        {/* KPI 1: Active Buyer Pools */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">Active Buyer Pools</span>
            <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0B192C]">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-[#0B192C] tabular-nums">
              {totalLivePoolsCount} Live Pools
            </div>
            <div className="mt-1.5 text-xs font-semibold text-[#059669] inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Across 6 metro cities
            </div>
          </div>
        </div>

        {/* KPI 2: Total ₹5,000 Slot Deposits Held */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">
              Total ₹5,000 Slot Deposits Held
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center text-[#059669]">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-[#0B192C] tabular-nums">
              {formatAdminINR(totalDepositsHeld)}
            </div>
            <div className="mt-1.5 text-xs font-medium text-[#64748B] tabular-nums">
              across {totalDepositBuyers} buyers in escrow
            </div>
          </div>
        </div>

        {/* KPI 3: Pools Ready for Dealer Negotiation (Highlighted in Amber) */}
        <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-900">
              Pools Ready for Dealer Negotiation
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-amber-950 tabular-nums">
              {readyPoolsCount} Pools at 100% Target
            </div>
            <div className="mt-1.5 text-xs font-semibold text-amber-800">
              Awaiting fleet quote entry
            </div>
          </div>
        </div>

        {/* KPI 4: Pending Refund Requests */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">
              Pending Refund Requests
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0B192C]">
              <RotateCcw className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <div className="text-2xl font-extrabold text-[#0B192C] tabular-nums">
                {pendingRefundsCount} Requests
              </div>
              <div className="mt-1.5 text-xs font-medium text-[#64748B] tabular-nums">
                {formatAdminINR(pendingRefundsCount * 5000)} queued
              </div>
            </div>
            <button
              type="button"
              onClick={onNavigateRefunds}
              className="text-xs font-bold text-[#0B192C] hover:text-[#059669] inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
            >
              Review
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Live Analytics Charts (Escrow Trends, Status Donut, City Fill Breakdown) */}
      <AdminAnalyticsCharts
        pools={pools}
        activeStatusFilter={tableFilter}
        onStatusSegmentClick={(nextFilter) => setTableFilter(nextFilter)}
      />

      {/* Main Action Table: Buyer Pools Requiring Price Negotiation */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0B192C]">
              Buyer Pools Requiring Price Negotiation
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Update negotiated OEM dealer quotes for cohorts reaching buyer capacity targets
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg self-start sm:self-auto">
            {(
              [
                { id: 'All', label: `All Pools (${pools.length})` },
                { id: 'Ready', label: `At 100% Target (${readyPoolsCount})` },
                { id: 'Quoted', label: 'Deals Quoted' },
              ] as { id: TableFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTableFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                  tableFilter === tab.id
                    ? 'bg-white text-[#0B192C] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Vehicle Model &amp; Variant</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">Pool Progress</th>
                <th className="py-3 px-4 text-right">Standard Market On-Road Price</th>
                <th className="py-3 px-4 text-right">Final Negotiated Price</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {filteredPools.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-6 text-center text-sm text-[#64748B]">
                    No buyer pools match your current search or filter selection.
                  </td>
                </tr>
              ) : (
                filteredPools.map((pool) => {
                  const progressPct = Math.min(
                    100,
                    Math.round((pool.bookedBuyers / pool.targetBuyers) * 100)
                  );
                  const isAtTarget = pool.bookedBuyers >= pool.targetBuyers;
                  const savings =
                    pool.finalNegotiatedPrice !== null
                      ? pool.standardOnRoadPrice - pool.finalNegotiatedPrice
                      : 0;

                  return (
                    <tr
                      key={pool.id}
                      className="hover:bg-[#F8FAFC]/80 transition-colors"
                    >
                      {/* Vehicle Model & Variant */}
                      <td className="py-4 px-6">
                        <div className="font-bold text-[#0B192C]">{pool.vehicleModel}</div>
                        <div className="text-xs text-[#64748B] mt-0.5">{pool.variant}</div>
                      </td>

                      {/* City */}
                      <td className="py-4 px-4">
                        <span className="font-semibold text-[#0F172A]">{pool.city}</span>
                      </td>

                      {/* Pool Progress */}
                      <td className="py-4 px-4 min-w-[175px]">
                        <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                          <span className="font-bold text-[#0B192C]">
                            {pool.bookedBuyers}/{pool.targetBuyers} Buyers
                          </span>
                          <span
                            className={`font-semibold ${
                              isAtTarget ? 'text-[#059669]' : 'text-[#64748B]'
                            }`}
                          >
                            {progressPct}%
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              pool.status === 'Ready for Negotiation'
                                ? 'bg-amber-500'
                                : isAtTarget || pool.finalNegotiatedPrice !== null
                                ? 'bg-[#059669]'
                                : 'bg-[#0B192C]'
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </td>

                      {/* Standard Market On-Road Price */}
                      <td className="py-4 px-4 text-right tabular-nums">
                        <div className="font-semibold text-[#0F172A]">
                          {formatAdminINR(pool.standardOnRoadPrice)}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {formatAdminLakhs(pool.standardOnRoadPrice)}
                        </div>
                      </td>

                      {/* Final Negotiated Price */}
                      <td className="py-4 px-4 text-right tabular-nums">
                        {pool.finalNegotiatedPrice === null ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                            Pending Quote
                          </span>
                        ) : (
                          <div>
                            <div className="font-extrabold text-[#059669]">
                              {formatAdminINR(pool.finalNegotiatedPrice)}
                            </div>
                            <div className="text-[11px] font-semibold text-[#059669]">
                              -{formatAdminINR(savings)} saved
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border whitespace-nowrap ${getStatusStyle(
                            pool.status
                          )}`}
                        >
                          {pool.status}
                        </span>
                      </td>

                      {/* Action Button */}
                      <td className="py-4 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => onUpdateQuoteClick(pool)}
                          className={`px-3.5 py-2 text-xs font-bold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                            pool.finalNegotiatedPrice === null
                              ? 'bg-[#0B192C] text-white hover:bg-[#162B47]'
                              : 'bg-white text-[#0B192C] border border-[#0B192C] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          Update Deal Quote
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
