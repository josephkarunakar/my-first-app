import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  Cloud,
  Download,
  FileSpreadsheet,
  FolderLock,
  Gavel,
  IndianRupee,
  Layers,
  Menu,
  MessageSquare,
  ShieldCheck,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { PoolBooking, PortalMode } from '../types';
import { DealerBid, NegotiationPool } from '../admin/adminTypes';
import { SLOT_DEPOSIT_INR, formatAdminINR, formatAdminLakhs } from '../admin/adminData';
import { useAutoPool } from '../store/AutoPoolContext';
import { exportToCsv } from '../utils/exportCsv';
import { NotificationCenter } from '../components/NotificationCenter';
import { AuthAccountModal } from '../components/AuthAccountModal';
import { FulfillmentTrackerModal } from '../components/FulfillmentTrackerModal';
import { KycVaultModal } from '../components/KycVaultModal';
import { NegotiationChatModal } from '../components/NegotiationChatModal';

type DealerNavId = 'tenders' | 'bids' | 'allocations';
type TenderFilter = 'All' | 'Ready' | 'My Bids';

const AVAILABLE_PERKS = [
  'Zero-Dep Fleet Insurance',
  'No Handling Charges',
  'Free Genuine Accessories',
  'Extended Warranty',
  'Free 7.2 kW Wallbox Install',
];

interface DealerPortalProps {
  onSwitchPortal: (mode: PortalMode) => void;
}

