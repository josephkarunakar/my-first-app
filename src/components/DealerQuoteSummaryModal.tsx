import React from 'react';
import { Award, Printer, ShieldCheck, X } from 'lucide-react';
import { DealerBid, DealerPartner, NegotiationPool } from '../admin/adminTypes';
import { formatAdminINR, formatAdminLakhs } from '../admin/adminData';
import { rankDealerBids } from '../utils/dealerScoring';

interface DealerQuoteSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  pool: NegotiationPool | null;
  bids: DealerBid[];
  dealers: DealerPartner[];
}

export const DealerQuoteSummaryModal: React.FC<DealerQuoteSummaryModalProps> = ({
  isOpen,
  onClose,
  pool,
  bids,
  dealers,
}) => {
  if (!isOpen || !pool) return null;

  const poolBids = bids
    .filter((b) => b.poolId === pool.id)
    .slice()
    .sort((a, b) => a.offeredOnRoadPrice - b.offeredOnRoadPrice);

  const scoreMap = rankDealerBids(poolBids, pool.standardOnRoadPrice, pool.targetBuyers, dealers);
  const winningBid = poolBids.find((b) => b.status === 'Accepted') || poolBids[0];
  const finalPrice =
    pool.finalNegotiatedPrice ?? winningBid?.offeredOnRoadPrice ?? pool.standardOnRoadPrice;
  const savings = Math.max(0, pool.standardOnRoadPrice - finalPrice);
  const savingsPct =
    pool.standardOnRoadPrice > 0
      ? ((savings / pool.standardOnRoadPrice) * 100).toFixed(1)
      : '0.0';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/60 backdrop-blur-xs p-4 overflow-y-auto print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-summary-title"
    >
      <div className="w-full max-w-3xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden my-6 print:border-0 print:shadow-none print:my-0 print:max-w-none">
        {/* Screen-only toolbar */}
        <div className="bg-[#0B192C] text-white px-6 py-3.5 flex items-center justify-between gap-3 print:hidden">
          <div className="text-xs font-bold flex items-center gap-2">
            <Award className="w-4 h-4 text-[#82F5C1]" />
            <span>Printable Dealer Quote Comparison &amp; Summary Sheet</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="h-8 px-3.5 bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quote summary sheet"
              className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 md:p-8 space-y-6 text-[#0F172A]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-[#0B192C]">
            <div>
              <div className="flex items-center gap-2 text-[#0B192C]">
                <ShieldCheck className="w-5 h-5 text-[#059669]" />
                <span className="text-lg font-extrabold tracking-tight">Bharat AutoPool</span>
              </div>
              <h2 id="quote-summary-title" className="text-xl font-extrabold mt-2">
                Official Dealer Quote Summary Sheet
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                {pool.brand} {pool.vehicleModel} ({pool.variant}) · {pool.city} Cohort
              </p>
            </div>
            <div className="text-left sm:text-right text-xs tabular-nums">
              <div className="font-mono-tabular font-bold text-[#0B192C]">
                REF: {pool.id.toUpperCase()}
              </div>
              <div className="text-[#64748B] mt-0.5">
                Issued: {new Date().toLocaleDateString('en-IN')}
              </div>
              <div className="text-[#059669] font-bold mt-0.5">
                Valid Until: {pool.quoteValidUntil || '2026-11-27'}
              </div>
            </div>
          </div>

          {/* Executive Summary KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Cohort Buyers</div>
              <div className="text-lg font-extrabold text-[#0B192C] mt-0.5">
                {pool.bookedBuyers} / {pool.targetBuyers}
              </div>
            </div>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Escrow Held</div>
              <div className="text-lg font-extrabold text-[#0B192C] mt-0.5">
                {formatAdminINR(pool.bookedBuyers * 5000)}
              </div>
            </div>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Awarded Price</div>
              <div className="text-lg font-extrabold text-[#0B192C] mt-0.5">
                {formatAdminLakhs(finalPrice)}
              </div>
            </div>
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3.5">
              <div className="text-[10px] font-bold uppercase text-[#065F46]">Net Group Savings</div>
              <div className="text-lg font-extrabold text-[#059669] mt-0.5">
                -{formatAdminINR(savings)} ({savingsPct}%)
              </div>
            </div>
          </div>

          {/* Competing Bids Comparison Table */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] mb-2">
              Competing Dealer Bids &amp; Auto-Rank Scores ({poolBids.length})
            </h3>
            <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] uppercase text-[#64748B]">
                    <th className="py-2.5 px-4">Rank</th>
                    <th className="py-2.5 px-4">Dealer Partner</th>
                    <th className="py-2.5 px-4 text-right">On-Road Bid</th>
                    <th className="py-2.5 px-4 text-right">Savings</th>
                    <th className="py-2.5 px-4">SLA / VIN</th>
                    <th className="py-2.5 px-4 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {poolBids.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-5 text-center text-[#64748B]">
                        No competing bids recorded for this pool yet.
                      </td>
                    </tr>
                  ) : (
                    poolBids.map((bid) => {
                      const info = scoreMap.get(bid.id);
                      const bidSavings = Math.max(0, pool.standardOnRoadPrice - bid.offeredOnRoadPrice);
                      return (
                        <tr key={bid.id} className={info?.isTopPick ? 'bg-[#ECFDF5]/50' : ''}>
                          <td className="py-2.5 px-4 font-extrabold text-[#0B192C]">
                            #{info?.rank ?? '-'}
                          </td>
                          <td className="py-2.5 px-4">
                            <div className="font-bold text-[#0B192C]">{bid.dealerName}</div>
                            <div className="text-[10px] text-[#64748B]">
                              {bid.perks.join(', ') || 'Standard fleet package'}
                            </div>
                          </td>
                          <td className="py-2.5 px-4 text-right font-bold">
                            {formatAdminINR(bid.offeredOnRoadPrice)}
                          </td>
                          <td className="py-2.5 px-4 text-right font-bold text-[#059669]">
                            -{formatAdminINR(bidSavings)}
                          </td>
                          <td className="py-2.5 px-4">
                            {bid.deliverySlaDays}d SLA · {bid.guaranteedVinUnits} VINs
                          </td>
                          <td className="py-2.5 px-4 text-right font-extrabold text-[#0B192C]">
                            {info?.score ?? 0}/100 ({info?.tierLabel})
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-bold text-[#0B192C]">
                Awarded Dealer: {pool.assignedDealer || winningBid?.dealerName || 'Pending Selection'}
              </div>
              <div className="text-[#64748B] mt-0.5">
                All prices include ex-showroom, state RTO registration, FASTag, and TCS as quoted by partner desk.
              </div>
            </div>
            <div className="text-right font-mono-tabular text-[11px] text-[#64748B]">
              Authorized Operations Desk
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
