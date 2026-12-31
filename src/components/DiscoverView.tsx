import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  Building2,
  Gift,
  Heart,
  MapPin,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  BodyCategory,
  CarPool,
  CityCode,
  FuelCategory,
} from '../types';
import { CITIES, formatINR, formatLakhs } from '../data/poolsData';
import { BrandEmblem, VehicleImage } from './BrandEmblem';
import { PoolProgressBar } from './PoolProgressBar';
import { GroupProcessRail } from './GroupProcessRail';
import { CountdownBadge } from './CountdownBadge';
import { useLanguage } from '../i18n/LanguageContext';

interface DiscoverViewProps {
  pools: CarPool[];
  selectedCity: CityCode;
  onSelectCity: (city: CityCode) => void;
  selectedBrandFilter: string | null;
  onSelectBrandFilter: (brand: string | null) => void;
  onInspectPool: (poolId: string) => void;
  onOpenDealerships: () => void;
  compareIds: string[];
  onToggleCompare: (poolId: string) => void;
  onOpenCompare: () => void;
  wishlistIds: string[];
  onToggleWishlist: (poolId: string) => void;
  waitlistCounts: Record<string, number>;
  onOpenWaitlist: (pool: CarPool) => void;
  onOpenReferrals?: () => void;
  onOpenBulkInquiry?: () => void;
}

