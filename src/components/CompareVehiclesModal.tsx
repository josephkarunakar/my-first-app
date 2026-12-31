import React from 'react';
import { ArrowRight, CheckCircle2, Scale, X } from 'lucide-react';
import { CarPool, CityCode } from '../types';
import { computeOnRoadBreakup, formatINR } from '../data/poolsData';
import { VehicleImage } from './BrandEmblem';

interface CompareVehiclesModalProps {
  isOpen: boolean;
  onClose: () => void;
  pools: CarPool[];
  selectedCity: CityCode;
  onRemovePool: (poolId: string) => void;
  onInspectPool: (poolId: string) => void;
}

export const CompareVehiclesModal: React.FC<CompareVehiclesModalProps> = ({
  isOpen,
  onClose,
  pools,
  selectedCity,
  onRemovePool,
  onInspectPool,
}) => {
  if (!isOpen) return null;

  const computed = pools.map((pool) => {
    const v = pool.variants[0];
    const w = pool.wheels[0];
    const breakup = computeOnRoadBreakup(
      v.exShowroom,
      v.poolDiscount,
      w?.priceDelta ?? 0,
      v.fuel,
      selectedCity
    );
    const effectiveOnRoad = pool.publishedDealerQuote ?? breakup.poolOnRoad;
    const marketOnRoad =
      pool.publishedDealerQuote && pool.standardOnRoadRef
        ? pool.standardOnRoadRef
        : breakup.soloOnRoad;
    const savings = Math.max(0, marketOnRoad - effectiveOnRoad);
    const fillPct = Math.min(100, Math.round((pool.bookedCount / pool.targetCount) * 100));
    return {
      pool,
      variant: v,
      effectiveOnRoad,
      marketOnRoad,
      savings,
      fillPct,
    };
  });

  const bestSavings = Math.max(...computed.map((c) => c.savings), 0);
  const lowestPrice = Math.min(...computed.map((c) => c.effectiveOnRoad), Infinity);
  const fastestWait = Math.min(...computed.map((c) => c.variant.poolWaitWeeks), Infinity);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
    >
      <div className="w-full max-w-5xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0B192C] text-white flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h2 id="compare-modal-title" className="text-base font-extrabold text-[#0B192C]">
                Side-by-Side Vehicle Comparison ({selectedCity} On-Road)
              </h2>
              <p className="text-xs text-[#64748B]">
                Comparing {computed.length} selected cohorts on savings, specs, and delivery SLA
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#E2E8F0]/60 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-auto flex-1 p-6">
          {computed.length < 2 ? (
            <div className="py-12 text-center text-sm text-[#64748B]">
              Select at least 2 vehicles from the pool grid to compare side-by-side.
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[640px] tabular-nums">
              <thead>
                <tr>
                  <th className="w-44 py-3 pr-4 align-bottom text-xs font-bold text-[#64748B] uppercase tracking-wider">
                    Attribute
                  </th>
                  {computed.map((item) => (
                    <th key={item.pool.id} className="px-3 pb-4 align-top">
                      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 space-y-2.5 relative">
                        <button
                          type="button"
                          onClick={() => onRemovePool(item.pool.id)}
                          aria-label={`Remove ${item.pool.brand} ${item.pool.model}`}
                          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#64748B] hover:text-[#BA1A1A] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <div className="aspect-[16/10] rounded-lg overflow-hidden bg-white border border-[#E2E8F0]">
                          <VehicleImage
                            src={item.pool.imageUrl}
                            alt={`${item.pool.brand} ${item.pool.model}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="text-sm font-extrabold text-[#0B192C]">
                            {item.pool.brand} {item.pool.model}
                          </div>
                          <div className="text-[11px] font-medium text-[#64748B] truncate">
                            {item.variant.name}
                          </div>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                <tr>
                  <td className="py-3 pr-4 font-bold text-[#44474C]">Effective On-Road</td>
                  {computed.map((item) => {
                    const isBest = item.effectiveOnRoad === lowestPrice;
                    return (
                      <td key={item.pool.id} className="py-3 px-3">
                        <div className="text-base font-extrabold text-[#0B192C]">
                          {formatINR(item.effectiveOnRoad)}
                        </div>
                        <div className="text-[11px] text-[#64748B] line-through">
                          {formatINR(item.marketOnRoad)}
                        </div>
                        {isBest && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#059669]">
                            <CheckCircle2 className="w-3 h-3" /> Lowest Price
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-[#44474C]">Verified Group Savings</td>
                  {computed.map((item) => {
                    const isBest = item.savings === bestSavings;
                    return (
                      <td key={item.pool.id} className="py-3 px-3">
                        <span className="text-sm font-extrabold text-[#059669]">
                          {formatINR(item.savings)}
                        </span>
                        {isBest && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#059669] text-[10px] font-bold">
                            Best
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-[#44474C]">Powertrain &amp; Fuel</td>
                  {computed.map((item) => (
                    <td key={item.pool.id} className="py-3 px-3 font-semibold text-[#0F172A]">
                      {item.variant.fuel} · {item.variant.transmission}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-[#44474C]">Power / Torque</td>
                  {computed.map((item) => (
                    <td key={item.pool.id} className="py-3 px-3 font-semibold text-[#0F172A]">
                      {item.variant.power} / {item.variant.torque}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-[#44474C]">Mileage / Range</td>
                  {computed.map((item) => (
                    <td key={item.pool.id} className="py-3 px-3 font-semibold text-[#0F172A]">
                      {item.variant.efficiency}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-[#44474C]">Pool Delivery Wait</td>
                  {computed.map((item) => {
                    const isBest = item.variant.poolWaitWeeks === fastestWait;
                    return (
                      <td key={item.pool.id} className="py-3 px-3">
                        <span className="font-bold text-[#0B192C]">
                          {item.variant.poolWaitWeeks} weeks
                        </span>{' '}
                        <span className="text-[#64748B]">
                          (vs {item.variant.soloWaitWeeks}w solo)
                        </span>
                        {isBest && (
                          <div className="text-[10px] font-bold text-[#059669] mt-0.5">
                            Fastest Allocation
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold text-[#44474C]">Cohort Fill Status</td>
                  {computed.map((item) => (
                    <td key={item.pool.id} className="py-3 px-3">
                      <div className="font-bold text-[#0B192C]">
                        {item.pool.bookedCount}/{item.pool.targetCount} buyers ({item.fillPct}%)
                      </div>
                      <div className="text-[11px] text-[#64748B]">{item.pool.city}</div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 pr-4" />
                  {computed.map((item) => (
                    <td key={item.pool.id} className="py-4 px-3">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onInspectPool(item.pool.id);
                        }}
                        className="w-full h-10 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-bold rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        Inspect Pool
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
