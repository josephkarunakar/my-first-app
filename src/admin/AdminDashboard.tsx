import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Gavel,
  Lock,
  RotateCcw,
  X,
} from 'lucide-react';
import { PortalMode, PoolBooking } from '../types';
import {
  AdminCity,
  AdminNavId,
  NegotiationPool,
  PoolBuyerSlot,
  PoolNegotiationStatus,
  VehicleCatalogItem,
} from './adminTypes';
import { ADMIN_CITIES, formatAdminINR } from './adminData';
import { useAutoPool } from '../store/AutoPoolContext';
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
import {
  PrintableReceiptData,
  ReceiptVoucherModal,
} from '../components/ReceiptVoucherModal';
import { AuthAccountModal } from '../components/AuthAccountModal';
import { FulfillmentTrackerModal } from '../components/FulfillmentTrackerModal';
import { KycVaultModal } from '../components/KycVaultModal';
import { AuditLogSection } from './components/AuditLogSection';
import { WhatsAppComposerModal } from './components/WhatsAppComposerModal';
import { CsvImportModal } from './components/CsvImportModal';
import { DealerQuoteSummaryModal } from '../components/DealerQuoteSummaryModal';
import { FinanceGstSection } from './components/FinanceGstSection';
import { NegotiationChatModal } from '../components/NegotiationChatModal';

