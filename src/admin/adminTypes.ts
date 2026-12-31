export type AdminNavId =
  | 'overview'
  | 'catalog'
  | 'pools'
  | 'refunds'
  | 'dealers'
  | 'finance'
  | 'audit';

export type AdminCity =
  | 'Hyderabad'
  | 'Bengaluru'
  | 'Pune'
  | 'Mumbai'
  | 'Delhi NCR'
  | 'Chennai';

export type PoolNegotiationStatus =
  | 'Ready for Negotiation'
  | 'Quote Updated'
  | 'Deal Locked'
  | 'Forming';

export interface NegotiationPool {
  id: string;
  vehicleModel: string;
  variant: string;
  brand: string;
  category: 'SUV' | 'Compact SUV' | 'Two-Wheeler' | 'EV' | 'Sedan';
  city: AdminCity;
  bookedBuyers: number;
  targetBuyers: number;
  standardOnRoadPrice: number;
  finalNegotiatedPrice: number | null;
  assignedDealer: string | null;
  quoteValidUntil?: string | null;
  status: PoolNegotiationStatus;
  lastUpdated: string;
}

export interface CityPriceQuote {
  exShowroom: number;
  standardOnRoad: number;
  targetPoolDiscount: number;
}

export interface VehicleCatalogItem {
  id: string;
  brand: string;
  model: string;
  variant: string;
  fuel: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  category: 'SUV' | 'Compact SUV' | 'Two-Wheeler' | 'EV' | 'Sedan';
  poolTargetSize: number;
  activeInPools: boolean;
  cityPrices: Record<AdminCity, CityPriceQuote>;
}

export type RefundStatus = 'Pending Refund' | 'Refunded' | 'Active Slot' | 'Converted';

export interface BookingRefundRecord {
  bookingId: string;
  customerName: string;
  customerPhone: string;
  vehicleModel: string;
  variant: string;
  city: AdminCity;
  depositAmount: number;
  requestedAt: string;
  reason: string;
  status: RefundStatus;
}

export interface DealerPartner {
  id: string;
  dealerName: string;
  brands: string[];
  city: AdminCity;
  contactPerson: string;
  phone: string;
  activeBids: number;
  avgRebatePct: number;
  allocationCapacity: number;
  status: 'Verified Partner' | 'Onboarding';
}

export type PoolBuyerDecision =
  | 'Confirmed Deal'
  | 'Awaiting Response'
  | 'Refund Requested'
  | 'Refunded';

export interface PoolBuyerSlot {
  bookingId: string;
  poolId: string;
  customerName: string;
  customerPhone: string;
  variant: string;
  color: string;
  razorpayPaymentId: string;
  decisionStatus: PoolBuyerDecision;
  voucherSent?: boolean;
}

export type DealerBidStatus = 'Submitted' | 'Accepted' | 'Declined';

export interface DealerBid {
  id: string;
  poolId: string;
  dealerId: string;
  dealerName: string;
  city: AdminCity;
  offeredOnRoadPrice: number;
  deliverySlaDays: number;
  guaranteedVinUnits: number;
  perks: string[];
  notes: string;
  submittedAt: string;
  status: DealerBidStatus;
}

export type AuditLogCategory =
  | 'Quotes & Bids'
  | 'Bookings & Refunds'
  | 'VIN / PDI / KYC'
  | 'Comms & Bulk'
  | 'CSV Import'
  | 'Catalog';

export interface AuditLogEntry {
  id: string;
  timestampIso: string;
  timestampLabel: string;
  actorName: string;
  actorRole: 'admin' | 'dealer' | 'buyer' | 'system';
  category: AuditLogCategory;
  action: string;
  targetRef: string;
  details: string;
}

export interface BulkInquiryRecord {
  id: string;
  orgName: string;
  orgType: 'Corporate Fleet' | 'Gated Community / RWA' | 'Startup Group';
  vehicleModel: string;
  unitsNeeded: number;
  city: AdminCity;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  notes: string;
  status: 'New' | 'Contacted' | 'Pool Created';
  createdAt: string;
}

export interface ReferralInviteRecord {
  id: string;
  friendName: string;
  friendPhone: string;
  vehicleInterest: string;
  city: AdminCity;
  status: 'Invited' | 'Joined Pool' | 'Delivered';
  rewardAmount: number;
  createdAt: string;
}

export interface NegotiationMessage {
  id: string;
  poolId: string;
  senderName: string;
  senderRole: 'admin' | 'dealer' | 'buyer';
  message: string;
  counterOfferPrice?: number;
  counterPerks?: string[];
  offerStatus?: 'Pending' | 'Accepted' | 'Declined';
  createdAt: string;
}

export interface LoanPreApprovalRecord {
  id: string;
  bankName: string;
  ratePct: number;
  loanAmount: number;
  tenureMonths: number;
  estimatedEmi: number;
  applicantName: string;
  monthlyIncome: number;
  cibilBand: string;
  vehicleLabel: string;
  sanctionRef: string;
  status: 'Pre-Approved' | 'Review Required';
  createdAt: string;
}

