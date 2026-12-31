export type CityCode = 'Bengaluru' | 'Mumbai' | 'Delhi NCR' | 'Hyderabad' | 'Pune';

export type BodyCategory = 'All' | 'SUV' | 'Compact SUV' | 'EV' | 'Sedan' | 'MPV';

export type FuelCategory = 'All' | 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';

export type AppTab = 'discover' | 'detail' | 'makes' | 'bookings';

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

export interface PoolBooking {
  id: string;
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
}
