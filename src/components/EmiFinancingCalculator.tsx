import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calculator,
  ChevronDown,
  ChevronUp,
  IndianRupee,
  ShieldCheck,
} from 'lucide-react';
import { formatINR, formatLakhs } from '../data/poolsData';
import { BankOfferDetail, BankPreApprovalModal } from './BankPreApprovalModal';
import { LoanPreApprovalRecord } from '../admin/adminTypes';
import { useAutoPool } from '../store/AutoPoolContext';

interface EmiFinancingCalculatorProps {
  poolOnRoad: number;
  soloOnRoad: number;
  cityLabel: string;
  vehicleLabel: string;
  escrowTokenAmount: number;
  isPublishedQuote?: boolean;
  assignedDealerName?: string | null;
}

interface BankRatePreset {
  id: string;
  bank: string;
  rate: number;
  processingFee: number;
  maxLtvPct: number;
  turnaround: string;
  tag: string;
}

const BANK_PRESETS: BankRatePreset[] = [
  { id: 'sbi', bank: 'SBI Auto Loan', rate: 8.65, processingFee: 1500, maxLtvPct: 90, turnaround: '24 hrs', tag: 'Lowest Rate' },
  { id: 'hdfc', bank: 'HDFC Bank', rate: 8.85, processingFee: 3500, maxLtvPct: 90, turnaround: '15 mins', tag: 'Instant E-KYC' },
  { id: 'icici', bank: 'ICICI Auto', rate: 8.95, processingFee: 2999, maxLtvPct: 85, turnaround: '2 hrs', tag: 'Zero Foreclosure*' },
  { id: 'axis', bank: 'Axis Bank', rate: 9.10, processingFee: 2500, maxLtvPct: 88, turnaround: '4 hrs', tag: 'Low Processing' },
  { id: 'kotak', bank: 'Kotak Prime', rate: 9.20, processingFee: 3200, maxLtvPct: 85, turnaround: '30 mins', tag: 'Flexi Tenure' },
];

const TENURE_PRESETS = [24, 36, 48, 60, 72, 84];
const DOWN_PAYMENT_PCT_PRESETS = [10, 20, 30, 50];

