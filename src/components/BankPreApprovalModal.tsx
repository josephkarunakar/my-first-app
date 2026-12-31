import React, { useState } from 'react';
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatINR } from '../data/poolsData';
import { LoanPreApprovalRecord } from '../admin/adminTypes';

export interface BankOfferDetail {
  id: string;
  bank: string;
  rate: number;
  processingFee: number;
  maxLtvPct: number;
  turnaround: string;
  tag: string;
  emi: number;
  totalInterest: number;
}

interface BankPreApprovalModalProps {
  offer: BankOfferDetail | null;
  loanAmount: number;
  tenureMonths: number;
  vehicleLabel: string;
  cityLabel: string;
  onClose: () => void;
  onSubmitApplication: (record: Omit<LoanPreApprovalRecord, 'id' | 'createdAt'>) => void;
}

export const BankPreApprovalModal: React.FC<BankPreApprovalModalProps> = ({
  offer,
  loanAmount,
  tenureMonths,
  vehicleLabel,
  cityLabel,
  onClose,
  onSubmitApplication,
}) => {
  const [applicantName, setApplicantName] = useState('');
  const [employmentType, setEmploymentType] = useState<'Salaried' | 'Self-Employed'>('Salaried');
  const [monthlyIncome, setMonthlyIncome] = useState<number>(140000);
  const [cibilBand, setCibilBand] = useState('750–800 (Excellent)');
  const [sanctionRef, setSanctionRef] = useState<string | null>(null);
  const [status, setStatus] = useState<'Pre-Approved' | 'Review Required'>('Pre-Approved');

  if (!offer) return null;

  const emiToIncomePct = monthlyIncome > 0 ? Math.round((offer.emi / monthlyIncome) * 100) : 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim()) return;
    const isStrong = emiToIncomePct <= 45 && !cibilBand.includes('Below');
    const resolvedStatus = isStrong ? 'Pre-Approved' : 'Review Required';
    const ref = `BAP-LN-${offer.id.toUpperCase()}-${Math.floor(10000 + Math.random() * 89999)}`;
    setStatus(resolvedStatus);
    setSanctionRef(ref);
    onSubmitApplication({
      bankName: offer.bank,
      ratePct: offer.rate,
      loanAmount,
      tenureMonths,
      estimatedEmi: offer.emi,
      applicantName: applicantName.trim(),
      monthlyIncome,
      cibilBand,
      vehicleLabel,
      sanctionRef: ref,
      status: resolvedStatus,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/55 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bank-preapproval-title"
    >
      <div className="w-full max-w-lg bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden my-8">
        <div className="bg-[#0B192C] text-white px-6 py-4 flex items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#059669]/25 border border-[#10B981]/40 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-[#82F5C1]" />
            </div>
            <div>
              <h2 id="bank-preapproval-title" className="text-base font-extrabold">
                Instant Soft-Check Pre-Approval
              </h2>
              <p className="text-[11px] text-slate-300">
                {offer.bank} · {offer.rate.toFixed(2)}% p.a. · Zero credit score impact
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close loan pre-approval modal"
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {sanctionRef ? (
            <div className="space-y-4">
              <div
                className={`rounded-xl border p-4 text-center space-y-2 ${
                  status === 'Pre-Approved'
                    ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                    : 'bg-amber-50 border-amber-200'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto ${
                    status === 'Pre-Approved'
                      ? 'bg-[#059669] text-white'
                      : 'bg-amber-500 text-white'
                  }`}
                >
                  {status === 'Pre-Approved' ? (
                    <BadgeCheck className="w-6 h-6" />
                  ) : (
                    <ShieldCheck className="w-6 h-6" />
                  )}
                </div>
                <h3 className="text-base font-extrabold text-[#0B192C]">
                  {status === 'Pre-Approved'
                    ? `In-Principle Pre-Approval Granted`
                    : `Manual Underwriter Review Queued`}
                </h3>
                <p className="text-xs text-[#44474C]">
                  Sanction Reference:{' '}
                  <strong className="font-mono-tabular text-[#0B192C]">{sanctionRef}</strong>
                </p>
              </div>

              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 text-xs space-y-2 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Applicant</span>
                  <span className="font-bold text-[#0B192C]">{applicantName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Lender &amp; Vehicle</span>
                  <span className="font-bold text-[#0B192C]">
                    {offer.bank} · {vehicleLabel} ({cityLabel})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Sanctioned Principal</span>
                  <span className="font-bold text-[#0B192C]">{formatINR(loanAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Rate &amp; Tenure</span>
                  <span className="font-bold text-[#0B192C]">
                    {offer.rate.toFixed(2)}% p.a. · {tenureMonths} Months
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                  <span className="font-bold text-[#0B192C]">Estimated EMI</span>
                  <span className="font-extrabold text-[#059669]">{formatINR(offer.emi)} / mo</span>
                </div>
              </div>

              <div className="flex items-center gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 h-10 bg-white border border-[#0B192C] text-[#0B192C] text-xs font-bold rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Sanction Letter
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-10 bg-[#0B192C] text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 text-xs tabular-nums">
                <div>
                  <div className="text-[10px] text-[#64748B] font-semibold">Loan Amount</div>
                  <div className="font-extrabold text-[#0B192C] mt-0.5">{formatINR(loanAmount)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#64748B] font-semibold">EMI ({tenureMonths}m)</div>
                  <div className="font-extrabold text-[#059669] mt-0.5">{formatINR(offer.emi)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#64748B] font-semibold">Proc. Fee</div>
                  <div className="font-extrabold text-[#0B192C] mt-0.5">
                    {formatINR(offer.processingFee)}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  Full Name (as per PAN)
                </label>
                <input
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">Employment</label>
                  <select
                    value={employmentType}
                    onChange={(e) =>
                      setEmploymentType(e.target.value as 'Salaried' | 'Self-Employed')
                    }
                    className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
                  >
                    <option value="Salaried">Salaried</option>
                    <option value="Self-Employed">Self-Employed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">
                    Net Monthly Income (₹)
                  </label>
                  <input
                    type="number"
                    min={20000}
                    step={5000}
                    required
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(Math.max(20000, Number(e.target.value)))}
                    className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  Estimated Credit Score (CIBIL)
                </label>
                <select
                  value={cibilBand}
                  onChange={(e) => setCibilBand(e.target.value)}
                  className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
                >
                  <option value="Above 800 (Prime)">Above 800 (Prime)</option>
                  <option value="750–800 (Excellent)">750–800 (Excellent)</option>
                  <option value="700–749 (Good)">700–749 (Good)</option>
                  <option value="Below 700 (Fair)">Below 700 (Fair)</option>
                </select>
              </div>

              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg px-3 py-2 text-[11px] flex items-center justify-between tabular-nums">
                <span className="font-semibold text-[#065F46]">
                  EMI-to-Income Ratio ({emiToIncomePct}%)
                </span>
                <span className="font-bold text-[#059669]">
                  {emiToIncomePct <= 45 ? 'Strong Eligibility' : 'Higher Ratio'}
                </span>
              </div>

              <button
                type="submit"
                className="w-full h-11 bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Generate Soft-Check Pre-Approval Letter
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
