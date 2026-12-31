import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  FolderLock,
  MessageSquare,
  Printer,
  RotateCcw,
  ShieldCheck,
  TicketCheck,
  Truck,
} from 'lucide-react';
import { BookingStage, CarPool, PoolBooking } from '../types';
import { formatINR } from '../data/poolsData';
import {
  ACCESSORY_BUNDLES,
  INSURANCE_ADDONS,
  KYC_DOC_TEMPLATES,
  WARRANTY_OPTIONS,
  buildDefaultKycVault,
} from '../data/addonsData';
import { VehicleImage } from './BrandEmblem';
import { GroupProcessRail } from './GroupProcessRail';
import { PrintableReceiptData } from './ReceiptVoucherModal';

interface BookingsViewProps {
  bookings: PoolBooking[];
  pools: CarPool[];
  onAdvanceStage: (bookingId: string) => void;
  onAcceptQuote: (bookingId: string) => void;
  onRequestRefund: (bookingId: string) => void;
  onOpenReceipt: (data: PrintableReceiptData) => void;
  onExplorePools: () => void;
  onInspectPool: (poolId: string) => void;
  onOpenFulfillment: (booking: PoolBooking) => void;
  onOpenKycVault: (booking: PoolBooking) => void;
  onOpenNegotiationChat?: (poolId: string) => void;
}

const STAGE_LABELS: Record<BookingStage, string> = {
  1: 'Pool Formation Open',
  2: 'Escrow Token Committed',
  3: 'Dealer Quote Published',
  4: 'VIN Allocated · Ready for Delivery',
};