interface YearlyScheduleRow {
  year: number;
  openingBalance: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

function roundToStep(value: number, step: number): number {
  return Math.round(value / step) * step;
}

export const EmiFinancingCalculator: React.FC<EmiFinancingCalculatorProps> = ({
  poolOnRoad,
  soloOnRoad,
  cityLabel,
  vehicleLabel,
  escrowTokenAmount,
  isPublishedQuote = false,
  assignedDealerName,
}) => {
  const stepSize = poolOnRoad < 500000 ? 5000 : poolOnRoad < 1200000 ? 10000 : 25000;
  const minDown = Math.max(stepSize, Math.floor((poolOnRoad * 0.1) / stepSize) * stepSize);
  const maxDown = Math.max(minDown + stepSize, Math.floor((poolOnRoad * 0.8) / stepSize) * stepSize);

  const { submitLoanPreApproval } = useAutoPool();
  const [downPayment, setDownPayment] = useState<number>(() =>
    Math.min(maxDown, Math.max(minDown, roundToStep(poolOnRoad * 0.2, stepSize)))
  );
  const [tenureMonths, setTenureMonths] = useState<number>(60);
  const [interestRate, setInterestRate] = useState<number>(8.85);
  const [showSchedule, setShowSchedule] = useState<boolean>(false);
  const [selectedOffer, setSelectedOffer] = useState<BankOfferDetail | null>(null);
  const [preApprovalBanner, setPreApprovalBanner] = useState<string | null>(null);

  // Re-clamp smoothly if user switches vehicle/variant/city and changes the on-road price dramatically
  useEffect(() => {
    setDownPayment((prev) => {
      if (prev < minDown || prev > maxDown) {
        return Math.min(maxDown, Math.max(minDown, roundToStep(poolOnRoad * 0.2, stepSize)));
      }
      return prev;
    });
  }, [poolOnRoad, minDown, maxDown, stepSize]);

  const clampedDown = Math.min(maxDown, Math.max(minDown, downPayment));
  const downPaymentPct = poolOnRoad > 0 ? Math.round((clampedDown / poolOnRoad) * 100) : 20;

  const metrics = useMemo(() => {
    const poolPrincipal = Math.max(0, poolOnRoad - clampedDown);
    const soloPrincipal = Math.max(0, soloOnRoad - clampedDown);
    const monthlyRate = interestRate / 12 / 100;
    const factor = Math.pow(1 + monthlyRate, tenureMonths);

    const calcEmi = (principal: number) =>
      monthlyRate === 0 || tenureMonths === 0
        ? principal / Math.max(1, tenureMonths)
        : (principal * monthlyRate * factor) / (factor - 1);

    const poolEmi = Math.round(calcEmi(poolPrincipal));
    const soloEmi = Math.round(calcEmi(soloPrincipal));

    const totalPoolPayment = poolEmi * tenureMonths;
    const totalPoolInterest = Math.max(0, totalPoolPayment - poolPrincipal);

    const totalSoloPayment = soloEmi * tenureMonths;
    const totalSoloInterest = Math.max(0, totalSoloPayment - soloPrincipal);

    const monthlyEmiSaved = Math.max(0, soloEmi - poolEmi);
    const totalInterestSaved = Math.max(0, totalSoloInterest - totalPoolInterest);
    const totalOutflowSaved = Math.max(0, totalSoloPayment - totalPoolPayment);

    // Year-by-year amortization schedule for Pool Loan
    const schedule: YearlyScheduleRow[] = [];
    let balance = poolPrincipal;
    let yearPrincipal = 0;
    let yearInterest = 0;
    let opening = balance;

    for (let m = 1; m <= tenureMonths; m++) {
      const interestForMonth = balance * monthlyRate;
      let principalForMonth = poolEmi - interestForMonth;
      if (m === tenureMonths || principalForMonth > balance) {
        principalForMonth = balance;
      }
      balance = Math.max(0, balance - principalForMonth);
      yearPrincipal += principalForMonth;
      yearInterest += interestForMonth;

      if (m % 12 === 0 || m === tenureMonths) {
        schedule.push({
          year: Math.ceil(m / 12),
          openingBalance: Math.round(opening),
          principalPaid: Math.round(yearPrincipal),
          interestPaid: Math.round(yearInterest),
          endingBalance: Math.round(balance),
        });
        opening = balance;
        yearPrincipal = 0;
        yearInterest = 0;
      }
    }

    const principalPct =
      totalPoolPayment > 0 ? Math.round((poolPrincipal / totalPoolPayment) * 100) : 100;
    const interestPct = Math.max(0, 100 - principalPct);

    return {
      poolPrincipal,
      poolEmi,
      soloEmi,
      totalPoolInterest,
      totalPoolPayment,
      monthlyEmiSaved,
      totalInterestSaved,
      totalOutflowSaved,
      principalPct,
      interestPct,
      schedule,
    };
  }, [poolOnRoad, soloOnRoad, clampedDown, interestRate, tenureMonths]);

  // SVG Donut ring geometry
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const principalDash = (metrics.principalPct / 100) * circumference;
  const interestDash = (metrics.interestPct / 100) * circumference;

  const downSliderPct =
    maxDown > minDown ? Math.round(((clampedDown - minDown) / (maxDown - minDown)) * 100) : 0;
  const tenureSliderPct = Math.round(((tenureMonths - 12) / (84 - 12)) * 100);
  const rateSliderPct = Math.round(((interestRate - 7.9) / (12.5 - 7.9)) * 100);

  return (
    <section
      aria-labelledby="emi-calculator-heading"
      className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0B192C] shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h2
              id="emi-calculator-heading"
              className="text-lg font-extrabold text-[#0B192C] leading-snug"
            >
              EMI &amp; Car Loan Financing Estimator
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {isPublishedQuote && assignedDealerName
                ? `Calculated on ${assignedDealerName}'s live quote (${formatINR(poolOnRoad)})`
                : `Estimated on ${cityLabel} On-Road Pool Price (${formatINR(poolOnRoad)}) for ${vehicleLabel}`}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg px-3 py-1.5 self-start sm:self-auto whitespace-nowrap shrink-0 tabular-nums">
          <ShieldCheck className="w-3.5 h-3.5" />
          Save {formatINR(metrics.totalOutflowSaved)} Total
        </span>
      </div>

      {/* Main Two-Column Controls & Results */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Cols: Interactive Sliders */}
        <div className="md:col-span-7 space-y-6">
          {/* 1. Down Payment Slider + Input + Quick % Buttons */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="emi-down-payment-input"
                  className="text-xs font-bold text-[#0F172A] block"
                >
                  Down Payment ({downPaymentPct}% of On-Road)
                </label>
                <span className="text-[11px] text-[#64748B]">
                  Includes {formatINR(escrowTokenAmount)} refundable slot escrow adjusted at delivery
                </span>
              </div>
              <div className="flex items-center h-9 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg overflow-hidden focus-within:border-[#0B192C] focus-within:bg-white shrink-0">
                <span className="px-2 text-xs font-bold text-[#64748B] border-r border-[#E2E8F0] h-full flex items-center">
                  ₹
                </span>
                <input
                  id="emi-down-payment-input"
                  type="number"
                  min={minDown}
                  max={maxDown}
                  step={stepSize}
                  value={clampedDown}
                  onChange={(e) => {
                    const nextVal = Number(e.target.value);
                    if (!Number.isNaN(nextVal)) {
                      setDownPayment(nextVal);
                    }
                  }}
                  aria-label="Down payment in Rupees"
                  className="w-28 px-2.5 text-xs font-extrabold text-[#0B192C] bg-transparent tabular-nums focus:outline-none text-right"
                />
              </div>
            </div>

            <div className="relative pt-1">
              <input
                type="range"
                min={minDown}
                max={maxDown}
                step={stepSize}
                value={clampedDown}
                onChange={(e) => setDownPayment(Number(e.target.value))}
                aria-label="Down payment slider"
                className="w-full autopool-range"
                style={{
                  background: `linear-gradient(to right, #0B192C ${downSliderPct}%, #E2E8F0 ${downSliderPct}%)`,
                }}
              />
              <div className="flex items-center justify-between text-[11px] text-[#64748B] mt-1 tabular-nums">
                <span>{formatLakhs(minDown)}</span>
                <span>{formatLakhs(maxDown)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {DOWN_PAYMENT_PCT_PRESETS.map((pct) => {
                const target = Math.min(
                  maxDown,
                  Math.max(minDown, roundToStep((poolOnRoad * pct) / 100, stepSize))
                );
                const isSelected = Math.abs(downPaymentPct - pct) <= 2;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setDownPayment(target)}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-md border cursor-pointer transition-colors tabular-nums ${
                      isSelected
                        ? 'bg-[#0B192C] text-white border-[#0B192C]'
                        : 'bg-[#F8FAFC] text-[#44474C] border-[#E2E8F0] hover:border-[#0B192C]/40'
                    }`}
                  >
                    {pct}% ({formatLakhs(target)})
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Loan Tenure Slider + Quick Presets */}
          <div className="space-y-2.5 pt-2 border-t border-[#F1F5F9]">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="emi-tenure-slider" className="font-bold text-[#0F172A]">
                Loan Tenure
              </label>
              <span className="font-extrabold text-[#0B192C] tabular-nums">
                {tenureMonths} Months{' '}
                <span className="font-semibold text-[#64748B]">
                  ({(tenureMonths / 12).toFixed(tenureMonths % 12 === 0 ? 0 : 1)} Yrs)
                </span>
              </span>
            </div>

            <div className="relative pt-1">
              <input
                id="emi-tenure-slider"
                type="range"
                min={12}
                max={84}
                step={6}
                value={tenureMonths}
                onChange={(e) => setTenureMonths(Number(e.target.value))}
                aria-label="Loan tenure slider in months"
                className="w-full autopool-range"
                style={{
                  background: `linear-gradient(to right, #0B192C ${tenureSliderPct}%, #E2E8F0 ${tenureSliderPct}%)`,
                }}
              />
              <div className="flex items-center justify-between text-[11px] text-[#64748B] mt-1 tabular-nums">
                <span>12 mo (1 yr)</span>
                <span>84 mo (7 yrs)</span>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1.5 p-1 bg-[#F1F5F9] rounded-lg">
              {TENURE_PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTenureMonths(m)}
                  className={`py-1.5 text-[11px] font-bold rounded-md cursor-pointer transition-colors tabular-nums ${
                    tenureMonths === m
                      ? 'bg-white text-[#0B192C] shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          {/* 3. Interest Rate Slider + Partner Bank Presets */}
          <div className="space-y-2.5 pt-2 border-t border-[#F1F5F9]">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="emi-rate-slider" className="font-bold text-[#0F172A]">
                Interest Rate (p.a.)
              </label>
              <span className="font-extrabold text-[#0B192C] tabular-nums">
                {interestRate.toFixed(2)}%
              </span>
            </div>

            <div className="relative pt-1">
              <input
                id="emi-rate-slider"
                type="range"
                min={7.9}
                max={12.5}
                step={0.05}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                aria-label="Annual interest rate slider"
                className="w-full autopool-range"
                style={{
                  background: `linear-gradient(to right, #059669 ${rateSliderPct}%, #E2E8F0 ${rateSliderPct}%)`,
                }}
              />
              <div className="flex items-center justify-between text-[11px] text-[#64748B] mt-1 tabular-nums">
                <span>7.90%</span>
                <span>12.50%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {BANK_PRESETS.map((bank) => {
                const active = Math.abs(interestRate - bank.rate) < 0.01;
                return (
                  <button
                    key={bank.id}
                    type="button"
                    onClick={() => setInterestRate(bank.rate)}
                    className={`px-2.5 py-2 rounded-lg border text-left cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A] hover:border-[#0B192C]/30'
                    }`}
                  >
                    <div className="text-[11px] font-bold leading-none truncate">{bank.bank}</div>
                    <div className="text-xs font-extrabold tabular-nums mt-1">
                      {bank.rate.toFixed(2)}%
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Live EMI Summary + Principal vs Interest Breakdown */}
        <div className="md:col-span-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4 tabular-nums">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">
                Estimated Monthly EMI
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#059669]">
                <IndianRupee className="w-3 h-3" />
                Pool Rate
              </span>
            </div>

            <div className="text-3xl font-extrabold text-[#0B192C] mt-1">
              {formatINR(metrics.poolEmi)}
              <span className="text-xs font-medium text-[#64748B]"> / mo</span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="text-[#64748B] line-through">
                Solo: {formatINR(metrics.soloEmi)}/mo
              </span>
              <span className="font-bold text-[#059669]">
                (-{formatINR(metrics.monthlyEmiSaved)}/mo saved)
              </span>
            </div>
          </div>

          {/* Crisp SVG Donut + Legend */}
          <div className="flex items-center gap-4 py-3 border-y border-[#E2E8F0]">
            <div className="relative w-[104px] h-[104px] shrink-0">
              <svg width="104" height="104" viewBox="0 0 104 104" className="-rotate-90">
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="12"
                />
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  fill="none"
                  stroke="#0B192C"
                  strokeWidth="12"
                  strokeDasharray={`${principalDash} ${circumference}`}
                  strokeDashoffset="0"
                />
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="12"
                  strokeDasharray={`${interestDash} ${circumference}`}
                  strokeDashoffset={-principalDash}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs font-extrabold text-[#0B192C]">
                  {metrics.principalPct}%
                </span>
                <span className="text-[10px] font-semibold text-[#64748B]">Principal</span>
              </div>
            </div>

            <div className="space-y-2 text-xs flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[#44474C] font-medium">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#0B192C] shrink-0" />
                  Principal
                </span>
                <span className="font-bold text-[#0B192C] truncate">
                  {formatLakhs(metrics.poolPrincipal)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[#44474C] font-medium">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#059669] shrink-0" />
                  Interest
                </span>
                <span className="font-bold text-[#059669] truncate">
                  {formatLakhs(metrics.totalPoolInterest)}
                </span>
              </div>
              <div className="pt-1.5 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                <span className="text-[#64748B] font-medium">Total Payable</span>
                <span className="font-extrabold text-[#0B192C] truncate">
                  {formatLakhs(metrics.totalPoolPayment)}
                </span>
              </div>
            </div>
          </div>

          {/* Savings Highlights */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Upfront Cash (Down Payment)</span>
              <span className="font-bold text-[#0F172A]">{formatINR(clampedDown)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Balance Payable at Delivery</span>
              <span className="font-bold text-[#0F172A]">
                {formatINR(Math.max(0, clampedDown - escrowTokenAmount))}
              </span>
            </div>
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg px-3 py-2 flex items-center justify-between">
              <span className="font-bold text-[#065F46]">Interest Saved vs Solo</span>
              <span className="font-extrabold text-[#059669]">
                {formatINR(metrics.totalInterestSaved)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Year-by-Year Amortization Schedule */}
      <div className="border-t border-[#E2E8F0] pt-4">
        <button
          type="button"
          onClick={() => setShowSchedule((prev) => !prev)}
          className="w-full flex items-center justify-between text-xs font-bold text-[#0B192C] hover:text-[#059669] transition-colors cursor-pointer"
          aria-expanded={showSchedule}
        >
          <span>
            {showSchedule ? 'Hide' : 'Show'} Year-by-Year Amortization Schedule ({metrics.schedule.length}{' '}
            {metrics.schedule.length === 1 ? 'Year' : 'Years'})
          </span>
          {showSchedule ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showSchedule && (
          <div className="mt-4 overflow-x-auto border border-[#E2E8F0] rounded-xl">
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                  <th className="py-2.5 px-4">Year</th>
                  <th className="py-2.5 px-4 text-right">Opening Balance</th>
                  <th className="py-2.5 px-4 text-right">Principal Paid</th>
                  <th className="py-2.5 px-4 text-right">Interest Paid</th>
                  <th className="py-2.5 px-4 text-right">Closing Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {metrics.schedule.map((row) => (
                  <tr key={row.year} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 px-4 font-bold text-[#0B192C]">Year {row.year}</td>
                    <td className="py-2.5 px-4 text-right text-[#44474C]">
                      {formatINR(row.openingBalance)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-[#0B192C]">
                      {formatINR(row.principalPaid)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-[#059669]">
                      {formatINR(row.interestPaid)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-[#0F172A]">
                      {formatINR(row.endingBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Multi-Bank Loan Pre-Approval & Offer Comparison */}
      <div className="border-t border-[#E2E8F0] pt-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#0B192C]" />
            <h3 className="text-sm font-extrabold text-[#0B192C]">
              Multi-Bank Loan Offer Comparison &amp; Instant Pre-Approval
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-[#64748B] tabular-nums">
            For {formatINR(metrics.poolPrincipal)} loan · {tenureMonths} months
          </span>
        </div>

        {preApprovalBanner && (
          <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg px-3.5 py-2 text-xs font-semibold text-[#065F46]">
            {preApprovalBanner}
          </div>
        )}

        <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
          <table className="w-full text-left border-collapse text-xs tabular-nums">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-2.5 px-4">Partner Bank</th>
                <th className="py-2.5 px-3 text-right">Interest (p.a.)</th>
                <th className="py-2.5 px-3 text-right">Monthly EMI</th>
                <th className="py-2.5 px-3 text-right">Total Interest</th>
                <th className="py-2.5 px-3 text-right">Proc. Fee</th>
                <th className="py-2.5 px-3">Approval</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {BANK_PRESETS.map((bank, idx) => {
                const mRate = bank.rate / 12 / 100;
                const factor = Math.pow(1 + mRate, tenureMonths);
                const emi = Math.round(
                  (metrics.poolPrincipal * mRate * factor) / Math.max(0.0001, factor - 1)
                );
                const totalInterest = Math.max(0, emi * tenureMonths - metrics.poolPrincipal);
                const offerDetail: BankOfferDetail = {
                  ...bank,
                  emi,
                  totalInterest,
                };
                return (
                  <tr
                    key={bank.id}
                    className={idx === 0 ? 'bg-[#ECFDF5]/40' : 'hover:bg-[#F8FAFC]'}
                  >
                    <td className="py-2.5 px-4">
                      <div className="font-bold text-[#0B192C] flex items-center gap-1.5">
                        {bank.bank}
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            idx === 0
                              ? 'bg-[#059669] text-white'
                              : 'bg-[#F1F5F9] text-[#44474C]'
                          }`}
                        >
                          {bank.tag}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#64748B]">Up to {bank.maxLtvPct}% on-road LTV</div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-extrabold text-[#0B192C]">
                      {bank.rate.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-extrabold text-[#059669]">
                      {formatINR(emi)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-[#44474C]">
                      {formatLakhs(totalInterest)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-[#44474C]">
                      {formatINR(bank.processingFee)}
                    </td>
                    <td className="py-2.5 px-3 text-[#44474C]">{bank.turnaround}</td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setInterestRate(bank.rate);
                          setSelectedOffer(offerDetail);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0B192C] hover:bg-[#162B47] text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        Pre-Approve
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <BankPreApprovalModal
        offer={selectedOffer}
        loanAmount={metrics.poolPrincipal}
        tenureMonths={tenureMonths}
        vehicleLabel={vehicleLabel}
        cityLabel={cityLabel}
        onClose={() => setSelectedOffer(null)}
        onSubmitApplication={(rec: Omit<LoanPreApprovalRecord, 'id' | 'createdAt'>) => {
          submitLoanPreApproval(rec);
          setPreApprovalBanner(
            `${rec.status}: ${rec.bankName} reference ${rec.sanctionRef} issued for ${rec.applicantName} (${formatINR(rec.estimatedEmi)}/mo).`
          );
        }}
      />
    </section>
  );
};
