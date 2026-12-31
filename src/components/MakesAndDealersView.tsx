import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  Star,
} from 'lucide-react';
import { CityCode, DealershipHub } from '../types';
import {
  BRAND_DIRECTORY,
  CITIES,
  DEALERSHIP_HUBS,
  formatINR,
} from '../data/poolsData';
import { BrandEmblem } from './BrandEmblem';

interface MakesAndDealersViewProps {
  selectedCity: CityCode;
  onSelectCity: (city: CityCode) => void;
  preferredDealerId: string | null;
  onSelectPreferredDealer: (dealer: DealershipHub) => void;
  onFilterBrandInDiscover: (brand: string) => void;
}

export const MakesAndDealersView: React.FC<MakesAndDealersViewProps> = ({
  selectedCity,
  onSelectCity,
  preferredDealerId,
  onSelectPreferredDealer,
  onFilterBrandInDiscover,
}) => {
  const [brandQuery, setBrandQuery] = useState('');
  const [expandedBrand, setExpandedBrand] = useState<string | null>('Hyundai');

  const filteredBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    if (!q) return BRAND_DIRECTORY;
    return BRAND_DIRECTORY.filter(
      (b) =>
        b.brand.toLowerCase().includes(q) ||
        b.models.some((m) => m.toLowerCase().includes(q))
    );
  }, [brandQuery]);

  const cityDealers = useMemo(
    () => DEALERSHIP_HUBS.filter((d) => d.city === selectedCity),
    [selectedCity]
  );

  const activeDealer = useMemo(
    () =>
      cityDealers.find((d) => d.id === preferredDealerId) ||
      cityDealers[0] ||
      DEALERSHIP_HUBS[0],
    [cityDealers, preferredDealerId]
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 md:py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#0B192C] tracking-tight">
            OEM Makes & Participating Fleet Dealerships
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Explore authorized brand allocations and compare live dealer bid hubs in {selectedCity}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => onSelectCity(city)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedCity === city
                  ? 'bg-[#0B192C] text-white'
                  : 'bg-[#F8FAFC] text-[#44474C] border border-[#E2E8F0] hover:border-[#0B192C]/30'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 5 Columns: Searchable All Makes Directory (inspired by All Cars list screen) */}
        <section className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0B192C]">All Automotive Makes</h2>
            <span className="text-xs font-semibold text-[#64748B] tabular-nums">
              {filteredBrands.length} OEMs
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={brandQuery}
              onChange={(e) => setBrandQuery(e.target.value)}
              placeholder="Search brand or model..."
              aria-label="Search automotive brands"
              className="w-full h-11 pl-10 pr-4 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
            />
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {filteredBrands.map((item) => {
              const isOpen = expandedBrand === item.brand;
              return (
                <div key={item.brand} className="py-3 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    onClick={() => setExpandedBrand(isOpen ? null : item.brand)}
                    className="w-full flex items-center justify-between gap-3 py-1.5 text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0B192C] shrink-0">
                        <BrandEmblem brand={item.brand} className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#0B192C] group-hover:underline">
                          {item.brand}
                        </div>
                        <div className="text-xs text-[#64748B] truncate">{item.country}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-xs font-bold text-[#059669]">
                        Up to {item.maxDiscountPct}% off
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {item.activePools} Active Pools
                      </div>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="mt-3 pl-13 pr-1 pb-2 space-y-3">
                      <div className="text-xs text-[#44474C]">
                        Eligible Fleet Models: {item.models.join(' · ')}
                      </div>
                      <button
                        type="button"
                        onClick={() => onFilterBrandInDiscover(item.brand)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B192C] hover:text-[#059669] cursor-pointer"
                      >
                        Browse {item.brand} Pools
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right 7 Columns: Dealerships Near By Vector Map & Bid Matrix */}
        <section className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#0B192C]">
                  Dealerships Near You · {selectedCity}
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Click a participating fleet hub marker to inspect delivery SLA and extra bid rebate
                </p>
              </div>
              <span className="text-xs font-semibold text-[#059669] tabular-nums">
                {cityDealers.length} Verified Hubs
              </span>
            </div>

            {/* Clean Architectural SVG City Hub Map */}
            <div className="relative w-full h-64 md:h-72 rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="w-full h-full"
                aria-hidden="true"
              >
                {/* Architectural grid & arterial corridors */}
                <defs>
                  <pattern id="city-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#E2E8F0" strokeWidth="0.4" />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#city-grid)" />
                {/* Green park zones */}
                <rect x="14" y="18" width="16" height="14" rx="2" fill="#D1FAE5" opacity="0.7" />
                <rect x="68" y="64" width="18" height="16" rx="2" fill="#D1FAE5" opacity="0.7" />
                {/* Arterial roads */}
                <path d="M 0 52 Q 45 44, 100 56" fill="none" stroke="#CBD5E1" strokeWidth="1.6" />
                <path d="M 46 0 Q 52 50, 42 100" fill="none" stroke="#CBD5E1" strokeWidth="1.6" />
                <path d="M 12 88 L 88 16" fill="none" stroke="#E2E8F0" strokeWidth="1.1" />
                <circle cx="50" cy="50" r="24" fill="none" stroke="#CBD5E1" strokeWidth="0.9" strokeDasharray="2 2" />
              </svg>

              {/* Clickable Dealership Pins */}
              {cityDealers.map((dealer) => {
                const isSelected = activeDealer?.id === dealer.id;
                return (
                  <button
                    key={dealer.id}
                    type="button"
                    onClick={() => onSelectPreferredDealer(dealer)}
                    style={{ left: `${dealer.mapX}%`, top: `${dealer.mapY}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold shadow-md transition-transform cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B192C] text-white scale-105 z-20'
                        : 'bg-white text-[#0B192C] border border-[#E2E8F0] hover:border-[#0B192C] z-10'
                    }`}
                  >
                    <MapPin className={`w-3.5 h-3.5 ${isSelected ? 'text-[#82F5C1]' : 'text-[#059669]'}`} />
                    <span className="whitespace-nowrap">{dealer.zone.split('·')[0].trim()}</span>
                  </button>
                );
              })}

              <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-[11px] font-semibold text-[#44474C]">
                {selectedCity} Metro Institutional Corridor
              </div>
            </div>

            {/* Selected Dealership Bid Card */}
            {activeDealer && (
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#059669]">
                      {activeDealer.brandFocus}
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0B192C] mt-0.5">
                      {activeDealer.name}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1">{activeDealer.address}</p>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 shrink-0 tabular-nums">
                    <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                    {activeDealer.rating} Verified
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#E2E8F0] tabular-nums">
                  <div>
                    <div className="text-[11px] text-[#64748B]">Extra Dealer Bid</div>
                    <div className="text-sm font-extrabold text-[#059669] mt-0.5">
                      +{formatINR(activeDealer.bidDiscountBonus)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B]">Allocated VIN Slots</div>
                    <div className="text-sm font-extrabold text-[#0B192C] mt-0.5">
                      {activeDealer.allocatedSlots} Units
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B]">Avg Delivery SLA</div>
                    <div className="text-sm font-extrabold text-[#0B192C] mt-0.5">
                      {activeDealer.deliverySlaDays} Days
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* List of all dealers in city */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#64748B]">
                All Participating Hubs in {selectedCity}
              </div>
              {cityDealers.map((dealer) => {
                const isSelected = activeDealer?.id === dealer.id;
                return (
                  <button
                    key={dealer.id}
                    type="button"
                    onClick={() => onSelectPreferredDealer(dealer)}
                    className={`w-full p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white border-[#0B192C] shadow-sm'
                        : 'bg-white border-[#E2E8F0] hover:border-[#0B192C]/35'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0B192C] shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#0B192C] flex items-center gap-2">
                          <span>{dealer.name}</span>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                          )}
                        </div>
                        <div className="text-xs text-[#64748B] mt-0.5">
                          {dealer.zone} · {dealer.brandFocus}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs tabular-nums shrink-0">
                      <span className="inline-flex items-center gap-1 text-[#64748B]">
                        <Clock className="w-3.5 h-3.5" />
                        {dealer.deliverySlaDays}d SLA
                      </span>
                      <span className="font-extrabold text-[#059669]">
                        +{formatINR(dealer.bidDiscountBonus)} Bid
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
