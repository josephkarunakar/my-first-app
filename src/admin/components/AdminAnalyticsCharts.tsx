import React, { useMemo, useState } from 'react';
import { BarChart3, PieChart, TrendingUp } from 'lucide-react';
import { AdminCity, NegotiationPool, PoolNegotiationStatus } from '../adminTypes';
import { ADMIN_CITIES, SLOT_DEPOSIT_INR, formatAdminINR, formatAdminLakhs } from '../adminData';

interface AdminAnalyticsChartsProps {
  pools: NegotiationPool[];
  activeStatusFilter: 'All' | 'Ready' | 'Quoted';
  onStatusSegmentClick: (filter: 'All' | 'Ready' | 'Quoted') => void;
}

const MONTHLY_TRENDS = [
  { month: 'Jun', escrowLakhs: 7.4, buyers: 148 },
  { month: 'Jul', escrowLakhs: 8.9, buyers: 178 },
  { month: 'Aug', escrowLakhs: 10.6, buyers: 212 },
  { month: 'Sep', escrowLakhs: 11.8, buyers: 236 },
  { month: 'Oct', escrowLakhs: 13.1, buyers: 262 },
  { month: 'Nov', escrowLakhs: 14.25, buyers: 285 },
];

export const AdminAnalyticsCharts: React.FC<AdminAnalyticsChartsProps> = ({
  pools,
  activeStatusFilter,
  onStatusSegmentClick,
}) => {
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(MONTHLY_TRENDS.length - 1);

  // Compute live Pool Status distribution
  const statusStats = useMemo(() => {
    const counts: Record<PoolNegotiationStatus, number> = {
      'Ready for Negotiation': 0,
      'Quote Updated': 0,
      'Deal Locked': 0,
      Forming: 0,
    };
    pools.forEach((p) => {
      counts[p.status] += 1;
    });
    const total = Math.max(1, pools.length);
    return [
      {
        label: 'Ready for Negotiation',
        count: counts['Ready for Negotiation'],
        pct: Math.round((counts['Ready for Negotiation'] / total) * 100),
        color: '#F59E0B',
        filterTarget: 'Ready' as const,
      },
      {
        label: 'Quote Updated',
        count: counts['Quote Updated'],
        pct: Math.round((counts['Quote Updated'] / total) * 100),
        color: '#059669',
        filterTarget: 'Quoted' as const,
      },
      {
        label: 'Deal Locked',
        count: counts['Deal Locked'],
        pct: Math.round((counts['Deal Locked'] / total) * 100),
        color: '#0B192C',
        filterTarget: 'Quoted' as const,
      },
      {
        label: 'Forming',
        count: counts.Forming,
        pct: Math.round((counts.Forming / total) * 100),
        color: '#94A3B8',
        filterTarget: 'All' as const,
      },
    ];
  }, [pools]);

  // Compute live city-wise fill rate & escrow breakdown
  const cityStats = useMemo(() => {
    const map: Record<
      AdminCity,
      { booked: number; target: number; pools: number; escrow: number }
    > = {} as Record<AdminCity, { booked: number; target: number; pools: number; escrow: number }>;

    ADMIN_CITIES.forEach((c) => {
      map[c] = { booked: 0, target: 0, pools: 0, escrow: 0 };
    });

    pools.forEach((p) => {
      map[p.city].booked += p.bookedBuyers;
      map[p.city].target += p.targetBuyers;
      map[p.city].pools += 1;
      map[p.city].escrow += p.bookedBuyers * SLOT_DEPOSIT_INR;
    });

    return ADMIN_CITIES.map((city) => {
      const s = map[city];
      const fillPct = s.target > 0 ? Math.min(100, Math.round((s.booked / s.target) * 100)) : 0;
      return { city, ...s, fillPct };
    }).sort((a, b) => b.escrow - a.escrow);
  }, [pools]);

  // Donut stroke math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const totalPools = Math.max(1, pools.length);
  let cumulativeFraction = 0;

  const activeMonth =
    hoveredMonthIdx !== null ? MONTHLY_TRENDS[hoveredMonthIdx] : MONTHLY_TRENDS[5];

  const maxEscrow = 16;

  return (
    <section
      aria-label="Operations Analytics"
      className="grid grid-cols-1 xl:grid-cols-12 gap-5"
    >
      {/* Chart 1: 6-Month Escrow & Buyer Growth (5 cols) */}
      <div className="xl:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
              <TrendingUp className="w-4 h-4 text-[#059669]" />
              Escrow &amp; Buyer Growth (6 Mo)
            </div>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              Hover bars to inspect monthly ₹5,000 deposit totals
            </p>
          </div>
          <div className="text-right tabular-nums">
            <div className="text-sm font-extrabold text-[#0B192C]">
              ₹{activeMonth.escrowLakhs.toFixed(2)}L
            </div>
            <div className="text-[11px] font-semibold text-[#059669]">
              {activeMonth.buyers} buyers ({activeMonth.month})
            </div>
          </div>
        </div>

        <div className="mt-5 h-[170px] flex items-end justify-between gap-2.5 pt-4 border-b border-[#E2E8F0] pb-2">
          {MONTHLY_TRENDS.map((m, idx) => {
            const barPct = Math.round((m.escrowLakhs / maxEscrow) * 100);
            const isActive = hoveredMonthIdx === idx;
            return (
              <button
                key={m.month}
                type="button"
                onMouseEnter={() => setHoveredMonthIdx(idx)}
                onFocus={() => setHoveredMonthIdx(idx)}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer"
                aria-label={`${m.month}: ₹${m.escrowLakhs} Lakh from ${m.buyers} buyers`}
              >
                <div className="w-full flex items-end justify-center h-[126px]">
                  <div
                    className={`w-full max-w-[36px] rounded-t-md transition-all ${
                      isActive
                        ? 'bg-[#059669]'
                        : 'bg-[#0B192C]/80 group-hover:bg-[#0B192C]'
                    }`}
                    style={{ height: `${barPct}%` }}
                  />
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    isActive ? 'text-[#059669] font-bold' : 'text-[#64748B]'
                  }`}
                >
                  {m.month}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart 2: Pool Status Donut (3 cols) */}
      <div className="xl:col-span-3 bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
            <PieChart className="w-4 h-4 text-[#0B192C]" />
            Pool Status Mix
          </div>
          {activeStatusFilter !== 'All' && (
            <button
              type="button"
              onClick={() => onStatusSegmentClick('All')}
              className="text-[11px] font-bold text-[#059669] hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        <div className="flex items-center justify-center my-3 relative">
          <svg width="132" height="132" viewBox="0 0 132 132" className="-rotate-90">
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="16"
            />
            {statusStats.map((seg) => {
              const fraction = seg.count / totalPools;
              const dashLength = Math.max(0, fraction * circumference);
              const offset = -cumulativeFraction * circumference;
              cumulativeFraction += fraction;
              if (seg.count === 0) return null;
              return (
                <circle
                  key={seg.label}
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="16"
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={offset}
                  className="cursor-pointer transition-opacity hover:opacity-80"
                  onClick={() => onStatusSegmentClick(seg.filterTarget)}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none tabular-nums">
            <span className="text-xl font-extrabold text-[#0B192C]">{pools.length}</span>
            <span className="text-[10px] font-semibold text-[#64748B]">Tracked</span>
          </div>
        </div>

        <div className="space-y-1.5">
          {statusStats.map((seg) => (
            <button
              key={seg.label}
              type="button"
              onClick={() => onStatusSegmentClick(seg.filterTarget)}
              className="w-full flex items-center justify-between text-[11px] hover:bg-[#F8FAFC] px-1.5 py-0.5 rounded cursor-pointer"
            >
              <span className="flex items-center gap-1.5 text-[#44474C] font-medium truncate">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate">{seg.label}</span>
              </span>
              <span className="font-bold text-[#0B192C] tabular-nums">{seg.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chart 3: City-Wise Fill Rate & Escrow Breakdown (4 cols) */}
      <div className="xl:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
            <BarChart3 className="w-4 h-4 text-[#059669]" />
            City-Wise Fill Rate &amp; Escrow
          </div>
          <p className="text-[11px] text-[#64748B] mt-0.5">
            Live cohort capacity across 6 active metro markets
          </p>
        </div>

        <div className="mt-4 space-y-2.5">
          {cityStats.map((item) => (
            <div key={item.city} className="space-y-1">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="font-semibold text-[#0F172A]">
                  {item.city}{' '}
                  <span className="text-[11px] font-normal text-[#64748B]">
                    ({item.booked}/{item.target})
                  </span>
                </span>
                <span className="font-bold text-[#0B192C]">
                  {item.escrow > 0 ? formatAdminINR(item.escrow) : '₹0'}{' '}
                  <span className="text-[10px] font-semibold text-[#059669]">
                    {item.fillPct}%
                  </span>
                </span>
              </div>
              <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    item.fillPct >= 100
                      ? 'bg-[#059669]'
                      : item.fillPct >= 80
                      ? 'bg-amber-500'
                      : 'bg-[#0B192C]'
                  }`}
                  style={{ width: `${item.fillPct}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] tabular-nums">
          <span className="text-[#64748B]">Tracked Cohort GMV</span>
          <span className="font-extrabold text-[#0B192C]">
            {formatAdminLakhs(
              pools.reduce((s, p) => s + p.standardOnRoadPrice * p.bookedBuyers, 0)
            )}
          </span>
        </div>
      </div>
    </section>
  );
};
