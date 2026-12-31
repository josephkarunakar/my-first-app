import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  Check,
  Clock,
  Disc,
  Fuel,
  Gauge,
  Heart,
  RefreshCcw,
  Share2,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { CarPool, CityCode } from '../types';
import {
  CITIES,
  computeOnRoadBreakup,
  formatINR,
} from '../data/poolsData';
import { BrandEmblem, VehicleImage } from './BrandEmblem';
import { PoolProgressBar } from './PoolProgressBar';
import { EmiFinancingCalculator } from './EmiFinancingCalculator';
import { CountdownBadge } from './CountdownBadge';
import { CityPriceComparisonChart } from './CityPriceComparisonChart';
import { HandoverReviewsSection } from './HandoverReviewsSection';

interface VehicleDetailViewProps {
  pool: CarPool;
  allPools: CarPool[];
  selectedCity: CityCode;
  onSelectCity: (city: CityCode) => void;
  onSwitchPool: (poolId: string) => void;
  onBack: () => void;
  isWishlisted: boolean;
  onToggleWishlist: (poolId: string) => void;
  waitlistCount: number;
  onOpenWaitlist: (pool: CarPool) => void;
  onOpenExchange: (payload: { newCarOnRoadPrice: number; poolSavings: number; vehicleLabel: string }) => void;
  onCommitSlot: (payload: {
    pool: CarPool;
    variantName: string;
    colorName: string;
    wheelSize: string;
    exShowroom: number;
    poolSavings: number;
    onRoadPoolPrice: number;
  }) => void;
}

