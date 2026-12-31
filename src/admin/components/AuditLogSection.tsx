import React, { useMemo, useState } from 'react';
import {
  Building2,
  Download,
  History,
  Lock,
  MessageSquare,
  Search,
} from 'lucide-react';
import {
  AuditLogCategory,
  AuditLogEntry,
  BulkInquiryRecord,
} from '../adminTypes';
import { exportToCsv } from '../../utils/exportCsv';

interface AuditLogSectionProps {
  logs: AuditLogEntry[];
  bulkInquiries: BulkInquiryRecord[];
  searchQuery: string;
  onOpenComposer: () => void;
  onUpdateBulkStatus: (id: string, status: BulkInquiryRecord['status']) => void;
}

const CATEGORIES: ('All' | AuditLogCategory)[] = [
  'All',
  'Quotes & Bids',
  'Bookings & Refunds',
  'VIN / PDI / KYC',
  'Comms & Bulk',
  'CSV Import',
  'Catalog',
];

export const AuditLogSection: React.FC<AuditLogSectionProps> = ({
  logs,
  bulkInquiries,
  searchQuery,
  onOpenComposer,
  onUpdateBulkStatus,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'All' | AuditLogCategory>('All');
  const [localSearch, setLocalSearch] = useState('');

  const filteredLogs = useMemo(() => {
    const q = (localSearch || searchQuery).trim().toLowerCase();
    return logs.filter((entry) => {
      if (categoryFilter !== 'All' && entry.category !== categoryFilter) return false;
      if (!q) return true;
      return `${entry.action} ${entry.actorName} ${entry.actorRole} ${entry.targetRef} ${entry.details}`
        .toLowerCase()
        .includes(q);
    });
  }, [logs, categoryFilter, localSearch, searchQuery]);

  const handleExportCsv = () => {
    exportToCsv(
      'bharat-autopool-audit-log.csv',
      ['Timestamp ISO', 'Actor', 'Role', 'Category', 'Action', 'Reference', 'Details'],
      filteredLogs.map((l) => [
        l.timestampIso,
        l.actorName,
        l.actorRole,
        l.category,
        l.action,
        l.targetRef,
        l.details,
      ])
    );
  };

  const roleBadge = (role: AuditLogEntry['actorRole']) => {
    switch (role) {
      case 'admin':
        return 'bg-[#0B192C] text-white';
      case 'dealer':
        return 'bg-amber-50 text-amber-800 border border-amber-200';
      case 'buyer':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-600 border border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0B192C] shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#0B192C]">
              Immutable Activity Audit Log &amp; Comms Hub
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Append-only event trail across Admin, Dealer, and Buyer portals — plus bulk inquiries &amp; WhatsApp broadcasts.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenComposer}
            className="h-9 px-3.5 bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            WhatsApp / SMS Composer
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="h-9 px-3.5 bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-[#0B192C] text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export Audit CSV
          </button>
        </div>
      </div>

      {/* Corporate & Gated-Community Bulk Inquiries Queue */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#0B192C]" />
            <h3 className="text-sm font-extrabold text-[#0B192C]">
              Corporate &amp; Society Bulk Inquiries ({bulkInquiries.length})
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-[#64748B]">
            Submitted from Buyer Storefront
          </span>
        </div>

        {bulkInquiries.length === 0 ? (
          <div className="px-6 py-6 text-center text-xs text-[#64748B]">
            No corporate or gated-community bulk inquiries submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] uppercase tracking-wider text-[#64748B]">
                  <th className="py-2.5 px-6">Organization</th>
                  <th className="py-2.5 px-4">Vehicle &amp; Units</th>
                  <th className="py-2.5 px-4">City</th>
                  <th className="py-2.5 px-4">Coordinator</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-6 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {bulkInquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-6">
                      <div className="font-bold text-[#0B192C]">{inq.orgName}</div>
                      <div className="text-[11px] text-[#64748B]">{inq.orgType} · {inq.createdAt}</div>
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      <div className="font-semibold text-[#0F172A]">{inq.vehicleModel}</div>
                      <div className="text-[11px] text-[#059669] font-bold">{inq.unitsNeeded} units</div>
                    </td>
                    <td className="py-3 px-4">{inq.city}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#0F172A]">{inq.contactName}</div>
                      <div className="text-[11px] text-[#64748B] tabular-nums">{inq.contactPhone}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                          inq.status === 'Pool Created'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : inq.status === 'Contacted'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {inq.status}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-right">
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          onUpdateBulkStatus(inq.id, e.target.value as BulkInquiryRecord['status'])
                        }
                        aria-label={`Update status for ${inq.orgName}`}
                        className="h-8 px-2 text-xs font-semibold bg-white border border-[#E2E8F0] rounded-lg cursor-pointer"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Pool Created">Pool Created</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Immutable Audit Trail */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#0B192C]" />
            <h3 className="text-sm font-extrabold text-[#0B192C]">
              Immutable Event Stream ({filteredLogs.length})
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[#0B192C] text-white'
                      : 'bg-[#F1F5F9] text-[#44474C] hover:text-[#0B192C]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-48">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search log..."
                className="w-full h-8 pl-8 pr-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] uppercase tracking-wider text-[#64748B]">
                <th className="py-2.5 px-6">Time</th>
                <th className="py-2.5 px-4">Actor</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Reference</th>
                <th className="py-2.5 px-6">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredLogs.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#F8FAFC]/80">
                  <td className="py-3 px-6 whitespace-nowrap tabular-nums text-[#64748B]">
                    <div>{entry.timestampLabel}</div>
                    <div className="text-[10px] font-mono-tabular text-[#94A3B8]">
                      {entry.timestampIso.slice(11, 19)} UTC
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="font-semibold text-[#0F172A]">{entry.actorName}</div>
                    <span
                      className={`inline-block mt-0.5 px-1.5 py-0.2 rounded text-[10px] font-bold uppercase ${roleBadge(
                        entry.actorRole
                      )}`}
                    >
                      {entry.actorRole}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap font-semibold text-[#44474C]">
                    {entry.category}
                  </td>
                  <td className="py-3 px-4 font-bold text-[#0B192C]">{entry.action}</td>
                  <td className="py-3 px-4 font-mono-tabular text-[11px] text-[#059669] font-semibold">
                    {entry.targetRef}
                  </td>
                  <td className="py-3 px-6 text-[#44474C] max-w-xs">{entry.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
