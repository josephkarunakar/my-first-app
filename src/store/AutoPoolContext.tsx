import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BookingStage,
  CarPool,
  CityCode,
  KycStatus,
  KycVaultDocRecord,
  NotificationAudience,
  NotificationCategory,
  NotificationItem,
  PdiStatus,
  PoolBooking,
  PoolWaitlistEntry,
  UserRole,
} from '../types';
import {
  AdminCity,
  AuditLogCategory,
  AuditLogEntry,
  BookingRefundRecord,
  BulkInquiryRecord,
  DealerBid,
  DealerPartner,
  LoanPreApprovalRecord,
  NegotiationMessage,
  NegotiationPool,
  PoolBuyerSlot,
  PoolNegotiationStatus,
  ReferralInviteRecord,
  VehicleCatalogItem,
} from '../admin/adminTypes';
import { ParsedCatalogCsvRow } from '../admin/components/CsvImportModal';
import {
  INITIAL_BOOKINGS_REFUNDS,
  INITIAL_CATALOG,
  INITIAL_DEALERS,
  INITIAL_DEALER_BIDS,
  INITIAL_NEGOTIATION_POOLS,
  INITIAL_POOL_BUYERS,
  SLOT_DEPOSIT_INR,
} from '../admin/adminData';
import { CAR_POOLS, INITIAL_BOOKINGS } from '../data/poolsData';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testFirestoreConnection,
} from '../lib/firebase';

const STORAGE_KEY = 'bharat_autopool_unified_state_v2';

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Hyundai Creta Pool Reached 100%',
    message: '20/20 escrow-verified buyers locked in Hyderabad (₹1,00,000 held). Ready for final quote.',
    category: 'pool',
    audience: 'admin',
    actorRole: 'system',
    poolId: 'pool-hyd-creta',
    isRead: false,
    createdAtLabel: '18 mins ago',
    createdAtMs: Date.now() - 18 * 60 * 1000,
  },
  {
    id: 'notif-2',
    title: 'New Lowest Dealer Bid Submitted',
    message: 'Kun Hyundai, Banjara Hills quoted ₹17,30,000 on-road for Creta SX (O) Hyderabad.',
    category: 'bid',
    audience: 'all',
    actorRole: 'dealer',
    poolId: 'pool-hyd-creta',
    isRead: false,
    createdAtLabel: '26 mins ago',
    createdAtMs: Date.now() - 26 * 60 * 1000,
  },
  {
    id: 'notif-3',
    title: 'PDI Checklist In Progress',
    message: 'VIN MAT624189P8L14209 passed 5/8 inspection checks for Curvv.ev (BAP-BLR-4012).',
    category: 'fulfillment',
    audience: 'buyer',
    actorRole: 'dealer',
    bookingId: 'bk-blr-4012',
    poolId: 'pool-blr-curvvev',
    isRead: false,
    createdAtLabel: '1 hr ago',
    createdAtMs: Date.now() - 60 * 60 * 1000,
  },
  {
    id: 'notif-4',
    title: 'Pending ₹5,000 Refund Queue',
    message: '3 buyers awaiting UPI escrow reversal verification before VIN lock.',
    category: 'refund',
    audience: 'admin',
    actorRole: 'buyer',
    isRead: true,
    createdAtLabel: '2 hrs ago',
    createdAtMs: Date.now() - 120 * 60 * 1000,
  },
];

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    timestampIso: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    timestampLabel: '18 mins ago',
    actorName: 'Kun Hyundai, Banjara Hills',
    actorRole: 'dealer',
    category: 'Quotes & Bids',
    action: 'Dealer Bid Submitted',
    targetRef: 'POOL-HYD-CRETA',
    details: 'Submitted ₹17,30,000 on-road quote with 12-day SLA & 20 VIN units.',
  },
  {
    id: 'aud-2',
    timestampIso: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    timestampLabel: '1 hr ago',
    actorName: 'Operations Admin',
    actorRole: 'admin',
    category: 'VIN / PDI / KYC',
    action: 'PDI Progress Updated',
    targetRef: 'BAP-BLR-4012',
    details: 'VIN MAT624189P8L14209 verified 5/8 checklist points for Curvv.ev.',
  },
  {
    id: 'aud-3',
    timestampIso: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
    timestampLabel: '2 hrs ago',
    actorName: 'AutoPool System',
    actorRole: 'system',
    category: 'Bookings & Refunds',
    action: 'Cohort Threshold Reached',
    targetRef: 'POOL-HYD-CRETA',
    details: '20/20 buyers locked ₹5,000 escrow (₹1,00,000 total held).',
  },
];

const INITIAL_BULK_INQUIRIES: BulkInquiryRecord[] = [
  {
    id: 'bulk-101',
    orgName: 'Aparna Sarovar Zenith RWA',
    orgType: 'Gated Community / RWA',
    vehicleModel: 'Hyundai Creta',
    unitsNeeded: 14,
    city: 'Hyderabad',
    contactName: 'Srinivas Reddy',
    contactPhone: '+91 98480 44120',
    contactEmail: 'secretary@aparnazenithrwa.in',
    notes: 'Seeking consolidated Sankranti delivery window for tower A–D residents.',
    status: 'New',
    createdAt: 'Today, 10:15 AM',
  },
];

const INITIAL_REFERRAL_INVITES: ReferralInviteRecord[] = [
  {
    id: 'ref-1',
    friendName: 'Ananya Deshmukh',
    friendPhone: '+91 98661 20988',
    vehicleInterest: 'Tata Curvv.ev',
    city: 'Bengaluru',
    status: 'Joined Pool',
    rewardAmount: 2500,
    createdAt: '2 days ago',
  },
  {
    id: 'ref-2',
    friendName: 'Vikram Nair',
    friendPhone: '+91 99001 77421',
    vehicleInterest: 'Mahindra XUV700',
    city: 'Hyderabad',
    status: 'Invited',
    rewardAmount: 2500,
    createdAt: 'Yesterday',
  },
];

const INITIAL_NEGOTIATION_MESSAGES: NegotiationMessage[] = [
  {
    id: 'msg-1',
    poolId: 'pool-hyd-creta',
    senderName: 'Kun Hyundai, Banjara Hills',
    senderRole: 'dealer',
    message:
      'We have 20 Pearl White and Abyss Black Creta SX (O) chassis units in our Hyderabad stockyard ready for immediate PDI.',
    counterOfferPrice: 1730000,
    counterPerks: ['Zero-Dep Insurance', 'Zero Handling'],
    offerStatus: 'Pending',
    createdAt: '26 mins ago',
  },
  {
    id: 'msg-2',
    poolId: 'pool-hyd-creta',
    senderName: 'Operations Admin',
    senderRole: 'admin',
    message:
      'Cohort confirmed at 20/20 escrow buyers. Can you include 5-year extended warranty or trim another ₹15,000 per unit to lock the award today?',
    createdAt: '12 mins ago',
  },
];

interface PersistedState {
  pools: NegotiationPool[];
  buyerPools: CarPool[];
  catalog: VehicleCatalogItem[];
  poolBuyers: PoolBuyerSlot[];
  refundRecords: BookingRefundRecord[];
  dealers: DealerPartner[];
  dealerBids: DealerBid[];
  buyerBookings: PoolBooking[];
  notifications: NotificationItem[];
  wishlistPoolIds: string[];
  waitlistEntries: PoolWaitlistEntry[];
  auditLogs: AuditLogEntry[];
  bulkInquiries: BulkInquiryRecord[];
  referralInvites: ReferralInviteRecord[];
  negotiationMessages: NegotiationMessage[];
  loanPreApprovals: LoanPreApprovalRecord[];
}

export interface UserProfileInfo {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  photoURL?: string | null;
}

export interface BookingFulfillmentPatch {
  vinNumber?: string | null;
  kycStatus?: KycStatus;
  kycVault?: KycVaultDocRecord[];
  pdiStatus?: PdiStatus;
  pdiChecks?: string[];
  deliveryDate?: string | null;
  deliverySlot?: string | null;
  deliveryNotes?: string;
  stage?: BookingStage;
}

function getImageForCategory(category: string, model: string): string {
  const lower = model.toLowerCase();
  if (lower.includes('xuv') || lower.includes('safari') || lower.includes('harrier')) {
    return '/src/assets/images/car_xuv700_navy_1795178279933.jpg';
  }
  if (lower.includes('curvv') || lower.includes('be 6') || lower.includes('ev') || category === 'EV') {
    return '/src/assets/images/car_harrier_ev_emerald_1795178280780.jpg';
  }
  if (lower.includes('city') || category === 'Sedan') {
    return '/src/assets/images/car_city_sedan_silver_1795178279649.jpg';
  }
  if (lower.includes('innova') || lower.includes('hycross') || category === 'MPV') {
    return '/src/assets/images/car_hycross_mpv_graphite_1795178280013.jpg';
  }
  return '/src/assets/images/car_creta_white_1795178279879.jpg';
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.pools) &&
        Array.isArray(parsed.buyerPools) &&
        Array.isArray(parsed.catalog) &&
        Array.isArray(parsed.dealerBids) &&
        Array.isArray(parsed.buyerBookings)
      ) {
        return {
          pools: parsed.pools,
          buyerPools: parsed.buyerPools,
          catalog: parsed.catalog,
          poolBuyers: Array.isArray(parsed.poolBuyers) ? parsed.poolBuyers : INITIAL_POOL_BUYERS,
          refundRecords: Array.isArray(parsed.refundRecords) ? parsed.refundRecords : INITIAL_BOOKINGS_REFUNDS,
          dealers: Array.isArray(parsed.dealers) ? parsed.dealers : INITIAL_DEALERS,
          dealerBids: parsed.dealerBids,
          buyerBookings: parsed.buyerBookings,
          notifications: Array.isArray(parsed.notifications)
            ? parsed.notifications
            : INITIAL_NOTIFICATIONS,
          wishlistPoolIds: Array.isArray(parsed.wishlistPoolIds) ? parsed.wishlistPoolIds : [],
          waitlistEntries: Array.isArray(parsed.waitlistEntries) ? parsed.waitlistEntries : [],
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : INITIAL_AUDIT_LOGS,
          bulkInquiries: Array.isArray(parsed.bulkInquiries)
            ? parsed.bulkInquiries
            : INITIAL_BULK_INQUIRIES,
          referralInvites: Array.isArray(parsed.referralInvites)
            ? parsed.referralInvites
            : INITIAL_REFERRAL_INVITES,
          negotiationMessages: Array.isArray(parsed.negotiationMessages)
            ? parsed.negotiationMessages
            : INITIAL_NEGOTIATION_MESSAGES,
          loanPreApprovals: Array.isArray(parsed.loanPreApprovals)
            ? parsed.loanPreApprovals
            : [],
        };
      }
    }
  } catch {
    // Fallback cleanly to initial seed data
  }

  return {
    pools: INITIAL_NEGOTIATION_POOLS,
    buyerPools: CAR_POOLS,
    catalog: INITIAL_CATALOG,
    poolBuyers: INITIAL_POOL_BUYERS,
    refundRecords: INITIAL_BOOKINGS_REFUNDS,
    dealers: INITIAL_DEALERS,
    dealerBids: INITIAL_DEALER_BIDS,
    buyerBookings: INITIAL_BOOKINGS,
    notifications: INITIAL_NOTIFICATIONS,
    wishlistPoolIds: [],
    waitlistEntries: [],
    auditLogs: INITIAL_AUDIT_LOGS,
    bulkInquiries: INITIAL_BULK_INQUIRIES,
    referralInvites: INITIAL_REFERRAL_INVITES,
    negotiationMessages: INITIAL_NEGOTIATION_MESSAGES,
    loanPreApprovals: [],
  };
}

