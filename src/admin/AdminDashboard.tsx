import React, { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, Lock, X } from 'lucide-react';
import {
  AdminCity,
  AdminNavId,
  BookingRefundRecord,
  DealerPartner,
  NegotiationPool,
  PoolBuyerSlot,
  PoolNegotiationStatus,
  VehicleCatalogItem,
} from './adminTypes';
import {
  ADMIN_CITIES,
  INITIAL_BOOKINGS_REFUNDS,
  INITIAL_CATALOG,
  INITIAL_DEALERS,
  INITIAL_NEGOTIATION_POOLS,
  INITIAL_POOL_BUYERS,
  SLOT_DEPOSIT_INR,
  formatAdminINR,
} from './adminData';
import { AdminSidebar } from './components/AdminSidebar';
import { AdminHeader } from './components/AdminHeader';
import { OverviewSection } from './components/OverviewSection';
import { CatalogPricesSection } from './components/CatalogPricesSection';
import { ActivePoolsSection } from './components/ActivePoolsSection';
import { PoolNegotiationSection } from './components/PoolNegotiationSection';
import { BookingsRefundsSection } from './components/BookingsRefundsSection';
import { DealerNetworkSection } from './components/DealerNetworkSection';
import { VehicleEditorSection } from './components/VehicleEditorSection';
import { UpdateQuoteModal } from './components/UpdateQuoteModal';
import { AddVehicleModal } from './components/AddVehicleModal';

interface AdminDashboardProps {
  onSwitchToBuyerPortal: () => void;
}

