import React, { useMemo, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { CarPool, CityCode } from '../types';
import { DEALERSHIP_HUBS, formatINR } from '../data/poolsData';

interface CommitmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  pool: CarPool;
  variantName: string;
  colorName: string;
  wheelSize: string;
  exShowroom: number;
  poolSavings: number;
  onRoadPoolPrice: number;
  selectedCity: CityCode;
  onConfirmCommitment: (details: {
    buyerName: string;
    buyerPhone: string;
    dealerName: string;
  }) => void;
}

export const CommitmentModal: React.FC<CommitmentModalProps> = ({
  isOpen,
  onClose,
  pool,
  variantName,
  colorName,
  wheelSize,
  poolSavings,
  onRoadPoolPrice,
  selectedCity,
  onConfirmCommitment,
}) => {
  const cityDealers = useMemo(
    () => DEALERSHIP_HUBS.filter((d) => d.city === selectedCity),
    [selectedCity]
  );

  const [buyerName, setBuyerName] = useState('Arjun Mehta');
  const [buyerPhone, setBuyerPhone] = useState('+91 98450 22914');
  const [dealerName, setDealerName] = useState(
    cityDealers[0]?.name || DEALERSHIP_HUBS[0].name
  );
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || buyerPhone.trim().length < 8) {
      setErrorMsg('Please enter your full name and valid mobile number for escrow receipt.');
      return;
    }
    setErrorMsg('');
    onConfirmCommitment({
      buyerName: buyerName.trim(),
      buyerPhone: buyerPhone.trim(),
      dealerName,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B192C]/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="commit-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#E2E8F0] shadow-[0_12px_32px_-4px_rgba(11,25,44,0.2)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
          <div>
            <h2 id="commit-modal-title" className="text-lg font-extrabold text-[#0B192C]">
              Lock Refundable Pool Slot
            </h2>
            <p className="text-xs text-[#64748B]">
              {pool.brand} {pool.model} · {variantName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close commitment sheet"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Summary Box */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 space-y-2 text-xs tabular-nums">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Configuration</span>
              <span className="font-semibold text-[#0F172A]">
                {colorName} · {wheelSize}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Pool On-Road ({selectedCity})</span>
              <span className="font-bold text-[#0B192C]">{formatINR(onRoadPoolPrice)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#059669] font-semibold">Locked Fleet Savings</span>
              <span className="font-extrabold text-[#059669]">{formatINR(poolSavings)}</span>
            </div>
          </div>

          <div className="space-y-3.5">
            <div>
              <label htmlFor="buyer-name" className="block text-xs font-semibold text-[#44474C] mb-1.5">
                Allottee Full Name (as per PAN / RC)
              </label>
              <input
                id="buyer-name"
                type="text"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                required
              />
            </div>

            <div>
              <label htmlFor="buyer-phone" className="block text-xs font-semibold text-[#44474C] mb-1.5">
                Mobile Number for UPI / VIN Updates
              </label>
              <input
                id="buyer-phone"
                type="tel"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C] tabular-nums"
                required
              />
            </div>

            <div>
              <label htmlFor="dealer-hub" className="block text-xs font-semibold text-[#44474C] mb-1.5">
                Preferred {selectedCity} Delivery Hub
              </label>
              <select
                id="dealer-hub"
                value={dealerName}
                onChange={(e) => setDealerName(e.target.value)}
                className="w-full h-11 px-3.5 text-sm font-medium bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C] cursor-pointer"
              >
                {cityDealers.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.zone})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-[#BA1A1A]">{errorMsg}</p>
          )}

          <div className="flex items-start gap-2.5 text-xs text-[#44474C] bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3.5">
            <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
            <span>
              Your {formatINR(pool.escrowTokenAmount)} escrow token is 100% refundable at any time
              before chassis VIN confirmation.
            </span>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 text-sm font-semibold text-[#0B192C] bg-white border border-[#0B192C] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-[2] h-12 text-sm font-bold text-white bg-[#0B192C] rounded-lg hover:bg-[#162B47] cursor-pointer tabular-nums"
            >
              Confirm {formatINR(pool.escrowTokenAmount)} Escrow
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
