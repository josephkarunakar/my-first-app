import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Download,
  Gavel,
  MessageSquare,
  PhoneCall,
  Printer,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  TicketCheck,
  Truck,
} from 'lucide-react';
import {
  DealerBid,
  DealerPartner,
  NegotiationPool,
  PoolBuyerDecision,
  PoolBuyerSlot,
} from '../adminTypes';
import { formatAdminINR, formatAdminLakhs } from '../adminData';
import { exportToCsv } from '../../utils/exportCsv';
import { rankDealerBids } from '../../utils/dealerScoring';
import { PrintableReceiptData } from '../../components/ReceiptVoucherModal';

interface PoolNegotiationSectionProps {
  pool: NegotiationPool;
  allPools: NegotiationPool[];
  buyers: PoolBuyerSlot[];
  dealers: DealerPartner[];
  dealerBids: DealerBid[];
  globalSearchQuery: string;
  onBackToPools: () => void;
  onSelectPool: (poolId: string) => void;
  onPublishFinalQuote: (
    poolId: string,
    negotiatedPrice: number,
    assignedDealer: string,
    validUntil: string
  ) => void;
  onAcceptDealerBid: (bidId: string, validUntil: string) => void;
  onProcessBuyerRefund: (bookingId: string) => void;
  onSendDealerVoucher: (bookingId: string) => void;
  onCallCustomer: (customerName: string, phone: string) => void;
  onPrintVoucher: (data: PrintableReceiptData) => void;
  onOpenFulfillment: (buyer: PoolBuyerSlot) => void;
  onPrintQuoteSummary?: () => void;
  onOpenNegotiationChat?: () => void;
}

type DecisionTab = 'All' | 'Confirmed Deal' | 'Awaiting Response' | 'Refund Requested';

