import React, { useMemo } from 'react';
import { CheckCircle2, MapPin, TrendingDown } from 'lucide-react';
import { CityCode } from '../types';
import { computeOnRoadBreakup, formatINR, formatLakhs } from '../data/poolsData';

const FIVE_CITIES: CityCode[] = [
  'Hyderabad',
  'Bengaluru',
  'Mumbai',
  'Delhi NCR',
  'Chennai',
];

interface CityPriceComparisonChartProps {
  exShowroom: number;
  poolDiscount: number;
  wheelDelta: number;
  fuel: string;
  selectedCity: CityCode;
  onSelectCity: (city: CityCode) => void;
  vehicleLabel: string;
}

export const CityPriceComparisonChart: React.FC<CityPriceComparisonChartProps> = ({
  exShowroom,
  poolDiscount,
  wheelDelta,
  fuel,
  selectedCity,
  onSelectCity,
  vehicleLabel,
}) => {
  const rows = useMemo(() => {
    return FIVE_CITIES.map((city) => {
      const b = computeOnRoadBreakup(exShowroom, poolDiscount, wheelDelta, fuel, city);
      return {
        city,
        ...b,
      };
    });
  }, [exShowroom, poolDiscount, wheelDelta, fuel]);

  const maxSolo = Math.max(...rows.map((r) => r.soloOnRoad), 1);
  const lowestPoolCity = rows.reduce((min, r) =>
    r.poolOnRoad < min.poolOnRoad ? r : min
  );
  const highestSavingCity = rows.reduce((max, r) =>
    r.totalSavings > max.totalSavings ? r : max
  );

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0B192C]">
            5-City On-Road Price Comparison ({vehicleLabel})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Compare state RTO tax, fleet insurance, and total net savings across India&apos;s top 5 metros. Click any city to switch pricing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold shrink-0">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]">
            <TrendingDown className="w-3.5 h-3.5 text-[#059669]" />
            Lowest: {lowestPoolCity.city} ({formatLakhs(lowestPoolCity.poolOnRoad)})
          </span>
        </div>
      </div>

      {/* Interactive Bar Chart */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-5 text-[11px] font-semibold text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-2.5 rounded-xs bg-[#CBD5E1] inline-block" />
            Solo Showroom On-Road
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-2.5 rounded-xs bg-[#059669] inline-block" />
            Bharat AutoPool On-Road
          </span>
        </div>

        <div className="space-y-3">
          {rows.map((row) => {
            const isSelected = row.city === selectedCity;
            const isLowest = row.city === lowestPoolCity.city;
            const isBestSavings = row.city === highestSavingCity.city;
            const soloWidth = Math.max(20, Math.round((row.soloOnRoad / maxSolo) * 100));
            const poolWidth = Math.max(18, Math.round((row.poolOnRoad / maxSolo) * 100));

            return (
              <button
                key={row.city}
                type="button"
                onClick={() => onSelectCity(row.city)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#F8FAFC] border-[#0B192C] ring-2 ring-[#0B192C]/10'
                    : 'bg-white border-[#E2E8F0] hover:border-[#0B192C]/35'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <MapPin
                      className={`w-3.5 h-3.5 ${
                        isSelected ? 'text-[#0B192C]' : 'text-[#64748B]'
                      }`}
                    />
                    <span className="text-sm font-extrabold text-[#0B192C]">{row.city}</span>
                    <span className="text-[11px] font-semibold text-[#64748B]">
                      RTO {row.rtoPctLabel}
                    </span>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#0B192C] text-white text-[10px] font-bold">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Active
                      </span>
                    )}
                    {isLowest && (
                      <span className="px-1.5 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-[10px] font-bold">
                        Lowest On-Road
                      </span>
                    )}
                    {isBestSavings && !isLowest && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                        Max Savings
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs tabular-nums">
                    <span className="text-[#64748B] line-through hidden sm:inline">
                      {formatINR(row.soloOnRoad)}
                    </span>
                    <span className="font-extrabold text-[#0B192C]">
                      {formatINR(row.poolOnRoad)}
                    </span>
                    <span className="font-bold text-[#059669]">
                      -{formatINR(row.totalSavings)}
                    </span>
                  </div>
                </div>

                {/* Paired horizontal bars */}
                <div className="space-y-1.5">
                  <div className="h-2.5 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#CBD5E1] rounded-full transition-all duration-300"
                      style={{ width: `${soloWidth}%` }}
                    />
                  </div>
                  <div className="h-3 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isSelected ? 'bg-[#059669]' : 'bg-[#0B192C]'
                      }`}
                      style={{ width: `${poolWidth}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Breakdown Table */}
      <div className="overflow-x-auto pt-2 border-t border-[#E2E8F0]">
        <table className="w-full text-xs text-left border-collapse tabular-nums">
          <thead>
            <tr className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider border-b border-[#E2E8F0]">
              <th className="py-2 pr-3">City</th>
              <th className="py-2 px-3 text-right">RTO Tax</th>
              <th className="py-2 px-3 text-right">Fleet Ins.</th>
              <th className="py-2 px-3 text-right">TCS + FASTag</th>
              <th className="py-2 pl-3 text-right">Net Savings</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {rows.map((r) => (
              <tr
                key={r.city}
                onClick={() => onSelectCity(r.city)}
                className={`cursor-pointer transition-colors ${
                  r.city === selectedCity ? 'bg-[#ECFDF5]/45 font-bold' : 'hover:bg-[#F8FAFC]'
                }`}
              >
                <td className="py-2.5 pr-3 font-semibold text-[#0B192C]">
                  {r.city} <span className="text-[10px] text-[#64748B]">({r.rtoPctLabel})</span>
                </td>
                <td className="py-2.5 px-3 text-right text-[#44474C]">{formatINR(r.poolRto)}</td>
                <td className="py-2.5 px-3 text-right text-[#44474C]">{formatINR(r.poolInsurance)}</td>
                <td className="py-2.5 px-3 text-right text-[#44474C]">
                  {formatINR(r.poolTcs + r.fastagAndReg)}
                </td>
                <td className="py-2.5 pl-3 text-right font-extrabold text-[#059669]">
                  {formatINR(r.totalSavings)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
