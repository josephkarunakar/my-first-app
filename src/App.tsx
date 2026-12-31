import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, X } from 'lucide-react';
import {
  AppTab,
  BookingStage,
  CarPool,
  CityCode,
  DealershipHub,
  PoolBooking,
} from './types';
import {
  CAR_POOLS,
  INITIAL_BOOKINGS,
  formatINR,
} from './data/poolsData';
import { Navbar } from './components/Navbar';
import { DiscoverView } from './components/DiscoverView';
import { VehicleDetailView } from './components/VehicleDetailView';
import { MakesAndDealersView } from './components/MakesAndDealersView';
import { BookingsView } from './components/BookingsView';
import { CommitmentModal } from './components/CommitmentModal';
import { AdminDashboard } from './admin/AdminDashboard';

interface PendingCommitment {
  pool: CarPool;
  variantName: string;
  colorName: string;
  wheelSize: string;
  exShowroom: number;
  poolSavings: number;
  onRoadPoolPrice: number;
}

export default function App() {
  const [portalMode, setPortalMode] = useState<'admin' | 'buyer'>('admin');
  const [activeTab, setActiveTab] = useState<AppTab>('discover');
  const [pools, setPools] = useState<CarPool[]>(CAR_POOLS);
  const [selectedCity, setSelectedCity] = useState<CityCode>('Bengaluru');
  const [selectedPoolId, setSelectedPoolId] = useState<string>(CAR_POOLS[0].id);
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string | null>(null);
  const [preferredDealerId, setPreferredDealerId] = useState<string | null>(null);
  const [bookings, setBookings] = useState<PoolBooking[]>(INITIAL_BOOKINGS);
  const [pendingCommitment, setPendingCommitment] = useState<PendingCommitment | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const activePool = useMemo(
    () => pools.find((p) => p.id === selectedPoolId) || pools[0],
    [pools, selectedPoolId]
  );

  if (portalMode === 'admin') {
    return (
      <AdminDashboard onSwitchToBuyerPortal={() => setPortalMode('buyer')} />
    );
  }

  const handleNavigate = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectPool = (poolId: string) => {
    setSelectedPoolId(poolId);
    handleNavigate('detail');
  };

  const handleJoinFeatured = () => {
    const featured = pools.find((p) => p.featured) || pools[0];
    setSelectedPoolId(featured.id);
    handleNavigate('detail');
  };

  const handleSelectPreferredDealer = (dealer: DealershipHub) => {
    setPreferredDealerId(dealer.id);
    setStatusBanner(`Selected ${dealer.name} (${dealer.zone}) as preferred delivery hub.`);
  };

  const handleFilterBrandInDiscover = (brand: string) => {
    setSelectedBrandFilter(brand);
    handleNavigate('discover');
  };

  const handleConfirmCommitment = ({
    buyerName,
    buyerPhone,
    dealerName,
  }: {
    buyerName: string;
    buyerPhone: string;
    dealerName: string;
  }) => {
    if (!pendingCommitment) return;

    const {
      pool,
      variantName,
      colorName,
      wheelSize,
      exShowroom,
      poolSavings,
      onRoadPoolPrice,
    } = pendingCommitment;

    const newBooking: PoolBooking = {
      id: `bk-${Date.now()}`,
      tokenReference: `BAP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      poolId: pool.id,
      brand: pool.brand,
      model: pool.model,
      variantName,
      colorName,
      wheelSize,
      city: selectedCity,
      dealerName,
      imageUrl: pool.imageUrl,
      exShowroom,
      poolSavings,
      onRoadPoolPrice,
      escrowPaid: pool.escrowTokenAmount,
      stage: 2,
      createdAt: 'Today',
      buyerName,
      buyerPhone,
    };

    setBookings((prev) => [newBooking, ...prev]);
    setPools((prev) =>
      prev.map((p) =>
        p.id === pool.id
          ? { ...p, bookedCount: Math.min(p.maxCapacity, p.bookedCount + 1) }
          : p
      )
    );
    setPendingCommitment(null);
    setStatusBanner(
      `Escrow slot locked (${newBooking.tokenReference}) for ${pool.brand} ${pool.model}. ${formatINR(poolSavings)} savings secured.`
    );
    handleNavigate('bookings');
  };

  const handleAdvanceStage = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        const nextStage = Math.min(4, b.stage + 1) as BookingStage;
        return { ...b, stage: nextStage };
      })
    );
  };

  const handleCancelBooking = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    if (target) {
      setPools((prev) =>
        prev.map((p) =>
          p.id === target.poolId
            ? { ...p, bookedCount: Math.max(1, p.bookedCount - 1) }
            : p
        )
      );
      setStatusBanner(
        `Escrow token ${formatINR(target.escrowPaid)} refunded for ${target.brand} ${target.model}.`
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F172A] pb-16 md:pb-0">
      <div className="bg-[#0B192C] text-white px-4 md:px-8 py-2 flex items-center justify-between text-xs">
        <span className="text-slate-300">Buyer Storefront Preview</span>
        <button
          type="button"
          onClick={() => setPortalMode('admin')}
          className="inline-flex items-center gap-1.5 font-bold text-[#82F5C1] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Return to Operations Admin Portal
        </button>
      </div>

      <Navbar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onJoinFeatured={handleJoinFeatured}
        bookingsCount={bookings.length}
      />

      {statusBanner && (
        <div className="bg-[#ECFDF5] border-b border-[#A7F3D0]">
          <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-2.5 flex items-center justify-between gap-4 text-xs font-semibold text-[#065F46]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
              <span>{statusBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              aria-label="Dismiss confirmation"
              className="p-1 rounded hover:bg-[#D1FAE5] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {activeTab === 'discover' && (
          <DiscoverView
            pools={pools}
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
            selectedBrandFilter={selectedBrandFilter}
            onSelectBrandFilter={setSelectedBrandFilter}
            onInspectPool={handleInspectPool}
            onOpenDealerships={() => handleNavigate('makes')}
          />
        )}

        {activeTab === 'detail' && (
          <VehicleDetailView
            pool={activePool}
            allPools={pools}
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
            onSwitchPool={(id) => setSelectedPoolId(id)}
            onBack={() => handleNavigate('discover')}
            onCommitSlot={(payload) => setPendingCommitment(payload)}
          />
        )}

        {activeTab === 'makes' && (
          <MakesAndDealersView
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
            preferredDealerId={preferredDealerId}
            onSelectPreferredDealer={handleSelectPreferredDealer}
            onFilterBrandInDiscover={handleFilterBrandInDiscover}
          />
        )}

        {activeTab === 'bookings' && (
          <BookingsView
            bookings={bookings}
            onAdvanceStage={handleAdvanceStage}
            onCancelBooking={handleCancelBooking}
            onExplorePools={() => handleNavigate('discover')}
            onInspectPool={handleInspectPool}
          />
        )}
      </main>

      {pendingCommitment && (
        <CommitmentModal
          isOpen={Boolean(pendingCommitment)}
          onClose={() => setPendingCommitment(null)}
          pool={pendingCommitment.pool}
          variantName={pendingCommitment.variantName}
          colorName={pendingCommitment.colorName}
          wheelSize={pendingCommitment.wheelSize}
          exShowroom={pendingCommitment.exShowroom}
          poolSavings={pendingCommitment.poolSavings}
          onRoadPoolPrice={pendingCommitment.onRoadPoolPrice}
          selectedCity={selectedCity}
          onConfirmCommitment={handleConfirmCommitment}
        />
      )}
    </div>
  );
}