const BODY_CATEGORIES: BodyCategory[] = ['All', 'SUV', 'Compact SUV', 'EV', 'Sedan', 'MPV'];
const FUEL_CATEGORIES: FuelCategory[] = ['All', 'Petrol', 'Diesel', 'Electric', 'Hybrid'];
const BRANDS = ['Hyundai', 'Mahindra', 'Tata', 'Toyota', 'Honda', 'Kia'];

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  pools,
  selectedCity,
  onSelectCity,
  selectedBrandFilter,
  onSelectBrandFilter,
  onInspectPool,
  onOpenDealerships,
  compareIds,
  onToggleCompare,
  onOpenCompare,
  wishlistIds,
  onToggleWishlist,
  waitlistCounts,
  onOpenWaitlist,
  onOpenReferrals,
  onOpenBulkInquiry,
}) => {
  const { t } = useLanguage();
  const [bodyFilter, setBodyFilter] = useState<BodyCategory>('All');
  const [fuelFilter, setFuelFilter] = useState<FuelCategory>('All');
  const [maxBudgetLakhs, setMaxBudgetLakhs] = useState<number>(35);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [savedOnly, setSavedOnly] = useState<boolean>(false);

  const featuredPool = useMemo(
    () => pools.find((p) => p.featured) || pools[0],
    [pools]
  );

  const filteredPools = useMemo(() => {
    return pools.filter((pool) => {
      if (savedOnly && !wishlistIds.includes(pool.id)) return false;
      if (selectedBrandFilter && pool.brand !== selectedBrandFilter) return false;
      if (bodyFilter !== 'All' && pool.category !== bodyFilter) return false;

      const matchesFuel =
        fuelFilter === 'All' || pool.variants.some((v) => v.fuel === fuelFilter);
      if (!matchesFuel) return false;

      const baseVariant = pool.variants[0];
      const effectiveLakhs = (baseVariant.exShowroom - baseVariant.poolDiscount) / 100000;
      if (effectiveLakhs > maxBudgetLakhs) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const haystack = `${pool.brand} ${pool.model} ${pool.category} ${pool.city}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [pools, savedOnly, wishlistIds, selectedBrandFilter, bodyFilter, fuelFilter, maxBudgetLakhs, searchQuery]);

  const featuredVariant = featuredPool.variants[0];
  const featuredEffective = featuredVariant.exShowroom - featuredVariant.poolDiscount;
  const featuredPct = Math.round((featuredVariant.poolDiscount / featuredVariant.exShowroom) * 1000) / 10;

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 md:py-10 space-y-10">
      {/* Hero Split Section: 7-col Narrative & City Control + 5-col Emerald Spotlight */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-6 md:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#44474C] mb-5">
              <span className="inline-flex items-center gap-1.5 text-[#059669] font-semibold">
                <ShieldCheck className="w-4 h-4" />
                {t('heroBadgeEscrow')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t('heroBadgeDealers')}</span>
              <span aria-hidden="true">·</span>
              <span>{t('heroBadgeToken')}</span>
            </div>

            <h1 className="text-[30px] md:text-[40px] leading-[1.18] font-extrabold tracking-[-0.02em] text-[#0B192C] max-w-2xl">
              {t('heroTitle')}
            </h1>
            <p className="mt-4 text-base text-[#44474C] leading-relaxed max-w-xl">
              {t('heroSubtitle')}
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E2E8F0] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0B192C] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <label htmlFor="city-select" className="block text-[11px] font-semibold text-[#64748B]">
                    {t('cityLabel')}
                  </label>
                  <select
                    id="city-select"
                    value={selectedCity}
                    onChange={(e) => onSelectCity(e.target.value as CityCode)}
                    className="text-sm font-bold text-[#0B192C] bg-transparent focus:outline-none cursor-pointer pr-2"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenDealerships}
                  className="px-4 py-2.5 text-sm font-semibold text-[#0B192C] bg-white border border-[#0B192C] rounded-lg hover:bg-[#F1F5F9] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t('viewCityDealers', { city: selectedCity })}
                </button>
              </div>
            </div>

            {(onOpenReferrals || onOpenBulkInquiry) && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {onOpenReferrals && (
                  <button
                    type="button"
                    onClick={onOpenReferrals}
                    className="h-9 px-3.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] hover:bg-[#D1FAE5] text-[#065F46] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Gift className="w-3.5 h-3.5 text-[#059669]" />
                    {t('referAndEarn')} (₹10,000)
                  </button>
                )}
                {onOpenBulkInquiry && (
                  <button
                    type="button"
                    onClick={onOpenBulkInquiry}
                    className="h-9 px-3.5 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-[#0B192C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Building2 className="w-3.5 h-3.5 text-amber-600" />
                    {t('bulkInquiry')}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right 5-col: Featured Live Pool Card (Emerald Spotlight inspired by reference) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#059669] to-[#005137] text-white rounded-2xl p-6 md:p-7 flex flex-col justify-between shadow-[0_12px_32px_-4px_rgba(11,25,44,0.12)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-white/80">
                Featured Active Cohort · {featuredPool.city}
              </p>
              <h2 className="text-xl md:text-2xl font-bold tracking-tight mt-1">
                {featuredPool.brand} {featuredPool.model}
              </h2>
              <p className="text-2xl md:text-[26px] font-extrabold tabular-nums mt-1.5">
                {formatINR(featuredEffective)}
                <span className="text-xs font-medium text-white/80 ml-1.5">
                  Pool Ex-Showroom
                </span>
              </p>
            </div>
            <div className="bg-white text-[#059669] rounded-full w-14 h-14 shrink-0 flex flex-col items-center justify-center shadow-sm tabular-nums">
              <span className="text-sm font-extrabold leading-none">-{featuredPct}%</span>
              <span className="text-[10px] font-bold mt-0.5">OFF</span>
            </div>
          </div>

          <div className="my-5 rounded-xl overflow-hidden bg-white/95 aspect-[16/9] flex items-center justify-center">
            <VehicleImage
              src={featuredPool.imageUrl}
              alt={`${featuredPool.brand} ${featuredPool.model}`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-4">
            <PoolProgressBar
              bookedCount={featuredPool.bookedCount}
              targetCount={featuredPool.targetCount}
              maxCapacity={featuredPool.maxCapacity}
              lightTrack
            />

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="text-xs text-white/90 tabular-nums flex flex-wrap items-center gap-2">
                <span>
                  Save <span className="font-bold text-white">{formatINR(featuredVariant.poolDiscount)}</span>
                </span>
                <span aria-hidden="true">·</span>
                <CountdownBadge
                  poolId={featuredPool.id}
                  hoursRemaining={featuredPool.hoursRemaining}
                  variant="light"
                />
              </div>
              <button
                type="button"
                onClick={() => onInspectPool(featuredPool.id)}
                className="px-4 py-2.5 bg-white text-[#0B192C] text-xs font-bold rounded-lg hover:bg-[#F1F5F9] active:scale-[0.99] transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Inspect Pool
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Group-Buying 4-Step Process Rail */}
      <section aria-labelledby="process-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="process-heading" className="text-sm font-bold text-[#0B192C]">
            How Collaborative Auto Pooling Works
          </h2>
          <span className="text-xs text-[#64748B]">
            100% refundable until final VIN invoice confirmation
          </span>
        </div>
        <GroupProcessRail activeStage={2} />
      </section>

      {/* OEM Makes Quick Strip & Multi-Facet Filter Bar */}
      <section aria-label="Filter active pools" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#0B192C]">
              Active Buyer Pools
            </h2>
            <p className="text-sm text-[#64748B] mt-0.5">
              Compare individual showroom pricing against verified group fleet slabs for {selectedCity}
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brand, model, or city..."
              aria-label="Search vehicle pools"
              className="w-full h-11 pl-10 pr-4 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C] focus:ring-3 focus:ring-[#0B192C]/10"
            />
          </div>
        </div>

        {/* OEM Brand Quick-Select Row (inspired by Makes icons row) */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onSelectBrandFilter(null)}
            className={`h-11 px-4 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedBrandFilter === null
                ? 'bg-[#0B192C] text-white border-[#0B192C]'
                : 'bg-white text-[#44474C] border-[#E2E8F0] hover:border-[#0B192C]/40'
            }`}
          >
            All Makes ({pools.length})
          </button>
          <button
            type="button"
            onClick={() => setSavedOnly((prev) => !prev)}
            className={`h-11 px-3.5 rounded-xl border inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              savedOnly
                ? 'bg-[#FEF2F2] text-[#BA1A1A] border-[#FECACA]'
                : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#0B192C]/40'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${savedOnly ? 'fill-[#BA1A1A]' : ''}`} />
            Saved ({wishlistIds.length})
          </button>
          {BRANDS.map((brand) => {
            const active = selectedBrandFilter === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => onSelectBrandFilter(active ? null : brand)}
                className={`h-11 px-3.5 rounded-xl border inline-flex items-center gap-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0B192C] text-white border-[#0B192C]'
                    : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#0B192C]/40'
                }`}
              >
                <BrandEmblem brand={brand} className="w-5 h-5" />
                <span>{brand}</span>
              </button>
            );
          })}
        </div>

        {/* Segmented Body Type, Fuel & Budget Bar */}
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Body Category Segmented Control */}
            <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg overflow-x-auto">
              {BODY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setBodyFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    bodyFilter === cat
                      ? 'bg-white text-[#0B192C] shadow-sm'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Fuel Segmented Control */}
            <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg overflow-x-auto">
              {FUEL_CATEGORIES.map((fuel) => (
                <button
                  key={fuel}
                  type="button"
                  onClick={() => setFuelFilter(fuel)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    fuelFilter === fuel
                      ? 'bg-white text-[#0B192C] shadow-sm'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {fuel}
                </button>
              ))}
            </div>
          </div>

          {/* Max Budget Slider */}
          <div className="flex items-center gap-3 min-w-[240px]">
            <SlidersHorizontal className="w-4 h-4 text-[#64748B] shrink-0" />
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-[#64748B] font-medium">Max Pool Price</span>
                <span className="font-bold text-[#0B192C] tabular-nums">
                  {formatLakhs(maxBudgetLakhs * 100000)}
                </span>
              </div>
              <input
                type="range"
                min={14}
                max={35}
                step={1}
                value={maxBudgetLakhs}
                onChange={(e) => setMaxBudgetLakhs(Number(e.target.value))}
                aria-label="Maximum pool ex-showroom price in Lakhs"
                className="w-full autopool-range"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Active Pools 3-Column Grid */}
      <section aria-label="Vehicle Pool Cards">
        {filteredPools.length === 0 ? (
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-10 text-center">
            <h3 className="text-lg font-bold text-[#0B192C]">No active pools match these filters</h3>
            <p className="text-sm text-[#64748B] mt-1">
              Adjust your budget cap or clear brand and fuel filters to inspect open cohorts.
            </p>
            <button
              type="button"
              onClick={() => {
                setBodyFilter('All');
                setFuelFilter('All');
                setMaxBudgetLakhs(35);
                setSearchQuery('');
                setSavedOnly(false);
                onSelectBrandFilter(null);
              }}
              className="mt-4 px-5 py-2.5 text-xs font-semibold text-white bg-[#0B192C] rounded-lg hover:bg-[#162B47] cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPools.map((pool) => {
              const primaryVariant = pool.variants[0];
              const effectivePrice = primaryVariant.exShowroom - primaryVariant.poolDiscount;
              const isUrgent = pool.hoursRemaining <= 24 || pool.targetCount - pool.bookedCount <= 2;

              return (
                <article
                  key={pool.id}
                  className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between transition-all hover:border-[#0B192C]/25 hover:shadow-[0_8px_24px_-2px_rgba(11,25,44,0.08)]"
                >
                  <div>
                    {/* Top: Brand + Model + Unboxed Metadata */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-[#0B192C] leading-snug">
                          {pool.brand} {pool.model}
                        </h3>
                        <p className="text-xs text-[#64748B] mt-1">
                          {pool.category} · {primaryVariant.fuel} · {pool.seating} Seats · {pool.city}
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0B192C] shrink-0">
                        <BrandEmblem brand={pool.brand} className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Studio Vehicle Thumbnail */}
                    <button
                      type="button"
                      onClick={() => onInspectPool(pool.id)}
                      className="mt-4 w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0]/70 block cursor-pointer group"
                    >
                      <VehicleImage
                        src={pool.imageUrl}
                        alt={`${pool.brand} ${pool.model}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </button>

                    {/* Mid: Tabular Ex-Showroom vs Pool Price / Live Published Quote */}
                    <div className="mt-5 pt-4 border-t border-[#E2E8F0] grid grid-cols-2 gap-3 tabular-nums">
                      <div>
                        <div className="text-[11px] font-medium text-[#64748B]">
                          {pool.publishedDealerQuote ? 'Market On-Road' : 'Solo Ex-Showroom'}
                        </div>
                        <div className="text-sm font-semibold text-[#64748B] line-through mt-0.5">
                          {formatINR(
                            pool.publishedDealerQuote && pool.standardOnRoadRef
                              ? pool.standardOnRoadRef
                              : primaryVariant.exShowroom
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] font-medium text-[#64748B]">
                          {pool.publishedDealerQuote ? 'Published Dealer Quote' : 'Effective Pool Price'}
                        </div>
                        <div
                          className={`text-lg font-extrabold mt-0.5 ${
                            pool.publishedDealerQuote ? 'text-[#059669]' : 'text-[#0B192C]'
                          }`}
                        >
                          {formatINR(pool.publishedDealerQuote ?? effectivePrice)}
                        </div>
                      </div>
                    </div>
                    {pool.publishedDealerQuote && pool.assignedDealerName && (
                      <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] font-semibold text-[#065F46] flex items-center justify-between gap-2">
                        <span className="truncate">Live quote: {pool.assignedDealerName}</span>
                        <span className="font-bold text-[#059669] whitespace-nowrap shrink-0">
                          Quote Live
                        </span>
                      </div>
                    )}

                    {/* Verified Savings & Live Countdown Row */}
                    <div className="mt-3 flex items-center justify-between gap-2 text-xs tabular-nums">
                      <span className="inline-flex items-center gap-1 font-bold text-[#059669]">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {formatINR(primaryVariant.poolDiscount)} Saved
                      </span>
                      <CountdownBadge
                        poolId={pool.id}
                        hoursRemaining={pool.hoursRemaining}
                        variant="compact"
                      />
                    </div>
                  </div>

                    {/* Bottom: Pool Progress, Compare/Wishlist & Primary CTA */}
                  <div className="mt-5 pt-4 border-t border-[#E2E8F0] space-y-3.5">
                    <PoolProgressBar
                      bookedCount={pool.bookedCount}
                      targetCount={pool.targetCount}
                      maxCapacity={pool.maxCapacity}
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleCompare(pool.id)}
                        className={`flex-1 h-9 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          compareIds.includes(pool.id)
                            ? 'bg-[#ECFDF5] border-[#059669] text-[#059669]'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#44474C] hover:border-[#0B192C]/40'
                        }`}
                      >
                        <Scale className="w-3.5 h-3.5" />
                        {compareIds.includes(pool.id) ? 'Added to Compare' : 'Compare'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(pool.id)}
                        aria-label={wishlistIds.includes(pool.id) ? 'Remove from saved' : 'Save vehicle'}
                        className={`h-9 w-9 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                          wishlistIds.includes(pool.id)
                            ? 'bg-[#FEF2F2] border-[#FECACA] text-[#BA1A1A]'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:border-[#0B192C]/40'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${wishlistIds.includes(pool.id) ? 'fill-[#BA1A1A]' : ''}`} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectPool(pool.id)}
                      className="w-full h-11 bg-[#0B192C] text-white text-sm font-semibold rounded-lg hover:bg-[#162B47] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Inspect & Join Pool
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    {pool.bookedCount >= pool.targetCount && (
                      <button
                        type="button"
                        onClick={() => onOpenWaitlist(pool)}
                        className="w-full h-9 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <BellRing className="w-3.5 h-3.5 text-amber-700" />
                        Pool Full · Join Waitlist Alert
                        {waitlistCounts[pool.id] ? ` (${waitlistCounts[pool.id]})` : ''}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Sticky Bottom Compare Bar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-16 md:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl bg-[#0B192C] text-white rounded-2xl shadow-2xl border border-white/15 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#059669] flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold truncate">
                {compareIds.length}/3 Vehicles Selected for Comparison
              </div>
              <div className="text-[11px] text-slate-300 truncate">
                {compareIds
                  .map((id) => {
                    const p = pools.find((x) => x.id === id);
                    return p ? `${p.brand} ${p.model}` : '';
                  })
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => compareIds.forEach((id) => onToggleCompare(id))}
              aria-label="Clear compare list"
              className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenCompare}
              disabled={compareIds.length < 2}
              className="px-4 h-9 bg-[#059669] hover:bg-[#047857] disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer whitespace-nowrap"
            >
              Compare Side-by-Side
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