interface AdminDashboardProps {
  onSwitchPortal: (mode: PortalMode) => void;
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
  finance: {
    title: 'Escrow Reconciliation & GST Ledger',
    subtitle: 'Audit escrow balances, dealer payouts, UPI refunds, and printable GST tax invoices',
  },
  audit: {
    title: 'Immutable Audit Log & Comms',
    subtitle: 'Review cross-portal events, bulk corporate inquiries, and WhatsApp/SMS broadcasts',
  },
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onSwitchPortal,
}) => {
  const {
    pools,
    catalog,
    poolBuyers,
    buyerBookings,
    refundRecords,
    dealers,
    dealerBids,
    totalLivePoolsCount,
    totalDepositBuyers,
    totalDepositsHeld,
    readyPoolsCount,
    pendingRefundsCount,
    publishFinalQuote,
    acceptDealerBid,
    saveVehicleFromEditor,
    updateCityPrice,
    togglePoolActive,
    incrementBuyerSlot,
    lockDeal,
    approveRefund,
    processBuyerRefundInPool,
    sendDealerVoucher,
    verifyDealer,
    updateBookingFulfillment,
    auditLogs,
    bulkInquiries,
    updateBulkInquiryStatus,
    dispatchBroadcast,
    bulkImportCatalog,
    negotiationMessages,
    sendNegotiationMessage,
    respondToCounterOffer,
    resetDemoData,
  } = useAutoPool();

  const [activeNav, setActiveNav] = useState<AdminNavId>('overview');
  const [negotiationPoolId, setNegotiationPoolId] = useState<string | null>(null);
  const [isVehicleEditorOpen, setIsVehicleEditorOpen] = useState<boolean>(false);
  const [editingCatalogVehicle, setEditingCatalogVehicle] =
    useState<VehicleCatalogItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [editingQuotePool, setEditingQuotePool] = useState<NegotiationPool | null>(null);
  const [addVehicleOpen, setAddVehicleOpen] = useState(false);
  const [sessionMenuOpen, setSessionMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [fulfillmentBooking, setFulfillmentBooking] = useState<PoolBooking | null>(null);
  const [kycVaultBooking, setKycVaultBooking] = useState<PoolBooking | null>(null);
  const [voucherData, setVoucherData] = useState<PrintableReceiptData | null>(null);
  const [csvImportOpen, setCsvImportOpen] = useState(false);
  const [waComposerOpen, setWaComposerOpen] = useState(false);
  const [quoteSummaryOpen, setQuoteSummaryOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleOpenBuyerFulfillment = (buyer: PoolBuyerSlot) => {
    const existing = buyerBookings.find((b) => b.tokenReference === buyer.bookingId);
    if (existing) {
      setFulfillmentBooking(existing);
      return;
    }
    const pool = pools.find((p) => p.id === buyer.poolId);
    if (!pool) return;
    setFulfillmentBooking({
      id: `slot-${buyer.bookingId}`,
      poolId: pool.id,
      tokenReference: buyer.bookingId,
      brand: pool.brand,
      model: pool.vehicleModel,
      variantName: buyer.variant,
      colorName: buyer.color,
      wheelSize: 'Standard OEM',
      city: pool.city === 'Delhi NCR' ? 'Delhi NCR' : pool.city === 'Bengaluru' ? 'Bengaluru' : pool.city === 'Mumbai' ? 'Mumbai' : pool.city === 'Chennai' ? 'Chennai' : 'Hyderabad',
      exShowroom: pool.standardOnRoadPrice,
      poolSavings: Math.max(0, pool.standardOnRoadPrice - (pool.finalNegotiatedPrice ?? pool.standardOnRoadPrice)),
      onRoadPoolPrice: pool.finalNegotiatedPrice ?? pool.standardOnRoadPrice,
      escrowPaid: 5000,
      stage: buyer.decisionStatus === 'Confirmed Deal' ? 3 : 2,
      buyerName: buyer.customerName,
      buyerPhone: buyer.customerPhone,
      dealerName: pool.assignedDealer || 'Pending Allotment',
      imageUrl: '',
      createdAt: 'Active Cohort',
      razorpayPaymentId: buyer.razorpayPaymentId,
      quoteDecision: buyer.decisionStatus,
      voucherSent: buyer.voucherSent,
      kycStatus: 'Pending',
      pdiStatus: 'Pending',
      pdiChecks: [],
    });
  };

  const handleSaveQuote = (
    poolId: string,
    negotiatedPrice: number,
    assignedDealer: string,
    status: PoolNegotiationStatus
  ) => {
    publishFinalQuote(poolId, negotiatedPrice, assignedDealer, '2026-11-27', status);
    const target = pools.find((p) => p.id === poolId);
    setEditingQuotePool(null);
    if (target) {
      setToastMessage(
        `Updated deal quote for ${target.vehicleModel} (${target.city}) to ${formatAdminINR(
          negotiatedPrice
        )}. Synced live to Buyer Storefront.`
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
    const cityBreakdowns = {} as Record<
      AdminCity,
      { exShowroom: number; standardOnRoad: number; targetPoolDiscount: number }
    >;
    ADMIN_CITIES.forEach((c) => {
      const offset = c === payload.city ? 0 : 15000;
      cityBreakdowns[c] = {
        exShowroom: payload.exShowroom,
        standardOnRoad: payload.standardOnRoad + offset,
        targetPoolDiscount: payload.targetPoolDiscount,
      };
    });

    saveVehicleFromEditor(null, {
      brand: payload.brand,
      model: payload.model,
      variant: payload.variant,
      category: payload.category,
      fuel: payload.fuel,
      primaryCity: payload.city,
      poolTargetSize: payload.poolTargetSize,
      cityBreakdowns,
      publish: payload.launchPoolNow,
    });

    setAddVehicleOpen(false);
    setToastMessage(
      `Added ${payload.model} (${payload.variant}) to catalog${
        payload.launchPoolNow ? ` and published ${payload.city} pool live to Buyer Storefront.` : '.'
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
    cityBreakdowns: Record<
      AdminCity,
      { exShowroom: number; standardOnRoad: number; targetPoolDiscount: number }
    >;
  }) => {
    saveVehicleFromEditor(editingCatalogVehicle?.id ?? null, {
      ...payload,
      primaryCity: 'Hyderabad',
      publish: false,
    });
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
    cityBreakdowns: Record<
      AdminCity,
      { exShowroom: number; standardOnRoad: number; targetPoolDiscount: number }
    >;
  }) => {
    saveVehicleFromEditor(editingCatalogVehicle?.id ?? null, {
      ...payload,
      publish: true,
    });
    setIsVehicleEditorOpen(false);
    setToastMessage(
      `Published ${payload.model} (${payload.variant}) with ${payload.primaryCity} pricing live to Buyer Storefront.`
    );
  };

  const handlePublishFinalQuote = (
    poolId: string,
    negotiatedPrice: number,
    assignedDealer: string,
    validUntil: string
  ) => {
    publishFinalQuote(poolId, negotiatedPrice, assignedDealer, validUntil, 'Quote Updated');
    const target = pools.find((p) => p.id === poolId);
    if (target) {
      setToastMessage(
        `Published ${formatAdminINR(negotiatedPrice)} final quote via ${assignedDealer} (valid until ${validUntil}) & notified all ${target.bookedBuyers} buyers.`
      );
    }
  };

  const handleAcceptDealerBid = (bidId: string, validUntil: string) => {
    const bid = dealerBids.find((b) => b.id === bidId);
    acceptDealerBid(bidId, validUntil);
    if (bid) {
      setToastMessage(
        `Accepted ${bid.dealerName}'s bid of ${formatAdminINR(
          bid.offeredOnRoadPrice
        )}. Published live to Buyer Storefront & notified cohort.`
      );
    }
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
          subtitle: 'Evaluate live dealer bids, publish winning quotes, and manage ₹5,000 buyer slots',
        }
      : NAV_TITLES[activeNav];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      <AdminSidebar
        activeNav={activeNav}
        onSelectNav={(nav) => {
          setActiveNav(nav);
          setIsVehicleEditorOpen(false);
          setNegotiationPoolId(null);
        }}
        pendingRefundCount={pendingRefundsCount}
        readyPoolsCount={readyPoolsCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogoutClick={() => setSessionMenuOpen(true)}
        onSwitchPortal={onSwitchPortal}
      />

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
          onOpenAuth={() => setAuthModalOpen(true)}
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
                onUpdateCityPrice={(itemId, city, ex, onRoad, discount) => {
                  updateCityPrice(itemId, city, ex, onRoad, discount);
                  setToastMessage(`Saved ${city} pricing update.`);
                }}
                onTogglePoolActive={togglePoolActive}
                onOpenVehicleEditor={(item) => {
                  setEditingCatalogVehicle(item);
                  setIsVehicleEditorOpen(true);
                }}
                onOpenCsvImport={() => setCsvImportOpen(true)}
              />
            ))}

          {activeNav === 'pools' &&
            (negotiationPoolId ? (
              <PoolNegotiationSection
                pool={activeNegotiationPool}
                allPools={pools}
                buyers={poolBuyers}
                dealers={dealers}
                dealerBids={dealerBids}
                globalSearchQuery={searchQuery}
                onBackToPools={() => setNegotiationPoolId(null)}
                onSelectPool={(id) => setNegotiationPoolId(id)}
                onPublishFinalQuote={handlePublishFinalQuote}
                onAcceptDealerBid={handleAcceptDealerBid}
                onProcessBuyerRefund={(bookingId) => {
                  processBuyerRefundInPool(bookingId);
                  setToastMessage(`Processed instant ₹5,000 Razorpay refund for ${bookingId}.`);
                }}
                onSendDealerVoucher={(bookingId) => {
                  sendDealerVoucher(bookingId);
                  setToastMessage(`Dispatched dealer allotment voucher for ${bookingId}.`);
                }}
                onCallCustomer={(customerName, phone) =>
                  setToastMessage(`Initiating bridge call to ${customerName} (${phone}).`)
                }
                onPrintVoucher={(data) => setVoucherData(data)}
                onOpenFulfillment={handleOpenBuyerFulfillment}
                onPrintQuoteSummary={() => setQuoteSummaryOpen(true)}
                onOpenNegotiationChat={() => setChatOpen(true)}
              />
            ) : (
              <ActivePoolsSection
                pools={pools}
                searchQuery={searchQuery}
                onUpdateQuoteClick={(pool) => setNegotiationPoolId(pool.id)}
                onIncrementBuyerSlot={incrementBuyerSlot}
                onLockDeal={(poolId) => {
                  lockDeal(poolId);
                  setToastMessage('Dealer batch locked and VIN allocation triggered.');
                }}
              />
            ))}

          {activeNav === 'refunds' && (
            <BookingsRefundsSection
              records={refundRecords}
              searchQuery={searchQuery}
              onApproveRefund={(bookingId) => {
                approveRefund(bookingId);
                setToastMessage(`Approved ₹5,000 escrow refund for booking ${bookingId}.`);
              }}
            />
          )}

          {activeNav === 'dealers' && (
            <DealerNetworkSection
              dealers={dealers}
              searchQuery={searchQuery}
              onVerifyDealer={(dealerId) => {
                verifyDealer(dealerId);
                setToastMessage('Dealer partner verified and enabled for pool bidding.');
              }}
            />
          )}

          {activeNav === 'finance' && (
            <FinanceGstSection pools={pools} refundRecords={refundRecords} />
          )}

          {activeNav === 'audit' && (
            <AuditLogSection
              logs={auditLogs}
              bulkInquiries={bulkInquiries}
              searchQuery={searchQuery}
              onOpenComposer={() => setWaComposerOpen(true)}
              onUpdateBulkStatus={(id, status) => {
                updateBulkInquiryStatus(id, status);
                setToastMessage(`Updated bulk inquiry ${id.toUpperCase()} status to "${status}".`);
              }}
            />
          )}
        </main>
      </div>

      <UpdateQuoteModal
        pool={editingQuotePool}
        dealers={dealers}
        onClose={() => setEditingQuotePool(null)}
        onSaveQuote={handleSaveQuote}
      />

      <AddVehicleModal
        isOpen={addVehicleOpen}
        onClose={() => setAddVehicleOpen(false)}
        onAddVehicle={handleAddVehicle}
      />

      <ReceiptVoucherModal data={voucherData} onClose={() => setVoucherData(null)} />

      <AuthAccountModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      <FulfillmentTrackerModal
        booking={fulfillmentBooking}
        actorRole="admin"
        onClose={() => setFulfillmentBooking(null)}
        onOpenKycVault={(bk) => {
          setFulfillmentBooking(null);
          setKycVaultBooking(bk);
        }}
        onSave={(bookingId, patch) => {
          updateBookingFulfillment(bookingId, patch, 'admin', fulfillmentBooking ?? undefined);
          setToastMessage(
            `Saved VIN/PDI tracking update${patch.vinNumber ? ` (VIN: ${patch.vinNumber})` : ''}. Synced to live notifications.`
          );
        }}
      />

      <KycVaultModal
        booking={
          kycVaultBooking
            ? buyerBookings.find(
                (b) => b.id === kycVaultBooking.id || b.tokenReference === kycVaultBooking.tokenReference
              ) || kycVaultBooking
            : null
        }
        actorRole="admin"
        onClose={() => setKycVaultBooking(null)}
        onUpdateVault={(bookingId, vault, derivedKycStatus) => {
          updateBookingFulfillment(
            bookingId,
            { kycVault: vault, kycStatus: derivedKycStatus },
            'admin',
            kycVaultBooking ?? undefined
          );
          setToastMessage(
            `Updated KYC / RC vault (${derivedKycStatus}). Synced live across portals.`
          );
        }}
      />

      <CsvImportModal
        isOpen={csvImportOpen}
        onClose={() => setCsvImportOpen(false)}
        onImportRows={(rows) => {
          const count = bulkImportCatalog(rows);
          setToastMessage(
            `Imported/updated ${count} catalog & city price row(s). Logged to Audit Trail.`
          );
        }}
      />

      <WhatsAppComposerModal
        isOpen={waComposerOpen}
        onClose={() => setWaComposerOpen(false)}
        pools={pools}
        onDispatch={(payload) => {
          dispatchBroadcast(payload);
          setToastMessage(
            `Dispatched ${payload.channel} broadcast to ${payload.recipientCount} buyers in ${payload.audienceLabel}.`
          );
        }}
      />

      <DealerQuoteSummaryModal
        isOpen={quoteSummaryOpen}
        onClose={() => setQuoteSummaryOpen(false)}
        pool={activeNegotiationPool}
        bids={dealerBids}
        dealers={dealers}
      />

      {activeNegotiationPool && (
        <NegotiationChatModal
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          poolId={activeNegotiationPool.id}
          poolTitle={`${activeNegotiationPool.vehicleModel} (${activeNegotiationPool.city})`}
          standardOnRoadPrice={activeNegotiationPool.standardOnRoadPrice}
          currentQuotePrice={activeNegotiationPool.finalNegotiatedPrice}
          actorRole="admin"
          actorName="Operations Admin"
          messages={negotiationMessages}
          onSendMessage={sendNegotiationMessage}
          onRespondOffer={respondToCounterOffer}
        />
      )}

      {/* Session / Portal Switcher Modal */}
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
              (Fleet &amp; Pricing Desk). Changes sync live across all three portals via local
              persistence.
            </p>
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSessionMenuOpen(false);
                  onSwitchPortal('dealer');
                }}
                className="w-full h-10 bg-amber-500 text-white text-xs font-bold rounded-lg hover:bg-amber-600 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Gavel className="w-4 h-4" />
                Open Dealer Bidding Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessionMenuOpen(false);
                  onSwitchPortal('buyer');
                }}
                className="w-full h-10 bg-[#0B192C] text-white text-xs font-bold rounded-lg hover:bg-[#162B47] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                Preview Buyer Storefront
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setSessionMenuOpen(false);
                  setNegotiationPoolId(null);
                  setActiveNav('overview');
                  setToastMessage('Reset all demo pools, bids, and bookings to default seed data.');
                }}
                className="w-full h-10 bg-white text-[#BA1A1A] border border-red-200 text-xs font-semibold rounded-lg hover:bg-red-50 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo Data
              </button>
              <button
                type="button"
                onClick={() => setSessionMenuOpen(false)}
                className="w-full h-10 bg-white text-[#0B192C] border border-[#E2E8F0] text-xs font-semibold rounded-lg hover:bg-[#F8FAFC] inline-flex items-center justify-center gap-2 cursor-pointer"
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
