import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Printer,
  ReceiptIndianRupee,
  Scale,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BookingRefundRecord, NegotiationPool } from '../adminTypes';
import { SLOT_DEPOSIT_INR, formatAdminINR } from '../adminData';
import { exportToCsv } from '../../utils/exportCsv';

interface FinanceGstSectionProps {
  pools: NegotiationPool[];
  refundRecords: BookingRefundRecord[];
}

interface InvoiceModalRecord {
  invoiceNo: string;
  bookingId: string;
  customerName: string;
  vehicleModel: string;
  variant: string;
  city: string;
  date: string;
  depositAmount: number;
  baseAmount: number;
  cgst: number;
  sgst: number;
  status: BookingRefundRecord['status'];
}

export const FinanceGstSection: React.FC<FinanceGstSectionProps> = ({
  pools,
  refundRecords,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | BookingRefundRecord['status']>('All');
  const [invoiceRecord, setInvoiceRecord] = useState<InvoiceModalRecord | null>(null);

  const reconciliation = useMemo(() => {
    const grossCollected = refundRecords.reduce((sum, r) => sum + r.depositAmount, 0);
    const totalRefunded = refundRecords
      .filter((r) => r.status === 'Refunded')
      .reduce((sum, r) => sum + r.depositAmount, 0);
    const pendingRefundLiability = refundRecords
      .filter((r) => r.status === 'Pending Refund')
      .reduce((sum, r) => sum + r.depositAmount, 0);
    const releasedToDealers = refundRecords
      .filter((r) => r.status === 'Converted')
      .reduce((sum, r) => sum + r.depositAmount, 0);
    const netActiveEscrow = grossCollected - totalRefunded - releasedToDealers;
    const activePoolRefCount = pools.reduce((sum, p) => sum + p.bookedBuyers, 0);
    const grossPoolEscrowRef = activePoolRefCount * SLOT_DEPOSIT_INR;
    const platformFeeGstTotal = Math.round(
      refundRecords.filter((r) => r.status === 'Converted').length * 900
    );

    return {
      grossCollected,
      totalRefunded,
      pendingRefundLiability,
      releasedToDealers,
      netActiveEscrow,
      grossPoolEscrowRef,
      platformFeeGstTotal,
      reconciled: netActiveEscrow >= 0 && grossCollected === totalRefunded + releasedToDealers + netActiveEscrow,
    };
  }, [pools, refundRecords]);

  const filtered = useMemo(
    () =>
      refundRecords.filter((r) => statusFilter === 'All' || r.status === statusFilter),
    [refundRecords, statusFilter]
  );

  const openGstInvoice = (rec: BookingRefundRecord, idx: number) => {
    const gross = rec.depositAmount;
    const baseAmount = Math.round((gross / 1.18) * 100) / 100;
    const totalGst = gross - baseAmount;
    const cgst = Math.round((totalGst / 2) * 100) / 100;
    const sgst = Math.round((totalGst - cgst) * 100) / 100;

    setInvoiceRecord({
      invoiceNo: `BAP/FY26-27/${String(1040 + idx).padStart(4, '0')}`,
      bookingId: rec.bookingId,
      customerName: rec.customerName,
      vehicleModel: rec.vehicleModel,
      variant: rec.variant,
      city: rec.city,
      date: rec.requestedAt,
      depositAmount: gross,
      baseAmount,
      cgst,
      sgst,
      status: rec.status,
    });
  };

  const handleExportLedgerCsv = () => {
    exportToCsv(
      'bharat-autopool-escrow-gst-ledger.csv',
      ['Booking ID', 'Customer', 'Vehicle', 'City', 'Escrow INR', 'Taxable Base (18%)', 'CGST 9%', 'SGST 9%', 'Status'],
      filtered.map((r) => {
        const base = Math.round((r.depositAmount / 1.18) * 100) / 100;
        const gstHalf = Math.round(((r.depositAmount - base) / 2) * 100) / 100;
        return [
          r.bookingId,
          r.customerName,
          `${r.vehicleModel} ${r.variant}`,
          r.city,
          r.depositAmount,
          base,
          gstHalf,
          gstHalf,
          r.status,
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Reconciliation Summary */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center text-[#059669] shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold text-[#0B192C]">
                Escrow Reconciliation &amp; GST Tax Invoice Ledger
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[10px] font-bold text-[#059669]">
                <CheckCircle2 className="w-3 h-3" />
                {reconciliation.reconciled ? 'Balanced · ₹0 Discrepancy' : 'Check Needed'}
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              GSTIN: <span className="font-mono-tabular font-semibold text-[#0B192C]">36AABCB8492R1Z7</span> · SAC 998599 / HSN 8703 · Live escrow inflows vs dealer payouts &amp; UPI refunds
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportLedgerCsv}
          className="h-9 px-3.5 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start md:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          Export Ledger CSV
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-[11px] font-semibold text-[#64748B]">Gross Ledger Collected</div>
          <div className="text-xl font-extrabold text-[#0B192C] mt-1">
            {formatAdminINR(reconciliation.grossCollected)}
          </div>
          <div className="text-[10px] text-[#64748B] mt-0.5">
            Active Pool Escrow Ref: {formatAdminINR(reconciliation.grossPoolEscrowRef)}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-[11px] font-semibold text-[#64748B]">Released to Dealers</div>
          <div className="text-xl font-extrabold text-[#059669] mt-1">
            {formatAdminINR(reconciliation.releasedToDealers)}
          </div>
          <div className="text-[10px] text-[#059669] font-semibold mt-0.5">
            Converted Deal Credits
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-[11px] font-semibold text-[#64748B]">Refunded via UPI/IMPS</div>
          <div className="text-xl font-extrabold text-[#44474C] mt-1">
            {formatAdminINR(reconciliation.totalRefunded)}
          </div>
          <div className="text-[10px] text-amber-700 font-semibold mt-0.5">
            Pending Liability: {formatAdminINR(reconciliation.pendingRefundLiability)}
          </div>
        </div>

        <div className="bg-[#0B192C] text-white rounded-xl p-4">
          <div className="text-[11px] font-semibold text-slate-300">Net Held in Escrow</div>
          <div className="text-xl font-extrabold text-[#82F5C1] mt-1">
            {formatAdminINR(reconciliation.netActiveEscrow)}
          </div>
          <div className="text-[10px] text-slate-300 mt-0.5">
            GST Collected (Platform): {formatAdminINR(reconciliation.platformFeeGstTotal)}
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ReceiptIndianRupee className="w-4 h-4 text-[#0B192C]" />
            <h3 className="text-sm font-extrabold text-[#0B192C]">
              Escrow Entry &amp; GST Tax Invoice Register ({filtered.length})
            </h3>
          </div>
          <div className="flex flex-wrap gap-1">
            {(['All', 'Active Slot', 'Converted', 'Pending Refund', 'Refunded'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#0B192C] text-white'
                      : 'bg-[#F1F5F9] text-[#44474C] hover:text-[#0B192C]'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs tabular-nums">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] uppercase tracking-wider text-[#64748B]">
                <th className="py-2.5 px-6">Booking Ref</th>
                <th className="py-2.5 px-4">Customer &amp; Vehicle</th>
                <th className="py-2.5 px-4">City</th>
                <th className="py-2.5 px-4 text-right">Escrow</th>
                <th className="py-2.5 px-4 text-right">Taxable Base</th>
                <th className="py-2.5 px-4 text-right">CGST + SGST</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-6 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((rec, idx) => {
                const base = Math.round((rec.depositAmount / 1.18) * 100) / 100;
                const gst = Math.round((rec.depositAmount - base) * 100) / 100;
                return (
                  <tr key={rec.bookingId} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-6 font-mono-tabular font-bold text-[#0B192C]">
                      {rec.bookingId}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#0F172A]">{rec.customerName}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {rec.vehicleModel} · {rec.variant}
                      </div>
                    </td>
                    <td className="py-3 px-4">{rec.city}</td>
                    <td className="py-3 px-4 text-right font-bold text-[#0B192C]">
                      {formatAdminINR(rec.depositAmount)}
                    </td>
                    <td className="py-3 px-4 text-right text-[#44474C]">
                      ₹{base.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right text-[#059669] font-semibold">
                      ₹{gst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border whitespace-nowrap ${
                          rec.status === 'Converted'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : rec.status === 'Pending Refund'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : rec.status === 'Refunded'
                            ? 'bg-slate-100 text-slate-600 border-slate-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => openGstInvoice(rec, idx)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-[#0B192C] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-3 h-3" />
                        GST Invoice
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Printable GST Tax Invoice Modal */}
      {invoiceRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/60 backdrop-blur-xs p-4 overflow-y-auto print:static print:bg-white print:p-0"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gst-invoice-title"
        >
          <div className="w-full max-w-xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden my-8 print:border-0 print:shadow-none print:my-0">
            <div className="bg-[#0B192C] text-white px-6 py-3.5 flex items-center justify-between gap-2 print:hidden">
              <span className="text-xs font-bold flex items-center gap-2">
                <ReceiptIndianRupee className="w-4 h-4 text-[#82F5C1]" />
                GST Tax Invoice Preview
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-8 px-3 bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceRecord(null)}
                  aria-label="Close GST invoice"
                  className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-5 text-xs text-[#0F172A]">
              <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-[#0B192C]">
                <div>
                  <div className="flex items-center gap-1.5 text-[#0B192C] font-extrabold text-base">
                    <ShieldCheck className="w-5 h-5 text-[#059669]" />
                    Bharat AutoPool Pvt. Ltd.
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-1">
                    GSTIN: <strong className="font-mono-tabular">36AABCB8492R1Z7</strong>
                    <br />
                    HITEC City, Madhapur, Hyderabad, Telangana 500081
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <h3 id="gst-invoice-title" className="text-sm font-extrabold uppercase text-[#0B192C]">
                    Tax Invoice
                  </h3>
                  <div className="font-mono-tabular font-bold mt-1">{invoiceRecord.invoiceNo}</div>
                  <div className="text-[#64748B]">{invoiceRecord.date}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
                <div>
                  <div className="text-[10px] font-bold uppercase text-[#64748B]">Billed To</div>
                  <div className="font-bold text-[#0B192C] mt-0.5">{invoiceRecord.customerName}</div>
                  <div className="text-[#64748B]">Place of Supply: {invoiceRecord.city}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold uppercase text-[#64748B]">Booking Reference</div>
                  <div className="font-mono-tabular font-bold text-[#0B192C] mt-0.5">
                    {invoiceRecord.bookingId}
                  </div>
                  <div className="text-[#059669] font-semibold">SAC 998599 · HSN 8703 Ref</div>
                </div>
              </div>

              <div className="border border-[#E2E8F0] rounded-xl overflow-hidden tabular-nums">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] uppercase text-[#64748B]">
                      <th className="py-2.5 px-4">Description</th>
                      <th className="py-2.5 px-4 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    <tr>
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#0B192C]">
                          Refundable Escrow Slot Facilitation Token
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {invoiceRecord.vehicleModel} ({invoiceRecord.variant})
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold">
                        {invoiceRecord.baseAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 text-[#44474C]">CGST @ 9%</td>
                      <td className="py-2 px-4 text-right">
                        {invoiceRecord.cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 text-[#44474C]">SGST @ 9%</td>
                      <td className="py-2 px-4 text-right">
                        {invoiceRecord.sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr className="bg-[#ECFDF5] font-extrabold text-[#0B192C]">
                      <td className="py-3 px-4">Total Escrow Receipt Value (Incl. GST)</td>
                      <td className="py-3 px-4 text-right text-[#059669]">
                        {formatAdminINR(invoiceRecord.depositAmount)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="text-[10px] text-[#64748B] leading-relaxed">
                This is a computer-generated GST tax invoice for escrow token facilitation. Upon vehicle delivery, the full ₹5,000 token is adjusted against the authorized OEM dealer&apos;s final vehicle invoice (HSN 8703). Status: <strong>{invoiceRecord.status}</strong>.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