const NAV_TITLES: Record<AdminNavId, { title: string; subtitle: string }> = {
  overview: {
    title: 'Operations Overview',
    subtitle: 'Manage city-wise buyer pools, dealer negotiations, and ₹5,000 escrow deposits',
  },
  catalog: {
    title: 'Vehicle Catalog & City Prices',
    subtitle: 'Maintain Ex-Showroom, RTO-inclusive market prices, and fleet rebate targets',
  },
  pools: {
    title: 'Active Buyer Pools',
    subtitle: 'Monitor cohort fill rates and lock institutional dealer batches',
  },
  refunds: {
    title: 'Bookings & ₹5,000 Refunds',
    subtitle: 'Audit active slot deposits and approve instant UPI/IMPS refund requests',
  },
  dealers: {
    title: 'Dealer Network',
    subtitle: 'Verify authorized OEM fleet desks and inspect active dealer bids',
  },
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onSwitchToBuyerPortal,
}) => {
  const [activeNav, setActiveNav] = useState<AdminNavId>('pools');
  const [negotiationPoolId, setNegotiationPoolId] = useState<string | null>(
    'pool-hyd-creta'
  );
  const [isVehicleEditorOpen, setIsVehicleEditorOpen] = useState<boolean>(false);
  const [editingCatalogVehicle, setEditingCatalogVehicle] =
    useState<VehicleCatalogItem | null>(INITIAL_CATALOG[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [pools, setPools] = useState<NegotiationPool[]>(INITIAL_NEGOTIATION_POOLS);
  const [poolBuyers, setPoolBuyers] = useState<PoolBuyerSlot[]>(INITIAL_POOL_BUYERS);
  const [catalog, setCatalog] = useState<VehicleCatalogItem[]>(INITIAL_CATALOG);
  const [refundRecords, setRefundRecords] = useState<BookingRefundRecord[]>(
    INITIAL_BOOKINGS_REFUNDS
  );
  const [dealers, setDealers] = useState<DealerPartner[]>(INITIAL_DEALERS);

  const [editingQuotePool, setEditingQuotePool] = useState<NegotiationPool | null>(null);
  const [addVehicleOpen, setAddVehicleOpen] = useState(false);
  const [sessionMenuOpen, setSessionMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Base off-table regional pools & escrow counts so initial KPIs reflect full network scale
  const additionalLivePools = 9;
  const additionalEscrowBuyers = 137;

  const totalLivePoolsCount = pools.length + additionalLivePools;
  const totalDepositBuyers = useMemo(() => {
    const tableBuyers = pools.reduce((sum, p) => sum + p.bookedBuyers, 0);
    const refundedOffset = refundRecords.filter((r) => r.status === 'Refunded').length - 1;
    return Math.max(0, tableBuyers + additionalEscrowBuyers - Math.max(0, refundedOffset));
  }, [pools, refundRecords]);

  const totalDepositsHeld = totalDepositBuyers * SLOT_DEPOSIT_INR;

  const readyPoolsCount = useMemo(
    () =>
      pools.filter(
        (p) => p.bookedBuyers >= p.targetBuyers && p.status === 'Ready for Negotiation'
      ).length,
    [pools]
  );

  const pendingRefundsCount = useMemo(
    () => refundRecords.filter((r) => r.status === 'Pending Refund').length,
    [refundRecords]
  );

  const handleSaveQuote = (
    poolId: string,
    negotiatedPrice: number,
    assignedDealer: string,
    status: PoolNegotiationStatus
  ) => {
    setPools((prev) =>
      prev.map((p) =>
        p.id === poolId
          ? {
              ...p,
              finalNegotiatedPrice: negotiatedPrice,
              assignedDealer,
              status,
              lastUpdated: 'Just now',
            }
          : p
      )
    );
    const target = pools.find((p) => p.id === poolId);
    setEditingQuotePool(null);
    if (target) {
      setToastMessage(
        `Updated deal quote for ${target.vehicleModel} (${target.city}) to ${formatAdminINR(
          negotiatedPrice
        )}.`
      );
    }
  };

  const handleAddVehicle = (payload: {
    brand: string;
    model: string;
    variant: string;
    category: 'SUV' | 'Compact SUV' | 'Two-Wheeler' | 'EV' | 'Sedan';
    fuel: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
    city: AdminCity;
    exShowroom: number;
    standardOnRoad: number;
    targetPoolDiscount: number;
    poolTargetSize: number;
    launchPoolNow: boolean;
  }) => {
    const cityPrices = {} as VehicleCatalogItem['cityPrices'];
    ADMIN_CITIES.forEach((c) => {
      const offset = c === payload.city ? 0 : 15000;
      cityPrices[c] = {
        exShowroom: payload.exShowroom,
        standardOnRoad: payload.standardOnRoad + offset,
        targetPoolDiscount: payload.targetPoolDiscount,
      };
    });

    const newCatalogItem: VehicleCatalogItem = {
      id: `cat-${Date.now()}`,
      brand: payload.brand,
      model: payload.model,
      variant: payload.variant,
      fuel: payload.fuel,
      category: payload.category,
      poolTargetSize: payload.poolTargetSize,
      activeInPools: payload.launchPoolNow,
      cityPrices,
    };

    setCatalog((prev) => [newCatalogItem, ...prev]);

    if (payload.launchPoolNow) {
      const newPool: NegotiationPool = {
        id: `pool-${Date.now()}`,
        vehicleModel: payload.model,
        variant: payload.variant,
        brand: payload.brand,
        category: payload.category,
        city: payload.city,
        bookedBuyers: 1,
        targetBuyers: payload.poolTargetSize,
        standardOnRoadPrice: payload.standardOnRoad,
        finalNegotiatedPrice: null,
        assignedDealer: null,
        status: 'Forming',
        lastUpdated: 'Just now',
      };
      setPools((prev) => [newPool, ...prev]);
    }

    setAddVehicleOpen(false);
    setToastMessage(
      `Added ${payload.model} (${payload.variant}) to catalog${
        payload.launchPoolNow ? ` and opened ${payload.city} buyer pool.` : '.'
      }`
    );
  };

  const handleEditorSaveDraft = (payload: {
    brand: string;
    model: string;
    variant: string;
    category: 'SUV' | 'Compact SUV' | 'Two-Wheeler' | 'EV' | 'Sedan';
    fuel: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
    poolTargetSize: number;
    cityBreakdowns: Record<AdminCity, { exShowroom: number; standardOnRoad: number; targetPoolDiscount: number }>;
  }) => {
    if (editingCatalogVehicle) {
      setCatalog((prev) =>
        prev.map((item) =>
          item.id === editingCatalogVehicle.id
            ? {
                ...item,
                brand: payload.brand,
                model: payload.model,
                variant: payload.variant,
                category: payload.category,
                fuel: payload.fuel,
                poolTargetSize: payload.poolTargetSize,
                cityPrices: payload.cityBreakdowns,
              }
            : item
        )
      );
    } else {
      setCatalog((prev) => [
        {
          id: `cat-${Date.now()}`,
          brand: payload.brand,
          model: payload.model,
          variant: payload.variant,
          category: payload.category,
          fuel: payload.fuel,
          poolTargetSize: payload.poolTargetSize,
          activeInPools: false,
          cityPrices: payload.cityBreakdowns,
        },
        ...prev,
      ]);
    }
    setIsVehicleEditorOpen(false);
    setToastMessage(`Saved draft for ${payload.model} (${payload.variant}).`);
  };

  const handleEditorPublish = (payload: {
    brand: string;
    model: string;
    variant: string;
    category: 'SUV' | 'Compact SUV' | 'Two-Wheeler' | 'EV' | 'Sedan';
    fuel: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
    primaryCity: AdminCity;
    poolTargetSize: number;
    cityBreakdowns: Record<AdminCity, { exShowroom: number; standardOnRoad: number; targetPoolDiscount: number }>;
  }) => {
    if (editingCatalogVehicle) {
      setCatalog((prev) =>
        prev.map((item) =>
          item.id === editingCatalogVehicle.id
            ? {
                ...item,
                brand: payload.brand,
                model: payload.model,
                variant: payload.variant,
                category: payload.category,
                fuel: payload.fuel,
                poolTargetSize: payload.poolTargetSize,
                activeInPools: true,
                cityPrices: payload.cityBreakdowns,
              }
            : item
        )
      );
    } else {
      setCatalog((prev) => [
        {
          id: `cat-${Date.now()}`,
          brand: payload.brand,
          model: payload.model,
          variant: payload.variant,
          category: payload.category,
          fuel: payload.fuel,
          poolTargetSize: payload.poolTargetSize,
          activeInPools: true,
          cityPrices: payload.cityBreakdowns,
        },
        ...prev,
      ]);
    }

    const existingPool = pools.find(
      (p) => p.vehicleModel === payload.model && p.city === payload.primaryCity
    );
    if (!existingPool) {
      const cityQuote = payload.cityBreakdowns[payload.primaryCity];
      setPools((prev) => [
        {
          id: `pool-${Date.now()}`,
          vehicleModel: payload.model,
          variant: payload.variant,
          brand: payload.brand,
          category: payload.category,
          city: payload.primaryCity,
          bookedBuyers: 1,
          targetBuyers: payload.poolTargetSize,
          standardOnRoadPrice: cityQuote.standardOnRoad,
          finalNegotiatedPrice: null,
          assignedDealer: null,
          status: 'Forming',
          lastUpdated: 'Just now',
        },
        ...prev,
      ]);
    }

    setIsVehicleEditorOpen(false);
    setToastMessage(
      `Published ${payload.model} (${payload.variant}) with ${payload.primaryCity} city pricing to buyer app.`
    );
  };

  const handleUpdateCityPrice = (
    itemId: string,
    city: AdminCity,
    exShowroom: number,
    standardOnRoad: number,
    targetPoolDiscount: number
  ) => {
    setCatalog((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              cityPrices: {
                ...item.cityPrices,
                [city]: { exShowroom, standardOnRoad, targetPoolDiscount },
              },
            }
          : item
      )
    );
    setToastMessage(`Saved ${city} pricing update.`);
  };

  const handleTogglePoolActive = (itemId: string) => {
    setCatalog((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, activeInPools: !item.activeInPools } : item
      )
    );
  };

  const handleIncrementBuyerSlot = (poolId: string) => {
    setPools((prev) =>
      prev.map((p) => {
        if (p.id !== poolId) return p;
        const nextCount = Math.min(p.targetBuyers, p.bookedBuyers + 1);
        const reachedTarget = nextCount >= p.targetBuyers;
        return {
          ...p,
          bookedBuyers: nextCount,
          status:
            reachedTarget && p.finalNegotiatedPrice === null
              ? 'Ready for Negotiation'
              : p.status,
          lastUpdated: 'Just now',
        };
      })
    );
  };

  const handleLockDeal = (poolId: string) => {
    setPools((prev) =>
      prev.map((p) =>
        p.id === poolId ? { ...p, status: 'Deal Locked', lastUpdated: 'Just now' } : p
      )
    );
    setToastMessage('Dealer batch locked and VIN allocation triggered.');
  };

  const handleApproveRefund = (bookingId: string) => {
    setRefundRecords((prev) =>
      prev.map((r) =>
        r.bookingId === bookingId
          ? { ...r, status: 'Refunded', reason: 'Instant ₹5,000 UPI refund processed' }
          : r
      )
    );
    setToastMessage(`Approved ₹5,000 escrow refund for booking ${bookingId}.`);
  };

  const handleVerifyDealer = (dealerId: string) => {
    setDealers((prev) =>
      prev.map((d) =>
        d.id === dealerId ? { ...d, status: 'Verified Partner' } : d
      )
    );
    setToastMessage('Dealer partner verified and enabled for pool bidding.');
  };

  const handlePublishFinalQuote = (
    poolId: string,
    negotiatedPrice: number,
    assignedDealer: string,
    validUntil: string
  ) => {
    setPools((prev) =>
      prev.map((p) =>
        p.id === poolId
          ? {
              ...p,
              finalNegotiatedPrice: negotiatedPrice,
              assignedDealer,
              status: 'Quote Updated',
              lastUpdated: 'Just now',
            }
          : p
      )
    );
    const target = pools.find((p) => p.id === poolId);
    if (target) {
      setToastMessage(
        `Published ${formatAdminINR(negotiatedPrice)} final quote via ${assignedDealer} (valid until ${validUntil}) & notified all ${target.bookedBuyers} buyers.`
      );
    }
  };

  const handleProcessBuyerRefund = (bookingId: string) => {
    setPoolBuyers((prev) =>
      prev.map((b) =>
        b.bookingId === bookingId ? { ...b, decisionStatus: 'Refunded' } : b
      )
    );
    setToastMessage(`Processed instant ₹5,000 Razorpay refund for ${bookingId}.`);
  };

  const handleSendDealerVoucher = (bookingId: string) => {
    setPoolBuyers((prev) =>
      prev.map((b) => (b.bookingId === bookingId ? { ...b, voucherSent: true } : b))
    );
    setToastMessage(`Dispatched dealer allotment voucher for ${bookingId}.`);
  };

  const handleCallCustomer = (customerName: string, phone: string) => {
    setToastMessage(`Initiating bridge call to ${customerName} (${phone}).`);
  };

  const activeNegotiationPool = useMemo(
    () => pools.find((p) => p.id === negotiationPoolId) || pools[0],
    [pools, negotiationPoolId]
  );

  const headerMeta =
    activeNav === 'catalog' && isVehicleEditorOpen
      ? {
          title: 'Add / Edit Vehicle & City Pricing',
          subtitle: 'Configure vehicle specifications, variants, and city-wise on-road price breakups',
        }
      : activeNav === 'pools' && negotiationPoolId
      ? {
          title: 'Pool Negotiation & Customer Quote Manager',
          subtitle: 'Publish winning partner dealer quotes and manage registered ₹5,000 buyer slots',
        }
      : NAV_TITLES[activeNav];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Left Fixed Navigation Sidebar (240px) */}
      <AdminSidebar
        activeNav={activeNav}
        onSelectNav={(nav) => {
          setActiveNav(nav);
          setIsVehicleEditorOpen(false);
          if (nav !== 'pools') {
            setNegotiationPoolId(null);
          } else {
            setNegotiationPoolId(null);
          }
        }}
        pendingRefundCount={pendingRefundsCount}
        readyPoolsCount={readyPoolsCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogoutClick={() => setSessionMenuOpen(true)}
      />

      {/* Main Content Area (offset 240px on desktop for 1440px layout) */}
      <div className="flex-1 lg:pl-[240px] min-w-0 flex flex-col">
        <AdminHeader
          title={headerMeta.title}
          subtitle={headerMeta.subtitle}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenAddVehicle={() => {
            setActiveNav('catalog');
            setEditingCatalogVehicle(null);
            setIsVehicleEditorOpen(true);
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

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
                aria-label="Dismiss notification"
                className="p-1 rounded hover:bg-[#D1FAE5] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 md:px-8 py-6 md:py-8">
          {activeNav === 'overview' && (
            <OverviewSection
              pools={pools}
              totalLivePoolsCount={totalLivePoolsCount}
              totalDepositsHeld={totalDepositsHeld}
              totalDepositBuyers={totalDepositBuyers}
              pendingRefundsCount={pendingRefundsCount}
              searchQuery={searchQuery}
              onUpdateQuoteClick={(pool) => {
                setNegotiationPoolId(pool.id);
                setActiveNav('pools');
              }}
              onNavigateRefunds={() => setActiveNav('refunds')}
            />
          )}

          {activeNav === 'catalog' &&
            (isVehicleEditorOpen ? (
              <VehicleEditorSection
                key={editingCatalogVehicle?.id || 'new-vehicle'}
                initialVehicle={editingCatalogVehicle}
                onBackToCatalog={() => setIsVehicleEditorOpen(false)}
                onSaveDraft={handleEditorSaveDraft}
                onPublishToApp={handleEditorPublish}
              />
            ) : (
              <CatalogPricesSection
                catalog={catalog}
                searchQuery={searchQuery}
                onUpdateCityPrice={handleUpdateCityPrice}
                onTogglePoolActive={handleTogglePoolActive}
                onOpenVehicleEditor={(item) => {
                  setEditingCatalogVehicle(item);
                  setIsVehicleEditorOpen(true);
                }}
              />
            ))}

          {activeNav === 'pools' &&
            (negotiationPoolId ? (
              <PoolNegotiationSection
                pool={activeNegotiationPool}
                allPools={pools}
                buyers={poolBuyers}
                dealers={dealers}
                globalSearchQuery={searchQuery}
                onBackToPools={() => setNegotiationPoolId(null)}
                onSelectPool={(id) => setNegotiationPoolId(id)}
                onPublishFinalQuote={handlePublishFinalQuote}
                onProcessBuyerRefund={handleProcessBuyerRefund}
                onSendDealerVoucher={handleSendDealerVoucher}
                onCallCustomer={handleCallCustomer}
              />
            ) : (
              <ActivePoolsSection
                pools={pools}
                searchQuery={searchQuery}
                onUpdateQuoteClick={(pool) => setNegotiationPoolId(pool.id)}
                onIncrementBuyerSlot={handleIncrementBuyerSlot}
                onLockDeal={handleLockDeal}
              />
            ))}

          {activeNav === 'refunds' && (
            <BookingsRefundsSection
              records={refundRecords}
              searchQuery={searchQuery}
              onApproveRefund={handleApproveRefund}
            />
          )}

          {activeNav === 'dealers' && (
            <DealerNetworkSection
              dealers={dealers}
              searchQuery={searchQuery}
              onVerifyDealer={handleVerifyDealer}
            />
          )}
        </main>
      </div>

      {/* Update Deal Quote Modal */}
      <UpdateQuoteModal
        pool={editingQuotePool}
        dealers={dealers}
        onClose={() => setEditingQuotePool(null)}
        onSaveQuote={handleSaveQuote}
      />

      {/* Add New Vehicle Modal */}
      <AddVehicleModal
        isOpen={addVehicleOpen}
        onClose={() => setAddVehicleOpen(false)}
        onAddVehicle={handleAddVehicle}
      />

      {/* Session / Portal Switcher Modal triggered from bottom Logout icon */}
      {sessionMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-modal-title"
        >
          <div className="w-full max-w-sm bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 id="session-modal-title" className="text-base font-extrabold text-[#0B192C]">
                Operations Admin Session
              </h2>
              <button
                type="button"
                onClick={() => setSessionMenuOpen(false)}
                className="p-1 rounded-lg text-[#64748B] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Signed in as <span className="font-bold text-[#0F172A]">Operations Admin</span>{' '}
              (Fleet &amp; Pricing Desk). Switch to the buyer-facing Bharat AutoPool storefront or
              continue managing pools.
            </p>
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSessionMenuOpen(false);
                  onSwitchToBuyerPortal();
                }}
                className="w-full h-11 bg-[#0B192C] text-white text-xs font-bold rounded-lg hover:bg-[#162B47] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                Preview Buyer Storefront
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessionMenuOpen(false);
                  setToastMessage('Operations Admin session verified.');
                }}
                className="w-full h-11 bg-white text-[#0B192C] border border-[#E2E8F0] text-xs font-semibold rounded-lg hover:bg-[#F8FAFC] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                Stay in Admin Portal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
