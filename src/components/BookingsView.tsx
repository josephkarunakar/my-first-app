import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { BookingStage, PoolBooking } from '../types';
import { formatINR } from '../data/poolsData';
import { VehicleImage } from './BrandEmblem';
import { GroupProcessRail } from './GroupProcessRail';

interface BookingsViewProps {
  bookings: PoolBooking[];
  onAdvanceStage: (bookingId: string) => void;
  onCancelBooking: (bookingId: string) => void;
  onExplorePools: () => void;
  onInspectPool: (poolId: string) => void;
}

const STAGE_LABELS: Record<BookingStage, string> = {
  1: 'Pool Formation Open',
  2: 'Escrow Token Committed',
  3: 'Dealer Bidding Locked',
  4: 'VIN Allocated · Ready for Delivery',
};

export const BookingsView: React.FC<BookingsViewProps> = ({
  bookings,
  onAdvanceStage,
  onCancelBooking,
  onExplorePools,
  onInspectPool,
}) => {
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [expandedProformaId, setExpandedProformaId] = useState<string | null>(null);

  const totalSaved = bookings.reduce((sum, b) => sum + b.poolSavings, 0);
  const totalEscrow = bookings.reduce((sum, b) => sum + b.escrowPaid, 0);

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 md:py-10 space-y-8">
      {/* Header & Financial Summary Strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#0B192C] tracking-tight">
            My Pool Commitments & Escrow Pass
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Track live dealer bidding stages, chassis VIN allocation, and refundable token receipts.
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
            Browse active city buyer cohorts and commit a ₹10,000 refundable escrow token to
            unlock fleet-level dealer rebates.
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

            return (
              <article
                key={booking.id}
                className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-6 shadow-[0_4px_16px_-2px_rgba(11,25,44,0.05)]"
              >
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
                        <span className="text-[#44474C]">Hub: {booking.dealerName}</span>
                      </div>
                    </div>
                  </div>

                  {/* Financial Box */}
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 min-w-[240px] space-y-2 tabular-nums">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#64748B]">Pool On-Road Price</span>
                      <span className="font-extrabold text-[#0B192C]">
                        {formatINR(booking.onRoadPoolPrice)}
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

                {/* Expandable Proforma Summary */}
                {showProforma && (
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 text-xs space-y-2 tabular-nums">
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
                        <span className="text-[#64748B] block">Assigned Fleet Dealer</span>
                        <span className="font-semibold text-[#0F172A]">
                          {booking.dealerName} ({booking.city})
                        </span>
                      </div>
                      <div>
                        <span className="text-[#64748B] block">Balance Payable Post-VIN</span>
                        <span className="font-semibold text-[#0F172A]">
                          {formatINR(booking.onRoadPoolPrice - booking.escrowPaid)}
                        </span>
                      </div>
                    </div>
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
                      onClick={() => onInspectPool(booking.poolId)}
                      className="px-3.5 py-2 text-xs font-semibold text-[#0B192C] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg hover:border-[#0B192C]/40 cursor-pointer"
                    >
                      Open Configurator
                    </button>

                    {isConfirmingCancel ? (
                      <div className="inline-flex items-center gap-2 bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-1.5">
                        <span className="text-xs font-semibold text-[#991B1B]">
                          Refund {formatINR(booking.escrowPaid)} to UPI?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmCancelId(null);
                            onCancelBooking(booking.id);
                          }}
                          className="text-xs font-bold text-[#BA1A1A] hover:underline cursor-pointer"
                        >
                          Confirm Refund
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
                        Withdraw & Refund Token
                      </button>
                    )}
                  </div>

                  {booking.stage < 4 ? (
                    <button
                      type="button"
                      onClick={() => onAdvanceStage(booking.id)}
                      className="px-4 py-2 text-xs font-bold text-white bg-[#059669] rounded-lg hover:bg-[#047857] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Progress to Stage {booking.stage + 1}
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-[#059669] inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Delivery Allocation Confirmed
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
