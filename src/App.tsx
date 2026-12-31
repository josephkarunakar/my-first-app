import { Suspense, lazy, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Gavel,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import {
  AppTab,
  CarPool,
  CityCode,
  DealershipHub,
  PoolBooking,
  PortalMode,
} from './types';
import { formatINR } from './data/poolsData';
import { AutoPoolProvider, useAutoPool } from './store/AutoPoolContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { DiscoverView } from './components/DiscoverView';
import { VehicleDetailView } from './components/VehicleDetailView';
import { MakesAndDealersView } from './components/MakesAndDealersView';
import { BookingsView } from './components/BookingsView';
import { CommitmentModal } from './components/CommitmentModal';
import {
  PrintableReceiptData,
  ReceiptVoucherModal,
} from './components/ReceiptVoucherModal';
import { NotificationCenter } from './components/NotificationCenter';
import { AuthAccountModal } from './components/AuthAccountModal';
import { CompareVehiclesModal } from './components/CompareVehiclesModal';
import { ExchangeEstimatorModal } from './components/ExchangeEstimatorModal';
import { FulfillmentTrackerModal } from './components/FulfillmentTrackerModal';
import { WaitlistModal } from './components/WaitlistModal';
import { KycVaultModal } from './components/KycVaultModal';
import { ReferralRewardsModal } from './components/ReferralRewardsModal';
import { BulkInquiryModal } from './components/BulkInquiryModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LanguageProvider, LanguageSwitcher, useLanguage } from './i18n/LanguageContext';
import { NegotiationChatModal } from './components/NegotiationChatModal';

const AdminDashboard = lazy(() =>
  import('./admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const DealerPortal = lazy(() =>
  import('./dealer/DealerPortal').then((m) => ({ default: m.DealerPortal }))
);

function PortalLoadingFallback({ label }: { label: string }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#0B192C]/20 border-t-[#059669] animate-spin" />
        <p className="text-xs font-bold text-[#0B192C]">{label}</p>
      </div>
    </div>
  );
}

interface PendingCommitment {
  pool: CarPool;
  variantName: string;
  colorName: string;
  wheelSize: string;
  exShowroom: number;
  poolSavings: number;
  onRoadPoolPrice: number;
}

function AutoPoolShell() {
  const {
    syncedBuyerPools,
    buyerBookings,
    authUser,
    cloudSynced,
    wishlistPoolIds,
    waitlistEntries,
    toggleWishlistPool,
    joinPoolWaitlist,
    createBuyerBooking,
    acceptPublishedQuoteAsBuyer,
    requestBuyerRefund,
    advanceBookingStage,
    updateBookingFulfillment,
    referralInvites,
    addReferralInvite,
    addBulkInquiry,
    negotiationMessages,
    sendNegotiationMessage,
    respondToCounterOffer,
  } = useAutoPool();
  const { t } = useLanguage();

  const [portalMode, setPortalMode] = useState<PortalMode>('admin');
  const [activeTab, setActiveTab] = useState<AppTab>('discover');
  const [selectedCity, setSelectedCity] = useState<CityCode>('Hyderabad');
  const [selectedPoolId, setSelectedPoolId] = useState<string>(
    syncedBuyerPools[0]?.id || 'pool-hyd-creta'
  );
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string | null>(null);
  const [preferredDealerId, setPreferredDealerId] = useState<string | null>(null);
  const [pendingCommitment, setPendingCommitment] = useState<PendingCommitment | null>(null);
  const [receiptData, setReceiptData] = useState<PrintableReceiptData | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [exchangeTarget, setExchangeTarget] = useState<{
    newCarOnRoadPrice: number;
    poolSavings: number;
    vehicleLabel: string;
  } | null>(null);
  const [fulfillmentBooking, setFulfillmentBooking] = useState<PoolBooking | null>(null);
  const [kycVaultBookingId, setKycVaultBookingId] = useState<string | null>(null);
  const [waitlistPool, setWaitlistPool] = useState<CarPool | null>(null);
  const [referralsOpen, setReferralsOpen] = useState(false);
  const [bulkInquiryOpen, setBulkInquiryOpen] = useState(false);
  const [buyerChatPoolId, setBuyerChatPoolId] = useState<string | null>(null);

  const waitlistCounts = useMemo(() => {
    const map: Record<string, number> = {};
    waitlistEntries.forEach((w) => {
      map[w.poolId] = (map[w.poolId] || 0) + 1;
    });
    return map;
  }, [waitlistEntries]);

  const handleToggleCompare = (poolId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(poolId)) return prev.filter((id) => id !== poolId);
      if (prev.length >= 3) {
        setStatusBanner('You can compare up to 3 vehicles side-by-side.');
        return prev;
      }
      return [...prev, poolId];
    });
  };

  const activePool = useMemo(
    () => syncedBuyerPools.find((p) => p.id === selectedPoolId) || syncedBuyerPools[0],
    [syncedBuyerPools, selectedPoolId]
  );

  if (portalMode === 'admin') {
    return (
      <Suspense fallback={<PortalLoadingFallback label="Loading Admin Operations Portal..." />}>
        <AdminDashboard onSwitchPortal={setPortalMode} />
      </Suspense>
    );
  }

  if (portalMode === 'dealer') {
    return (
      <Suspense fallback={<PortalLoadingFallback label="Loading Dealer Bidding Portal..." />}>
        <DealerPortal onSwitchPortal={setPortalMode} />
      </Suspense>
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
    const featured = syncedBuyerPools.find((p) => p.featured) || syncedBuyerPools[0];
    if (featured) {
      setSelectedPoolId(featured.id);
      handleNavigate('detail');
    }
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
    paymentMethod,
    razorpayPaymentId,
    selectedAddOnIds,
    warrantyId,
    accessoryBundleId,
    addOnsTotal,
  }: {
    buyerName: string;
    buyerPhone: string;
    dealerName: string;
    paymentMethod: string;
    razorpayPaymentId: string;
    selectedAddOnIds: string[];
    warrantyId: string;
    accessoryBundleId: string | null;
    addOnsTotal: number;
  }) => {
    const commitment = pendingCommitment!;
    const booking = createBuyerBooking({
      pool: commitment.pool,
      variantName: commitment.variantName,
      colorName: commitment.colorName,
      wheelSize: commitment.wheelSize,
      exShowroom: commitment.exShowroom,
      poolSavings: commitment.poolSavings,
      onRoadPoolPrice: commitment.onRoadPoolPrice,
      city: selectedCity,
      buyerName,
      buyerPhone,
      dealerName,
      paymentMethod,
      razorpayPaymentId,
      selectedAddOnIds,
      warrantyId,
      accessoryBundleId,
      addOnsTotal,
    });

    setStatusBanner(
      `Escrow slot locked (${booking.tokenReference}) for ${booking.brand} ${booking.model}. Synced live with Admin & Dealer portals.`
    );
    return booking;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F172A] pb-16 md:pb-0">
      {/* Compact Three-Portal Switcher Bar */}
      <div className="bg-[#0B192C] text-white px-4 md:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs print:hidden">
        <div className="flex items-center gap-2 text-slate-300">
          <Store className="w-3.5 h-3.5 text-[#82F5C1]" />
          <span className="font-semibold">{t('buyerStorefront')}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <LanguageSwitcher variant="dark" />
          <PWAInstallButton variant="dark" />
          <NotificationCenter audience="buyer" variant="dark" />
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="h-9 px-2.5 rounded-md bg-white/10 hover:bg-white/20 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Cloud className={`w-3.5 h-3.5 ${cloudSynced ? 'text-[#82F5C1]' : 'text-slate-300'}`} />
            <span className="hidden sm:inline">
              {authUser ? authUser.displayName.split(' ')[0] : t('signIn')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setPortalMode('admin')}
            className="h-9 px-2.5 rounded-md bg-white/10 hover:bg-white/20 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#82F5C1]" />
            {t('adminPortal')}
          </button>
          <button
            type="button"
            onClick={() => setPortalMode('dealer')}
            className="h-9 px-2.5 rounded-md bg-white/10 hover:bg-white/20 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Gavel className="w-3.5 h-3.5 text-amber-300" />
            {t('dealerPortal')}
          </button>
        </div>
      </div>

      <Navbar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onJoinFeatured={handleJoinFeatured}
        bookingsCount={buyerBookings.filter((b) => b.quoteDecision !== 'Refunded').length}
      />

      {statusBanner && (
        <div className="bg-[#ECFDF5] border-b border-[#A7F3D0] print:hidden">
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

      <main className="flex-1 print:hidden">
        {activeTab === 'discover' && (
          <DiscoverView
            pools={syncedBuyerPools}
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
            selectedBrandFilter={selectedBrandFilter}
            onSelectBrandFilter={setSelectedBrandFilter}
            onInspectPool={handleInspectPool}
            onOpenDealerships={() => handleNavigate('makes')}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onOpenCompare={() => setCompareOpen(true)}
            wishlistIds={wishlistPoolIds}
            onToggleWishlist={toggleWishlistPool}
            waitlistCounts={waitlistCounts}
            onOpenWaitlist={(p) => setWaitlistPool(p)}
            onOpenReferrals={() => setReferralsOpen(true)}
            onOpenBulkInquiry={() => setBulkInquiryOpen(true)}
          />
        )}

        {activeTab === 'detail' && activePool && (
          <VehicleDetailView
            pool={activePool}
            allPools={syncedBuyerPools}
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
            onSwitchPool={(id) => setSelectedPoolId(id)}
            onBack={() => handleNavigate('discover')}
            isWishlisted={wishlistPoolIds.includes(activePool.id)}
            onToggleWishlist={toggleWishlistPool}
            waitlistCount={waitlistCounts[activePool.id] || 0}
            onOpenWaitlist={(p) => setWaitlistPool(p)}
            onOpenExchange={(payload) => setExchangeTarget(payload)}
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
            bookings={buyerBookings}
            pools={syncedBuyerPools}
            onAdvanceStage={advanceBookingStage}
            onAcceptQuote={(bookingId) => {
              acceptPublishedQuoteAsBuyer(bookingId);
              setStatusBanner(
                'Accepted winning dealer quote! Your allotment voucher is now ready to print and synced to Admin.'
              );
            }}
            onRequestRefund={(bookingId) => {
              requestBuyerRefund(bookingId);
              setStatusBanner(
                `Refund request submitted for ${formatINR(5000)} escrow. Tracked live in Admin Refunds queue.`
              );
            }}
            onOpenReceipt={(data) => setReceiptData(data)}
            onExplorePools={() => handleNavigate('discover')}
            onInspectPool={handleInspectPool}
            onOpenFulfillment={(booking) => setFulfillmentBooking(booking)}
            onOpenKycVault={(booking) => setKycVaultBookingId(booking.id)}
            onOpenNegotiationChat={(poolId) => setBuyerChatPoolId(poolId)}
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
          onOpenReceipt={(data) => setReceiptData(data)}
          onGoToBookings={() => handleNavigate('bookings')}
        />
      )}

      <ReceiptVoucherModal data={receiptData} onClose={() => setReceiptData(null)} />

      <AuthAccountModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      <CompareVehiclesModal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        pools={syncedBuyerPools.filter((p) => compareIds.includes(p.id))}
        selectedCity={selectedCity}
        onRemovePool={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
        onInspectPool={handleInspectPool}
      />

      {exchangeTarget && (
        <ExchangeEstimatorModal
          isOpen={Boolean(exchangeTarget)}
          onClose={() => setExchangeTarget(null)}
          newCarOnRoadPrice={exchangeTarget.newCarOnRoadPrice}
          poolSavings={exchangeTarget.poolSavings}
          vehicleLabel={exchangeTarget.vehicleLabel}
        />
      )}

      <FulfillmentTrackerModal
        booking={fulfillmentBooking}
        actorRole="buyer"
        onClose={() => setFulfillmentBooking(null)}
        onSave={(bookingId, patch) => {
          updateBookingFulfillment(bookingId, patch, 'buyer');
          setStatusBanner('Updated your KYC / delivery slot preferences. Synced live with Dealer & Admin.');
        }}
      />

      <WaitlistModal
        pool={waitlistPool}
        selectedCity={selectedCity}
        existingWaitlistCount={waitlistPool ? waitlistCounts[waitlistPool.id] || 0 : 0}
        onClose={() => setWaitlistPool(null)}
        onSubmitWaitlist={(payload) => {
          const entry = joinPoolWaitlist(payload);
          setStatusBanner(
            `Waitlist alert activated for ${entry.vehicleLabel} (${entry.city}). Admin has been notified.`
          );
          return entry;
        }}
      />

      <KycVaultModal
        booking={
          kycVaultBookingId
            ? buyerBookings.find((b) => b.id === kycVaultBookingId) || null
            : null
        }
        actorRole="buyer"
        onClose={() => setKycVaultBookingId(null)}
        onUpdateVault={(bookingId, vault, derivedKycStatus) => {
          updateBookingFulfillment(
            bookingId,
            { kycVault: vault, kycStatus: derivedKycStatus },
            'buyer'
          );
          setStatusBanner(
            `Digital KYC vault updated (${derivedKycStatus}). Synced live with Dealer & Admin.`
          );
        }}
      />

      <ReferralRewardsModal
        isOpen={referralsOpen}
        onClose={() => setReferralsOpen(false)}
        invites={referralInvites}
        pools={syncedBuyerPools}
        selectedCity={selectedCity}
        onAddInvite={(payload) => {
          addReferralInvite(payload);
          setStatusBanner(
            `Referral invite logged for ${payload.friendName}. Progress updated in Rewards Tracker.`
          );
        }}
      />

      <BulkInquiryModal
        isOpen={bulkInquiryOpen}
        onClose={() => setBulkInquiryOpen(false)}
        pools={syncedBuyerPools}
        selectedCity={selectedCity}
        onSubmitInquiry={(payload) => {
          const rec = addBulkInquiry(payload);
          setStatusBanner(
            `Bulk inquiry ${rec.id.toUpperCase()} (${rec.unitsNeeded} units) routed to Admin Operations.`
          );
          return rec;
        }}
      />

      {(() => {
        const chatPool = buyerChatPoolId
          ? syncedBuyerPools.find((p) => p.id === buyerChatPoolId)
          : null;
        if (!chatPool) return null;
        return (
          <NegotiationChatModal
            isOpen={Boolean(chatPool)}
            onClose={() => setBuyerChatPoolId(null)}
            poolId={chatPool.id}
            poolTitle={`${chatPool.brand} ${chatPool.model} (${selectedCity})`}
            standardOnRoadPrice={
              chatPool.standardOnRoadRef ||
              Math.round((chatPool.variants[0]?.exShowroom || 1000000) * 1.18)
            }
            currentQuotePrice={chatPool.publishedDealerQuote ?? null}
            actorRole="buyer"
            actorName={authUser?.displayName || 'Buyer Member'}
            messages={negotiationMessages}
            onSendMessage={sendNegotiationMessage}
            onRespondOffer={respondToCounterOffer}
          />
        );
      })()}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AutoPoolProvider>
          <AutoPoolShell />
          <OfflineIndicator />
        </AutoPoolProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