export interface AddOrPublishVehiclePayload {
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
  publish: boolean;
}

export interface BuyerCheckoutPayload {
  pool: CarPool;
  variantName: string;
  colorName: string;
  wheelSize: string;
  exShowroom: number;
  poolSavings: number;
  onRoadPoolPrice: number;
  city: CityCode;
  buyerName: string;
  buyerPhone: string;
  dealerName: string;
  paymentMethod: string;
  razorpayPaymentId: string;
  selectedAddOnIds?: string[];
  warrantyId?: string;
  accessoryBundleId?: string | null;
  addOnsTotal?: number;
}

export interface DealerBidPayload {
  poolId: string;
  dealerId: string;
  dealerName: string;
  city: AdminCity;
  offeredOnRoadPrice: number;
  deliverySlaDays: number;
  guaranteedVinUnits: number;
  perks: string[];
  notes: string;
}

interface AutoPoolContextValue {
  pools: NegotiationPool[];
  syncedBuyerPools: CarPool[];
  catalog: VehicleCatalogItem[];
  poolBuyers: PoolBuyerSlot[];
  refundRecords: BookingRefundRecord[];
  dealers: DealerPartner[];
  dealerBids: DealerBid[];
  buyerBookings: PoolBooking[];
  notifications: NotificationItem[];
  wishlistPoolIds: string[];
  waitlistEntries: PoolWaitlistEntry[];
  auditLogs: AuditLogEntry[];
  bulkInquiries: BulkInquiryRecord[];
  referralInvites: ReferralInviteRecord[];
  negotiationMessages: NegotiationMessage[];
  loanPreApprovals: LoanPreApprovalRecord[];
  totalLivePoolsCount: number;
  totalDepositBuyers: number;
  totalDepositsHeld: number;
  readyPoolsCount: number;
  pendingRefundsCount: number;
  // Auth & Cloud Sync
  authReady: boolean;
  authUser: UserProfileInfo | null;
  cloudSynced: boolean;
  cloudStatusNote: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  seedCloudData: () => Promise<void>;
  // Wishlist & Waitlist
  toggleWishlistPool: (poolId: string) => void;
  joinPoolWaitlist: (payload: {
    pool: CarPool;
    city: CityCode;
    fullName: string;
    phone: string;
    email: string;
    notifySms: boolean;
  }) => PoolWaitlistEntry;
  // Referrals, Bulk Inquiries, Comms & CSV Import
  addReferralInvite: (payload: {
    friendName: string;
    friendPhone: string;
    vehicleInterest: string;
    city: AdminCity;
    status: 'Invited' | 'Joined Pool' | 'Delivered';
  }) => void;
  addBulkInquiry: (payload: {
    orgName: string;
    orgType: BulkInquiryRecord['orgType'];
    vehicleModel: string;
    unitsNeeded: number;
    city: AdminCity;
    contactName: string;
    contactPhone: string;
    contactEmail: string;
    notes: string;
  }) => BulkInquiryRecord;
  updateBulkInquiryStatus: (id: string, status: BulkInquiryRecord['status']) => void;
  dispatchBroadcast: (payload: {
    channel: 'WhatsApp' | 'SMS';
    poolId: string;
    audienceLabel: string;
    recipientCount: number;
    message: string;
  }) => void;
  bulkImportCatalog: (rows: ParsedCatalogCsvRow[]) => number;
  sendNegotiationMessage: (payload: {
    poolId: string;
    senderName: string;
    senderRole: 'admin' | 'dealer' | 'buyer';
    message: string;
    counterOfferPrice?: number;
    counterPerks?: string[];
  }) => void;
  respondToCounterOffer: (messageId: string, status: 'Accepted' | 'Declined') => void;
  submitLoanPreApproval: (record: Omit<LoanPreApprovalRecord, 'id' | 'createdAt'>) => void;
  // Notifications
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  // Admin actions
  publishFinalQuote: (
    poolId: string,
    negotiatedPrice: number,
    assignedDealer: string,
    validUntil: string,
    status?: PoolNegotiationStatus
  ) => void;
  acceptDealerBid: (bidId: string, validUntil: string) => void;
  saveVehicleFromEditor: (editingVehicleId: string | null, payload: AddOrPublishVehiclePayload) => void;
  updateCityPrice: (
    itemId: string,
    city: AdminCity,
    exShowroom: number,
    standardOnRoad: number,
    targetPoolDiscount: number
  ) => void;
  togglePoolActive: (itemId: string) => void;
  incrementBuyerSlot: (poolId: string) => void;
  lockDeal: (poolId: string) => void;
  approveRefund: (bookingId: string) => void;
  processBuyerRefundInPool: (bookingId: string) => void;
  sendDealerVoucher: (bookingId: string) => void;
  verifyDealer: (dealerId: string) => void;
  // Dealer actions
  submitDealerBid: (payload: DealerBidPayload) => void;
  // Buyer actions
  createBuyerBooking: (payload: BuyerCheckoutPayload) => PoolBooking;
  acceptPublishedQuoteAsBuyer: (bookingId: string) => void;
  requestBuyerRefund: (bookingId: string, reason?: string) => void;
  advanceBookingStage: (bookingId: string) => void;
  // VIN / PDI / KYC / Delivery Tracking
  updateBookingFulfillment: (
    bookingId: string,
    patch: BookingFulfillmentPatch,
    actorRole: 'admin' | 'dealer' | 'buyer',
    fallbackBooking?: PoolBooking
  ) => void;
  // Utility
  resetDemoData: () => void;
}

const AutoPoolContext = createContext<AutoPoolContextValue | null>(null);

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
}

