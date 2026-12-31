import React, { useMemo, useRef } from 'react';
import {
  CheckCircle2,
  FileCheck2,
  FileUp,
  FolderLock,
  ShieldCheck,
  TriangleAlert,
  X,
} from 'lucide-react';
import { KycDocStatus, KycStatus, KycVaultDocRecord, PoolBooking } from '../types';
import { KYC_DOC_TEMPLATES, buildDefaultKycVault } from '../data/addonsData';

interface KycVaultModalProps {
  booking: PoolBooking | null;
  actorRole: 'admin' | 'dealer' | 'buyer';
  onClose: () => void;
  onUpdateVault: (
    bookingId: string,
    vault: KycVaultDocRecord[],
    derivedKycStatus: KycStatus
  ) => void;
}

export const KycVaultModal: React.FC<KycVaultModalProps> = ({
  booking,
  actorRole,
  onClose,
  onUpdateVault,
}) => {
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const vault = useMemo<KycVaultDocRecord[]>(() => {
    if (!booking) return [];
    const existing = booking.kycVault && booking.kycVault.length > 0
      ? booking.kycVault
      : buildDefaultKycVault(booking.kycStatus);
    return KYC_DOC_TEMPLATES.map(
      (tpl) => existing.find((r) => r.docId === tpl.id) || { docId: tpl.id, status: 'Missing' }
    );
  }, [booking]);

  if (!booking) return null;

  const canVerify = actorRole === 'admin' || actorRole === 'dealer';
  const verifiedCount = vault.filter((d) => d.status === 'Verified').length;
  const uploadedOrVerifiedCount = vault.filter(
    (d) => d.status === 'Uploaded' || d.status === 'Verified'
  ).length;
  const completionPct = Math.round((uploadedOrVerifiedCount / KYC_DOC_TEMPLATES.length) * 100);

  const commitVault = (nextVault: KycVaultDocRecord[]) => {
    const buyerDocs = KYC_DOC_TEMPLATES.filter((t) => t.group === 'Buyer KYC').map((t) =>
      nextVault.find((r) => r.docId === t.id)
    );
    const allBuyerVerified = buyerDocs.every((d) => d?.status === 'Verified');
    const anyBuyerUploaded = buyerDocs.some(
      (d) => d?.status === 'Uploaded' || d?.status === 'Verified'
    );
    const derivedKycStatus: KycStatus = allBuyerVerified
      ? 'Verified'
      : anyBuyerUploaded
      ? 'Submitted'
      : 'Pending';

    onUpdateVault(booking.id, nextVault, derivedKycStatus);
  };

  const handleFileChange = (docId: string, file: File | undefined) => {
    if (!file) return;
    const nextVault = vault.map((entry) =>
      entry.docId === docId
        ? {
            ...entry,
            status: 'Uploaded' as KycDocStatus,
            fileName: file.name,
            fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
            updatedAt: 'Just now',
          }
        : entry
    );
    commitVault(nextVault);
  };

  const handleSetStatus = (docId: string, status: KycDocStatus) => {
    const nextVault = vault.map((entry) =>
      entry.docId === docId
        ? {
            ...entry,
            status,
            fileName: entry.fileName || (status !== 'Missing' ? `${docId}.pdf` : undefined),
            updatedAt: 'Just now',
          }
        : entry
    );
    commitVault(nextVault);
  };

  const badgeClass = (status: KycDocStatus) => {
    switch (status) {
      case 'Verified':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Uploaded':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Needs Update':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const groups: ('Buyer KYC' | 'Vehicle & RC Vault')[] = ['Buyer KYC', 'Vehicle & RC Vault'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kyc-vault-title"
    >
      <div className="w-full max-w-2xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0B192C] text-white flex items-center justify-center shrink-0">
              <FolderLock className="w-4 h-4 text-[#82F5C1]" />
            </div>
            <div>
              <h2 id="kyc-vault-title" className="text-base font-extrabold text-[#0B192C]">
                Digital KYC Document Checklist &amp; RC Vault
              </h2>
              <p className="text-xs text-[#64748B]">
                {booking.tokenReference} · {booking.brand} {booking.model} ({booking.city})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close document vault"
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#E2E8F0]/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Progress Overview */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
              <span className="font-bold text-[#0B192C] inline-flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-[#059669]" />
                {uploadedOrVerifiedCount} of {KYC_DOC_TEMPLATES.length} Documents Uploaded
              </span>
              <span className="font-bold text-[#059669]">{verifiedCount} Verified for RTO</span>
            </div>
            <div className="h-2 w-full bg-[#E2E8F0] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#059669] rounded-full transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#64748B]">
              Attach document files locally for checklist preview. Status syncs live between Buyer,
              Dealer, and Admin portals.
            </p>
          </div>

          {groups.map((groupName) => {
            const templates = KYC_DOC_TEMPLATES.filter((t) => t.group === groupName);
            return (
              <div key={groupName} className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
                  {groupName}
                </h3>
                <div className="space-y-2.5">
                  {templates.map((tpl) => {
                    const record = vault.find((r) => r.docId === tpl.id) || {
                      docId: tpl.id,
                      status: 'Missing' as KycDocStatus,
                    };
                    return (
                      <div
                        key={tpl.id}
                        className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-[#0B192C]">{tpl.label}</span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeClass(
                                record.status
                              )}`}
                            >
                              {record.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#64748B]">{tpl.hint}</p>
                          {record.fileName && (
                            <p className="text-[11px] font-mono-tabular text-[#065F46] truncate">
                              {record.fileName}
                              {record.fileSizeKb ? ` (${record.fileSizeKb} KB)` : ''}
                              {record.updatedAt ? ` · ${record.updatedAt}` : ''}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <input
                            ref={(el) => {
                              fileInputRefs.current[tpl.id] = el;
                            }}
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg"
                            className="hidden"
                            onChange={(e) => {
                              handleFileChange(tpl.id, e.target.files?.[0]);
                              e.target.value = '';
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRefs.current[tpl.id]?.click()}
                            className="h-8 px-2.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0B192C] text-[11px] font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <FileUp className="w-3.5 h-3.5" />
                            {record.fileName ? 'Replace' : 'Attach'}
                          </button>

                          {canVerify && record.status !== 'Verified' && (
                            <button
                              type="button"
                              onClick={() => handleSetStatus(tpl.id, 'Verified')}
                              className="h-8 px-2.5 bg-[#059669] hover:bg-[#047857] text-white text-[11px] font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Verify
                            </button>
                          )}

                          {canVerify && record.status === 'Uploaded' && (
                            <button
                              type="button"
                              onClick={() => handleSetStatus(tpl.id, 'Needs Update')}
                              className="h-8 px-2.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <TriangleAlert className="w-3.5 h-3.5" />
                              Flag
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-6 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between gap-3">
          <span className="text-[11px] text-[#64748B] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
            Vault stays private to this booking session
          </span>
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-bold rounded-lg cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
