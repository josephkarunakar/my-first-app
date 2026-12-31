import React, { useMemo, useState } from 'react';
import { Car, CheckCircle2, RefreshCcw, X } from 'lucide-react';
import { formatINR, formatLakhs } from '../data/poolsData';

interface ExchangeEstimatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  newCarOnRoadPrice: number;
  poolSavings: number;
  vehicleLabel: string;
}

const BRAND_RETENTION: Record<string, number> = {
  Toyota: 0.92,
  Honda: 0.85,
  Hyundai: 0.84,
  'Maruti Suzuki': 0.86,
  Mahindra: 0.82,
  Tata: 0.80,
  Kia: 0.83,
  Other: 0.74,
};

export const ExchangeEstimatorModal: React.FC<ExchangeEstimatorModalProps> = ({
  isOpen,
  onClose,
  newCarOnRoadPrice,
  poolSavings,
  vehicleLabel,
}) => {
  const [brand, setBrand] = useState('Hyundai');
  const [year, setYear] = useState(2020);
  const [kmDriven, setKmDriven] = useState(42000);
  const [originalPrice, setOriginalPrice] = useState(950000);
  const [condition, setCondition] = useState<'Excellent' | 'Good' | 'Fair'>('Good');
  const [owners, setOwners] = useState<1 | 2 | 3>(1);

  const valuation = useMemo(() => {
    const age = Math.max(0, 2026 - year);
    const retention = BRAND_RETENTION[brand] ?? 0.78;
    const ageFactor = Math.max(0.24, Math.pow(0.87, age));
    const kmPenalty = Math.max(0.75, 1 - Math.max(0, kmDriven - age * 10000) / 180000);
    const condFactor = condition === 'Excellent' ? 1.07 : condition === 'Good' ? 1.0 : 0.86;
    const ownerFactor = owners === 1 ? 1.0 : owners === 2 ? 0.92 : 0.84;

    const mid = Math.round((originalPrice * ageFactor * retention * kmPenalty * condFactor * ownerFactor) / 5000) * 5000;
    const min = Math.max(40000, Math.round((mid * 0.93) / 5000) * 5000);
    const max = Math.round((mid * 1.06) / 5000) * 5000;
    const exchangeBonus = 25000;
    const effectiveNetPayable = Math.max(0, newCarOnRoadPrice - mid - exchangeBonus);

    return { min, mid, max, exchangeBonus, effectiveNetPayable };
  }, [brand, year, kmDriven, originalPrice, condition, owners, newCarOnRoadPrice]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exchange-modal-title"
    >
      <div className="w-full max-w-xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#059669] text-white flex items-center justify-center">
              <RefreshCcw className="w-4 h-4" />
            </div>
            <div>
              <h2 id="exchange-modal-title" className="text-base font-extrabold text-[#0B192C]">
                Old Car Exchange Value Estimator
              </h2>
              <p className="text-xs text-[#64748B]">
                Combine fleet savings + exchange bonus on {vehicleLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close exchange estimator"
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#E2E8F0]/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-[#0F172A] mb-1.5">Current Car Brand</label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg font-semibold text-[#0B192C]"
              >
                {Object.keys(BRAND_RETENTION).map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#0F172A] mb-1.5">
                Purchase Year: {year}
              </label>
              <input
                type="range"
                min={2014}
                max={2025}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full autopool-range mt-2"
              />
            </div>

            <div>
              <label className="block font-bold text-[#0F172A] mb-1.5">
                Original Ex-Showroom Paid (₹)
              </label>
              <input
                type="number"
                step={50000}
                min={200000}
                max={6000000}
                value={originalPrice}
                onChange={(e) => setOriginalPrice(Math.max(100000, Number(e.target.value)))}
                className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-lg font-bold text-[#0B192C] tabular-nums"
              />
            </div>

            <div>
              <label className="block font-bold text-[#0F172A] mb-1.5">
                Kilometers Driven: {kmDriven.toLocaleString('en-IN')} km
              </label>
              <input
                type="range"
                min={5000}
                max={160000}
                step={5000}
                value={kmDriven}
                onChange={(e) => setKmDriven(Number(e.target.value))}
                className="w-full autopool-range mt-2"
              />
            </div>

            <div>
              <label className="block font-bold text-[#0F172A] mb-1.5">Vehicle Condition</label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F1F5F9] rounded-lg">
                {(['Excellent', 'Good', 'Fair'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCondition(c)}
                    className={`py-1.5 text-[11px] font-bold rounded-md cursor-pointer ${
                      condition === c ? 'bg-white text-[#0B192C] shadow-xs' : 'text-[#64748B]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#0F172A] mb-1.5">Ownership</label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F1F5F9] rounded-lg">
                {([1, 2, 3] as const).map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOwners(o)}
                    className={`py-1.5 text-[11px] font-bold rounded-md cursor-pointer ${
                      owners === o ? 'bg-white text-[#0B192C] shadow-xs' : 'text-[#64748B]'
                    }`}
                  >
                    {o === 1 ? '1st' : o === 2 ? '2nd' : '3rd+'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-[#0B192C] text-white rounded-xl p-5 space-y-3 tabular-nums">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Car className="w-4 h-4 text-[#82F5C1]" />
                Estimated Trade-In Range
              </div>
              <span className="text-xs font-bold text-[#82F5C1]">
                +{formatINR(valuation.exchangeBonus)} Fleet Bonus
              </span>
            </div>
            <div className="text-2xl font-extrabold">
              {formatLakhs(valuation.min)} – {formatLakhs(valuation.max)}
            </div>
            <div className="pt-3 border-t border-white/15 grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-slate-300">New Pool On-Road</div>
                <div className="font-bold text-white">{formatINR(newCarOnRoadPrice)}</div>
              </div>
              <div className="text-right">
                <div className="text-[#82F5C1] font-semibold">Est. Net Upgrade Payable</div>
                <div className="text-base font-extrabold text-[#82F5C1]">
                  {formatINR(valuation.effectiveNetPayable)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#82F5C1]" />
              Combined benefit includes {formatINR(poolSavings)} pool rebate +{' '}
              {formatINR(valuation.exchangeBonus)} exchange bonus.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
