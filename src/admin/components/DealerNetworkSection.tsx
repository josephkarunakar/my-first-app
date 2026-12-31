import React, { useMemo, useState } from 'react';
import { Award, Building2, CheckCircle2, Phone, Zap } from 'lucide-react';
import { AdminCity, DealerPartner } from '../adminTypes';
import { ADMIN_CITIES } from '../adminData';
import { scoreDealerPartner } from '../../utils/dealerScoring';

interface DealerNetworkSectionProps {
  dealers: DealerPartner[];
  searchQuery: string;
  onVerifyDealer: (dealerId: string) => void;
}

export const DealerNetworkSection: React.FC<DealerNetworkSectionProps> = ({
  dealers,
  searchQuery,
  onVerifyDealer,
}) => {
  const [cityFilter, setCityFilter] = useState<'All' | AdminCity>('All');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dealers
      .filter((d) => {
        if (cityFilter !== 'All' && d.city !== cityFilter) return false;
        if (!q) return true;
        return `${d.dealerName} ${d.brands.join(' ')} ${d.city} ${d.contactPerson}`
          .toLowerCase()
          .includes(q);
      })
      .map((d) => ({ dealer: d, ranking: scoreDealerPartner(d) }))
      .sort((a, b) => b.ranking.score - a.ranking.score);
  }, [dealers, cityFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#0B192C]">
            Authorized OEM Dealer Network
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Institutional dealership desks bidding on completed city buyer cohorts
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
        {filtered.map(({ dealer, ranking }, idx) => (
          <article
            key={dealer.id}
            className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0B192C] text-white text-[10px] font-bold tabular-nums">
                  <Award className="w-3 h-3 text-[#82F5C1]" />
                  #{idx + 1} · {ranking.score}/100
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                    ranking.tierTone === 'emerald'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : ranking.tierTone === 'amber'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {ranking.tierLabel}
                </span>
                {ranking.speedBadge === 'Fast Dispatch' && (
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                    <Zap className="w-2.5 h-2.5" />
                    Fast Dispatch
                  </span>
                )}
              </div>

              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0B192C] shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0B192C] leading-snug">
                      {dealer.dealerName}
                    </h3>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      {dealer.city} · {dealer.brands.join(', ')}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${
                    dealer.status === 'Verified Partner'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {dealer.status}
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E2E8F0] grid grid-cols-3 gap-2 text-xs tabular-nums">
                <div>
                  <div className="text-[#64748B]">Active Bids</div>
                  <div className="font-bold text-[#0B192C] mt-0.5">{dealer.activeBids} Pools</div>
                </div>
                <div>
                  <div className="text-[#64748B]">Avg Rebate</div>
                  <div className="font-extrabold text-[#059669] mt-0.5">
                    {dealer.avgRebatePct}%
                  </div>
                </div>
                <div>
                  <div className="text-[#64748B]">Monthly Cap</div>
                  <div className="font-bold text-[#0B192C] mt-0.5">
                    {dealer.allocationCapacity} Units
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-xs">
              <div className="text-[#44474C] truncate">
                <span className="font-semibold text-[#0F172A]">{dealer.contactPerson}</span>
                <span className="inline-flex items-center gap-1 ml-2 text-[#64748B] tabular-nums">
                  <Phone className="w-3 h-3" />
                  {dealer.phone}
                </span>
              </div>

              {dealer.status === 'Onboarding' ? (
                <button
                  type="button"
                  onClick={() => onVerifyDealer(dealer.id)}
                  className="px-3 py-1.5 bg-[#0B192C] text-white font-bold rounded-lg hover:bg-[#162B47] cursor-pointer shrink-0"
                >
                  Verify Desk
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-[#059669] shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Active
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
