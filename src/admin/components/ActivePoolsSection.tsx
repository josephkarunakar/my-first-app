import React, { useMemo, useState } from 'react';
import { Lock, Plus } from 'lucide-react';
import { AdminCity, NegotiationPool } from '../adminTypes';
import { ADMIN_CITIES, formatAdminINR } from '../adminData';

interface ActivePoolsSectionProps {
  pools: NegotiationPool[];
  searchQuery: string;
  onUpdateQuoteClick: (pool: NegotiationPool) => void;
  onIncrementBuyerSlot: (poolId: string) => void;
  onLockDeal: (poolId: string) => void;
}

export const ActivePoolsSection: React.FC<ActivePoolsSectionProps> = ({
  pools,
  searchQuery,
  onUpdateQuoteClick,
  onIncrementBuyerSlot,
  onLockDeal,
}) => {
  const [cityFilter, setCityFilter] = useState<'All' | AdminCity>('All');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pools.filter((p) => {
      if (cityFilter !== 'All' && p.city !== cityFilter) return false;
      if (!q) return true;
      return `${p.vehicleModel} ${p.variant} ${p.city} ${p.assignedDealer ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [pools, cityFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#0B192C]">
            Active Buyer Pools &amp; Batch Targets
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Monitor ₹5,000 escrow slot intake and advance full cohorts to dealer negotiation
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCityFilter('All')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              cityFilter === 'All'
                ? 'bg-[#0B192C] text-white'
                : 'bg-[#F8FAFC] text-[#44474C] border border-[#E2E8F0]'
            }`}
          >
            All Cities
          </button>
          {ADMIN_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setCityFilter(city)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                cityFilter === city
                  ? 'bg-[#0B192C] text-white'
                  : 'bg-[#F8FAFC] text-[#44474C] border border-[#E2E8F0]'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((pool) => {
          const pct = Math.min(100, Math.round((pool.bookedBuyers / pool.targetBuyers) * 100));
          const escrowHeld = pool.bookedBuyers * 5000;

          return (
            <article
              key={pool.id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between space-y-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#64748B]">
                      {pool.city} · {pool.category}
                    </div>
                    <h3 className="text-base font-bold text-[#0B192C] mt-0.5">
                      {pool.vehicleModel}
                    </h3>
                    <p className="text-xs text-[#64748B]">{pool.variant}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${
                      pool.status === 'Ready for Negotiation'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : pool.status === 'Quote Updated'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : pool.status === 'Deal Locked'
                        ? 'bg-[#0B192C] text-white border-[#0B192C]'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {pool.status}
                  </span>
                </div>

                {/* Progress */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                    <span className="font-bold text-[#0B192C]">
                      {pool.bookedBuyers}/{pool.targetBuyers} Buyers
                    </span>
                    <span className="text-[#64748B]">{formatAdminINR(escrowHeld)} Escrow</span>
                  </div>
                  <div className="h-2 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pool.status === 'Ready for Negotiation'
                          ? 'bg-amber-500'
                          : 'bg-[#059669]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Prices */}
                <div className="mt-4 pt-3 border-t border-[#E2E8F0] grid grid-cols-2 gap-3 text-xs tabular-nums">
                  <div>
                    <div className="text-[#64748B]">Market On-Road</div>
                    <div className="font-bold text-[#0F172A] mt-0.5">
                      {formatAdminINR(pool.standardOnRoadPrice)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[#64748B]">Negotiated Deal</div>
                    <div className="font-extrabold text-[#059669] mt-0.5">
                      {pool.finalNegotiatedPrice
                        ? formatAdminINR(pool.finalNegotiatedPrice)
                        : 'Pending Quote'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                {pool.bookedBuyers < pool.targetBuyers && (
                  <button
                    type="button"
                    onClick={() => onIncrementBuyerSlot(pool.id)}
                    className="px-3 py-2 text-xs font-semibold text-[#0B192C] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg hover:border-[#0B192C]/40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Buyer
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onUpdateQuoteClick(pool)}
                  className="flex-1 py-2 px-3 bg-[#0B192C] text-white text-xs font-bold rounded-lg hover:bg-[#162B47] cursor-pointer"
                >
                  Open Quote Manager
                </button>

                {pool.status === 'Quote Updated' && (
                  <button
                    type="button"
                    onClick={() => onLockDeal(pool.id)}
                    title="Lock Dealer Batch"
                    className="px-3 py-2 bg-[#059669] text-white text-xs font-bold rounded-lg hover:bg-[#047857] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Lock
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
