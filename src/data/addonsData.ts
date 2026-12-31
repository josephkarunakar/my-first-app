import { KycVaultDocRecord } from '../types';

export interface InsuranceAddOn {
  id: string;
  label: string;
  shortDesc: string;
  price: number;
  mrp: number;
  recommended?: boolean;
}

export interface WarrantyOption {
  id: string;
  label: string;
  coverage: string;
  price: number;
}

export interface AccessoryBundle {
  id: string;
  name: string;
  badge: string;
  items: string[];
  mrp: number;
  bundlePrice: number;
}

export interface KycDocTemplate {
  id: string;
  label: string;
  group: 'Buyer KYC' | 'Vehicle & RC Vault';
  uploadedBy: 'buyer' | 'dealer';
  hint: string;
}

export const INSURANCE_ADDONS: InsuranceAddOn[] = [
  {
    id: 'zero-dep',
    label: 'Zero-Dep Bumper-to-Bumper',
    shortDesc: '100% claim payout on plastic, fiber & metal parts',
    price: 8500,
    mrp: 13200,
    recommended: true,
  },
  {
    id: 'rti',
    label: 'Return to Invoice (RTI)',
    shortDesc: 'Full ex-showroom + RTO recovery on total loss/theft',
    price: 5400,
    mrp: 8900,
    recommended: true,
  },
  {
    id: 'engine-protect',
    label: 'Engine & Gearbox Protect',
    shortDesc: 'Covers hydrostatic lock, oil leak & EV battery casing',
    price: 3800,
    mrp: 6200,
  },
  {
    id: 'rsa',
    label: '24×7 Pan-India RSA',
    shortDesc: 'Flatbed towing, puncture, jump-start & hotel assist',
    price: 1900,
    mrp: 3500,
  },
];

export const WARRANTY_OPTIONS: WarrantyOption[] = [
  { id: 'std-3y', label: 'Standard OEM (3 Yrs / Unlimited km)', coverage: 'Included', price: 0 },
  { id: 'ext-5y', label: '+2 Yrs Extended Warranty (5 Yrs total)', coverage: 'Bumper-to-bumper', price: 18500 },
  { id: 'ext-6y', label: '+3 Yrs Shield Warranty (6 Yrs total)', coverage: 'Includes consumables', price: 27900 },
];

export const ACCESSORY_BUNDLES: AccessoryBundle[] = [
  {
    id: 'essential-pack',
    name: 'Essential Protection Kit',
    badge: 'Most Popular',
    items: ['7D Custom Floor Mats', 'Mud Flaps & Door Visors', 'Ceramic Body Coat'],
    mrp: 22500,
    bundlePrice: 13900,
  },
  {
    id: 'family-comfort',
    name: 'Family Comfort Pack',
    badge: 'Best Value',
    items: ['Leatherette Seat Covers', 'Rear Sunblinds', 'Boot Organizer & Neck Pillows'],
    mrp: 34000,
    bundlePrice: 21500,
  },
  {
    id: 'tech-safety',
    name: 'Tech & Dashcam Suite',
    badge: 'Safety Pick',
    items: ['Dual-Channel 4K Dashcam', 'TPMS Sensors', 'Wireless CarPlay Dongle'],
    mrp: 26800,
    bundlePrice: 16900,
  },
  {
    id: 'ev-kit',
    name: 'EV Home & Road Kit',
    badge: 'EV Ready',
    items: ['15A Portable Charger Cable', 'Weatherproof Boot Tray', 'Type-2 Locking Bag'],
    mrp: 19500,
    bundlePrice: 11900,
  },
];

export const KYC_DOC_TEMPLATES: KycDocTemplate[] = [
  {
    id: 'pan-card',
    label: 'PAN Card Copy',
    group: 'Buyer KYC',
    uploadedBy: 'buyer',
    hint: 'Required for TCS 1% credit and RTO invoice name match',
  },
  {
    id: 'aadhaar-address',
    label: 'Aadhaar / Address Proof',
    group: 'Buyer KYC',
    uploadedBy: 'buyer',
    hint: 'Must match city registration RTO jurisdiction',
  },
  {
    id: 'driving-license',
    label: 'Valid Driving License',
    group: 'Buyer KYC',
    uploadedBy: 'buyer',
    hint: 'Optional for insurance named-driver discount',
  },
  {
    id: 'form-20-21',
    label: 'Signed Form 20 & Form 21',
    group: 'Vehicle & RC Vault',
    uploadedBy: 'dealer',
    hint: 'Dealer sales certificate & RTO registration form',
  },
  {
    id: 'tax-invoice',
    label: 'Final GST Tax Invoice',
    group: 'Vehicle & RC Vault',
    uploadedBy: 'dealer',
    hint: 'Reflects negotiated fleet rebate & ₹5,000 escrow deduction',
  },
  {
    id: 'insurance-policy',
    label: 'Zero-Dep Insurance Policy',
    group: 'Vehicle & RC Vault',
    uploadedBy: 'dealer',
    hint: 'Active cover note with selected add-ons listed',
  },
  {
    id: 'rc-fastag',
    label: 'Smart RC & Activated FASTag',
    group: 'Vehicle & RC Vault',
    uploadedBy: 'dealer',
    hint: 'Permanent registration number & linked wallet ID',
  },
];

export function computeAddOnsTotal(
  selectedAddOnIds: string[],
  warrantyId: string,
  accessoryBundleId: string | null
): number {
  const addOnsSum = selectedAddOnIds.reduce((sum, id) => {
    const match = INSURANCE_ADDONS.find((a) => a.id === id);
    return sum + (match?.price ?? 0);
  }, 0);
  const warrantySum = WARRANTY_OPTIONS.find((w) => w.id === warrantyId)?.price ?? 0;
  const bundleSum = accessoryBundleId
    ? ACCESSORY_BUNDLES.find((b) => b.id === accessoryBundleId)?.bundlePrice ?? 0
    : 0;
  return addOnsSum + warrantySum + bundleSum;
}

export function buildDefaultKycVault(bookingKycStatus?: string): KycVaultDocRecord[] {
  return KYC_DOC_TEMPLATES.map((tpl) => {
    if (bookingKycStatus === 'Verified' && tpl.group === 'Buyer KYC') {
      return {
        docId: tpl.id,
        status: 'Verified',
        fileName: `${tpl.id}-verified.pdf`,
        fileSizeKb: 280,
        updatedAt: 'Verified',
      };
    }
    if (bookingKycStatus === 'Submitted' && (tpl.id === 'pan-card' || tpl.id === 'aadhaar-address')) {
      return {
        docId: tpl.id,
        status: 'Uploaded',
        fileName: `${tpl.id}-copy.pdf`,
        fileSizeKb: 340,
        updatedAt: 'Submitted',
      };
    }
    return { docId: tpl.id, status: 'Missing' };
  });
}