export const AutoPoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authUser, setAuthUser] = useState<UserProfileInfo | null>(null);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [cloudStatusNote, setCloudStatusNote] = useState<string | null>(null);

  const isAdminUser = authUser?.role === 'admin';

  // LocalStorage persistence for offline / pre-login preview
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted sandboxes
    }
  }, [state]);

  // Startup connection validation
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Auth Readiness Gate + User Profile Bootstrap
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setAuthUser(null);
        setCloudSynced(false);
        setCloudStatusNote(null);
        setAuthReady(true);
        return;
      }

      const isBootstrapAdmin =
        user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL;
      const resolvedRole: UserRole = isBootstrapAdmin ? 'admin' : 'buyer';

      const profilePath = `users/${user.uid}`;
      try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data();
          const role: UserRole = isBootstrapAdmin
            ? 'admin'
            : data.role === 'dealer' || data.role === 'admin'
            ? data.role
            : 'buyer';
          setAuthUser({
            uid: user.uid,
            email: user.email || String(data.email || ''),
            displayName: user.displayName || String(data.displayName || 'Bharat AutoPool User'),
            role,
            photoURL: user.photoURL,
          });
          if (Array.isArray(data.wishlistPoolIds)) {
            setState((prev) => ({
              ...prev,
              wishlistPoolIds: data.wishlistPoolIds.filter((x: unknown): x is string => typeof x === 'string'),
            }));
          }
        } else {
          await setDoc(userRef, {
            uid: user.uid,
            email: (user.email || 'user@bharatautopool.in').slice(0, 254),
            displayName: (user.displayName || 'Bharat AutoPool User').slice(0, 120),
            role: resolvedRole,
            wishlistPoolIds: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setAuthUser({
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || 'Bharat AutoPool User',
            role: resolvedRole,
            photoURL: user.photoURL,
          });
        }
        setCloudStatusNote(
          isBootstrapAdmin
            ? 'Connected to Firestore as verified Operations Admin.'
            : 'Connected to Firestore as Buyer account.'
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, profilePath);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  // Bounded Firestore Real-Time Listeners (ONLY when auth is ready and signed in)
  useEffect(() => {
    if (!authReady || !firebaseUser || !authUser) return;

    const uid = firebaseUser.uid;
    const unsubs: (() => void)[] = [];

    // 1. Pools live sync (bounded to 50)
    const poolsQuery = query(collection(db, 'pools'), limit(50));
    unsubs.push(
      onSnapshot(
        poolsQuery,
        (snap) => {
          if (!snap.empty) {
            const remotePools = snap.docs.map((d) => d.data() as NegotiationPool);
            setState((prev) => ({ ...prev, pools: remotePools }));
            setCloudSynced(true);
          }
        },
        (error) => {
          console.warn('Firestore pools listener notice:', error.message);
        }
      )
    );

    // 2. Dealer bids live sync (bounded to 50)
    const bidsQuery = query(collection(db, 'dealerBids'), limit(50));
    unsubs.push(
      onSnapshot(
        bidsQuery,
        (snap) => {
          if (!snap.empty) {
            const remoteBids = snap.docs.map((d) => d.data() as DealerBid);
            setState((prev) => ({ ...prev, dealerBids: remoteBids }));
          }
        },
        (error) => {
          console.warn('Firestore dealerBids listener notice:', error.message);
        }
      )
    );

    // 3. Bookings live sync (STRICTLY scoped by ownerId for non-admins!)
    const bookingsQuery = isAdminUser
      ? query(collection(db, 'bookings'), limit(50))
      : query(collection(db, 'bookings'), where('ownerId', '==', uid), limit(50));

    unsubs.push(
      onSnapshot(
        bookingsQuery,
        (snap) => {
          if (!snap.empty) {
            const remoteBookings = snap.docs.map((d) => {
              const raw = d.data();
              return {
                ...raw,
                id: String(raw.id || d.id),
                createdAt: String(raw.createdAtLabel || 'Cloud Synced'),
              } as PoolBooking;
            });
            setState((prev) => ({ ...prev, buyerBookings: remoteBookings }));
          }
        },
        (error) => {
          console.warn('Firestore bookings listener notice:', error.message);
        }
      )
    );

    // 4. Notifications live sync (admin sees all, buyer sees audience=='all' or own)
    const notifsQuery = isAdminUser
      ? query(collection(db, 'notifications'), limit(40))
      : query(collection(db, 'notifications'), where('audience', '==', 'all'), limit(40));

    unsubs.push(
      onSnapshot(
        notifsQuery,
        (snap) => {
          if (!snap.empty) {
            const remoteNotifs = snap.docs
              .map((d) => {
                const raw = d.data();
                const ms = raw.createdAt?.toMillis?.() ?? Date.now();
                return {
                  id: String(raw.id || d.id),
                  title: String(raw.title || ''),
                  message: String(raw.message || ''),
                  category: (raw.category || 'pool') as NotificationCategory,
                  audience: (raw.audience || 'all') as NotificationAudience,
                  actorRole: (raw.actorRole || 'system') as NotificationItem['actorRole'],
                  ownerId: raw.ownerId ?? null,
                  poolId: raw.poolId ?? null,
                  bookingId: raw.bookingId ?? null,
                  isRead: Boolean(raw.isRead),
                  createdAtMs: ms,
                  createdAtLabel: 'Live',
                } as NotificationItem;
              })
              .sort((a, b) => b.createdAtMs - a.createdAtMs);
            setState((prev) => ({ ...prev, notifications: remoteNotifs }));
          }
        },
        (error) => {
          console.warn('Firestore notifications listener notice:', error.message);
        }
      )
    );

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, firebaseUser, authUser, isAdminUser]);

  // Helper to push a notification both locally and to Firestore
  const pushNotification = useCallback(
    (payload: {
      title: string;
      message: string;
      category: NotificationCategory;
      audience: NotificationAudience;
      actorRole: 'admin' | 'dealer' | 'buyer' | 'system';
      poolId?: string | null;
      bookingId?: string | null;
      ownerId?: string | null;
    }) => {
      const id = sanitizeId(`notif-${Date.now()}-${Math.floor(Math.random() * 999)}`);
      const item: NotificationItem = {
        id,
        title: payload.title.slice(0, 120),
        message: payload.message.slice(0, 400),
        category: payload.category,
        audience: payload.audience,
        actorRole: payload.actorRole,
        poolId: payload.poolId ?? null,
        bookingId: payload.bookingId ?? null,
        ownerId: payload.ownerId ?? authUser?.uid ?? null,
        isRead: false,
        createdAtLabel: 'Just now',
        createdAtMs: Date.now(),
      };

      setState((prev) => ({
        ...prev,
        notifications: [item, ...prev.notifications].slice(0, 40),
      }));

      if (firebaseUser && authUser) {
        void setDoc(doc(db, 'notifications', id), {
          id: item.id,
          title: item.title,
          message: item.message,
          category: item.category,
          audience: item.audience,
          actorRole: item.actorRole,
          ownerId: item.ownerId,
          poolId: item.poolId,
          bookingId: item.bookingId,
          isRead: false,
          createdAt: serverTimestamp(),
        }).catch((err) => {
          console.warn('Notification cloud sync skipped:', err);
        });
      }
    },
    [firebaseUser, authUser]
  );

  // Append-only Immutable Audit Log helper
  const logAudit = useCallback(
    (payload: {
      actorName: string;
      actorRole: AuditLogEntry['actorRole'];
      category: AuditLogCategory;
      action: string;
      targetRef: string;
      details: string;
    }) => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        timestampIso: new Date().toISOString(),
        timestampLabel: 'Just now',
        actorName: payload.actorName,
        actorRole: payload.actorRole,
        category: payload.category,
        action: payload.action,
        targetRef: payload.targetRef.toUpperCase(),
        details: payload.details,
      };
      setState((prev) => ({
        ...prev,
        auditLogs: [entry, ...(prev.auditLogs || [])].slice(0, 150),
      }));
    },
    []
  );

  // Explicit Google Login
  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete Google sign-in.';
      setCloudStatusNote(msg);
      throw err;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setAuthUser(null);
    setCloudSynced(false);
    setCloudStatusNote('Signed out. Viewing local preview data.');
  }, []);

  // Explicit One-Time Admin Cloud Seed (strictly user-triggered!)
  const seedCloudData = useCallback(async () => {
    if (!firebaseUser || !isAdminUser) {
      setCloudStatusNote('Sign in as Operations Admin to seed Firestore.');
      return;
    }

    try {
      const batch = writeBatch(db);
      const poolsToSeed = INITIAL_NEGOTIATION_POOLS.slice(0, 9);
      poolsToSeed.forEach((p) => {
        batch.set(doc(db, 'pools', sanitizeId(p.id)), {
          id: sanitizeId(p.id),
          vehicleModel: p.vehicleModel.slice(0, 120),
          variant: p.variant.slice(0, 120),
          brand: p.brand.slice(0, 64),
          category: p.category,
          city: p.city,
          bookedBuyers: p.bookedBuyers,
          targetBuyers: p.targetBuyers,
          standardOnRoadPrice: p.standardOnRoadPrice,
          finalNegotiatedPrice: p.finalNegotiatedPrice,
          assignedDealer: p.assignedDealer,
          quoteValidUntil: p.quoteValidUntil ?? null,
          status: p.status,
          lastUpdated: p.lastUpdated.slice(0, 64),
          updatedAt: serverTimestamp(),
        });
      });

      INITIAL_DEALER_BIDS.slice(0, 7).forEach((b) => {
        batch.set(doc(db, 'dealerBids', sanitizeId(b.id)), {
          id: sanitizeId(b.id),
          poolId: sanitizeId(b.poolId),
          dealerId: sanitizeId(b.dealerId),
          dealerName: b.dealerName.slice(0, 120),
          city: b.city,
          offeredOnRoadPrice: b.offeredOnRoadPrice,
          deliverySlaDays: b.deliverySlaDays,
          guaranteedVinUnits: b.guaranteedVinUnits,
          perks: b.perks.slice(0, 10),
          notes: b.notes.slice(0, 500),
          submittedAt: b.submittedAt.slice(0, 64),
          submittedByUid: firebaseUser.uid,
          status: b.status,
          updatedAt: serverTimestamp(),
        });
      });

      INITIAL_BOOKINGS.forEach((bk) => {
        batch.set(doc(db, 'bookings', sanitizeId(bk.id)), {
          id: sanitizeId(bk.id),
          ownerId: firebaseUser.uid,
          tokenReference: bk.tokenReference.slice(0, 64),
          poolId: sanitizeId(bk.poolId),
          brand: bk.brand.slice(0, 64),
          model: bk.model.slice(0, 120),
          variantName: bk.variantName.slice(0, 120),
          colorName: bk.colorName.slice(0, 64),
          wheelSize: bk.wheelSize.slice(0, 64),
          city: bk.city,
          dealerName: bk.dealerName.slice(0, 120),
          imageUrl: bk.imageUrl,
          exShowroom: bk.exShowroom,
          poolSavings: bk.poolSavings,
          onRoadPoolPrice: bk.onRoadPoolPrice,
          escrowPaid: bk.escrowPaid,
          stage: bk.stage,
          buyerName: bk.buyerName.slice(0, 120),
          buyerPhone: bk.buyerPhone.slice(0, 32),
          paymentMethod: bk.paymentMethod || 'UPI',
          razorpayPaymentId: bk.razorpayPaymentId || 'pay_SeededEscrow',
          quoteDecision: bk.quoteDecision || 'Pending Quote',
          voucherSent: Boolean(bk.voucherSent),
          vinNumber: bk.vinNumber ?? null,
          kycStatus: bk.kycStatus || 'Pending',
          pdiStatus: bk.pdiStatus || 'Pending',
          pdiChecks: bk.pdiChecks || [],
          deliveryDate: bk.deliveryDate ?? null,
          deliverySlot: bk.deliverySlot ?? null,
          deliveryNotes: (bk.deliveryNotes || '').slice(0, 400),
          createdAtLabel: bk.createdAt,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      batch.set(doc(db, 'meta', 'syncState'), {
        seeded: true,
        seededBy: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      setCloudSynced(true);
      setCloudStatusNote('Sample pools, dealer bids, and bookings synced to Firestore.');
      pushNotification({
        title: 'Cloud Database Synced',
        message: 'Initial pools, bids, and VIN fulfillment records published to Firestore.',
        category: 'pool',
        audience: 'all',
        actorRole: 'admin',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'meta/syncState');
    }
  }, [firebaseUser, isAdminUser, pushNotification]);

  // Derived Buyer Pools always synced with Admin/Dealer state
  const syncedBuyerPools = useMemo<CarPool[]>(() => {
    const existingIds = new Set(state.buyerPools.map((bp) => bp.id));

    const updatedExisting = state.buyerPools.map((bp) => {
      const adminPool = state.pools.find((p) => p.id === bp.id);
      const bidCount = state.dealerBids.filter((b) => b.poolId === bp.id).length;
      if (!adminPool) {
        return { ...bp, biddingDealersCount: Math.max(bp.biddingDealersCount, bidCount) };
      }
      const derivedDiscount =
        adminPool.finalNegotiatedPrice !== null
          ? Math.max(0, adminPool.standardOnRoadPrice - adminPool.finalNegotiatedPrice)
          : null;

      return {
        ...bp,
        bookedCount: adminPool.bookedBuyers,
        targetCount: adminPool.targetBuyers,
        maxCapacity: Math.max(bp.maxCapacity, adminPool.targetBuyers),
        city: adminPool.city as CityCode,
        escrowTokenAmount: SLOT_DEPOSIT_INR,
        biddingDealersCount: Math.max(1, bidCount),
        publishedDealerQuote: adminPool.finalNegotiatedPrice,
        assignedDealerName: adminPool.assignedDealer,
        quoteValidUntil: adminPool.quoteValidUntil ?? null,
        poolStatus: adminPool.status,
        standardOnRoadRef: adminPool.standardOnRoadPrice,
        variants:
          derivedDiscount !== null
            ? bp.variants.map((v, idx) =>
                idx === 0 ? { ...v, poolDiscount: derivedDiscount } : v
              )
            : bp.variants,
      };
    });

    const extraAdminPools: CarPool[] = state.pools
      .filter((ap) => !existingIds.has(ap.id))
      .map((ap) => {
        const bidCount = state.dealerBids.filter((b) => b.poolId === ap.id).length;
        const catalogMatch = state.catalog.find(
          (c) => c.model.toLowerCase() === ap.vehicleModel.toLowerCase()
        );
        const cityQuote = catalogMatch?.cityPrices[ap.city];
        const exShowroom = cityQuote?.exShowroom ?? Math.round(ap.standardOnRoadPrice * 0.84);
        const estDiscount =
          ap.finalNegotiatedPrice !== null
            ? Math.max(0, ap.standardOnRoadPrice - ap.finalNegotiatedPrice)
            : cityQuote?.targetPoolDiscount ?? Math.round(ap.standardOnRoadPrice * 0.06);

        return {
          id: ap.id,
          brand: ap.brand,
          model:
            ap.vehicleModel.replace(new RegExp(`^${ap.brand}\\s+`, 'i'), '') || ap.vehicleModel,
          tagline: `Live ${ap.city} group-buying cohort synced directly from Bharat AutoPool Admin.`,
          category: ap.category,
          seating: ap.category === 'Two-Wheeler' ? 2 : 5,
          imageUrl: getImageForCategory(ap.category, ap.vehicleModel),
          city: ap.city as CityCode,
          bookedCount: ap.bookedBuyers,
          targetCount: ap.targetBuyers,
          maxCapacity: ap.targetBuyers + 5,
          hoursRemaining: 28,
          escrowTokenAmount: SLOT_DEPOSIT_INR,
          biddingDealersCount: Math.max(1, bidCount),
          highlights: [
            '₹5,000 refundable escrow deposit held securely',
            'Direct fleet quotes from verified OEM dealership desks',
            'Transparent on-road city RTO & zero-dep insurance breakup',
          ],
          variants: [
            {
              id: `${ap.id}-v1`,
              name: ap.variant,
              transmission: ap.category === 'Two-Wheeler' ? '5-Speed Manual' : 'Automatic',
              fuel: catalogMatch?.fuel ?? (ap.category === 'EV' ? 'Electric' : 'Petrol'),
              exShowroom,
              poolDiscount: estDiscount,
              power: ap.category === 'Two-Wheeler' ? '20.2 bhp' : '120 PS',
              torque: ap.category === 'Two-Wheeler' ? '27 Nm' : '172 Nm',
              efficiency: ap.category === 'Two-Wheeler' ? '35.2 km/l' : '17.8 km/l',
              soloWaitWeeks: 10,
              poolWaitWeeks: 2,
            },
          ],
          wheels: [
            {
              id: `${ap.id}-w1`,
              size: ap.category === 'Two-Wheeler' ? '19"' : '16"',
              label:
                ap.category === 'Two-Wheeler'
                  ? 'Spoke / Alloy Dual ABS'
                  : 'Standard Factory Alloy',
              priceDelta: 0,
              rangeNote: 'Included in Pool Spec',
            },
          ],
          colors: [
            { id: 'c-white', name: 'Pearl White', hex: '#F1F5F9' },
            { id: 'c-navy', name: 'Midnight Navy', hex: '#0B192C' },
            { id: 'c-emerald', name: 'Emerald Oxide', hex: '#059669' },
          ],
          milestones: [
            {
              targetCount: Math.max(5, Math.floor(ap.targetBuyers / 2)),
              label: `${Math.max(5, Math.floor(ap.targetBuyers / 2))} Buyers`,
              bonusDiscount: Math.round(estDiscount * 0.7),
              perk: 'Base fleet rebate active',
            },
            {
              targetCount: ap.targetBuyers,
              label: `${ap.targetBuyers} Buyers`,
              bonusDiscount: estDiscount,
              perk: 'Full institutional dealer slab unlocked',
            },
          ],
          publishedDealerQuote: ap.finalNegotiatedPrice,
          assignedDealerName: ap.assignedDealer,
          quoteValidUntil: ap.quoteValidUntil ?? null,
          poolStatus: ap.status,
          standardOnRoadRef: ap.standardOnRoadPrice,
        };
      });

    return [...updatedExisting, ...extraAdminPools];
  }, [state.buyerPools, state.pools, state.dealerBids, state.catalog]);

  // Network-level KPI totals
  const additionalLivePools = 9;
  const additionalEscrowBuyers = 137;
  const totalLivePoolsCount = state.pools.length + additionalLivePools;
  const totalDepositBuyers = useMemo(() => {
    const tableBuyers = state.pools.reduce((sum, p) => sum + p.bookedBuyers, 0);
    const refundedOffset = Math.max(
      0,
      state.refundRecords.filter((r) => r.status === 'Refunded').length - 1
    );
    return Math.max(0, tableBuyers + additionalEscrowBuyers - refundedOffset);
  }, [state.pools, state.refundRecords]);

  const totalDepositsHeld = totalDepositBuyers * SLOT_DEPOSIT_INR;
  const readyPoolsCount = useMemo(
    () =>
      state.pools.filter(
        (p) => p.bookedBuyers >= p.targetBuyers && p.status === 'Ready for Negotiation'
      ).length,
    [state.pools]
  );
  const pendingRefundsCount = useMemo(
    () => state.refundRecords.filter((r) => r.status === 'Pending Refund').length,
    [state.refundRecords]
  );

  // Wishlist toggle
  const toggleWishlistPool = useCallback(
    (poolId: string) => {
      setState((prev) => {
        const exists = prev.wishlistPoolIds.includes(poolId);
        const nextList = exists
          ? prev.wishlistPoolIds.filter((id) => id !== poolId)
          : [...prev.wishlistPoolIds, poolId].slice(0, 30);

        if (firebaseUser) {
          void updateDoc(doc(db, 'users', firebaseUser.uid), {
            wishlistPoolIds: nextList,
            updatedAt: serverTimestamp(),
          }).catch(() => {
            // Silently ignore if doc hasn't bootstrapped yet
          });
        }
        return { ...prev, wishlistPoolIds: nextList };
      });
    },
    [firebaseUser]
  );

  const markNotificationRead = useCallback(
    (notifId: string) => {
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notifId ? { ...n, isRead: true } : n
        ),
      }));
      if (firebaseUser) {
        void updateDoc(doc(db, 'notifications', sanitizeId(notifId)), {
          isRead: true,
        }).catch(() => {});
      }
    },
    [firebaseUser]
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  }, []);

  const publishFinalQuote = useCallback(
    (
      poolId: string,
      negotiatedPrice: number,
      assignedDealer: string,
      validUntil: string,
      status: PoolNegotiationStatus = 'Quote Updated'
    ) => {
      const targetPool = state.pools.find((p) => p.id === poolId);
      setState((prev) => {
        const tp = prev.pools.find((p) => p.id === poolId);
        const stdOnRoad = tp?.standardOnRoadPrice ?? negotiatedPrice;
        const newSavings = Math.max(0, stdOnRoad - negotiatedPrice);

        return {
          ...prev,
          pools: prev.pools.map((p) =>
            p.id === poolId
              ? {
                  ...p,
                  finalNegotiatedPrice: negotiatedPrice,
                  assignedDealer,
                  quoteValidUntil: validUntil,
                  status,
                  lastUpdated: 'Just now',
                }
              : p
          ),
          dealerBids: prev.dealerBids.map((b) =>
            b.poolId === poolId
              ? { ...b, status: b.dealerName === assignedDealer ? 'Accepted' : 'Declined' }
              : b
          ),
          buyerBookings: prev.buyerBookings.map((bk) =>
            bk.poolId === poolId
              ? {
                  ...bk,
                  dealerName: assignedDealer,
                  onRoadPoolPrice: negotiatedPrice,
                  poolSavings: newSavings,
                  stage: bk.stage < 3 ? 3 : bk.stage,
                  quoteDecision:
                    bk.quoteDecision === 'Confirmed Deal' || bk.quoteDecision === 'Refunded'
                      ? bk.quoteDecision
                      : 'Awaiting Response',
                }
              : bk
          ),
        };
      });

      if (firebaseUser && isAdminUser && targetPool) {
        void updateDoc(doc(db, 'pools', sanitizeId(poolId)), {
          finalNegotiatedPrice: negotiatedPrice,
          assignedDealer,
          quoteValidUntil: validUntil,
          status,
          lastUpdated: 'Just now',
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }

      pushNotification({
        title: `Final Quote Published · ${targetPool?.vehicleModel || 'Pool'}`,
        message: `${assignedDealer} quoted ₹${negotiatedPrice.toLocaleString('en-IN')} (${targetPool?.city || ''}). Valid until ${validUntil}.`,
        category: 'quote',
        audience: 'all',
        actorRole: 'admin',
        poolId,
      });
      logAudit({
        actorName: authUser?.displayName || 'Operations Admin',
        actorRole: 'admin',
        category: 'Quotes & Bids',
        action: 'Final Quote Published',
        targetRef: poolId,
        details: `${assignedDealer} quote ₹${negotiatedPrice.toLocaleString('en-IN')} published (valid until ${validUntil}).`,
      });
    },
    [state.pools, firebaseUser, isAdminUser, authUser, pushNotification, logAudit]
  );

  const acceptDealerBid = useCallback(
    (bidId: string, validUntil: string) => {
      const bid = state.dealerBids.find((b) => b.id === bidId);
      if (!bid) return;
      const targetPool = state.pools.find((p) => p.id === bid.poolId);
      publishFinalQuote(
        bid.poolId,
        bid.offeredOnRoadPrice,
        bid.dealerName,
        validUntil,
        'Quote Updated'
      );
      if (targetPool) {
        pushNotification({
          title: `Winning Bid Accepted`,
          message: `Awarded ${targetPool.vehicleModel} (${targetPool.city}) to ${bid.dealerName} at ₹${bid.offeredOnRoadPrice.toLocaleString('en-IN')}.`,
          category: 'bid',
          audience: 'dealer',
          actorRole: 'admin',
          poolId: bid.poolId,
        });
      }
    },
    [state.dealerBids, state.pools, publishFinalQuote, pushNotification]
  );

  const saveVehicleFromEditor = useCallback(
    (editingVehicleId: string | null, payload: AddOrPublishVehiclePayload) => {
      setState((prev) => {
        let nextCatalog = prev.catalog;
        if (editingVehicleId) {
          nextCatalog = prev.catalog.map((item) =>
            item.id === editingVehicleId
              ? {
                  ...item,
                  brand: payload.brand,
                  model: payload.model,
                  variant: payload.variant,
                  category: payload.category,
                  fuel: payload.fuel,
                  poolTargetSize: payload.poolTargetSize,
                  activeInPools: payload.publish ? true : item.activeInPools,
                  cityPrices: payload.cityBreakdowns,
                }
              : item
          );
        } else {
          nextCatalog = [
            {
              id: `cat-${Date.now()}`,
              brand: payload.brand,
              model: payload.model,
              variant: payload.variant,
              category: payload.category,
              fuel: payload.fuel,
              poolTargetSize: payload.poolTargetSize,
              activeInPools: payload.publish,
              cityPrices: payload.cityBreakdowns,
            },
            ...prev.catalog,
          ];
        }

        let nextPools = prev.pools;
        if (payload.publish) {
          const existing = prev.pools.find(
            (p) =>
              p.vehicleModel.toLowerCase() === payload.model.toLowerCase() &&
              p.city === payload.primaryCity
          );
          const cityQuote = payload.cityBreakdowns[payload.primaryCity];
          if (existing) {
            nextPools = prev.pools.map((p) =>
              p.id === existing.id
                ? {
                    ...p,
                    variant: payload.variant,
                    targetBuyers: payload.poolTargetSize,
                    standardOnRoadPrice: cityQuote.standardOnRoad,
                    lastUpdated: 'Just now',
                  }
                : p
            );
          } else {
            nextPools = [
              {
                id: sanitizeId(`pool-${Date.now()}`),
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
                quoteValidUntil: null,
                status: 'Forming',
                lastUpdated: 'Just now',
              },
              ...prev.pools,
            ];
          }
        }
        return { ...prev, catalog: nextCatalog, pools: nextPools };
      });

      if (payload.publish) {
        pushNotification({
          title: `New Pool Published · ${payload.model}`,
          message: `${payload.variant} launched in ${payload.primaryCity} with target ${payload.poolTargetSize} buyers.`,
          category: 'pool',
          audience: 'all',
          actorRole: 'admin',
        });
      }
    },
    [pushNotification]
  );

  const updateCityPrice = useCallback(
    (
      itemId: string,
      city: AdminCity,
      exShowroom: number,
      standardOnRoad: number,
      targetPoolDiscount: number
    ) => {
      setState((prev) => {
        const target = prev.catalog.find((c) => c.id === itemId);
        return {
          ...prev,
          catalog: prev.catalog.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  cityPrices: {
                    ...item.cityPrices,
                    [city]: { exShowroom, standardOnRoad, targetPoolDiscount },
                  },
                }
              : item
          ),
          pools: target
            ? prev.pools.map((p) =>
                p.vehicleModel.toLowerCase() === target.model.toLowerCase() && p.city === city
                  ? { ...p, standardOnRoadPrice: standardOnRoad, lastUpdated: 'Just now' }
                  : p
              )
            : prev.pools,
        };
      });
    },
    []
  );

  const togglePoolActive = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      catalog: prev.catalog.map((item) =>
        item.id === itemId ? { ...item, activeInPools: !item.activeInPools } : item
      ),
    }));
  }, []);

  const incrementBuyerSlot = useCallback((poolId: string) => {
    setState((prev) => ({
      ...prev,
      pools: prev.pools.map((p) => {
        if (p.id !== poolId) return p;
        const nextCount = Math.min(p.targetBuyers, p.bookedBuyers + 1);
        const reached = nextCount >= p.targetBuyers;
        return {
          ...p,
          bookedBuyers: nextCount,
          status: reached && p.finalNegotiatedPrice === null ? 'Ready for Negotiation' : p.status,
          lastUpdated: 'Just now',
        };
      }),
    }));
  }, []);

  const lockDeal = useCallback(
    (poolId: string) => {
      const target = state.pools.find((p) => p.id === poolId);
      setState((prev) => ({
        ...prev,
        pools: prev.pools.map((p) =>
          p.id === poolId ? { ...p, status: 'Deal Locked', lastUpdated: 'Just now' } : p
        ),
        buyerBookings: prev.buyerBookings.map((bk) =>
          bk.poolId === poolId ? { ...bk, stage: 4 } : bk
        ),
      }));
      pushNotification({
        title: `Dealer Batch Locked · ${target?.vehicleModel || 'Pool'}`,
        message: `VIN allocation & PDI checklists opened for ${target?.city || ''} cohort buyers.`,
        category: 'fulfillment',
        audience: 'all',
        actorRole: 'admin',
        poolId,
      });
    },
    [state.pools, pushNotification]
  );

  const approveRefund = useCallback(
    (bookingId: string) => {
      setState((prev) => ({
        ...prev,
        refundRecords: prev.refundRecords.map((r) =>
          r.bookingId === bookingId
            ? { ...r, status: 'Refunded', reason: 'Instant ₹5,000 UPI refund processed' }
            : r
        ),
        poolBuyers: prev.poolBuyers.map((b) =>
          b.bookingId === bookingId ? { ...b, decisionStatus: 'Refunded' } : b
        ),
        buyerBookings: prev.buyerBookings.map((bk) =>
          bk.tokenReference === bookingId ? { ...bk, quoteDecision: 'Refunded' } : bk
        ),
      }));
      pushNotification({
        title: `₹5,000 Refund Approved`,
        message: `Escrow reversal completed for booking ${bookingId}.`,
        category: 'refund',
        audience: 'all',
        actorRole: 'admin',
        bookingId,
      });
      logAudit({
        actorName: authUser?.displayName || 'Operations Admin',
        actorRole: 'admin',
        category: 'Bookings & Refunds',
        action: '₹5,000 Refund Approved',
        targetRef: bookingId,
        details: 'Escrow UPI reversal approved and settled.',
      });
    },
    [authUser, pushNotification, logAudit]
  );

  const processBuyerRefundInPool = useCallback(
    (bookingId: string) => {
      setState((prev) => {
        const slot = prev.poolBuyers.find((b) => b.bookingId === bookingId);
        const existsInRefunds = prev.refundRecords.some((r) => r.bookingId === bookingId);
        const pool = slot ? prev.pools.find((p) => p.id === slot.poolId) : undefined;

        return {
          ...prev,
          poolBuyers: prev.poolBuyers.map((b) =>
            b.bookingId === bookingId ? { ...b, decisionStatus: 'Refunded' } : b
          ),
          refundRecords: existsInRefunds
            ? prev.refundRecords.map((r) =>
                r.bookingId === bookingId
                  ? { ...r, status: 'Refunded', reason: 'Instant ₹5,000 Razorpay refund settled' }
                  : r
              )
            : slot
            ? [
                {
                  bookingId: slot.bookingId,
                  customerName: slot.customerName,
                  customerPhone: slot.customerPhone,
                  vehicleModel: pool?.vehicleModel || 'Vehicle Pool',
                  variant: slot.variant,
                  city: pool?.city || 'Hyderabad',
                  depositAmount: SLOT_DEPOSIT_INR,
                  requestedAt: 'Just now',
                  reason: 'Instant ₹5,000 Razorpay refund settled',
                  status: 'Refunded',
                },
                ...prev.refundRecords,
              ]
            : prev.refundRecords,
          buyerBookings: prev.buyerBookings.map((bk) =>
            bk.tokenReference === bookingId ? { ...bk, quoteDecision: 'Refunded' } : bk
          ),
        };
      });
      pushNotification({
        title: `₹5,000 Refund Settled`,
        message: `Instant Razorpay reversal completed for ${bookingId}.`,
        category: 'refund',
        audience: 'all',
        actorRole: 'admin',
        bookingId,
      });
    },
    [pushNotification]
  );

  const sendDealerVoucher = useCallback(
    (bookingId: string) => {
      setState((prev) => ({
        ...prev,
        poolBuyers: prev.poolBuyers.map((b) =>
          b.bookingId === bookingId ? { ...b, voucherSent: true } : b
        ),
        buyerBookings: prev.buyerBookings.map((bk) =>
          bk.tokenReference === bookingId
            ? { ...bk, voucherSent: true, stage: 4, quoteDecision: 'Confirmed Deal' }
            : bk
        ),
      }));
      pushNotification({
        title: `Dealer Allotment Voucher Dispatched`,
        message: `Verified voucher issued for ${bookingId}. Proceed to VIN & PDI tracking.`,
        category: 'fulfillment',
        audience: 'all',
        actorRole: 'admin',
        bookingId,
      });
    },
    [pushNotification]
  );

  const verifyDealer = useCallback((dealerId: string) => {
    setState((prev) => ({
      ...prev,
      dealers: prev.dealers.map((d) =>
        d.id === dealerId ? { ...d, status: 'Verified Partner' } : d
      ),
    }));
  }, []);

  const submitDealerBid = useCallback(
    (payload: DealerBidPayload) => {
      const bidId = sanitizeId(`bid-${payload.poolId}-${payload.dealerId}`);
      setState((prev) => {
        const existing = prev.dealerBids.find(
          (b) => b.poolId === payload.poolId && b.dealerId === payload.dealerId
        );
        const nextBids = existing
          ? prev.dealerBids.map((b) =>
              b.id === existing.id
                ? {
                    ...b,
                    offeredOnRoadPrice: payload.offeredOnRoadPrice,
                    deliverySlaDays: payload.deliverySlaDays,
                    guaranteedVinUnits: payload.guaranteedVinUnits,
                    perks: payload.perks,
                    notes: payload.notes,
                    submittedAt: 'Just now',
                    status: 'Submitted' as const,
                  }
                : b
            )
          : [
              {
                id: bidId,
                ...payload,
                submittedAt: 'Just now',
                status: 'Submitted' as const,
              },
              ...prev.dealerBids,
            ];

        return {
          ...prev,
          dealerBids: nextBids,
          dealers: prev.dealers.map((d) =>
            d.id === payload.dealerId && !existing
              ? { ...d, activeBids: d.activeBids + 1 }
              : d
          ),
          pools: prev.pools.map((p) =>
            p.id === payload.poolId
              ? {
                  ...p,
                  lastUpdated: `New dealer bid (${nextBids.filter((b) => b.poolId === payload.poolId).length} total)`,
                }
              : p
          ),
        };
      });

      if (firebaseUser) {
        void setDoc(doc(db, 'dealerBids', bidId), {
          id: bidId,
          poolId: sanitizeId(payload.poolId),
          dealerId: sanitizeId(payload.dealerId),
          dealerName: payload.dealerName.slice(0, 120),
          city: payload.city,
          offeredOnRoadPrice: payload.offeredOnRoadPrice,
          deliverySlaDays: payload.deliverySlaDays,
          guaranteedVinUnits: payload.guaranteedVinUnits,
          perks: payload.perks.slice(0, 10),
          notes: payload.notes.slice(0, 500),
          submittedAt: 'Just now',
          submittedByUid: firebaseUser.uid,
          status: 'Submitted',
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }

      pushNotification({
        title: `New Fleet Bid · ${payload.dealerName}`,
        message: `Quoted ₹${payload.offeredOnRoadPrice.toLocaleString('en-IN')} (${payload.city}) with ${payload.deliverySlaDays}-day SLA.`,
        category: 'bid',
        audience: 'admin',
        actorRole: 'dealer',
        poolId: payload.poolId,
      });
      logAudit({
        actorName: payload.dealerName,
        actorRole: 'dealer',
        category: 'Quotes & Bids',
        action: 'Dealer Bid Submitted',
        targetRef: payload.poolId,
        details: `Quoted ₹${payload.offeredOnRoadPrice.toLocaleString('en-IN')} · ${payload.deliverySlaDays}d SLA · ${payload.guaranteedVinUnits} VINs.`,
      });
    },
    [firebaseUser, pushNotification, logAudit]
  );

  const createBuyerBooking = useCallback(
    (payload: BuyerCheckoutPayload): PoolBooking => {
      const cityTag = payload.city.slice(0, 3).toUpperCase();
      const tokenRef = `BAP-${cityTag}-${Math.floor(5000 + Math.random() * 4900)}`;
      const bookingId = sanitizeId(`bk-${Date.now()}`);

      const newBooking: PoolBooking = {
        id: bookingId,
        ownerId: firebaseUser?.uid,
        tokenReference: tokenRef,
        poolId: payload.pool.id,
        brand: payload.pool.brand,
        model: payload.pool.model,
        variantName: payload.variantName,
        colorName: payload.colorName,
        wheelSize: payload.wheelSize,
        city: payload.city,
        dealerName: payload.dealerName,
        imageUrl: payload.pool.imageUrl,
        exShowroom: payload.exShowroom,
        poolSavings: payload.poolSavings,
        onRoadPoolPrice: payload.onRoadPoolPrice,
        escrowPaid: SLOT_DEPOSIT_INR,
        stage: payload.pool.publishedDealerQuote ? 3 : 2,
        createdAt: 'Today',
        buyerName: payload.buyerName,
        buyerPhone: payload.buyerPhone,
        paymentMethod: payload.paymentMethod,
        razorpayPaymentId: payload.razorpayPaymentId,
        quoteDecision: payload.pool.publishedDealerQuote ? 'Awaiting Response' : 'Pending Quote',
        voucherSent: false,
        vinNumber: null,
        kycStatus: 'Pending',
        pdiStatus: 'Pending',
        pdiChecks: [],
        deliveryDate: null,
        deliverySlot: null,
        deliveryNotes: 'Complete KYC verification to unlock priority VIN allotment.',
        selectedAddOnIds: payload.selectedAddOnIds ?? [],
        warrantyId: payload.warrantyId ?? 'std-3y',
        accessoryBundleId: payload.accessoryBundleId ?? null,
        addOnsTotal: payload.addOnsTotal ?? 0,
      };

      setState((prev) => {
        const nextPools = prev.pools.map((p) => {
          if (p.id !== payload.pool.id) return p;
          const nextCount = p.bookedBuyers + 1;
          return {
            ...p,
            bookedBuyers: nextCount,
            status:
              nextCount >= p.targetBuyers && p.finalNegotiatedPrice === null
                ? ('Ready for Negotiation' as const)
                : p.status,
            lastUpdated: 'Just now',
          };
        });

        const newSlot: PoolBuyerSlot = {
          bookingId: tokenRef,
          poolId: payload.pool.id,
          customerName: payload.buyerName,
          customerPhone: payload.buyerPhone,
          variant: payload.variantName,
          color: payload.colorName,
          razorpayPaymentId: payload.razorpayPaymentId,
          decisionStatus: 'Awaiting Response',
          voucherSent: false,
        };

        const newLedgerRow: BookingRefundRecord = {
          bookingId: tokenRef,
          customerName: payload.buyerName,
          customerPhone: payload.buyerPhone,
          vehicleModel: `${payload.pool.brand} ${payload.pool.model}`,
          variant: payload.variantName,
          city: payload.city as AdminCity,
          depositAmount: SLOT_DEPOSIT_INR,
          requestedAt: 'Today, Just now',
          reason: `Escrow paid via ${payload.paymentMethod}`,
          status: 'Active Slot',
        };

        return {
          ...prev,
          pools: nextPools,
          buyerBookings: [newBooking, ...prev.buyerBookings],
          poolBuyers: [newSlot, ...prev.poolBuyers],
          refundRecords: [newLedgerRow, ...prev.refundRecords],
        };
      });

      if (firebaseUser) {
        void setDoc(doc(db, 'bookings', bookingId), {
          ...newBooking,
          ownerId: firebaseUser.uid,
          createdAtLabel: 'Today',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }

      pushNotification({
        title: `New ₹5,000 Slot Locked · ${payload.pool.model}`,
        message: `${payload.buyerName} committed slot ${tokenRef} (${payload.city}) via ${payload.paymentMethod}.`,
        category: 'booking',
        audience: 'all',
        actorRole: 'buyer',
        poolId: payload.pool.id,
        bookingId,
      });
      logAudit({
        actorName: payload.buyerName,
        actorRole: 'buyer',
        category: 'Bookings & Refunds',
        action: '₹5,000 Slot Committed',
        targetRef: tokenRef,
        details: `${payload.pool.brand} ${payload.pool.model} (${payload.city}) via ${payload.paymentMethod}.`,
      });

      return newBooking;
    },
    [firebaseUser, pushNotification, logAudit]
  );

  const acceptPublishedQuoteAsBuyer = useCallback(
    (bookingId: string) => {
      const target = state.buyerBookings.find((b) => b.id === bookingId);
      setState((prev) => {
        const t = prev.buyerBookings.find((b) => b.id === bookingId);
        if (!t) return prev;
        return {
          ...prev,
          buyerBookings: prev.buyerBookings.map((b) =>
            b.id === bookingId
              ? { ...b, quoteDecision: 'Confirmed Deal', stage: Math.max(3, b.stage) as BookingStage }
              : b
          ),
          poolBuyers: prev.poolBuyers.map((s) =>
            s.bookingId === t.tokenReference ? { ...s, decisionStatus: 'Confirmed Deal' } : s
          ),
          refundRecords: prev.refundRecords.map((r) =>
            r.bookingId === t.tokenReference
              ? { ...r, status: 'Converted', reason: `Accepted quote ₹${t.onRoadPoolPrice.toLocaleString('en-IN')}` }
              : r
          ),
        };
      });
      if (target) {
        pushNotification({
          title: `Quote Accepted · ${target.tokenReference}`,
          message: `${target.buyerName} confirmed ${target.brand} ${target.model}. Ready for VIN & delivery scheduling.`,
          category: 'quote',
          audience: 'all',
          actorRole: 'buyer',
          bookingId: target.id,
        });
      }
    },
    [state.buyerBookings, pushNotification]
  );

  const requestBuyerRefund = useCallback(
    (bookingId: string, reason?: string) => {
      const target = state.buyerBookings.find((b) => b.id === bookingId);
      setState((prev) => {
        const t = prev.buyerBookings.find((b) => b.id === bookingId);
        if (!t) return prev;
        const existsInRefunds = prev.refundRecords.some((r) => r.bookingId === t.tokenReference);
        const refundNote = reason?.trim() || 'Buyer requested ₹5,000 refund from storefront';
        return {
          ...prev,
          buyerBookings: prev.buyerBookings.map((b) =>
            b.id === bookingId ? { ...b, quoteDecision: 'Refund Requested' } : b
          ),
          poolBuyers: prev.poolBuyers.map((s) =>
            s.bookingId === t.tokenReference ? { ...s, decisionStatus: 'Refund Requested' } : s
          ),
          refundRecords: existsInRefunds
            ? prev.refundRecords.map((r) =>
                r.bookingId === t.tokenReference
                  ? { ...r, status: 'Pending Refund', reason: refundNote }
                  : r
              )
            : [
                {
                  bookingId: t.tokenReference,
                  customerName: t.buyerName,
                  customerPhone: t.buyerPhone,
                  vehicleModel: `${t.brand} ${t.model}`,
                  variant: t.variantName,
                  city: t.city as AdminCity,
                  depositAmount: t.escrowPaid,
                  requestedAt: 'Today, Just now',
                  reason: refundNote,
                  status: 'Pending Refund',
                },
                ...prev.refundRecords,
              ],
        };
      });
      if (target) {
        pushNotification({
          title: `Refund Requested · ${target.tokenReference}`,
          message: `${target.buyerName} requested ₹5,000 escrow refund for ${target.brand} ${target.model}.`,
          category: 'refund',
          audience: 'admin',
          actorRole: 'buyer',
          bookingId: target.id,
        });
      }
    },
    [state.buyerBookings, pushNotification]
  );

  const advanceBookingStage = useCallback((bookingId: string) => {
    setState((prev) => ({
      ...prev,
      buyerBookings: prev.buyerBookings.map((b) =>
        b.id === bookingId ? { ...b, stage: Math.min(4, b.stage + 1) as BookingStage } : b
      ),
    }));
  }, []);

  // Unified VIN, PDI, KYC & Delivery Tracking updater
  const updateBookingFulfillment = useCallback(
    (
      bookingId: string,
      patch: BookingFulfillmentPatch,
      actorRole: 'admin' | 'dealer' | 'buyer',
      fallbackBooking?: PoolBooking
    ) => {
      const existing = state.buyerBookings.find(
        (b) => b.id === bookingId || b.tokenReference === bookingId
      );
      const target = existing || fallbackBooking;

      setState((prev) => {
        const found = prev.buyerBookings.some(
          (bk) => bk.id === bookingId || bk.tokenReference === bookingId
        );
        const applyPatch = (bk: PoolBooking): PoolBooking => {
          const nextChecks = patch.pdiChecks ?? bk.pdiChecks ?? [];
          const computedPdiStatus: PdiStatus =
            patch.pdiStatus ??
            (nextChecks.length >= 8
              ? 'Passed'
              : nextChecks.length > 0
              ? 'In Progress'
              : bk.pdiStatus || 'Pending');
          return {
            ...bk,
            ...patch,
            pdiChecks: nextChecks,
            pdiStatus: computedPdiStatus,
            stage:
              patch.stage ??
              (patch.vinNumber || computedPdiStatus === 'Passed'
                ? (4 as BookingStage)
                : bk.stage),
          };
        };

        if (found) {
          return {
            ...prev,
            buyerBookings: prev.buyerBookings.map((bk) =>
              bk.id === bookingId || bk.tokenReference === bookingId ? applyPatch(bk) : bk
            ),
          };
        }
        if (fallbackBooking) {
          return {
            ...prev,
            buyerBookings: [applyPatch(fallbackBooking), ...prev.buyerBookings],
          };
        }
        return prev;
      });

      if (firebaseUser && existing) {
        const cleanPatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
        if (patch.vinNumber !== undefined) cleanPatch.vinNumber = patch.vinNumber;
        if (patch.kycStatus !== undefined) cleanPatch.kycStatus = patch.kycStatus;
        if (patch.pdiStatus !== undefined) cleanPatch.pdiStatus = patch.pdiStatus;
        if (patch.pdiChecks !== undefined) cleanPatch.pdiChecks = patch.pdiChecks.slice(0, 16);
        if (patch.deliveryDate !== undefined) cleanPatch.deliveryDate = patch.deliveryDate;
        if (patch.deliverySlot !== undefined) cleanPatch.deliverySlot = patch.deliverySlot;
        if (patch.deliveryNotes !== undefined) cleanPatch.deliveryNotes = patch.deliveryNotes.slice(0, 400);
        if (patch.stage !== undefined) cleanPatch.stage = patch.stage;

        void updateDoc(doc(db, 'bookings', sanitizeId(existing.id)), cleanPatch).catch(() => {});
      }

      if (target) {
        const summary = patch.vinNumber
          ? `VIN ${patch.vinNumber} assigned`
          : patch.deliveryDate
          ? `Delivery scheduled for ${patch.deliveryDate} (${patch.deliverySlot || 'TBD'})`
          : patch.kycStatus
          ? `KYC updated to ${patch.kycStatus}`
          : patch.pdiChecks
          ? `PDI checklist updated (${patch.pdiChecks.length}/8 complete)`
          : 'Fulfillment details updated';

        pushNotification({
          title: `Fulfillment Update · ${target.tokenReference}`,
          message: `${summary} for ${target.brand} ${target.model}.`,
          category: 'fulfillment',
          audience: 'all',
          actorRole,
          bookingId: target.id,
          poolId: target.poolId,
        });
        logAudit({
          actorName: actorRole === 'admin' ? 'Operations Admin' : actorRole === 'dealer' ? 'Dealer Desk' : target.buyerName,
          actorRole,
          category: 'VIN / PDI / KYC',
          action: patch.kycVault ? 'KYC Vault Updated' : patch.vinNumber ? 'VIN Assigned' : 'Fulfillment Updated',
          targetRef: target.tokenReference,
          details: summary,
        });
      }
    },
    [state.buyerBookings, firebaseUser, pushNotification, logAudit]
  );

  const joinPoolWaitlist = useCallback(
    (payload: {
      pool: CarPool;
      city: CityCode;
      fullName: string;
      phone: string;
      email: string;
      notifySms: boolean;
    }): PoolWaitlistEntry => {
      const entry: PoolWaitlistEntry = {
        id: `wl-${Date.now()}`,
        poolId: payload.pool.id,
        vehicleLabel: `${payload.pool.brand} ${payload.pool.model}`,
        city: payload.city,
        fullName: payload.fullName,
        phone: payload.phone,
        email: payload.email,
        notifySms: payload.notifySms,
        createdAt: 'Just now',
      };
      setState((prev) => ({
        ...prev,
        waitlistEntries: [entry, ...(prev.waitlistEntries || [])],
      }));
      pushNotification({
        title: `Waitlist Alert Joined · ${entry.vehicleLabel}`,
        message: `${entry.fullName} (${entry.city}) requested priority slot alert for next available opening.`,
        category: 'pool',
        audience: 'admin',
        actorRole: 'buyer',
        poolId: payload.pool.id,
      });
      return entry;
    },
    [pushNotification]
  );

  const addReferralInvite = useCallback(
    (payload: {
      friendName: string;
      friendPhone: string;
      vehicleInterest: string;
      city: AdminCity;
      status: 'Invited' | 'Joined Pool' | 'Delivered';
    }) => {
      const invite: ReferralInviteRecord = {
        id: `ref-${Date.now()}`,
        friendName: payload.friendName,
        friendPhone: payload.friendPhone,
        vehicleInterest: payload.vehicleInterest,
        city: payload.city,
        status: payload.status,
        rewardAmount: 2500,
        createdAt: 'Just now',
      };
      setState((prev) => ({
        ...prev,
        referralInvites: [invite, ...(prev.referralInvites || [])],
      }));
      logAudit({
        actorName: authUser?.displayName || 'Buyer Member',
        actorRole: 'buyer',
        category: 'Comms & Bulk',
        action: payload.status === 'Joined Pool' ? 'Referral Joined Pool' : 'Referral Invite Sent',
        targetRef: invite.id.toUpperCase(),
        details: `${invite.friendName} invited for ${invite.vehicleInterest} (${invite.city}).`,
      });
    },
    [authUser, logAudit]
  );

  const addBulkInquiry = useCallback(
    (payload: {
      orgName: string;
      orgType: BulkInquiryRecord['orgType'];
      vehicleModel: string;
      unitsNeeded: number;
      city: AdminCity;
      contactName: string;
      contactPhone: string;
      contactEmail: string;
      notes: string;
    }): BulkInquiryRecord => {
      const record: BulkInquiryRecord = {
        id: `bulk-${Math.floor(100 + Math.random() * 899)}`,
        ...payload,
        status: 'New',
        createdAt: 'Just now',
      };
      setState((prev) => ({
        ...prev,
        bulkInquiries: [record, ...(prev.bulkInquiries || [])],
      }));
      pushNotification({
        title: `Bulk Inquiry · ${record.orgName}`,
        message: `${record.unitsNeeded} units of ${record.vehicleModel} requested in ${record.city} (${record.orgType}).`,
        category: 'pool',
        audience: 'admin',
        actorRole: 'buyer',
      });
      logAudit({
        actorName: record.contactName,
        actorRole: 'buyer',
        category: 'Comms & Bulk',
        action: 'Bulk Fleet Inquiry Submitted',
        targetRef: record.id.toUpperCase(),
        details: `${record.orgName} requested ${record.unitsNeeded}x ${record.vehicleModel} (${record.city}).`,
      });
      return record;
    },
    [pushNotification, logAudit]
  );

  const updateBulkInquiryStatus = useCallback(
    (id: string, status: BulkInquiryRecord['status']) => {
      setState((prev) => ({
        ...prev,
        bulkInquiries: (prev.bulkInquiries || []).map((b) =>
          b.id === id ? { ...b, status } : b
        ),
      }));
      logAudit({
        actorName: authUser?.displayName || 'Operations Admin',
        actorRole: 'admin',
        category: 'Comms & Bulk',
        action: 'Bulk Inquiry Status Updated',
        targetRef: id.toUpperCase(),
        details: `Marked inquiry as "${status}".`,
      });
    },
    [authUser, logAudit]
  );

  const dispatchBroadcast = useCallback(
    (payload: {
      channel: 'WhatsApp' | 'SMS';
      poolId: string;
      audienceLabel: string;
      recipientCount: number;
      message: string;
    }) => {
      pushNotification({
        title: `${payload.channel} Broadcast · ${payload.audienceLabel}`,
        message: `Delivered to ${payload.recipientCount} buyers: "${payload.message.slice(0, 120)}${payload.message.length > 120 ? '...' : ''}"`,
        category: 'pool',
        audience: 'all',
        actorRole: 'admin',
        poolId: payload.poolId,
      });
      logAudit({
        actorName: authUser?.displayName || 'Operations Admin',
        actorRole: 'admin',
        category: 'Comms & Bulk',
        action: `${payload.channel} Cohort Broadcast`,
        targetRef: payload.poolId,
        details: `Dispatched to ${payload.recipientCount} buyers in ${payload.audienceLabel}.`,
      });
    },
    [authUser, pushNotification, logAudit]
  );

  const bulkImportCatalog = useCallback(
    (rows: ParsedCatalogCsvRow[]): number => {
      if (rows.length === 0) return 0;
      const allCities: AdminCity[] = ['Hyderabad', 'Bengaluru', 'Pune', 'Mumbai', 'Delhi NCR', 'Chennai'];
      setState((prev) => {
        let nextCatalog = [...prev.catalog];
        rows.forEach((row) => {
          const existingIdx = nextCatalog.findIndex(
            (c) =>
              c.brand.toLowerCase() === row.brand.toLowerCase() &&
              c.model.toLowerCase() === row.model.toLowerCase() &&
              c.variant.toLowerCase() === row.variant.toLowerCase()
          );
          if (existingIdx >= 0) {
            const existing = nextCatalog[existingIdx];
            nextCatalog[existingIdx] = {
              ...existing,
              poolTargetSize: row.poolTargetSize,
              cityPrices: {
                ...existing.cityPrices,
                [row.city]: {
                  exShowroom: row.exShowroom,
                  standardOnRoad: row.standardOnRoad,
                  targetPoolDiscount: row.targetPoolDiscount,
                },
              },
            };
          } else {
            const cityPrices = {} as Record<
              AdminCity,
              { exShowroom: number; standardOnRoad: number; targetPoolDiscount: number }
            >;
            allCities.forEach((city) => {
              const offset = city === row.city ? 0 : 12000;
              cityPrices[city] = {
                exShowroom: row.exShowroom,
                standardOnRoad: row.standardOnRoad + offset,
                targetPoolDiscount: row.targetPoolDiscount,
              };
            });
            nextCatalog = [
              {
                id: `cat-csv-${Date.now()}-${row.rowNum}`,
                brand: row.brand,
                model: row.model,
                variant: row.variant,
                category: row.category,
                fuel: row.fuel,
                poolTargetSize: row.poolTargetSize,
                activeInPools: true,
                cityPrices,
              },
              ...nextCatalog,
            ];
          }
        });
        return { ...prev, catalog: nextCatalog };
      });
      logAudit({
        actorName: authUser?.displayName || 'Operations Admin',
        actorRole: 'admin',
        category: 'CSV Import',
        action: 'Bulk Catalog CSV Imported',
        targetRef: `${rows.length}-ROWS`,
        details: `Imported/updated ${rows.length} catalog & city price row(s).`,
      });
      pushNotification({
        title: `Bulk CSV Imported · ${rows.length} Rows`,
        message: `Updated vehicle catalog and city-wise on-road price matrix from CSV upload.`,
        category: 'pool',
        audience: 'admin',
        actorRole: 'admin',
      });
      return rows.length;
    },
    [authUser, logAudit, pushNotification]
  );

  const sendNegotiationMessage = useCallback(
    (payload: {
      poolId: string;
      senderName: string;
      senderRole: 'admin' | 'dealer' | 'buyer';
      message: string;
      counterOfferPrice?: number;
      counterPerks?: string[];
    }) => {
      const msg: NegotiationMessage = {
        id: `msg-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        poolId: payload.poolId,
        senderName: payload.senderName,
        senderRole: payload.senderRole,
        message: payload.message,
        counterOfferPrice: payload.counterOfferPrice,
        counterPerks: payload.counterPerks,
        offerStatus: payload.counterOfferPrice ? 'Pending' : undefined,
        createdAt: 'Just now',
      };
      setState((prev) => ({
        ...prev,
        negotiationMessages: [...(prev.negotiationMessages || []), msg],
      }));
      pushNotification({
        title: payload.counterOfferPrice
          ? `Counter-Offer · ${payload.senderName}`
          : `New Negotiation Message`,
        message: payload.counterOfferPrice
          ? `${payload.senderName} proposed ₹${payload.counterOfferPrice.toLocaleString('en-IN')} on-road.`
          : payload.message.slice(0, 120),
        category: 'bid',
        audience: 'all',
        actorRole: payload.senderRole,
        poolId: payload.poolId,
      });
      logAudit({
        actorName: payload.senderName,
        actorRole: payload.senderRole,
        category: 'Quotes & Bids',
        action: payload.counterOfferPrice ? 'Counter-Offer Posted' : 'Negotiation Message',
        targetRef: payload.poolId,
        details: payload.counterOfferPrice
          ? `Counter-offer ₹${payload.counterOfferPrice.toLocaleString('en-IN')}: ${payload.message.slice(0, 90)}`
          : payload.message.slice(0, 120),
      });
    },
    [pushNotification, logAudit]
  );

  const respondToCounterOffer = useCallback(
    (messageId: string, status: 'Accepted' | 'Declined') => {
      const target = (state.negotiationMessages || []).find((m) => m.id === messageId);
      setState((prev) => ({
        ...prev,
        negotiationMessages: (prev.negotiationMessages || []).map((m) =>
          m.id === messageId ? { ...m, offerStatus: status } : m
        ),
        pools:
          status === 'Accepted' && target?.counterOfferPrice
            ? prev.pools.map((p) =>
                p.id === target.poolId
                  ? {
                      ...p,
                      finalNegotiatedPrice: target.counterOfferPrice!,
                      lastUpdated: 'Counter-offer accepted',
                    }
                  : p
              )
            : prev.pools,
      }));
      if (target) {
        logAudit({
          actorName: authUser?.displayName || 'Operations Desk',
          actorRole: authUser?.role || 'admin',
          category: 'Quotes & Bids',
          action: `Counter-Offer ${status}`,
          targetRef: target.poolId,
          details: `${status} offer of ₹${(target.counterOfferPrice || 0).toLocaleString('en-IN')} from ${target.senderName}.`,
        });
      }
    },
    [state.negotiationMessages, authUser, logAudit]
  );

  const submitLoanPreApproval = useCallback(
    (record: Omit<LoanPreApprovalRecord, 'id' | 'createdAt'>) => {
      const full: LoanPreApprovalRecord = {
        ...record,
        id: `ln-${Date.now()}`,
        createdAt: 'Just now',
      };
      setState((prev) => ({
        ...prev,
        loanPreApprovals: [full, ...(prev.loanPreApprovals || [])],
      }));
      logAudit({
        actorName: record.applicantName,
        actorRole: 'buyer',
        category: 'Bookings & Refunds',
        action: `Loan ${record.status}`,
        targetRef: record.sanctionRef,
        details: `${record.bankName} · ₹${record.loanAmount.toLocaleString('en-IN')} @ ${record.ratePct}% for ${record.tenureMonths}m.`,
      });
    },
    [logAudit]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      pools: INITIAL_NEGOTIATION_POOLS,
      buyerPools: CAR_POOLS,
      catalog: INITIAL_CATALOG,
      poolBuyers: INITIAL_POOL_BUYERS,
      refundRecords: INITIAL_BOOKINGS_REFUNDS,
      dealers: INITIAL_DEALERS,
      dealerBids: INITIAL_DEALER_BIDS,
      buyerBookings: INITIAL_BOOKINGS,
      notifications: INITIAL_NOTIFICATIONS,
      wishlistPoolIds: [],
      waitlistEntries: [],
      auditLogs: INITIAL_AUDIT_LOGS,
      bulkInquiries: INITIAL_BULK_INQUIRIES,
      referralInvites: INITIAL_REFERRAL_INVITES,
      negotiationMessages: INITIAL_NEGOTIATION_MESSAGES,
      loanPreApprovals: [],
    });
  }, []);

  const value: AutoPoolContextValue = {
    pools: state.pools,
    syncedBuyerPools,
    catalog: state.catalog,
    poolBuyers: state.poolBuyers,
    refundRecords: state.refundRecords,
    dealers: state.dealers,
    dealerBids: state.dealerBids,
    buyerBookings: state.buyerBookings,
    notifications: state.notifications,
    wishlistPoolIds: state.wishlistPoolIds,
    waitlistEntries: state.waitlistEntries || [],
    auditLogs: state.auditLogs || INITIAL_AUDIT_LOGS,
    bulkInquiries: state.bulkInquiries || INITIAL_BULK_INQUIRIES,
    referralInvites: state.referralInvites || INITIAL_REFERRAL_INVITES,
    negotiationMessages: state.negotiationMessages || INITIAL_NEGOTIATION_MESSAGES,
    loanPreApprovals: state.loanPreApprovals || [],
    totalLivePoolsCount,
    totalDepositBuyers,
    totalDepositsHeld,
    readyPoolsCount,
    pendingRefundsCount,
    authReady,
    authUser,
    cloudSynced,
    cloudStatusNote,
    signInWithGoogle,
    signOutUser,
    seedCloudData,
    toggleWishlistPool,
    joinPoolWaitlist,
    addReferralInvite,
    addBulkInquiry,
    updateBulkInquiryStatus,
    dispatchBroadcast,
    bulkImportCatalog,
    sendNegotiationMessage,
    respondToCounterOffer,
    submitLoanPreApproval,
    markNotificationRead,
    markAllNotificationsRead,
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
    submitDealerBid,
    createBuyerBooking,
    acceptPublishedQuoteAsBuyer,
    requestBuyerRefund,
    advanceBookingStage,
    updateBookingFulfillment,
    resetDemoData,
  };

  return <AutoPoolContext.Provider value={value}>{children}</AutoPoolContext.Provider>;
};

export function useAutoPool(): AutoPoolContextValue {
  const ctx = useContext(AutoPoolContext);
  if (!ctx) {
    throw new Error('useAutoPool must be used inside AutoPoolProvider');
  }
  return ctx;
}