export const PoolNegotiationSection: React.FC<PoolNegotiationSectionProps> = ({
  pool,
  allPools,
  buyers,
  dealers,
  dealerBids,
  globalSearchQuery,
  onBackToPools,
  onSelectPool,
  onPublishFinalQuote,
  onAcceptDealerBid,
  onProcessBuyerRefund,
  onSendDealerVoucher,
  onCallCustomer,
  onPrintVoucher,
  onOpenFulfillment,
  onPrintQuoteSummary,
  onOpenNegotiationChat,
}) => {
  const [negotiatedPrice, setNegotiatedPrice] = useState<number>(
    pool.finalNegotiatedPrice ?? Math.max(50000, pool.standardOnRoadPrice - 115000)
  );
  const [assignedDealer, setAssignedDealer] = useState<string>(
    pool.assignedDealer ||
      dealers.find((d) => d.city === pool.city)?.dealerName ||
      dealers[0]?.dealerName ||
      'Kun Hyundai, Banjara Hills'
  );
  const [quoteValidityDate, setQuoteValidityDate] = useState<string>('2026-11-27');
  const [decisionTab, setDecisionTab] = useState<DecisionTab>('All');
  const [tableSearch, setTableSearch] = useState<string>('');

  useEffect(() => {
    setNegotiatedPrice(
      pool.finalNegotiatedPrice ?? Math.max(50000, pool.standardOnRoadPrice - 115000)
    );
    setAssignedDealer(
      pool.assignedDealer ||
        dealers.find((d) => d.city === pool.city)?.dealerName ||
        dealers[0]?.dealerName ||
        'Kun Hyundai, Banjara Hills'
    );
  }, [pool.id, pool.finalNegotiatedPrice, pool.standardOnRoadPrice, pool.assignedDealer, pool.city, dealers]);

  const poolBuyers = useMemo((): PoolBuyerSlot[] => {
    const matched = buyers.filter((b) => b.poolId === pool.id);
    if (matched.length > 0) return matched;
    // Fallback generated slot list when viewing another pool cohort
    return Array.from({ length: pool.bookedBuyers }, (_, i): PoolBuyerSlot => {
      const idx = i + 1;
      const status: PoolBuyerDecision =
        idx <= Math.ceil(pool.bookedBuyers * 0.7)
          ? 'Confirmed Deal'
          : idx <= Math.ceil(pool.bookedBuyers * 0.9)
          ? 'Awaiting Response'
          : 'Refund Requested';
      return {
        bookingId: `BAP-${pool.city.slice(0, 3).toUpperCase()}-${3100 + idx}`,
        poolId: pool.id,
        customerName: `Registered Buyer #${idx}`,
        customerPhone: `+91 98${String(400 + idx).padStart(3, '0')} ${String(12010 + idx * 7)}`,
        variant: pool.variant,
        color: idx % 2 === 0 ? 'Pearl White' : 'Midnight Navy',
        razorpayPaymentId: `pay_P9z${String(100 + idx)}xM${String(40 + idx)}`,
        decisionStatus: status,
        voucherSent: false,
      };
    });
  }, [buyers, pool]);

  const counts = useMemo(() => {
    return {
      all: poolBuyers.length,
      confirmed: poolBuyers.filter((b) => b.decisionStatus === 'Confirmed Deal').length,
      awaiting: poolBuyers.filter((b) => b.decisionStatus === 'Awaiting Response').length,
      refund: poolBuyers.filter((b) => b.decisionStatus === 'Refund Requested').length,
    };
  }, [poolBuyers]);

  const filteredBuyers = useMemo(() => {
    const q = (tableSearch || globalSearchQuery).trim().toLowerCase();
    return poolBuyers.filter((b) => {
      if (decisionTab !== 'All' && b.decisionStatus !== decisionTab) return false;
      if (!q) return true;
      return `${b.bookingId} ${b.customerName} ${b.customerPhone} ${b.variant} ${b.color} ${b.razorpayPaymentId}`
        .toLowerCase()
        .includes(q);
    });
  }, [poolBuyers, decisionTab, tableSearch, globalSearchQuery]);

  const rankedDealerBids = useMemo(() => {
    return dealerBids
      .filter((b) => b.poolId === pool.id)
      .slice()
      .sort((a, b) => a.offeredOnRoadPrice - b.offeredOnRoadPrice);
  }, [dealerBids, pool.id]);

  const bidScoreMap = useMemo(
    () =>
      rankDealerBids(
        rankedDealerBids,
        pool.standardOnRoadPrice,
        pool.targetBuyers,
        dealers
      ),
    [rankedDealerBids, pool.standardOnRoadPrice, pool.targetBuyers, dealers]
  );

  const handleExportBuyersCsv = () => {
    exportToCsv(
      `buyers-${pool.id}.csv`,
      [
        'Booking ID',
        'Customer Name',
        'Phone',
        'Variant',
        'Color',
        'Razorpay Payment ID',
        'Decision Status',
        'Voucher Sent',
      ],
      filteredBuyers.map((b) => [
        b.bookingId,
        b.customerName,
        b.customerPhone,
        b.variant,
        b.color,
        b.razorpayPaymentId,
        b.decisionStatus,
        b.voucherSent ? 'Yes' : 'No',
      ])
    );
  };

  const customerSavings = Math.max(0, pool.standardOnRoadPrice - negotiatedPrice);
  const savingsPct =
    pool.standardOnRoadPrice > 0
      ? ((customerSavings / pool.standardOnRoadPrice) * 100).toFixed(1)
      : '0.0';

  const escrowCollected = pool.bookedBuyers * 5000;

  const statusPillLabel =
    pool.status === 'Ready for Negotiation'
      ? 'Negotiation Open'
      : pool.status === 'Quote Updated'
      ? 'Quote Published'
      : pool.status;

  const statusPillStyle =
    pool.status === 'Ready for Negotiation'
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : pool.status === 'Quote Updated'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : 'bg-[#0B192C] text-white border-[#0B192C]';

  const getDecisionBadgeStyle = (status: PoolBuyerDecision) => {
    switch (status) {
      case 'Confirmed Deal':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Awaiting Response':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Refund Requested':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Refunded':
        return 'bg-slate-100 text-slate-500 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Pool Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs md:text-sm">
          <button
            type="button"
            onClick={onBackToPools}
            className="inline-flex items-center gap-1.5 font-semibold text-[#64748B] hover:text-[#0B192C] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Active Buyer Pools
          </button>
          <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
          <span className="font-extrabold text-[#0B192C]">
            {pool.vehicleModel} {pool.variant.split(' ')[0]} {pool.variant.split(' ')[1]} —{' '}
            {pool.city} Pool
          </span>
        </nav>

        <div className="flex items-center gap-2">
          <label htmlFor="switch-pool-select" className="text-xs font-semibold text-[#64748B]">
            Pool Cohort:
          </label>
          <select
            id="switch-pool-select"
            value={pool.id}
            onChange={(e) => {
              setDecisionTab('All');
              onSelectPool(e.target.value);
            }}
            className="h-9 px-3 text-xs font-bold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg cursor-pointer"
          >
            {allPools.map((p) => (
              <option key={p.id} value={p.id}>
                {p.vehicleModel} · {p.city} ({p.bookedBuyers}/{p.targetBuyers})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 1. Pool Summary Header Card */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusPillStyle}`}
              >
                {statusPillLabel}
              </span>
              <span className="text-xs font-semibold text-[#64748B]">
                Batch ID: <span className="font-mono-tabular text-[#0B192C]">{pool.id.toUpperCase()}</span>
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold text-[#0B192C] tracking-tight">
              {pool.vehicleModel} {pool.variant} — {pool.city} Pool
            </h2>
            <p className="text-xs text-[#64748B]">
              {pool.brand} · {pool.category} · Target capacity reached for institutional dealer bidding
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-6 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-5 py-4 tabular-nums shrink-0">
            <div>
              <div className="text-[11px] font-semibold text-[#64748B]">City</div>
              <div className="text-base font-extrabold text-[#0B192C] mt-0.5">{pool.city}</div>
            </div>
            <div className="border-l border-[#E2E8F0] pl-4 sm:pl-6">
              <div className="text-[11px] font-semibold text-[#64748B]">Total Locked Slots</div>
              <div className="text-base font-extrabold text-[#059669] mt-0.5">
                {pool.bookedBuyers} / {pool.targetBuyers} Buyers
              </div>
            </div>
            <div className="border-l border-[#E2E8F0] pl-4 sm:pl-6">
              <div className="text-[11px] font-semibold text-[#64748B]">
                Total Escrow Collected
              </div>
              <div className="text-base font-extrabold text-[#0B192C] mt-0.5">
                {formatAdminINR(escrowCollected)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Final Negotiated Price Publisher Card */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
          <div>
            <h3 className="text-base font-extrabold text-[#0B192C]">
              Final Negotiated Price Publisher
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Compare standard city on-road pricing against the winning partner dealer fleet quote
            </p>
          </div>

          {/* Auto-Calculated Emerald Savings Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-extrabold text-[#059669] tabular-nums self-start sm:self-auto">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              Customer Saves {formatAdminINR(customerSavings)} ({savingsPct}% off)
            </span>
          </div>
        </div>

        {/* Side-by-Side Comparison Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Read-only Standard City On-Road Price */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="standard-city-price"
                className="font-bold text-[#44474C]"
              >
                Standard City On-Road Price ({pool.city})
              </label>
              <span className="text-[11px] font-semibold text-[#64748B]">Read-only</span>
            </div>
            <div className="flex items-center h-12 bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg overflow-hidden">
              <span className="px-3.5 text-sm font-bold text-[#64748B] border-r border-[#E2E8F0] h-full flex items-center">
                ₹
              </span>
              <input
                id="standard-city-price"
                type="text"
                readOnly
                value={pool.standardOnRoadPrice.toLocaleString('en-IN')}
                className="w-full px-3.5 text-lg font-extrabold text-[#44474C] bg-transparent tabular-nums focus:outline-none cursor-default"
              />
              <span className="pr-3.5 text-xs font-semibold text-[#64748B] whitespace-nowrap tabular-nums">
                {formatAdminLakhs(pool.standardOnRoadPrice)}
              </span>
            </div>
          </div>

          {/* Editable Final Negotiated Dealer Price */}
          <div className="bg-white border border-[#059669]/40 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="final-negotiated-input"
                className="font-bold text-[#0B192C]"
              >
                Enter Final Negotiated Dealer Price (₹)
              </label>
              <span className="text-[11px] font-bold text-[#059669]">
                {formatAdminLakhs(negotiatedPrice)}
              </span>
            </div>
            <div className="flex items-center h-12 bg-white border border-[#0B192C] rounded-lg overflow-hidden focus-within:ring-3 focus-within:ring-[#059669]/15">
              <span className="px-3.5 text-sm font-bold text-[#059669] border-r border-[#E2E8F0] bg-[#ECFDF5] h-full flex items-center">
                ₹
              </span>
              <input
                id="final-negotiated-input"
                type="number"
                min={50000}
                step={1000}
                value={negotiatedPrice}
                onChange={(e) => setNegotiatedPrice(Math.max(0, Number(e.target.value)))}
                className="w-full px-3.5 text-lg font-extrabold text-[#0B192C] tabular-nums focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Partner Dealer Dropdown + Quote Validity Date + Publish Button */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="assigned-dealer-dropdown"
              className="block text-xs font-bold text-[#0F172A] mb-1.5"
            >
              Assigned Partner Dealer
            </label>
            <select
              id="assigned-dealer-dropdown"
              value={assignedDealer}
              onChange={(e) => setAssignedDealer(e.target.value)}
              className="w-full h-11 px-3.5 text-sm font-semibold text-[#0B192C] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C] cursor-pointer"
            >
              {dealers.map((d) => (
                <option key={d.id} value={d.dealerName}>
                  {d.dealerName} ({d.city})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="quote-validity-date"
              className="block text-xs font-bold text-[#0F172A] mb-1.5"
            >
              Quote Validity Date
            </label>
            <div className="relative flex items-center">
              <Calendar className="w-4 h-4 text-[#64748B] absolute left-3 pointer-events-none" />
              <input
                id="quote-validity-date"
                type="date"
                value={quoteValidityDate}
                onChange={(e) => setQuoteValidityDate(e.target.value)}
                className="w-full h-11 pl-9 pr-3 text-sm font-semibold text-[#0B192C] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg tabular-nums focus:outline-none focus:bg-white focus:border-[#0B192C]"
              />
            </div>
          </div>

          <div className="md:col-span-4">
            <button
              type="button"
              onClick={() =>
                onPublishFinalQuote(
                  pool.id,
                  negotiatedPrice,
                  assignedDealer,
                  quoteValidityDate
                )
              }
              className="w-full h-11 px-4 bg-[#059669] hover:bg-[#047857] active:scale-[0.99] text-white text-xs md:text-sm font-bold rounded-lg inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap shadow-xs"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>Publish Final Quote &amp; Notify All {pool.bookedBuyers} Buyers</span>
            </button>
          </div>
        </div>
      </section>

      {/* Competing Dealer Bids Comparison Panel */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Gavel className="w-4 h-4 text-[#0B192C]" />
              <h3 className="text-base font-extrabold text-[#0B192C]">
                Live Competing Dealer Bids ({rankedDealerBids.length})
              </h3>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Auto-ranked by composite score (price, SLA speed, VIN units, verification).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {onOpenNegotiationChat && (
              <button
                type="button"
                onClick={onOpenNegotiationChat}
                className="h-9 px-3.5 bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Negotiation Chat
              </button>
            )}
            {onPrintQuoteSummary && (
              <button
                type="button"
                onClick={onPrintQuoteSummary}
                className="h-9 px-3.5 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Quote Summary PDF
              </button>
            )}
          </div>
        </div>

        {rankedDealerBids.length === 0 ? (
          <div className="px-6 py-8 text-center text-xs text-[#64748B]">
            No dealer bids submitted for this cohort yet. Switch to the Dealer Bidding Portal to
            submit a live quote.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                  <th className="py-2.5 px-6">Partner Dealer</th>
                  <th className="py-2.5 px-4 text-right">Bid On-Road</th>
                  <th className="py-2.5 px-4 text-right">Savings vs Market</th>
                  <th className="py-2.5 px-4">SLA &amp; VIN Units</th>
                  <th className="py-2.5 px-4">Included Perks</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {rankedDealerBids.map((bid, idx) => {
                  const savings = Math.max(0, pool.standardOnRoadPrice - bid.offeredOnRoadPrice);
                  const isLowest = idx === 0;
                  const scoreInfo = bidScoreMap.get(bid.id);
                  return (
                    <tr
                      key={bid.id}
                      className={scoreInfo?.isTopPick || isLowest ? 'bg-[#ECFDF5]/40' : 'hover:bg-[#F8FAFC]'}
                    >
                      <td className="py-3.5 px-6">
                        <div className="font-bold text-[#0B192C] flex flex-wrap items-center gap-1.5">
                          <span>{bid.dealerName}</span>
                          {scoreInfo?.isTopPick && (
                            <span className="px-1.5 py-0.5 rounded bg-[#059669] text-white text-[10px] font-bold">
                              #1 Top Pick · {scoreInfo.score}/100
                            </span>
                          )}
                          {!scoreInfo?.isTopPick && scoreInfo && (
                            <span className="px-1.5 py-0.5 rounded bg-[#0B192C] text-white text-[10px] font-bold tabular-nums">
                              #{scoreInfo.rank} · {scoreInfo.score}/100
                            </span>
                          )}
                          {scoreInfo && (
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                scoreInfo.tierTone === 'emerald'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : scoreInfo.tierTone === 'amber'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              {scoreInfo.tierLabel}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          {bid.submittedAt} · {bid.city}
                          {scoreInfo?.speedBadge === 'Fast Dispatch' && ' · Fast Dispatch'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-extrabold text-[#0B192C] tabular-nums">
                        {formatAdminINR(bid.offeredOnRoadPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-[#059669] tabular-nums">
                        -{formatAdminINR(savings)}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-[#0F172A]">
                          {bid.deliverySlaDays} days SLA
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {bid.guaranteedVinUnits} VIN units
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#44474C] max-w-[190px]">
                        {bid.perks.join(', ') || 'Standard fleet slab'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold border ${
                            bid.status === 'Accepted'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : bid.status === 'Declined'
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {bid.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setNegotiatedPrice(bid.offeredOnRoadPrice);
                              setAssignedDealer(bid.dealerName);
                            }}
                            className="px-2.5 py-1.5 bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-[#0B192C] text-[11px] font-bold rounded-lg cursor-pointer whitespace-nowrap"
                          >
                            Pre-fill
                          </button>
                          {bid.status !== 'Accepted' && (
                            <button
                              type="button"
                              onClick={() => onAcceptDealerBid(bid.id, quoteValidityDate)}
                              className="px-3 py-1.5 bg-[#059669] hover:bg-[#047857] text-white text-[11px] font-bold rounded-lg cursor-pointer whitespace-nowrap"
                            >
                              Accept &amp; Publish
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 3. Registered Buyers & ₹5,000 Slot List Table */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-extrabold text-[#0B192C]">
              Registered Buyers &amp; ₹5,000 Slot List
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Issue dealer allotment vouchers or process instant ₹5,000 Razorpay escrow refunds
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg">
              {(
                [
                  { id: 'All', label: `All Buyers (${counts.all})` },
                  { id: 'Confirmed Deal', label: `Confirmed Deal (${counts.confirmed})` },
                  { id: 'Awaiting Response', label: `Awaiting Response (${counts.awaiting})` },
                  { id: 'Refund Requested', label: `Refund Requested (${counts.refund})` },
                ] as { id: DecisionTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDecisionTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                    decisionTab === tab.id
                      ? 'bg-white text-[#0B192C] shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Table Search + CSV Export */}
            <div className="flex items-center gap-2">
              <div className="relative w-full sm:w-52">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="Filter buyer or Razorpay ID..."
                  aria-label="Filter registered buyers"
                  className="w-full h-9 pl-8 pr-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                />
              </div>
              <button
                type="button"
                onClick={handleExportBuyersCsv}
                className="h-9 px-3 bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-[#0B192C] text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                CSV
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Booking ID</th>
                <th className="py-3 px-4">Customer Name &amp; Phone</th>
                <th className="py-3 px-4">Variant &amp; Color</th>
                <th className="py-3 px-4">₹5,000 Payment ID (Razorpay)</th>
                <th className="py-3 px-4">Customer Decision Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {filteredBuyers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-6 text-center text-sm text-[#64748B]">
                    No buyers match the selected decision filter or search query.
                  </td>
                </tr>
              ) : (
                filteredBuyers.map((buyer) => (
                  <tr
                    key={buyer.bookingId}
                    className="hover:bg-[#F8FAFC]/80 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-mono-tabular text-xs font-bold text-[#0B192C]">
                      {buyer.bookingId}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#0F172A]">{buyer.customerName}</div>
                      <div className="flex items-center gap-2 text-xs text-[#64748B] tabular-nums mt-0.5">
                        <span>{buyer.customerPhone}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onCallCustomer(buyer.customerName, buyer.customerPhone)
                          }
                          title={`Call ${buyer.customerName}`}
                          aria-label={`Call ${buyer.customerName}`}
                          className="w-6 h-6 rounded-md bg-[#F1F5F9] hover:bg-[#0B192C] text-[#0B192C] hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <PhoneCall className="w-3 h-3" />
                        </button>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-xs font-semibold text-[#0F172A]">
                        {buyer.variant}
                      </div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">{buyer.color}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#44474C]">
                      {buyer.razorpayPaymentId}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border whitespace-nowrap ${getDecisionBadgeStyle(
                          buyer.decisionStatus
                        )}`}
                      >
                        {buyer.decisionStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-6 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                        {buyer.decisionStatus !== 'Refunded' && (
                          <button
                            type="button"
                            onClick={() => onOpenFulfillment(buyer)}
                            className="px-2.5 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#0B192C] text-[#0B192C] text-xs font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            VIN / PDI
                          </button>
                        )}
                        {buyer.decisionStatus === 'Refund Requested' ? (
                          <button
                            type="button"
                            onClick={() => onProcessBuyerRefund(buyer.bookingId)}
                            className="px-3.5 py-2 bg-[#0B192C] text-white text-xs font-bold rounded-lg hover:bg-[#162B47] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Process ₹5,000 Refund
                          </button>
                        ) : buyer.decisionStatus === 'Refunded' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                            Refund Settled
                          </span>
                        ) : buyer.voucherSent ? (
                          <button
                            type="button"
                            onClick={() =>
                              onPrintVoucher({
                                type: 'dealer-voucher',
                                bookingId: buyer.bookingId,
                                customerName: buyer.customerName,
                                customerPhone: buyer.customerPhone,
                                vehicleTitle: pool.vehicleModel,
                                variant: buyer.variant,
                                color: buyer.color,
                                city: pool.city,
                                dealerName: assignedDealer,
                                paymentId: buyer.razorpayPaymentId,
                                escrowPaid: 5000,
                                standardOnRoad: pool.standardOnRoadPrice,
                                negotiatedOnRoad: negotiatedPrice,
                                savings: customerSavings,
                                issuedDate: 'Today',
                                validUntil: quoteValidityDate,
                              })
                            }
                            className="px-3 py-1.5 bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] hover:bg-[#D1FAE5] text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            Print Voucher
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSendDealerVoucher(buyer.bookingId)}
                            className="px-3.5 py-2 bg-white text-[#0B192C] border border-[#0B192C] hover:bg-[#F8FAFC] text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <TicketCheck className="w-3.5 h-3.5" />
                            Send Dealer Voucher
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