export const VehicleDetailView: React.FC<VehicleDetailViewProps> = ({
  pool,
  allPools,
  selectedCity,
  onSelectCity,
  onSwitchPool,
  onBack,
  isWishlisted,
  onToggleWishlist,
  waitlistCount,
  onOpenWaitlist,
  onOpenExchange,
  onCommitSlot,
}) => {
  const [variantIdx, setVariantIdx] = useState(0);
  const [wheelIdx, setWheelIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShareInvite = async () => {
    const shareUrl = `${window.location.origin}/?pool=${encodeURIComponent(pool.id)}&city=${encodeURIComponent(selectedCity)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  useEffect(() => {
    setVariantIdx(0);
    setWheelIdx(0);
    setColorIdx(0);
  }, [pool.id]);

  const safeVariant = pool.variants[variantIdx] || pool.variants[0];
  const safeWheel = pool.wheels[wheelIdx] || pool.wheels[0];
  const safeColor = pool.colors[colorIdx] || pool.colors[0];

  const breakup = useMemo(
    () =>
      computeOnRoadBreakup(
        safeVariant.exShowroom,
        safeVariant.poolDiscount,
        safeWheel.priceDelta,
        safeVariant.fuel,
        selectedCity
      ),
    [safeVariant, safeWheel, selectedCity]
  );

  const effectiveLoanPoolPrice = pool.publishedDealerQuote ?? breakup.poolOnRoad;
  const effectiveLoanSoloPrice =
    pool.publishedDealerQuote && pool.standardOnRoadRef
      ? pool.standardOnRoadRef
      : breakup.soloOnRoad;

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 md:py-10 space-y-8">
      {/* Top Breadcrumb & Model Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B192C] hover:underline cursor-pointer self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Active Pools
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleWishlist(pool.id)}
            className={`h-10 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              isWishlisted
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#BA1A1A]'
                : 'bg-white border-[#E2E8F0] text-[#0B192C] hover:bg-[#F8FAFC]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#BA1A1A]' : ''}`} />
            {isWishlisted ? 'Saved' : 'Save'}
          </button>

          <button
            type="button"
            onClick={handleShareInvite}
            className="h-10 px-3 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0B192C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#059669]" />
                <span className="text-[#059669]">Invite Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                Share Pool Invite
              </>
            )}
          </button>

          <label htmlFor="detail-pool-switch" className="text-xs font-semibold text-[#64748B] ml-1">
            Switch Pool:
          </label>
          <select
            id="detail-pool-switch"
            value={pool.id}
            onChange={(e) => {
              setVariantIdx(0);
              setWheelIdx(0);
              setColorIdx(0);
              onSwitchPool(e.target.value);
            }}
            className="h-10 px-3 text-xs font-bold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C] cursor-pointer"
          >
            {allPools.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand} {p.model}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 12-Column Split: 7-col Configurator & Financials + 5-col Sticky Commitment Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Columns */}
        <div className="lg:col-span-7 space-y-8">
          {/* Showcase Gallery & 2x2 Telemetry Cards (inspired by attached detail screens) */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#64748B]">
                  {pool.brand} · {pool.category} · {pool.seating}-Seater Cohort
                </p>
                <h1 className="text-2xl md:text-3xl font-extrabold text-[#0B192C] tracking-tight mt-1">
                  {pool.brand} {pool.model}
                </h1>
                <p className="text-sm text-[#44474C] mt-1">{pool.tagline}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0B192C] shrink-0">
                <BrandEmblem brand={pool.brand} className="w-7 h-7" />
              </div>
            </div>

            <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0]">
              <VehicleImage
                src={pool.imageUrl}
                alt={`${pool.brand} ${pool.model}`}
                className="w-full h-full object-cover"
              />
            </div>

            {/* 2x2 Key Telemetry Cards (inspired by reference detail telemetry tiles) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
                <div className="flex items-center justify-between text-[#64748B] mb-1.5">
                  <span className="text-[11px] font-semibold">Peak Output</span>
                  <Zap className="w-3.5 h-3.5" />
                </div>
                <div className="text-base font-extrabold text-[#0B192C] tabular-nums">
                  {safeVariant.power}
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
                <div className="flex items-center justify-between text-[#64748B] mb-1.5">
                  <span className="text-[11px] font-semibold">Max Torque</span>
                  <Gauge className="w-3.5 h-3.5" />
                </div>
                <div className="text-base font-extrabold text-[#0B192C] tabular-nums">
                  {safeVariant.torque}
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
                <div className="flex items-center justify-between text-[#64748B] mb-1.5">
                  <span className="text-[11px] font-semibold">Efficiency</span>
                  <Fuel className="w-3.5 h-3.5" />
                </div>
                <div className="text-base font-extrabold text-[#0B192C] tabular-nums">
                  {safeVariant.efficiency}
                </div>
              </div>

              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3.5">
                <div className="flex items-center justify-between text-[#059669] mb-1.5">
                  <span className="text-[11px] font-semibold">Pool Delivery</span>
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <div className="text-base font-extrabold text-[#059669] tabular-nums">
                  {safeVariant.poolWaitWeeks} Wks vs {safeVariant.soloWaitWeeks}w
                </div>
              </div>
            </div>
          </div>

          {/* Variant, Wheel & Color Configurator (inspired by wheel & spec selector screen) */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-6">
            <h2 className="text-lg font-bold text-[#0B192C]">
              Configure Pool Variant & Package
            </h2>

            {/* Trim Selector */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-[#64748B] block">
                1. Select Trim & Powertrain
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {pool.variants.map((v, idx) => {
                  const selected = idx === variantIdx;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantIdx(idx)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#0B192C] text-white border-[#0B192C]'
                          : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#0B192C]/40'
                      }`}
                    >
                      <div className="text-xs font-bold leading-snug">{v.name}</div>
                      <div
                        className={`text-[11px] mt-1 ${
                          selected ? 'text-white/75' : 'text-[#64748B]'
                        }`}
                      >
                        {v.transmission}
                      </div>
                      <div
                        className={`text-xs font-extrabold tabular-nums mt-2 ${
                          selected ? 'text-[#82F5C1]' : 'text-[#059669]'
                        }`}
                      >
                        Save {formatINR(v.poolDiscount)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wheel Package Selector */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-[#64748B] block">
                2. Select Alloy Wheel Package
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pool.wheels.map((wheel, idx) => {
                  const selected = idx === wheelIdx;
                  return (
                    <button
                      key={wheel.id}
                      type="button"
                      onClick={() => setWheelIdx(idx)}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                        selected
                          ? 'bg-white border-[#0B192C] ring-2 ring-[#0B192C]/10'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#0B192C]/30'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-[#0B192C] text-white'
                              : 'bg-white border border-[#E2E8F0] text-[#44474C]'
                          }`}
                        >
                          <Disc className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                          <div className="text-xs font-bold text-[#0F172A]">
                            {wheel.label}
                          </div>
                          <div className="text-[11px] text-[#64748B]">{wheel.rangeNote}</div>
                        </div>
                      </div>
                      <div className="text-xs font-bold text-[#0B192C] tabular-nums shrink-0">
                        {wheel.priceDelta === 0 ? 'Included' : `+${formatINR(wheel.priceDelta)}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Exterior Color Swatches */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">
                  3. Exterior Paint Finish
                </span>
                <span className="text-xs font-bold text-[#0B192C]">{safeColor.name}</span>
              </div>
              <div className="flex items-center gap-3">
                {pool.colors.map((c, idx) => {
                  const selected = idx === colorIdx;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColorIdx(idx)}
                      aria-label={`Select color ${c.name}`}
                      className={`w-10 h-10 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform ${
                        selected ? 'border-[#0B192C] scale-110' : 'border-[#E2E8F0]'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    >
                      {selected && (
                        <Check
                          className={`w-4 h-4 ${
                            c.hex.toLowerCase().startsWith('#f') ? 'text-[#0B192C]' : 'text-white'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Transparent On-Road Price Breakup Matrix */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0B192C]">
                  On-Road Price Breakup ({selectedCity})
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {breakup.rtoLabel} · State Road Tax {breakup.rtoPctLabel}
                </p>
              </div>
              <select
                value={selectedCity}
                onChange={(e) => onSelectCity(e.target.value as CityCode)}
                aria-label="Change city for RTO calculation"
                className="h-9 px-3 text-xs font-semibold text-[#0B192C] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c} RTO
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs text-[#64748B]">
                    <th className="text-left py-2.5 font-semibold">Cost Component</th>
                    <th className="text-right py-2.5 font-semibold">Solo Showroom</th>
                    <th className="text-right py-2.5 font-semibold text-[#0B192C]">Bharat AutoPool</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  <tr>
                    <td className="py-3 text-[#44474C]">Ex-Showroom ({safeWheel.size} spec)</td>
                    <td className="py-3 text-right text-[#64748B]">{formatINR(breakup.soloEx)}</td>
                    <td className="py-3 text-right font-semibold text-[#0F172A]">
                      {formatINR(breakup.soloEx)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-[#059669]">Group Fleet Ex-Showroom Rebate</td>
                    <td className="py-3 text-right text-[#64748B]">₹0</td>
                    <td className="py-3 text-right font-bold text-[#059669]">
                      -{formatINR(safeVariant.poolDiscount)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 text-[#44474C]">RTO & Road Tax ({breakup.rtoPctLabel})</td>
                    <td className="py-3 text-right text-[#64748B]">{formatINR(breakup.soloRto)}</td>
                    <td className="py-3 text-right font-semibold text-[#0F172A]">
                      {formatINR(breakup.poolRto)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 text-[#44474C]">Zero-Dep Comprehensive Insurance</td>
                    <td className="py-3 text-right text-[#64748B]">
                      {formatINR(breakup.soloInsurance)}
                    </td>
                    <td className="py-3 text-right font-semibold text-[#0F172A]">
                      {formatINR(breakup.poolInsurance)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 text-[#44474C]">TCS (1%) + FASTag & Registration</td>
                    <td className="py-3 text-right text-[#64748B]">
                      {formatINR(breakup.soloTcs + breakup.fastagAndReg)}
                    </td>
                    <td className="py-3 text-right font-semibold text-[#0F172A]">
                      {formatINR(breakup.poolTcs + breakup.fastagAndReg)}
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#0B192C]/15 bg-[#F8FAFC]">
                    <td className="py-3.5 px-2 font-bold text-[#0B192C]">Total On-Road Price</td>
                    <td className="py-3.5 text-right text-[#64748B] line-through">
                      {formatINR(breakup.soloOnRoad)}
                    </td>
                    <td className="py-3.5 px-2 text-right text-base font-extrabold text-[#0B192C]">
                      {formatINR(breakup.poolOnRoad)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-4 flex items-center justify-between gap-4 tabular-nums">
              <div className="text-xs font-semibold text-[#065F46]">
                Total Net On-Road Savings (incl. lower RTO & fleet insurance)
              </div>
              <div className="text-lg font-extrabold text-[#059669] whitespace-nowrap">
                {formatINR(breakup.totalSavings)}
              </div>
            </div>
          </div>

          {/* Interactive 5-City On-Road Price Comparison Chart */}
          <CityPriceComparisonChart
            exShowroom={safeVariant.exShowroom}
            poolDiscount={safeVariant.poolDiscount}
            wheelDelta={safeWheel.priceDelta}
            fuel={safeVariant.fuel}
            selectedCity={selectedCity}
            onSelectCity={onSelectCity}
            vehicleLabel={`${pool.brand} ${pool.model}`}
          />

          {/* Dynamic EMI & Car Loan Financing Estimator */}
          <EmiFinancingCalculator
            poolOnRoad={effectiveLoanPoolPrice}
            soloOnRoad={effectiveLoanSoloPrice}
            cityLabel={selectedCity}
            vehicleLabel={`${pool.brand} ${pool.model}`}
            escrowTokenAmount={pool.escrowTokenAmount}
            isPublishedQuote={Boolean(pool.publishedDealerQuote)}
            assignedDealerName={pool.assignedDealerName}
          />

          {/* Verified Buyer Handover Reviews & Delivery Gallery */}
          <HandoverReviewsSection activeBrand={pool.brand} activeModel={pool.model} />
        </div>

        {/* Right 5 Columns: Sticky Pool Commitment Card */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-[0_12px_32px_-4px_rgba(11,25,44,0.1)] space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#059669]">
                  {pool.biddingDealersCount} Authorized Dealers Bidding
                </p>
                <h2 className="text-xl font-extrabold text-[#0B192C] mt-0.5 tabular-nums">
                  {formatINR(breakup.poolOnRoad)}
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  On-Road {selectedCity} · {safeVariant.name}
                </p>
              </div>
              <div className="text-right tabular-nums space-y-1">
                <CountdownBadge
                  poolId={pool.id}
                  hoursRemaining={pool.hoursRemaining}
                  variant="default"
                />
                <div className="text-[11px] text-[#64748B]">Live lock window</div>
              </div>
            </div>

            {pool.publishedDealerQuote && pool.assignedDealerName && (
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3.5 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#065F46] inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#059669]" />
                    Winning Dealer Quote Published
                  </span>
                  <span className="font-extrabold text-[#059669] tabular-nums">
                    {formatINR(pool.publishedDealerQuote)}
                  </span>
                </div>
                <div className="text-[11px] text-[#047857]">
                  Awarded to <span className="font-bold">{pool.assignedDealerName}</span>
                  {pool.quoteValidUntil ? ` · Valid until ${pool.quoteValidUntil}` : ''}
                </div>
              </div>
            )}

            <PoolProgressBar
              bookedCount={pool.bookedCount}
              targetCount={pool.targetCount}
              maxCapacity={pool.maxCapacity}
            />

            {/* Milestone Unlock Ladder */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#0B192C]">Pool Volume Discount Tiers</div>
              <div className="space-y-2">
                {pool.milestones.map((m) => {
                  const unlocked = pool.bookedCount >= m.targetCount;
                  return (
                    <div
                      key={m.targetCount}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                        unlocked
                          ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                          : 'bg-[#F8FAFC] border-[#E2E8F0]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            unlocked ? 'bg-[#059669] text-white' : 'bg-[#E2E8F0] text-[#64748B]'
                          }`}
                        >
                          <Check className="w-3 h-3" strokeWidth={2.5} />
                        </div>
                        <div>
                          <div className="font-bold text-[#0F172A]">{m.label}</div>
                          <div className="text-[11px] text-[#64748B]">{m.perk}</div>
                        </div>
                      </div>
                      <div className="font-extrabold tabular-nums text-[#059669] shrink-0">
                        {formatINR(m.bonusDiscount)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Key Pool Guarantees */}
            <ul className="space-y-2 pt-2 border-t border-[#E2E8F0] text-xs text-[#44474C]">
              {pool.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() =>
                onCommitSlot({
                  pool,
                  variantName: safeVariant.name,
                  colorName: safeColor.name,
                  wheelSize: safeWheel.label,
                  exShowroom: breakup.soloEx,
                  poolSavings: breakup.totalSavings,
                  onRoadPoolPrice: breakup.poolOnRoad,
                })
              }
              className="w-full h-12 bg-[#0B192C] text-white text-sm font-bold rounded-lg hover:bg-[#162B47] active:scale-[0.99] transition-all cursor-pointer tabular-nums"
            >
              Lock Pool Slot ({formatINR(pool.escrowTokenAmount)} Refundable)
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenExchange({
                  newCarOnRoadPrice: effectiveLoanPoolPrice,
                  poolSavings: Math.max(0, effectiveLoanSoloPrice - effectiveLoanPoolPrice),
                  vehicleLabel: `${pool.brand} ${pool.model}`,
                })
              }
              className="w-full h-10 bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-[#E2E8F0] hover:border-[#A7F3D0] text-[#0B192C] hover:text-[#065F46] text-xs font-bold rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RefreshCcw className="w-3.5 h-3.5 text-[#059669]" />
              Estimate Old Car Exchange Value (+₹25,000 Bonus)
            </button>

            <button
              type="button"
              onClick={() => onOpenWaitlist(pool)}
              className="w-full h-10 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <BellRing className="w-3.5 h-3.5 text-amber-700" />
              {pool.bookedCount >= pool.targetCount
                ? `Join Full-Pool Waitlist Alert${waitlistCount ? ` (${waitlistCount})` : ''}`
                : `Get Priority Drop Alert${waitlistCount ? ` (${waitlistCount})` : ''}`}
            </button>

            <p className="text-[11px] text-[#64748B] text-center leading-relaxed">
              Held in escrow until dealer allocates your chassis VIN. Instant 100% UPI/IMPS refund
              if you withdraw before invoice lock.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
