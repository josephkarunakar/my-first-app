import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DealerPartner, NegotiationPool, PoolNegotiationStatus } from '../adminTypes';
import { formatAdminINR } from '../adminData';

interface UpdateQuoteModalProps {
  pool: NegotiationPool | null;
  dealers: DealerPartner[];
  onClose: () => void;
  onSaveQuote: (
    poolId: string,
    negotiatedPrice: number,
    assignedDealer: string,
    status: PoolNegotiationStatus
  ) => void;
}

export const UpdateQuoteModal: React.FC<UpdateQuoteModalProps> = ({
  pool,
  dealers,
  onClose,
  onSaveQuote,
}) => {
  const [negotiatedPrice, setNegotiatedPrice] = useState<number>(0);
  const [assignedDealer, setAssignedDealer] = useState<string>('');
  const [status, setStatus] = useState<PoolNegotiationStatus>('Quote Updated');

  useEffect(() => {
    if (!pool) return;
    const defaultSuggested =
      pool.finalNegotiatedPrice ?? Math.round(pool.standardOnRoadPrice * 0.94);
    setNegotiatedPrice(defaultSuggested);

    const cityMatch = dealers.find((d) => d.city === pool.city) || dealers[0];
    setAssignedDealer(pool.assignedDealer || cityMatch?.dealerName || '');
    setStatus(
      pool.status === 'Ready for Negotiation' ? 'Quote Updated' : pool.status
    );
  }, [pool, dealers]);

  if (!pool) return null;

  const savings = Math.max(0, pool.standardOnRoadPrice - negotiatedPrice);
  const savingsPct = ((savings / pool.standardOnRoadPrice) * 100).toFixed(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (negotiatedPrice <= 0) return;
    onSaveQuote(pool.id, negotiatedPrice, assignedDealer, status);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-[#E2E8F0] rounded-2xl shadow-[0_12px_32px_-4px_rgba(11,25,44,0.2)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div>
            <h2 id="quote-modal-title" className="text-base font-extrabold text-[#0B192C]">
              Update Negotiated Deal Quote
            </h2>
            <p className="text-xs text-[#64748B]">
              {pool.vehicleModel} ({pool.variant}) · {pool.city} · {pool.bookedBuyers}/
              {pool.targetBuyers} Buyers
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-2 gap-4 text-xs tabular-nums">
            <div>
              <div className="text-[#64748B]">Standard Market On-Road</div>
              <div className="text-base font-bold text-[#0F172A] mt-0.5">
                {formatAdminINR(pool.standardOnRoadPrice)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[#059669] font-semibold">Computed Pool Savings</div>
              <div className="text-base font-extrabold text-[#059669] mt-0.5">
                {formatAdminINR(savings)} ({savingsPct}%)
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="negotiated-price-input"
              className="block text-xs font-bold text-[#0F172A] mb-1.5"
            >
              Final Negotiated On-Road Price (₹)
            </label>
            <div className="flex items-center h-11 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden focus-within:border-[#0B192C]">
              <span className="px-3 text-sm font-bold text-[#64748B] border-r border-[#E2E8F0]">
                ₹
              </span>
              <input
                id="negotiated-price-input"
                type="number"
                min={50000}
                step={1000}
                value={negotiatedPrice}
                onChange={(e) => setNegotiatedPrice(Number(e.target.value))}
                className="w-full px-3 text-sm font-extrabold text-[#0B192C] tabular-nums focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="winning-dealer-select"
              className="block text-xs font-bold text-[#0F172A] mb-1.5"
            >
              Winning Authorized Dealer Hub
            </label>
            <select
              id="winning-dealer-select"
              value={assignedDealer}
              onChange={(e) => setAssignedDealer(e.target.value)}
              className="w-full h-11 px-3 text-sm font-medium bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C] cursor-pointer"
            >
              {dealers.map((d) => (
                <option key={d.id} value={d.dealerName}>
                  {d.dealerName} ({d.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Negotiation Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                ['Quote Updated', 'Deal Locked', 'Ready for Negotiation'] as PoolNegotiationStatus[]
              ).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`py-2 px-2.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                    status === s
                      ? 'bg-[#0B192C] text-white border-[#0B192C]'
                      : 'bg-[#F8FAFC] text-[#44474C] border-[#E2E8F0]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 text-sm font-semibold text-[#0B192C] bg-white border border-[#0B192C] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-[2] h-11 text-sm font-bold text-white bg-[#0B192C] rounded-lg hover:bg-[#162B47] cursor-pointer"
            >
              Publish Deal Quote
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