export const DealerPortal: React.FC<DealerPortalProps> = ({ onSwitchPortal }) => {
  const {
    pools,
    dealers,
    dealerBids,
    buyerBookings,
    authUser,
    cloudSynced,
    submitDealerBid,
    updateBookingFulfillment,
    negotiationMessages,
    sendNegotiationMessage,
    respondToCounterOffer,
  } = useAutoPool();

  const [activeNav, setActiveNav] = useState<DealerNavId>('tenders');
  const [selectedDealerId, setSelectedDealerId] = useState<string>(dealers[0]?.id || 'dlr-1');
  const [tenderFilter, setTenderFilter] = useState<TenderFilter>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [fulfillmentBooking, setFulfillmentBooking] = useState<PoolBooking | null>(null);
  const [kycVaultBookingId, setKycVaultBookingId] = useState<string | null>(null);
  const [chatPool, setChatPool] = useState<NegotiationPool | null>(null);

  // Bid Drawer / Modal State
  const [biddingPool, setBiddingPool] = useState<NegotiationPool | null>(null);
  const [offeredPrice, setOfferedPrice] = useState<number>(0);
  const [deliverySlaDays, setDeliverySlaDays] = useState<number>(14);
  const [guaranteedVinUnits, setGuaranteedVinUnits] = useState<number>(15);
  const [selectedPerks, setSelectedPerks] = useState<string[]>([
    'Zero-Dep Fleet Insurance',
    'No Handling Charges',
  ]);
  const [notes, setNotes] = useState<string>('');

  const activeDealer = useMemo(
    () => dealers.find((d) => d.id === selectedDealerId) || dealers[0],
    [dealers, selectedDealerId]
  );

  const myBids = useMemo(
    () => dealerBids.filter((b) => b.dealerId === activeDealer?.id),
    [dealerBids, activeDealer]
  );

  const awardedPools = useMemo(
    () =>
      pools.filter(
        (p) =>
          (p.status === 'Quote Updated' || p.status === 'Deal Locked') &&
          p.assignedDealer === activeDealer?.dealerName
      ),
    [pools, activeDealer]
  );

  const openBidModal = (pool: NegotiationPool) => {
    const existingBid = dealerBids.find(
      (b) => b.poolId === pool.id && b.dealerId === activeDealer?.id
    );
    setBiddingPool(pool);
    setOfferedPrice(
      existingBid?.offeredOnRoadPrice ??
        Math.max(50000, pool.standardOnRoadPrice - Math.round(pool.standardOnRoadPrice * 0.065))
    );
    setDeliverySlaDays(existingBid?.deliverySlaDays ?? 14);
    setGuaranteedVinUnits(existingBid?.guaranteedVinUnits ?? pool.targetBuyers);
    setSelectedPerks(
      existingBid?.perks ?? ['Zero-Dep Fleet Insurance', 'No Handling Charges']
    );
    setNotes(
      existingBid?.notes ??
        'Ready stock chassis allocation confirmed from OEM yard with zero handling fee.'
    );
  };

  const togglePerk = (perk: string) => {
    setSelectedPerks((prev) =>
      prev.includes(perk) ? prev.filter((p) => p !== perk) : [...prev, perk]
    );
  };

  const handleSubmitBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!biddingPool || !activeDealer) return;

    submitDealerBid({
      poolId: biddingPool.id,
      dealerId: activeDealer.id,
      dealerName: activeDealer.dealerName,
      city: biddingPool.city,
      offeredOnRoadPrice: Math.max(50000, offeredPrice),
      deliverySlaDays: Math.max(1, deliverySlaDays),
      guaranteedVinUnits: Math.max(1, guaranteedVinUnits),
      perks: selectedPerks,
      notes: notes.trim(),
    });

    const isRevision = myBids.some((b) => b.poolId === biddingPool.id);
    setToastMessage(
      `${isRevision ? 'Revised' : 'Submitted'} fleet bid of ${formatAdminINR(
        offeredPrice
      )} for ${biddingPool.vehicleModel} (${biddingPool.city}). Visible live in Admin Negotiation Desk.`
    );
    setBiddingPool(null);
  };

  const filteredTenders = useMemo(() => {
    return pools.filter((p) => {
      if (tenderFilter === 'Ready') return p.bookedBuyers >= p.targetBuyers;
      if (tenderFilter === 'My Bids') {
        return myBids.some((b) => b.poolId === p.id);
      }
      return true;
    });
  }, [pools, tenderFilter, myBids]);

  const handleExportBidsCsv = () => {
    const rows = myBids.map((bid) => {
      const pool = pools.find((p) => p.id === bid.poolId);
      const marketPrice = pool?.standardOnRoadPrice ?? bid.offeredOnRoadPrice;
      return [
        bid.id,
        bid.dealerName,
        pool ? `${pool.vehicleModel} ${pool.variant}` : bid.poolId,
        bid.city,
        marketPrice,
        bid.offeredOnRoadPrice,
        Math.max(0, marketPrice - bid.offeredOnRoadPrice),
        bid.deliverySlaDays,
        bid.guaranteedVinUnits,
        bid.perks.join('; '),
        bid.status,
      ];
    });
    exportToCsv(
      `dealer-bids-${activeDealer?.id || 'export'}.csv`,
      [
        'Bid ID',
        'Dealer',
        'Vehicle & Variant',
        'City',
        'Market On-Road (INR)',
        'Offered Price (INR)',
        'Per-Unit Rebate (INR)',
        'Delivery SLA (Days)',
        'Guaranteed VIN Units',
        'Included Perks',
        'Status',
      ],
      rows
    );
    setToastMessage(`Exported ${myBids.length} bid records to CSV.`);
  };

  const getLowestBid = (poolId: string): DealerBid | null => {
    const matching = dealerBids.filter((b) => b.poolId === poolId);
    if (matching.length === 0) return null;
    return matching.reduce((min, b) =>
      b.offeredOnRoadPrice < min.offeredOnRoadPrice ? b : min
    );
  };

  const navItems: {
    id: DealerNavId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'tenders', label: 'Live Pool Tenders', icon: Gavel, count: pools.length },
    { id: 'bids', label: 'My Submitted Bids', icon: FileSpreadsheet, count: myBids.length },
    { id: 'allocations', label: 'Awarded Allocations', icon: Award, count: awardedPools.length },
  ];

  const totalEscrowValue = pools.reduce((sum, p) => sum + p.bookedBuyers * SLOT_DEPOSIT_INR, 0);
  const readyTendersCount = pools.filter((p) => p.bookedBuyers >= p.targetBuyers).length;

  const sidebarContent = (
    <div className="w-[240px] h-full bg-[#0B192C] text-white flex flex-col justify-between select-none">
      <div>
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#059669] flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-extrabold tracking-tight text-white whitespace-nowrap">
                Bharat AutoPool
              </span>
            </div>
            <div className="mt-2 inline-block px-2 py-0.5 rounded bg-amber-400/15 border border-amber-300/30 text-[11px] font-semibold text-amber-200">
              Dealer Bidding Portal
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close dealer navigation"
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active Dealership Desk Switcher */}
        <div className="px-3 pt-4 pb-2">
          <label
            htmlFor="dealer-desk-select"
            className="block px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
          >
            Active Dealership Desk
          </label>
          <select
            id="dealer-desk-select"
            value={selectedDealerId}
            onChange={(e) => setSelectedDealerId(e.target.value)}
            className="w-full h-9 px-2.5 text-xs font-semibold text-white bg-white/10 border border-white/15 rounded-lg focus:outline-none focus:border-[#82F5C1] cursor-pointer"
          >
            {dealers.map((d) => (
              <option key={d.id} value={d.id} className="text-[#0B192C]">
                {d.dealerName} ({d.city})
              </option>
            ))}
          </select>
        </div>

        <nav className="px-3 py-4 space-y-1" aria-label="Dealer Portal Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-left text-[13px] transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#0B192C] font-bold shadow-sm'
                    : 'text-slate-300 font-medium hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#0B192C]' : 'text-slate-400'
                    }`}
                  />
                  <span className="leading-snug truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[11px] font-bold tabular-nums shrink-0 ${
                      isActive
                        ? 'bg-[#0B192C] text-white'
                        : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Portal Switcher Footer */}
      <div className="p-3 border-t border-white/10 space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
          Switch Workspace
        </div>
        <button
          type="button"
          onClick={() => onSwitchPortal('admin')}
          className="w-full h-9 px-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white flex items-center justify-between cursor-pointer whitespace-nowrap"
        >
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#82F5C1]" />
            Admin Portal
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
        </button>
        <button
          type="button"
          onClick={() => onSwitchPortal('buyer')}
          className="w-full h-9 px-3 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-semibold text-slate-200 flex items-center justify-between cursor-pointer whitespace-nowrap"
        >
          <span className="flex items-center gap-2">
            <Store className="w-3.5 h-3.5 text-amber-300" />
            Buyer Storefront
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>
    </div>
  );

  const modalSavings = biddingPool
    ? Math.max(0, biddingPool.standardOnRoadPrice - offeredPrice)
    : 0;
  const totalCohortRebate = biddingPool ? modalSavings * biddingPool.bookedBuyers : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[240px] shrink-0 fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0B192C]/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-[240px] min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0]">
          <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open dealer menu"
                className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#0B192C] cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <h1 className="text-lg md:text-xl font-extrabold text-[#0B192C] truncate">
                  {activeNav === 'tenders'
                    ? 'Live Fleet Pool Tenders'
                    : activeNav === 'bids'
                    ? 'My Submitted Fleet Bids'
                    : 'Awarded Cohort Allocations'}
                </h1>
                <p className="text-xs text-[#64748B] truncate">
                  Signed in as{' '}
                  <span className="font-bold text-[#0F172A]">{activeDealer?.dealerName}</span> ·{' '}
                  {activeDealer?.city} · Verified Capacity: {activeDealer?.allocationCapacity}{' '}
                  units/mo
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-bold text-[#059669] whitespace-nowrap shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {activeDealer?.status}
              </span>
              <NotificationCenter audience="dealer" variant="light" />
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className={`h-9 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  authUser
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : 'bg-white border-[#E2E8F0] text-[#0B192C] hover:bg-[#F8FAFC]'
                }`}
              >
                <Cloud className={`w-3.5 h-3.5 ${cloudSynced ? 'text-[#059669]' : 'text-[#64748B]'}`} />
                <span className="hidden sm:inline">
                  {authUser ? authUser.displayName.split(' ')[0] : 'Sign In'}
                </span>
              </button>
            </div>
          </div>
        </header>

        {toastMessage && (
          <div className="bg-[#ECFDF5] border-b border-[#A7F3D0]">
            <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-2.5 flex items-center justify-between gap-4 text-xs font-semibold text-[#065F46]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                <span>{toastMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                className="p-1 rounded hover:bg-[#D1FAE5] cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
          {/* KPI Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                <span>Open Fleet Tenders</span>
                <Layers className="w-4 h-4 text-[#0B192C]" />
              </div>
              <div className="mt-2.5 text-2xl font-extrabold text-[#0B192C] tabular-nums">
                {pools.length} Cohorts
              </div>
              <div className="mt-1 text-xs font-semibold text-amber-700 tabular-nums">
                {readyTendersCount} at 100% buyer target
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                <span>Escrow-Backed Demand</span>
                <IndianRupee className="w-4 h-4 text-[#059669]" />
              </div>
              <div className="mt-2.5 text-2xl font-extrabold text-[#0B192C] tabular-nums">
                {formatAdminINR(totalEscrowValue)}
              </div>
              <div className="mt-1 text-xs text-[#64748B]">Verified ₹5,000 buyer deposits</div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                <span>My Active Bids</span>
                <Gavel className="w-4 h-4 text-[#0B192C]" />
              </div>
              <div className="mt-2.5 text-2xl font-extrabold text-[#0B192C] tabular-nums">
                {myBids.length} Quotes
              </div>
              <div className="mt-1 text-xs font-semibold text-[#059669]">
                Avg Rebate Target: {activeDealer?.avgRebatePct}%
              </div>
            </div>

            <div className="bg-[#ECFDF5]/60 border border-[#A7F3D0] rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#065F46]">
                <span>Awarded Allocations</span>
                <Award className="w-4 h-4 text-[#059669]" />
              </div>
              <div className="mt-2.5 text-2xl font-extrabold text-[#065F46] tabular-nums">
                {awardedPools.length} Pools
              </div>
              <div className="mt-1 text-xs text-[#047857]">
                {awardedPools.reduce((s, p) => s + p.bookedBuyers, 0)} committed buyer VINs
              </div>
            </div>
          </section>

          {/* TAB 1: Live Pool Tenders */}
          {activeNav === 'tenders' && (
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg self-start">
                  {(
                    [
                      { id: 'All', label: `All Tenders (${pools.length})` },
                      { id: 'Ready', label: `At 100% Target (${readyTendersCount})` },
                      { id: 'My Bids', label: `My Active Bids (${myBids.length})` },
                    ] as { id: TenderFilter; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTenderFilter(tab.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                        tenderFilter === tab.id
                          ? 'bg-white text-[#0B192C] shadow-xs'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-[#64748B]">
                  Bids submitted here appear immediately in Admin&apos;s Negotiation Manager.
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredTenders.map((pool) => {
                  const existingBid = myBids.find((b) => b.poolId === pool.id);
                  const lowestBid = getLowestBid(pool.id);
                  const isAtTarget = pool.bookedBuyers >= pool.targetBuyers;
                  const fillPct = Math.min(
                    100,
                    Math.round((pool.bookedBuyers / pool.targetBuyers) * 100)
                  );
                  const escrowHeld = pool.bookedBuyers * SLOT_DEPOSIT_INR;

                  return (
                    <article
                      key={pool.id}
                      className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#0B192C]/30 transition-colors"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                                  isAtTarget
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {isAtTarget ? 'Ready for Bidding' : `${fillPct}% Filled`}
                              </span>
                              <span className="text-[11px] font-semibold text-[#64748B]">
                                {pool.city} · {pool.category}
                              </span>
                            </div>
                            <h2 className="text-base font-extrabold text-[#0B192C]">
                              {pool.vehicleModel}
                            </h2>
                            <p className="text-xs text-[#64748B]">{pool.variant}</p>
                          </div>

                          <div className="text-right tabular-nums shrink-0">
                            <div className="text-[11px] font-semibold text-[#64748B]">
                              Standard On-Road
                            </div>
                            <div className="text-sm font-extrabold text-[#0B192C]">
                              {formatAdminINR(pool.standardOnRoadPrice)}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs tabular-nums">
                            <span className="font-bold text-[#0B192C]">
                              {pool.bookedBuyers}/{pool.targetBuyers} Escrow-Verified Buyers
                            </span>
                            <span className="font-semibold text-[#059669]">
                              {formatAdminINR(escrowHeld)} Escrow
                            </span>
                          </div>
                          <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                isAtTarget ? 'bg-[#059669]' : 'bg-[#0B192C]'
                              }`}
                              style={{ width: `${fillPct}%` }}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 text-xs tabular-nums">
                          <div>
                            <div className="text-[11px] text-[#64748B]">Lowest Competing Bid</div>
                            <div className="font-bold text-[#0B192C] mt-0.5">
                              {lowestBid
                                ? formatAdminINR(lowestBid.offeredOnRoadPrice)
                                : 'No bids yet'}
                            </div>
                          </div>
                          <div className="border-l border-[#E2E8F0] pl-3">
                            <div className="text-[11px] text-[#64748B]">Your Current Bid</div>
                            <div
                              className={`font-bold mt-0.5 ${
                                existingBid ? 'text-[#059669]' : 'text-[#64748B]'
                              }`}
                            >
                              {existingBid
                                ? `${formatAdminINR(existingBid.offeredOnRoadPrice)} (${existingBid.status})`
                                : 'Not submitted'}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
                        <span className="text-[11px] text-[#64748B]">
                          Cohort GMV:{' '}
                          <span className="font-bold text-[#0B192C] tabular-nums">
                            {formatAdminLakhs(pool.standardOnRoadPrice * pool.bookedBuyers)}
                          </span>
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setChatPool(pool)}
                            className="px-3 py-2 text-xs font-bold rounded-lg bg-[#F8FAFC] text-[#0B192C] border border-[#E2E8F0] hover:border-[#0B192C] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-[#059669]" />
                            Chat
                          </button>
                          <button
                            type="button"
                            onClick={() => openBidModal(pool)}
                            className={`px-4 py-2 text-xs font-bold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                              existingBid
                                ? 'bg-white text-[#0B192C] border border-[#0B192C] hover:bg-[#F8FAFC]'
                                : 'bg-[#0B192C] text-white hover:bg-[#162B47]'
                            }`}
                          >
                            {existingBid ? 'Revise Bid' : 'Submit Fleet Bid'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* TAB 2: My Submitted Bids */}
          {activeNav === 'bids' && (
            <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#0B192C]">
                    Submitted Quotes — {activeDealer?.dealerName}
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Track bid evaluation status, promised VIN units, and included buyer perks
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportBidsCsv}
                  disabled={myBids.length === 0}
                  className="px-3.5 py-2 bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-[#0B192C] text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Bids CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                      <th className="py-3 px-6">Pool Vehicle &amp; City</th>
                      <th className="py-3 px-4 text-right">Offered On-Road</th>
                      <th className="py-3 px-4 text-right">Rebate vs Market</th>
                      <th className="py-3 px-4">SLA &amp; VINs</th>
                      <th className="py-3 px-4">Included Perks</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-6 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-sm">
                    {myBids.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 px-6 text-center text-sm text-[#64748B]">
                          No fleet bids submitted yet for {activeDealer?.dealerName}. Open Live Pool
                          Tenders to place your first quote.
                        </td>
                      </tr>
                    ) : (
                      myBids.map((bid) => {
                        const pool = pools.find((p) => p.id === bid.poolId);
                        const rebate = pool
                          ? Math.max(0, pool.standardOnRoadPrice - bid.offeredOnRoadPrice)
                          : 0;
                        return (
                          <tr key={bid.id} className="hover:bg-[#F8FAFC]/80">
                            <td className="py-4 px-6">
                              <div className="font-bold text-[#0B192C]">
                                {pool?.vehicleModel || bid.poolId}
                              </div>
                              <div className="text-xs text-[#64748B]">
                                {pool?.variant} · {bid.city}
                              </div>
                            </td>
                            <td className="py-4 px-4 text-right font-extrabold text-[#0B192C] tabular-nums">
                              {formatAdminINR(bid.offeredOnRoadPrice)}
                            </td>
                            <td className="py-4 px-4 text-right font-bold text-[#059669] tabular-nums">
                              -{formatAdminINR(rebate)}
                            </td>
                            <td className="py-4 px-4 text-xs text-[#44474C] tabular-nums whitespace-nowrap">
                              <div className="font-semibold text-[#0F172A]">
                                {bid.deliverySlaDays} days SLA
                              </div>
                              <div>{bid.guaranteedVinUnits} VINs guaranteed</div>
                            </td>
                            <td className="py-4 px-4 text-xs text-[#44474C] max-w-[200px]">
                              {bid.perks.join(', ') || 'Standard fleet package'}
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border whitespace-nowrap ${
                                  bid.status === 'Accepted'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : bid.status === 'Declined'
                                    ? 'bg-slate-100 text-slate-600 border-slate-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}
                              >
                                {bid.status}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right">
                              {pool && bid.status !== 'Accepted' && (
                                <button
                                  type="button"
                                  onClick={() => openBidModal(pool)}
                                  className="px-3 py-1.5 text-xs font-bold text-[#0B192C] bg-white border border-[#0B192C] rounded-lg hover:bg-[#F8FAFC] cursor-pointer whitespace-nowrap"
                                >
                                  Revise
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* TAB 3: Awarded Allocations */}
          {activeNav === 'allocations' && (
            <section className="space-y-4">
              {awardedPools.length === 0 ? (
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center space-y-2">
                  <Award className="w-8 h-8 text-[#94A3B8] mx-auto" />
                  <h2 className="text-base font-bold text-[#0B192C]">
                    No Awarded Pools Yet for {activeDealer?.dealerName}
                  </h2>
                  <p className="text-xs text-[#64748B] max-w-md mx-auto">
                    Once Operations Admin accepts your fleet bid from the Negotiation Manager,
                    allotted cohorts and confirmed buyer counts appear here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {awardedPools.map((pool) => {
                    const dealPrice = pool.finalNegotiatedPrice ?? pool.standardOnRoadPrice;
                    const dealValue = dealPrice * pool.bookedBuyers;
                    return (
                      <article
                        key={pool.id}
                        className="bg-white border border-[#059669]/40 rounded-xl p-5 space-y-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] font-bold text-[#059669]">
                              <CheckCircle2 className="w-3 h-3" />
                              {pool.status}
                            </span>
                            <h3 className="text-lg font-extrabold text-[#0B192C] mt-1.5">
                              {pool.vehicleModel}
                            </h3>
                            <p className="text-xs text-[#64748B]">
                              {pool.variant} · {pool.city}
                            </p>
                          </div>
                          <Truck className="w-5 h-5 text-[#059669]" />
                        </div>

                        <div className="grid grid-cols-3 gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 text-xs tabular-nums">
                          <div>
                            <div className="text-[11px] text-[#64748B]">Awarded Price</div>
                            <div className="font-extrabold text-[#059669] mt-0.5">
                              {formatAdminINR(dealPrice)}
                            </div>
                          </div>
                          <div className="border-l border-[#E2E8F0] pl-3">
                            <div className="text-[11px] text-[#64748B]">Buyer Slots</div>
                            <div className="font-extrabold text-[#0B192C] mt-0.5">
                              {pool.bookedBuyers} Buyers
                            </div>
                          </div>
                          <div className="border-l border-[#E2E8F0] pl-3">
                            <div className="text-[11px] text-[#64748B]">Total Order Value</div>
                            <div className="font-extrabold text-[#0B192C] mt-0.5">
                              {formatAdminLakhs(dealValue)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-[#64748B]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            Quote valid until {pool.quoteValidUntil || '2026-11-27'}
                          </span>
                          <span className="font-bold text-[#059669]">Ready for VIN Invoice</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* VIN Allocation & PDI Fulfillment Queue */}
              <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden mt-6">
                <div className="px-6 py-4 border-b border-[#E2E8F0]">
                  <h3 className="text-base font-bold text-[#0B192C]">
                    VIN Allocation, PDI &amp; Handover Queue
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Assign chassis VINs, complete the 8-point PDI checklist, and confirm buyer delivery slots
                  </p>
                </div>
                <div className="divide-y divide-[#E2E8F0]">
                  {buyerBookings.length === 0 ? (
                    <div className="px-6 py-8 text-center text-xs text-[#64748B]">
                      No buyer bookings waiting for VIN assignment.
                    </div>
                  ) : (
                    buyerBookings.map((b) => (
                      <div
                        key={b.id}
                        className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-tabular font-bold text-[#0B192C]">
                              {b.tokenReference}
                            </span>
                            <span className="font-extrabold text-[#0F172A]">
                              {b.brand} {b.model}
                            </span>
                            <span className="text-[#64748B]">({b.city})</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#64748B] tabular-nums">
                            <span>
                              VIN:{' '}
                              <span className="font-mono-tabular font-bold text-[#0B192C]">
                                {b.vinNumber || 'Pending'}
                              </span>
                            </span>
                            <span>
                              KYC: <span className="font-bold text-[#0F172A]">{b.kycStatus || 'Pending'}</span>
                            </span>
                            <span>
                              PDI:{' '}
                              <span className="font-bold text-[#059669]">
                                {b.pdiChecks?.length || 0}/8 ({b.pdiStatus || 'Pending'})
                              </span>
                            </span>
                            {b.deliveryDate && (
                              <span>
                                Slot: <span className="font-bold text-[#0B192C]">{b.deliveryDate}</span>
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                          <button
                            type="button"
                            onClick={() => setKycVaultBookingId(b.id)}
                            className="px-3 py-2 bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-[#0B192C] text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <FolderLock className="w-3.5 h-3.5 text-[#059669]" />
                            KYC Vault
                          </button>
                          <button
                            type="button"
                            onClick={() => setFulfillmentBooking(b)}
                            className="px-3.5 py-2 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            Manage VIN &amp; PDI
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Submit / Revise Fleet Bid Modal */}
      {biddingPool && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bid-modal-title"
        >
          <div className="w-full max-w-xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 id="bid-modal-title" className="text-base font-extrabold text-[#0B192C]">
                  Submit Institutional Fleet Bid
                </h2>
                <p className="text-xs text-[#64748B]">
                  {biddingPool.vehicleModel} · {biddingPool.variant} ({biddingPool.city})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBiddingPool(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#E2E8F0]/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitBid} className="p-6 space-y-5 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
                  <div className="text-[11px] font-semibold text-[#64748B]">
                    Standard City On-Road Price
                  </div>
                  <div className="text-lg font-extrabold text-[#44474C] tabular-nums mt-0.5">
                    {formatAdminINR(biddingPool.standardOnRoadPrice)}
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-0.5">
                    {biddingPool.bookedBuyers} buyers ready with ₹5,000 escrow
                  </div>
                </div>

                <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3.5">
                  <div className="text-[11px] font-bold text-[#065F46]">
                    Auto-Calculated Fleet Rebate
                  </div>
                  <div className="text-lg font-extrabold text-[#059669] tabular-nums mt-0.5">
                    {formatAdminINR(modalSavings)} / unit
                  </div>
                  <div className="text-[11px] font-semibold text-[#047857] mt-0.5 tabular-nums">
                    Total cohort discount: {formatAdminLakhs(totalCohortRebate)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-3">
                  <label
                    htmlFor="bid-price-input"
                    className="block text-xs font-bold text-[#0B192C] mb-1.5"
                  >
                    Offered On-Road Price per Unit (₹)
                  </label>
                  <input
                    id="bid-price-input"
                    type="number"
                    min={50000}
                    step={1000}
                    value={offeredPrice}
                    onChange={(e) => setOfferedPrice(Math.max(0, Number(e.target.value)))}
                    className="w-full h-11 px-3.5 text-base font-extrabold text-[#0B192C] bg-white border border-[#0B192C] rounded-lg tabular-nums focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="bid-sla"
                    className="block text-xs font-bold text-[#0F172A] mb-1.5"
                  >
                    Delivery SLA (Days)
                  </label>
                  <input
                    id="bid-sla"
                    type="number"
                    min={1}
                    max={120}
                    value={deliverySlaDays}
                    onChange={(e) => setDeliverySlaDays(Math.max(1, Number(e.target.value)))}
                    className="w-full h-10 px-3 text-sm font-semibold text-[#0B192C] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg tabular-nums"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="bid-vins"
                    className="block text-xs font-bold text-[#0F172A] mb-1.5"
                  >
                    Guaranteed VIN Allocation Units
                  </label>
                  <input
                    id="bid-vins"
                    type="number"
                    min={1}
                    max={100}
                    value={guaranteedVinUnits}
                    onChange={(e) => setGuaranteedVinUnits(Math.max(1, Number(e.target.value)))}
                    className="w-full h-10 px-3 text-sm font-semibold text-[#0B192C] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg tabular-nums"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#0F172A] mb-2">
                  Included Fleet Perks
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {AVAILABLE_PERKS.map((perk) => {
                    const checked = selectedPerks.includes(perk);
                    return (
                      <label
                        key={perk}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#44474C]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePerk(perk)}
                          className="accent-[#059669]"
                        />
                        <span>{perk}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="bid-notes" className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Stock Yard &amp; Allocation Notes
                </label>
                <textarea
                  id="bid-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                />
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setBiddingPool(null)}
                  className="flex-1 h-11 text-xs font-bold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-[2] h-11 text-xs font-bold text-white bg-[#059669] rounded-lg hover:bg-[#047857] cursor-pointer"
                >
                  Submit Fleet Bid to Operations Desk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <AuthAccountModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      <FulfillmentTrackerModal
        booking={fulfillmentBooking}
        actorRole="dealer"
        onClose={() => setFulfillmentBooking(null)}
        onSave={(bookingId, patch) => {
          updateBookingFulfillment(bookingId, patch, 'dealer');
          setToastMessage(
            `Updated VIN & PDI status${patch.vinNumber ? ` (${patch.vinNumber})` : ''}. Synced to Admin & Buyer portals.`
          );
        }}
      />

      <KycVaultModal
        booking={
          kycVaultBookingId
            ? buyerBookings.find((b) => b.id === kycVaultBookingId) || null
            : null
        }
        actorRole="dealer"
        onClose={() => setKycVaultBookingId(null)}
        onUpdateVault={(bookingId, vault, derivedKycStatus) => {
          updateBookingFulfillment(
            bookingId,
            { kycVault: vault, kycStatus: derivedKycStatus },
            'dealer'
          );
          setToastMessage(
            `Verified KYC / RC vault docs (${derivedKycStatus}). Synced live to Buyer & Admin.`
          );
        }}
      />

      {chatPool && activeDealer && (
        <NegotiationChatModal
          isOpen={Boolean(chatPool)}
          onClose={() => setChatPool(null)}
          poolId={chatPool.id}
          poolTitle={`${chatPool.vehicleModel} (${chatPool.city})`}
          standardOnRoadPrice={chatPool.standardOnRoadPrice}
          currentQuotePrice={chatPool.finalNegotiatedPrice}
          actorRole="dealer"
          actorName={activeDealer.dealerName}
          messages={negotiationMessages}
          onSendMessage={sendNegotiationMessage}
          onRespondOffer={respondToCounterOffer}
        />
      )}
    </div>
  );
};
