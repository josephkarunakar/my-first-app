import React from 'react';
import { CheckCircle2, Printer, ShieldCheck, X } from 'lucide-react';
import { formatINR } from '../data/poolsData';

export interface PrintableReceiptData {
  type: 'escrow-receipt' | 'dealer-voucher';
  bookingId: string;
  customerName: string;
  customerPhone: string;
  vehicleTitle: string;
  variant: string;
  color: string;
  city: string;
  dealerName: string;
  paymentId: string;
  paymentMethod?: string;
  escrowPaid: number;
  standardOnRoad?: number;
  negotiatedOnRoad: number;
  savings: number;
  issuedDate: string;
  validUntil?: string;
}

interface ReceiptVoucherModalProps {
  data: PrintableReceiptData | null;
  onClose: () => void;
}

export const ReceiptVoucherModal: React.FC<ReceiptVoucherModalProps> = ({
  data,
  onClose,
}) => {
  if (!data) return null;

  const isVoucher = data.type === 'dealer-voucher';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/60 backdrop-blur-xs p-4 print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="w-full max-w-xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden print:border-0 print:shadow-none print:rounded-none">
        {/* Top Action Header (hidden on print) */}
        <div className="px-6 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between print:hidden">
          <div className="text-xs font-bold text-[#0B192C]">
            {isVoucher ? 'Authorized Dealer Allotment Voucher' : 'Escrow Deposit Receipt'}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 bg-[#0B192C] text-white text-xs font-bold rounded-lg hover:bg-[#162B47] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt preview"
              className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#E2E8F0]/60 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 md:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#059669] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-extrabold tracking-tight text-[#0B192C]">
                  Bharat AutoPool
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                {isVoucher
                  ? 'Official Institutional Fleet Allotment Voucher'
                  : 'Refundable Escrow Slot Confirmation Receipt'}
              </p>
            </div>

            <div className="text-right tabular-nums">
              <div className="inline-flex items-center gap-1 text-xs font-bold text-[#059669]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isVoucher ? 'Verified Voucher' : 'Escrow Confirmed'}
              </div>
              <div className="text-xs font-mono-tabular font-bold text-[#0B192C] mt-1">
                {data.bookingId}
              </div>
              <div className="text-[11px] text-[#64748B] mt-0.5">
                Issued: {data.issuedDate}
              </div>
            </div>
          </div>

          {/* Parties Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 space-y-1">
              <div className="text-[11px] font-semibold text-[#64748B]">Allottee Buyer</div>
              <div className="font-bold text-[#0B192C] text-sm">{data.customerName}</div>
              <div className="text-[#44474C] tabular-nums">{data.customerPhone}</div>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 space-y-1">
              <div className="text-[11px] font-semibold text-[#64748B]">Assigned Partner Dealer</div>
              <div className="font-bold text-[#0B192C] text-sm">{data.dealerName}</div>
              <div className="text-[#44474C]">{data.city} Institutional Desk</div>
            </div>
          </div>

          {/* Vehicle & Price Summary Table */}
          <div className="border border-[#E2E8F0] rounded-xl overflow-hidden text-xs tabular-nums">
            <div className="bg-[#0B192C] text-white px-4 py-2.5 font-bold flex items-center justify-between">
              <span>{data.vehicleTitle}</span>
              <span className="text-[#82F5C1]">{data.color}</span>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              <div className="px-4 py-2.5 flex items-center justify-between">
                <span className="text-[#64748B]">Selected Variant</span>
                <span className="font-semibold text-[#0F172A]">{data.variant}</span>
              </div>
              <div className="px-4 py-2.5 flex items-center justify-between">
                <span className="text-[#64748B]">Razorpay Payment Reference</span>
                <span className="font-mono-tabular font-semibold text-[#0F172A]">
                  {data.paymentId}
                </span>
              </div>
              {data.paymentMethod && (
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="text-[#64748B]">Payment Method</span>
                  <span className="font-semibold text-[#0F172A]">{data.paymentMethod}</span>
                </div>
              )}
              {data.standardOnRoad && (
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="text-[#64748B]">Standard City On-Road Price</span>
                  <span className="text-[#64748B] line-through">
                    {formatINR(data.standardOnRoad)}
                  </span>
                </div>
              )}
              <div className="px-4 py-2.5 flex items-center justify-between">
                <span className="text-[#059669] font-semibold">Group Fleet Savings</span>
                <span className="font-bold text-[#059669]">-{formatINR(data.savings)}</span>
              </div>
              <div className="px-4 py-2.5 flex items-center justify-between bg-[#F8FAFC]">
                <span className="font-bold text-[#0B192C]">Effective On-Road Pool Price</span>
                <span className="font-extrabold text-[#0B192C] text-sm">
                  {formatINR(data.negotiatedOnRoad)}
                </span>
              </div>
              <div className="px-4 py-2.5 flex items-center justify-between bg-[#ECFDF5]">
                <span className="font-bold text-[#065F46]">
                  Refundable Slot Escrow Paid Today
                </span>
                <span className="font-extrabold text-[#059669] text-sm">
                  {formatINR(data.escrowPaid)}
                </span>
              </div>
              <div className="px-4 py-2.5 flex items-center justify-between">
                <span className="text-[#64748B]">Balance Payable at Dealership (Post-VIN)</span>
                <span className="font-bold text-[#0B192C]">
                  {formatINR(Math.max(0, data.negotiatedOnRoad - data.escrowPaid))}
                </span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-[#64748B] leading-relaxed border-t border-[#E2E8F0] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              {isVoucher && data.validUntil
                ? `Present this voucher at the dealership desk before ${data.validUntil}.`
                : '100% refundable via original UPI/Card rail before chassis VIN allocation.'}
            </span>
            <span className="font-semibold text-[#0B192C] whitespace-nowrap">
              Zero Hidden Handling Fee Guarantee
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