export const BookingsView: React.FC<BookingsViewProps> = ({
  bookings,
  pools,
  onAdvanceStage,
  onAcceptQuote,
  onRequestRefund,
  onOpenReceipt,
  onExplorePools,
  onInspectPool,
  onOpenFulfillment,
  onOpenKycVault,
  onOpenNegotiationChat,
}) => {
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [expandedProformaId, setExpandedProformaId] = useState<string | null>(null);

  const activeBookings = bookings.filter((b) => b.quoteDecision !== 'Refunded');
  const totalSaved = activeBookings.reduce((sum, b) => sum + b.poolSavings, 0);
  const totalEscrow = activeBookings.reduce((sum, b) => sum + b.escrowPaid, 0);

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 md:py-10 space-y-8">
      {/* Header & Financial Summary Strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#0B192C] tracking-tight">
            My Pool Commitments &amp; Escrow Pass
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Review live dealer quotes, accept allotment vouchers, or request instant ₹5,000 refunds.
          </p>
        </div>

        <div className="flex items-center gap-6 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-5 py-3 tabular-nums">
          <div>
            <div className="text-[11px] font-semibold text-[#64748B]">Escrow Held</div>
            <div className="text-base font-extrabold text-[#0B192C]">{formatINR(totalEscrow)}</div>
          </div>
          <div className="h-8 w-px bg-[#E2E8F0]" aria-hidden="true" />
          <div>
            <div className="text-[11px] font-semibold text-[#059669]">Locked Savings</div>
            <div className="text-base font-extrabold text-[#059669]">{formatINR(totalSaved)}</div>
          </div>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-12 text-center space-y-4">
          <h2 className="text-xl font-bold text-[#0B192C]">No Active Pool Commitments</h2>
          <p className="text-sm text-[#64748B] max-w-md mx-auto">
            Browse active city buyer cohorts and commit a ₹5,000 refundable escrow token to unlock
            fleet-level dealer rebates.
          </p>
          <button
            type="button"
            onClick={onExplorePools}
            className="px-5 py-3 bg-[#0B192C] text-white text-sm font-semibold rounded-lg hover:bg-[#162B47] inline-flex items-center gap-2 cursor-pointer"
          >
            Explore Active Pools
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((booking) => {
            const isConfirmingCancel = confirmCancelId === booking.id;
            const showProforma = expandedProformaId === booking.id;
            const livePool = pools.find((p) => p.id === booking.poolId);
            const hasLiveQuote = Boolean(
              livePool?.publishedDealerQuote || booking.quoteDecision === 'Awaiting Response'
            );
            const quotePrice = livePool?.publishedDealerQuote ?? booking.onRoadPoolPrice;
            const marketRef = livePool?.standardOnRoadRef ?? quotePrice + booking.poolSavings;
            const winnerDealer = livePool?.assignedDealerName || booking.dealerName;

            const showQuoteDecisionBanner =
              hasLiveQuote &&
              booking.quoteDecision !== 'Confirmed Deal' &&
              booking.quoteDecision !== 'Refund Requested' &&
              booking.quoteDecision !== 'Refunded';

            return (
              <article
                key={booking.id}
                className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-6 shadow-[0_4px_16px_-2px_rgba(11,25,44,0.05)]"
              >
                {/* Live Published Dealer Quote Action Banner */}
                {showQuoteDecisionBanner && (
                  <div className="bg-[#ECFDF5] border border-[#059669]/40 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#065F46]">
                        <TicketCheck className="w-4 h-4 text-[#059669]" />
                        Final Dealer Quote Ready for Your Decision
                      </div>
                      <p className="text-xs text-[#047857] tabular-nums">
                        <span className="font-bold">{winnerDealer}</span> quoted{' '}
                        <span className="font-extrabold text-[#0B192C]">
                          {formatINR(quotePrice)}
                        </span>{' '}
                        on-road vs standard <span className="line-through">{formatINR(marketRef)}</span>{' '}
                        (Save <span className="font-bold">{formatINR(Math.max(0, marketRef - quotePrice))}</span>)
                        {livePool?.quoteValidUntil ? ` · Valid until ${livePool.quoteValidUntil}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onAcceptQuote(booking.id)}
                        className="px-4 py-2 bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Accept Deal &amp; Lock Voucher
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestRefund(booking.id)}
                        className="px-3.5 py-2 bg-white border border-amber-300 text-amber-900 hover:bg-amber-50 text-xs font-bold rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        Decline &amp; Request ₹5,000 Refund
                      </button>
                    </div>
                  </div>
                )}

                {booking.quoteDecision === 'Refund Requested' && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs font-semibold text-amber-900 flex items-center justify-between gap-3">
                    <span>
                      Refund request queued for {formatINR(booking.escrowPaid)}. Operations Admin is
                      processing your instant UPI reversal.
                    </span>
                    <span className="font-bold whitespace-nowrap">Pending Admin Approval</span>
                  </div>
                )}

                {booking.quoteDecision === 'Refunded' && (
                  <div className="bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-slate-700 flex items-center justify-between gap-3">
                    <span>
                      ₹5,000 escrow deposit has been refunded to your original payment rail.
                    </span>
                    <span className="font-bold text-[#059669] whitespace-nowrap">Refund Settled</span>
                  </div>
                )}

                {/* Top Summary */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                    <div className="w-full sm:w-44 aspect-[4/3] rounded-xl overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0] shrink-0">
                      <VehicleImage
                        src={booking.imageUrl}
                        alt={`${booking.brand} ${booking.model}`}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                        <span className="font-mono-tabular font-semibold text-[#0B192C]">
                          {booking.tokenReference}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Locked {booking.createdAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{booking.city}</span>
                        {booking.quoteDecision && (
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                              booking.quoteDecision === 'Confirmed Deal'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : booking.quoteDecision === 'Refund Requested'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : booking.quoteDecision === 'Refunded'
                                ? 'bg-slate-100 text-slate-600 border-slate-200'
                                : 'bg-[#F8FAFC] text-[#0B192C] border-[#E2E8F0]'
                            }`}
                          >
                            {booking.quoteDecision}
                          </span>
                        )}
                      </div>
                      <h2 className="text-xl font-extrabold text-[#0B192C]">
                        {booking.brand} {booking.model}
                      </h2>
                      <p className="text-xs font-medium text-[#44474C]">
                        {booking.variantName} · {booking.colorName} · {booking.wheelSize}
                      </p>
                      <div className="pt-1 flex flex-wrap items-center gap-3 text-xs font-semibold">
                        <span className="inline-flex items-center gap-1.5 text-[#059669]">
                          <ShieldCheck className="w-4 h-4" />
                          {STAGE_LABELS[booking.stage]}
                        </span>
                        <span aria-hidden="true" className="text-[#CBD5E1]">|</span>
                        <span className="text-[#44474C]">Hub: {winnerDealer}</span>
                      </div>
                    </div>
                  </div>

                  {/* Financial Box */}
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 min-w-[240px] space-y-2 tabular-nums">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#64748B]">Pool On-Road Price</span>
                      <span className="font-extrabold text-[#0B192C]">
                        {formatINR(quotePrice)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#059669] font-semibold">Verified Group Savings</span>
                      <span className="font-extrabold text-[#059669]">
                        {formatINR(booking.poolSavings)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-[#E2E8F0]">
                      <span className="text-[#64748B]">Escrow Token Paid</span>
                      <span className="font-bold text-[#0F172A]">
                        {formatINR(booking.escrowPaid)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4-Step Group-Buying Process Stepper */}
                <GroupProcessRail activeStage={booking.stage} compact />

                {/* Compact VIN / KYC / PDI / Delivery Status Strip */}
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                    <span>
                      <span className="text-[#64748B]">VIN:</span>{' '}
                      <span className="font-mono-tabular font-bold text-[#0B192C]">
                        {booking.vinNumber || 'Pending Allotment'}
                      </span>
                    </span>
                    <span>
                      <span className="text-[#64748B]">KYC:</span>{' '}
                      <span className="font-bold text-[#0F172A]">{booking.kycStatus || 'Pending'}</span>
                    </span>
                    <span>
                      <span className="text-[#64748B]">PDI:</span>{' '}
                      <span className="font-bold text-[#059669]">
                        {booking.pdiChecks?.length || 0}/8 ({booking.pdiStatus || 'Pending'})
                      </span>
                    </span>
                    {booking.deliveryDate && (
                      <span>
                        <span className="text-[#64748B]">Delivery:</span>{' '}
                        <span className="font-bold text-[#0B192C]">
                          {booking.deliveryDate}
                          {booking.deliverySlot ? ` · ${booking.deliverySlot}` : ''}
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenKycVault(booking)}
                      className="px-3 py-1.5 bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-[#0B192C] text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <FolderLock className="w-3.5 h-3.5 text-[#059669]" />
                      KYC &amp; RC Vault (
                      {
                        (booking.kycVault && booking.kycVault.length > 0
                          ? booking.kycVault
                          : buildDefaultKycVault(booking.kycStatus)
                        ).filter((d) => d.status === 'Uploaded' || d.status === 'Verified').length
                      }
                      /{KYC_DOC_TEMPLATES.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenFulfillment(booking)}
                      className="px-3 py-1.5 bg-white border border-[#0B192C] hover:bg-[#0B192C] hover:text-white text-[#0B192C] text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      Track VIN &amp; Delivery
                    </button>
                  </div>
                </div>

                {/* Expandable Proforma Summary */}
                {showProforma && (
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 text-xs space-y-2.5 tabular-nums">
                    <div className="font-bold text-[#0B192C]">
                      Escrow Allotment Proforma · {booking.tokenReference}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[#44474C]">
                      <div>
                        <span className="text-[#64748B] block">Allottee</span>
                        <span className="font-semibold text-[#0F172A]">
                          {booking.buyerName} ({booking.buyerPhone})
                        </span>
                      </div>
                      <div>
                        <span className="text-[#64748B] block">Payment Reference</span>
                        <span className="font-mono-tabular font-semibold text-[#0F172A]">
                          {booking.razorpayPaymentId || 'pay_EscrowVerified'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#64748B] block">Balance Payable Post-VIN</span>
                        <span className="font-semibold text-[#0F172A]">
                          {formatINR(
                            Math.max(0, quotePrice + (booking.addOnsTotal || 0) - booking.escrowPaid)
                          )}
                        </span>
                      </div>
                    </div>
                    {(booking.addOnsTotal ?? 0) > 0 && (
                      <div className="pt-2 border-t border-[#E2E8F0] text-[11px] text-[#44474C] space-y-1">
                        <div className="font-bold text-[#0B192C]">
                          Selected Post-VIN Protection &amp; Accessories (+{formatINR(booking.addOnsTotal || 0)})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(booking.selectedAddOnIds || []).map((id) => {
                            const found = INSURANCE_ADDONS.find((a) => a.id === id);
                            return found ? (
                              <span key={id} className="px-2 py-0.5 rounded bg-white border border-[#E2E8F0]">
                                {found.label}
                              </span>
                            ) : null;
                          })}
                          {booking.warrantyId && booking.warrantyId !== 'std-3y' && (
                            <span className="px-2 py-0.5 rounded bg-white border border-[#E2E8F0]">
                              {WARRANTY_OPTIONS.find((w) => w.id === booking.warrantyId)?.label}
                            </span>
                          )}
                          {booking.accessoryBundleId && (
                            <span className="px-2 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] font-semibold">
                              {ACCESSORY_BUNDLES.find((b) => b.id === booking.accessoryBundleId)?.name}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedProformaId(showProforma ? null : booking.id)
                      }
                      className="px-3.5 py-2 text-xs font-semibold text-[#0B192C] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg hover:border-[#0B192C]/40 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {showProforma ? 'Hide Proforma' : 'View Proforma'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onOpenReceipt({
                          type:
                            booking.voucherSent || booking.quoteDecision === 'Confirmed Deal'
                              ? 'dealer-voucher'
                              : 'escrow-receipt',
                          bookingId: booking.tokenReference,
                          customerName: booking.buyerName,
                          customerPhone: booking.buyerPhone,
                          vehicleTitle: `${booking.brand} ${booking.model}`,
                          variant: booking.variantName,
                          color: booking.colorName,
                          city: booking.city,
                          dealerName: winnerDealer,
                          paymentId: booking.razorpayPaymentId || 'pay_EscrowVerified',
                          paymentMethod: booking.paymentMethod,
                          escrowPaid: booking.escrowPaid,
                          standardOnRoad: marketRef,
                          negotiatedOnRoad: quotePrice,
                          savings: Math.max(0, marketRef - quotePrice),
                          issuedDate: booking.createdAt,
                          validUntil: livePool?.quoteValidUntil || undefined,
                        })
                      }
                      className="px-3.5 py-2 text-xs font-bold text-[#0B192C] bg-white border border-[#0B192C] rounded-lg hover:bg-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      {booking.voucherSent || booking.quoteDecision === 'Confirmed Deal'
                        ? 'Print Voucher'
                        : 'Print Receipt'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onInspectPool(booking.poolId)}
                      className="px-3.5 py-2 text-xs font-semibold text-[#0B192C] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg hover:border-[#0B192C]/40 cursor-pointer"
                    >
                      Open Configurator
                    </button>

                    {onOpenNegotiationChat && (
                      <button
                        type="button"
                        onClick={() => onOpenNegotiationChat(booking.poolId)}
                        className="px-3.5 py-2 text-xs font-bold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg hover:bg-[#D1FAE5] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#059669]" />
                        Dealer Chat
                      </button>
                    )}

                    {booking.quoteDecision !== 'Refund Requested' &&
                      booking.quoteDecision !== 'Refunded' &&
                      (isConfirmingCancel ? (
                        <div className="inline-flex items-center gap-2 bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-1.5">
                          <span className="text-xs font-semibold text-[#991B1B]">
                            Request {formatINR(booking.escrowPaid)} refund?
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmCancelId(null);
                              onRequestRefund(booking.id);
                            }}
                            className="text-xs font-bold text-[#BA1A1A] hover:underline cursor-pointer"
                          >
                            Confirm Request
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(booking.id)}
                          className="px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:text-[#BA1A1A] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Withdraw &amp; Refund Token
                        </button>
                      ))}
                  </div>

                  {booking.stage < 4 && booking.quoteDecision !== 'Refunded' ? (
                    <button
                      type="button"
                      onClick={() => onAdvanceStage(booking.id)}
                      className="px-4 py-2 text-xs font-bold text-white bg-[#059669] rounded-lg hover:bg-[#047857] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Progress to Stage {booking.stage + 1}
                    </button>
                  ) : booking.stage >= 4 ? (
                    <span className="text-xs font-bold text-[#059669] inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Delivery Allocation Confirmed
                    </span>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
