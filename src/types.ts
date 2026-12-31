export type CityCode =
  | 'Bengaluru'
  | 'Mumbai'
  | 'Delhi NCR'
  | 'Hyderabad'
  | 'Pune'
  | 'Chennai';

export type BodyCategory =
  | 'All'
  | 'SUV'
  | 'Compact SUV'
  | 'EV'
  | 'Sedan'
  | 'MPV'
  | 'Two-Wheeler';

export type FuelCategory = 'All' | 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';

export type AppTab = 'discover' | 'detail' | 'makes' | 'bookings';

export type PortalMode = 'admin' | 'dealer' | 'buyer';

export interface CarVariant {
  id: string;
  name: string;
  transmission: string;
  fuel: Exclude<FuelCategory, 'All'>;
  exShowroom: number;
  poolDiscount: number;
  power: string;
  torque: string;
  efficiency: string;
  soloWaitWeeks: number;
  poolWaitWeeks: number;
}

export interface WheelPackage {
  id: string;
  size: string;
  label: string;
  priceDelta: number;
  rangeNote: string;
}

export interface ColorOption {
  id: string;
  name: string;
  hex: string;
}

export interface PoolMilestone {
  targetCount: number;
  label: string;
  bonusDiscount: number;
  perk: string;
}

export interface CarPool {
  id: string;
  brand: string;
  model: string;
  tagline: string;
  category: Exclude<BodyCategory, 'All'>;
  seating: number;
  imageUrl: string;
  featured?: boolean;
  city: CityCode;
  bookedCount: number;
  targetCount: number;
  maxCapacity: number;
  hoursRemaining: number;
  escrowTokenAmount: number;
  biddingDealersCount: number;
  highlights: string[];
  variants: CarVariant[];
  wheels: WheelPackage[];
  colors: ColorOption[];
  milestones: PoolMilestone[];
  // Live fields synced from Admin/Dealer portals
  publishedDealerQuote?: number | null;
  assignedDealerName?: string | null;
  quoteValidUntil?: string | null;
  poolStatus?: 'Forming' | 'Ready for Negotiation' | 'Quote Updated' | 'Deal Locked';
  standardOnRoadRef?: number;
}

export interface DealershipHub {
  id: string;
  name: string;
  brandFocus: string;
  city: CityCode;
  zone: string;
  address: string;
  bidDiscountBonus: number;
  allocatedSlots: number;
  deliverySlaDays: number;
  rating: number;
  mapX: number;
  mapY: number;
}

export interface BrandDirectoryItem {
  brand: string;
  country: string;
  activePools: number;
  maxDiscountPct: number;
  models: string[];
}

export type BookingStage = 1 | 2 | 3 | 4;

export type BuyerQuoteDecision =
  | 'Pending Quote'
  | 'Awaiting Response'
  | 'Confirmed Deal'
  | 'Refund Requested'
  | 'Refunded';

export type UserRole = 'buyer' | 'dealer' | 'admin';

export type KycStatus = 'Pending' | 'Submitted' | 'Verified';

export type PdiStatus = 'Pending' | 'In Progress' | 'Passed';

export const PDI_CHECKLIST_ITEMS: { id: string; label: string; group: string }[] = [
  { id: 'ext-paint', label: 'Exterior paint & panel gap inspection', group: 'Exterior' },
  { id: 'glass-lights', label: 'Windshield, mirrors, headlamps & indicators', group: 'Exterior' },
  { id: 'tyres-vin', label: 'Tyre manufacture date & chassis VIN match', group: 'Compliance' },
  { id: 'odometer', label: 'Odometer under 50 km & engine bay fluid levels', group: 'Mechanical' },
  { id: 'ac-infotainment', label: 'Dual-zone AC, infotainment & camera check', group: 'Interior' },
  { id: 'safety-kit', label: 'Airbags, spare wheel, toolkit & warning triangle', group: 'Safety' },
  { id: 'docs-fastag', label: 'Form 20/21, temporary RC, FASTag & insurance', group: 'Compliance' },
  { id: 'keys-warranty', label: '2 smart keys, owner manual & warranty card', group: 'Handover' },
];

export interface PoolBooking {
  id: string;
  ownerId?: string;
  tokenReference: string;
  poolId: string;
  brand: string;
  model: string;
  variantName: string;
  colorName: string;
  wheelSize: string;
  city: CityCode;
  dealerName: string;
  imageUrl: string;
  exShowroom: number;
  poolSavings: number;
  onRoadPoolPrice: number;
  escrowPaid: number;
  stage: BookingStage;
  createdAt: string;
  buyerName: string;
  buyerPhone: string;
  paymentMethod?: string;
  razorpayPaymentId?: string;
  quoteDecision?: BuyerQuoteDecision;
  voucherSent?: boolean;
  // VIN, PDI, KYC & Delivery Tracking
  vinNumber?: string | null;
  kycStatus?: KycStatus;
  pdiStatus?: PdiStatus;
  pdiChecks?: string[];
  deliveryDate?: string | null;
  deliverySlot?: string | null;
  deliveryNotes?: string;
  // Checkout Add-ons, Warranty, Accessories & KYC/RC Vault
  selectedAddOnIds?: string[];
  warrantyId?: string;
  accessoryBundleId?: string | null;
  addOnsTotal?: number;
  kycVault?: KycVaultDocRecord[];
}

export type KycDocStatus = 'Missing' | 'Uploaded' | 'Verified' | 'Needs Update';

export interface KycVaultDocRecord {
  docId: string;
  status: KycDocStatus;
  fileName?: string;
  fileSizeKb?: number;
  updatedAt?: string;
  note?: string;
}

export type NotificationCategory =
  | 'pool'
  | 'bid'
  | 'quote'
  | 'booking'
  | 'refund'
  | 'fulfillment';

export type NotificationAudience = 'all' | 'admin' | 'dealer' | 'buyer';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  audience: NotificationAudience;
  actorRole: 'admin' | 'dealer' | 'buyer' | 'system';
  ownerId?: string | null;
  poolId?: string | null;
  bookingId?: string | null;
  isRead: boolean;
  createdAtLabel: string;
  createdAtMs: number;
}

export interface PoolWaitlistEntry {
  id: string;
  poolId: string;
  vehicleLabel: string;
  city: CityCode;
  fullName: string;
  phone: string;
  email: string;
  notifySms: boolean;
  createdAt: string;
}

export interface HandoverReview {
  id: string;
  poolId: string;
  brand: string;
  model: string;
  variant: string;
  city: CityCode;
  dealerName: string;
  buyerName: string;
  handoverDate: string;
  savingsRealized: number;
  rating: number;
  headline: string;
  comment: string;
  imageUrl: string;
  verifiedBatchCode: string;
  pdiPassedCount: number;
}
