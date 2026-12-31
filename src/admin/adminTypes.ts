export type AdminNavId =
  | 'overview'
  | 'catalog'
  | 'pools'
  | 'refunds'
  | 'dealers';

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

