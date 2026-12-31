import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, RotateCcw } from 'lucide-react';
import { BookingRefundRecord, RefundStatus } from '../adminTypes';
import { formatAdminINR } from '../adminData';
import { exportToCsv } from '../../utils/exportCsv';

interface BookingsRefundsSectionProps {
  records: BookingRefundRecord[];
  searchQuery: string;
  onApproveRefund: (bookingId: string) => void;
}

export const BookingsRefundsSection: React.FC<BookingsRefundsSectionProps> = ({
  records,
  searchQuery,
  onApproveRefund,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | RefundStatus>('All');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (!q) return true;
      return `${r.bookingId} ${r.customerName} ${r.customerPhone} ${r.vehicleModel} ${r.city}`
        .toLowerCase()
        .includes(q);
    });
  }, [records, statusFilter, searchQuery]);

  const pendingCount = records.filter((r) => r.status === 'Pending Refund').length;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#0B192C]">
            Bookings &amp; ₹5,000 Slot Deposit Refunds
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Process instant UPI/IMPS escrow reversals for buyers exiting pools before VIN lock
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg">
            {(
              [
                { id: 'All', label: `All (${records.length})` },
                { id: 'Pending Refund', label: `Pending Refunds (${pendingCount})` },
                { id: 'Active Slot', label: 'Active Slots' },
                { id: 'Refunded', label: 'Refunded' },
              ] as { id: 'All' | RefundStatus; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white text-[#0B192C] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'bharat-autopool-refund-ledger.csv',
                [
                  'Booking ID',
                  'Customer',
                  'Phone',
                  'Vehicle',
                  'Variant',
                  'City',
                  'Deposit (INR)',
                  'Requested At',
                  'Reason',
                  'Status',
                ],
                filtered.map((r) => [
                  r.bookingId,
                  r.customerName,
                  r.customerPhone,
                  r.vehicleModel,
                  r.variant,
                  r.city,
                  r.depositAmount,
                  r.requestedAt,
                  r.reason,
                  r.status,
                ])
              )
            }
            className="px-3 py-2 bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-[#0B192C] text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Booking ID</th>
                <th className="py-3 px-4">Customer &amp; Phone</th>
                <th className="py-3 px-4">Vehicle &amp; City</th>
                <th className="py-3 px-4 text-right">Slot Deposit</th>
                <th className="py-3 px-4">Reason / Notes</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-6 text-center text-sm text-[#64748B]">
                    No booking or refund records match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => (
                  <tr key={rec.bookingId} className="hover:bg-[#F8FAFC]/80">
                    <td className="py-4 px-6 font-mono-tabular text-xs font-bold text-[#0B192C]">
                      {rec.bookingId}
                      <div className="text-[11px] font-sans font-normal text-[#64748B] mt-0.5">
                        {rec.requestedAt}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-bold text-[#0F172A]">{rec.customerName}</div>
                      <div className="text-xs text-[#64748B] tabular-nums">
                        {rec.customerPhone}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-semibold text-[#0B192C]">{rec.vehicleModel}</div>
                      <div className="text-xs text-[#64748B]">
                        {rec.variant} · {rec.city}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-right font-bold text-[#0B192C] tabular-nums">
                      {formatAdminINR(rec.depositAmount)}
                    </td>

                    <td className="py-4 px-4 text-xs text-[#44474C] max-w-[220px]">
                      {rec.reason}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border whitespace-nowrap ${
                          rec.status === 'Pending Refund'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : rec.status === 'Refunded'
                            ? 'bg-slate-100 text-slate-700 border-slate-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right">
                      {rec.status === 'Pending Refund' ? (
                        <button
                          type="button"
                          onClick={() => onApproveRefund(rec.bookingId)}
                          className="px-3.5 py-2 bg-[#0B192C] text-white text-xs font-bold rounded-lg hover:bg-[#162B47] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Approve ₹5,000 Refund
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Settled
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
