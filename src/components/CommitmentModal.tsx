import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  CreditCard,
  Landmark,
  Loader2,
  PackagePlus,
  Printer,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { CarPool, CityCode, PoolBooking } from '../types';
import { DEALERSHIP_HUBS, formatINR } from '../data/poolsData';
import {
  ACCESSORY_BUNDLES,
  INSURANCE_ADDONS,
  WARRANTY_OPTIONS,
  computeAddOnsTotal,
} from '../data/addonsData';
import { PrintableReceiptData } from './ReceiptVoucherModal';

type PaymentTab = 'UPI' | 'Card' | 'NetBanking';

interface CommitmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  pool: CarPool;
  variantName: string;
  colorName: string;
  wheelSize: string;
  exShowroom: number;
  poolSavings: number;
  onRoadPoolPrice: number;
  selectedCity: CityCode;
  onConfirmCommitment: (details: {
    buyerName: string;
    buyerPhone: string;
    dealerName: string;
    paymentMethod: string;
    razorpayPaymentId: string;
    selectedAddOnIds: string[];
    warrantyId: string;
    accessoryBundleId: string | null;
    addOnsTotal: number;
  }) => PoolBooking;
  onOpenReceipt: (data: PrintableReceiptData) => void;
  onGoToBookings: () => void;
}

export const CommitmentModal: React.FC<CommitmentModalProps> = ({
  isOpen,
  onClose,
  pool,
  variantName,
  colorName,
  wheelSize,
  poolSavings,
  onRoadPoolPrice,
  selectedCity,
  onConfirmCommitment,
  onOpenReceipt,
  onGoToBookings,
}) => {
  const cityDealers = useMemo(() => {
    const matched = DEALERSHIP_HUBS.filter((d) => d.city === selectedCity);
    return matched.length > 0 ? matched : DEALERSHIP_HUBS;
  }, [selectedCity]);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [buyerName, setBuyerName] = useState('Arjun Mehta');
  const [buyerPhone, setBuyerPhone] = useState('+91 98450 22914');
  const [dealerName, setDealerName] = useState(
    pool.assignedDealerName || cityDealers[0]?.name || DEALERSHIP_HUBS[0].name
  );

  // Payment fields
  const [paymentTab, setPaymentTab] = useState<PaymentTab>('UPI');
  const [upiId, setUpiId] = useState('arjun.mehta@okicici');
  const [cardLast4, setCardLast4] = useState('4242 8891 3310 5182');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<PoolBooking | null>(null);

  // Optional Insurance Add-ons, Warranty & Accessory Bundle
  const [showExtras, setShowExtras] = useState(false);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>(['zero-dep']);
  const [warrantyId, setWarrantyId] = useState<string>('std-3y');
  const [accessoryBundleId, setAccessoryBundleId] = useState<string | null>(null);

  const addOnsTotal = useMemo(
    () => computeAddOnsTotal(selectedAddOnIds, warrantyId, accessoryBundleId),
    [selectedAddOnIds, warrantyId, accessoryBundleId]
  );

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setErrorMsg('');
      setIsProcessing(false);
      setConfirmedBooking(null);
      setShowExtras(false);
      setDealerName(
        pool.assignedDealerName || cityDealers[0]?.name || DEALERSHIP_HUBS[0].name
      );
    }
  }, [isOpen, pool.assignedDealerName, cityDealers]);

  if (!isOpen) return null;

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || buyerPhone.trim().length < 8) {
      setErrorMsg('Please enter your full name and a valid mobile number.');
      return;
    }
    setErrorMsg('');
    setStep(2);
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentTab === 'UPI' && !upiId.includes('@')) {
      setErrorMsg('Please enter a valid UPI ID (e.g., name@okicici).');
      return;
    }
    if (paymentTab === 'Card' && cardLast4.replace(/\s+/g, '').length < 12) {
      setErrorMsg('Please enter a valid card number.');
      return;
    }

    setErrorMsg('');
    setIsProcessing(true);

    const paymentMethodLabel =
      paymentTab === 'UPI'
        ? `UPI (${upiId.trim()})`
        : paymentTab === 'Card'
        ? `Card (•••• ${cardLast4.replace(/\s+/g, '').slice(-4)})`
        : `NetBanking (${bankName})`;
    const razorpayPaymentId = `pay_${Math.random().toString(36).slice(2, 8).toUpperCase()}${Math.floor(
      1000 + Math.random() * 8999
    )}`;

    window.setTimeout(() => {
      const booking = onConfirmCommitment({
        buyerName: buyerName.trim(),
        buyerPhone: buyerPhone.trim(),
        dealerName,
        paymentMethod: paymentMethodLabel,
        razorpayPaymentId,
        selectedAddOnIds,
        warrantyId,
        accessoryBundleId,
        addOnsTotal,
      });
      setConfirmedBooking(booking);
      setIsProcessing(false);
      setStep(3);
    }, 650);
  };

  const effectiveOnRoad = pool.publishedDealerQuote ?? onRoadPoolPrice;
  const effectiveSavings =
    pool.publishedDealerQuote && pool.standardOnRoadRef
      ? Math.max(0, pool.standardOnRoadRef - pool.publishedDealerQuote)
      : poolSavings;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B192C]/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="commit-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#E2E8F0] shadow-[0_12px_32px_-4px_rgba(11,25,44,0.2)] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div>
            <h2 id="commit-modal-title" className="text-base font-extrabold text-[#0B192C]">
              {step === 1
                ? 'Step 1 of 2 · Buyer & Hub Details'
                : step === 2
                ? 'Step 2 of 2 · Razorpay Escrow Checkout'
                : 'Slot Escrow Confirmed'}
            </h2>
            <p className="text-xs text-[#64748B]">
              {pool.brand} {pool.model} · {variantName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close commitment sheet"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#E2E8F0]/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-colors ${
                  step >= s ? 'bg-[#059669]' : 'bg-[#E2E8F0]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: Buyer Details */}
        {step === 1 && (
          <form onSubmit={handleStep1Next} className="p-6 space-y-4 overflow-y-auto">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 space-y-2 text-xs tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Configuration</span>
                <span className="font-semibold text-[#0F172A]">
                  {colorName} · {wheelSize}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">
                  {pool.publishedDealerQuote ? 'Published Dealer Quote' : `Pool On-Road (${selectedCity})`}
                </span>
                <span className="font-bold text-[#0B192C]">{formatINR(effectiveOnRoad)}</span>
              </div>
              {addOnsTotal > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Insurance / Warranty / Accessories (at VIN)</span>
                  <span className="font-bold text-[#0B192C]">+{formatINR(addOnsTotal)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-[#059669] font-semibold">Locked Fleet Savings</span>
                <span className="font-extrabold text-[#059669]">{formatINR(effectiveSavings)}</span>
              </div>
            </div>

            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="buyer-name"
                  className="block text-xs font-semibold text-[#44474C] mb-1.5"
                >
                  Allottee Full Name (as per PAN / RC)
                </label>
                <input
                  id="buyer-name"
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="buyer-phone"
                  className="block text-xs font-semibold text-[#44474C] mb-1.5"
                >
                  Mobile Number for UPI / VIN Updates
                </label>
                <input
                  id="buyer-phone"
                  type="tel"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C] tabular-nums"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="dealer-hub"
                  className="block text-xs font-semibold text-[#44474C] mb-1.5"
                >
                  Preferred {selectedCity} Delivery Hub
                </label>
                <select
                  id="dealer-hub"
                  value={dealerName}
                  onChange={(e) => setDealerName(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm font-medium bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C] cursor-pointer"
                >
                  {pool.assignedDealerName && (
                    <option value={pool.assignedDealerName}>
                      {pool.assignedDealerName} (Winning Quote Hub)
                    </option>
                  )}
                  {cityDealers
                    .filter((d) => d.name !== pool.assignedDealerName)
                    .map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.zone})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* Compact Collapsible Add-Ons, Warranty & Accessory Bundle Picker */}
            <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowExtras((prev) => !prev)}
                className="w-full px-3.5 py-2.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] flex items-center justify-between gap-2 text-xs font-bold text-[#0B192C] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <PackagePlus className="w-4 h-4 text-[#059669]" />
                  Optional: Insurance Add-Ons, Warranty &amp; Accessories
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#059669] tabular-nums">
                  {addOnsTotal > 0 ? `+${formatINR(addOnsTotal)}` : 'None'}
                  {showExtras ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>

              {showExtras && (
                <div className="p-3.5 space-y-4 bg-white border-t border-[#E2E8F0] text-xs">
                  {/* Insurance Add-ons */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold text-[#44474C]">
                      Insurance Riders (payable post-VIN at fleet rate)
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {INSURANCE_ADDONS.map((addon) => {
                        const checked = selectedAddOnIds.includes(addon.id);
                        return (
                          <label
                            key={addon.id}
                            className={`flex items-start justify-between gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                              checked
                                ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                                : 'bg-[#F8FAFC] border-[#E2E8F0]'
                            }`}
                          >
                            <span className="flex items-start gap-2">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleAddOn(addon.id)}
                                className="mt-0.5 accent-[#059669]"
                              />
                              <span>
                                <span className="font-bold text-[#0B192C] block">{addon.label}</span>
                                <span className="text-[10px] text-[#64748B]">{addon.shortDesc}</span>
                              </span>
                            </span>
                            <span className="text-right tabular-nums shrink-0">
                              <span className="font-extrabold text-[#0B192C] block">
                                {formatINR(addon.price)}
                              </span>
                              <span className="text-[10px] text-[#64748B] line-through">
                                {formatINR(addon.mrp)}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Extended Warranty */}
                  <div>
                    <label htmlFor="warranty-select" className="block text-[11px] font-bold text-[#44474C] mb-1">
                      Extended Warranty
                    </label>
                    <select
                      id="warranty-select"
                      value={warrantyId}
                      onChange={(e) => setWarrantyId(e.target.value)}
                      className="w-full h-9 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs font-semibold text-[#0B192C]"
                    >
                      {WARRANTY_OPTIONS.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.label} {w.price > 0 ? `(+${formatINR(w.price)})` : '(₹0)'}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Pre-Delivery Accessory Bundle */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold text-[#44474C]">
                      Pre-Delivery Accessory Bundle
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {ACCESSORY_BUNDLES.map((bundle) => {
                        const active = accessoryBundleId === bundle.id;
                        return (
                          <button
                            key={bundle.id}
                            type="button"
                            onClick={() =>
                              setAccessoryBundleId(active ? null : bundle.id)
                            }
                            className={`text-left p-2.5 rounded-lg border cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#0B192C] border-[#0B192C] text-white'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0B192C] hover:border-[#0B192C]/40'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-[11px]">{bundle.name}</span>
                            </div>
                            <div className={`text-[10px] mt-0.5 ${active ? 'text-slate-300' : 'text-[#64748B]'}`}>
                              {bundle.items.join(' · ')}
                            </div>
                            <div className="mt-1.5 flex items-center gap-1.5 tabular-nums text-[11px]">
                              <span className={`font-extrabold ${active ? 'text-[#82F5C1]' : 'text-[#059669]'}`}>
                                {formatINR(bundle.bundlePrice)}
                              </span>
                              <span className={`line-through text-[10px] ${active ? 'text-slate-400' : 'text-[#64748B]'}`}>
                                {formatINR(bundle.mrp)}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {errorMsg && <p className="text-xs font-semibold text-[#BA1A1A]">{errorMsg}</p>}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-11 text-xs font-bold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-[2] h-11 text-xs font-bold text-white bg-[#0B192C] rounded-lg hover:bg-[#162B47] cursor-pointer tabular-nums"
              >
                Continue to {formatINR(pool.escrowTokenAmount)} Checkout
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: Payment Method */}
        {step === 2 && (
          <form onSubmit={handleProcessPayment} className="p-6 space-y-5">
            <div className="flex items-center justify-between bg-[#0B192C] text-white rounded-xl px-4 py-3.5 tabular-nums">
              <div>
                <div className="text-[11px] text-slate-300">Refundable Slot Escrow Payable</div>
                <div className="text-xl font-extrabold">{formatINR(pool.escrowTokenAmount)}</div>
              </div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#82F5C1]">
                <ShieldCheck className="w-4 h-4" />
                Escrow Secured
              </div>
            </div>

            {/* Method Selector */}
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'UPI', label: 'UPI', icon: Smartphone },
                  { id: 'Card', label: 'Card', icon: CreditCard },
                  { id: 'NetBanking', label: 'NetBanking', icon: Landmark },
                ] as { id: PaymentTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
              ).map((m) => {
                const Icon = m.icon;
                const active = paymentTab === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentTab(m.id)}
                    className={`h-12 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-xs font-bold cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#44474C] hover:border-[#0B192C]/30'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {paymentTab === 'UPI' && (
              <div>
                <label htmlFor="upi-id" className="block text-xs font-semibold text-[#44474C] mb-1.5">
                  UPI ID (GPay, PhonePe, Paytm, BHIM)
                </label>
                <input
                  id="upi-id"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okicici"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                  required
                />
              </div>
            )}

            {paymentTab === 'Card' && (
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label htmlFor="card-num" className="block text-xs font-semibold text-[#44474C] mb-1.5">
                    Card Number
                  </label>
                  <input
                    id="card-num"
                    type="text"
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm tabular-nums bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="card-exp" className="block text-xs font-semibold text-[#44474C] mb-1.5">
                    Expiry
                  </label>
                  <input
                    id="card-exp"
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full h-11 px-3 text-sm tabular-nums bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                    required
                  />
                </div>
              </div>
            )}

            {paymentTab === 'NetBanking' && (
              <div>
                <label htmlFor="bank-sel" className="block text-xs font-semibold text-[#44474C] mb-1.5">
                  Select Bank
                </label>
                <select
                  id="bank-sel"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm font-semibold bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                >
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>State Bank of India</option>
                  <option>Axis Bank</option>
                  <option>Kotak Mahindra Bank</option>
                </select>
              </div>
            )}

            {errorMsg && <p className="text-xs font-semibold text-[#BA1A1A]">{errorMsg}</p>}

            <p className="text-[11px] text-[#64748B] leading-relaxed">
              Demo checkout simulates Razorpay escrow authorization. Your ₹5,000 slot immediately
              syncs with the Admin Negotiation Manager and Dealer Tenders.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={isProcessing}
                className="flex-1 h-11 text-xs font-bold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] cursor-pointer disabled:opacity-50"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="flex-[2] h-11 text-xs font-bold text-white bg-[#059669] hover:bg-[#047857] rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 tabular-nums"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying Escrow Payment...
                  </>
                ) : (
                  `Pay ${formatINR(pool.escrowTokenAmount)} & Lock Slot`
                )}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Instant Confirmation */}
        {step === 3 && confirmedBooking && (
          <div className="p-6 space-y-5 text-center">
            <div className="w-12 h-12 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center mx-auto text-[#059669]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#0B192C]">
                Escrow Slot Confirmed!
              </h3>
              <p className="text-xs text-[#64748B] mt-1">
                {confirmedBooking.brand} {confirmedBooking.model} ({confirmedBooking.city}) is now
                synced to your My Bookings pass &amp; Admin Portal.
              </p>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 text-xs space-y-2 text-left tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Booking Reference</span>
                <span className="font-mono-tabular font-extrabold text-[#0B192C]">
                  {confirmedBooking.tokenReference}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Razorpay Payment ID</span>
                <span className="font-mono-tabular font-semibold text-[#0F172A]">
                  {confirmedBooking.razorpayPaymentId}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Escrow Held Today</span>
                <span className="font-extrabold text-[#059669]">
                  {formatINR(confirmedBooking.escrowPaid)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  onOpenReceipt({
                    type: 'escrow-receipt',
                    bookingId: confirmedBooking.tokenReference,
                    customerName: confirmedBooking.buyerName,
                    customerPhone: confirmedBooking.buyerPhone,
                    vehicleTitle: `${confirmedBooking.brand} ${confirmedBooking.model}`,
                    variant: confirmedBooking.variantName,
                    color: confirmedBooking.colorName,
                    city: confirmedBooking.city,
                    dealerName: confirmedBooking.dealerName,
                    paymentId: confirmedBooking.razorpayPaymentId || 'pay_EscrowVerified',
                    paymentMethod: confirmedBooking.paymentMethod,
                    escrowPaid: confirmedBooking.escrowPaid,
                    standardOnRoad: pool.standardOnRoadRef,
                    negotiatedOnRoad: confirmedBooking.onRoadPoolPrice,
                    savings: confirmedBooking.poolSavings,
                    issuedDate: confirmedBooking.createdAt,
                  })
                }
                className="w-full sm:flex-1 h-11 bg-white text-[#0B192C] border border-[#0B192C] text-xs font-bold rounded-lg hover:bg-[#F8FAFC] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print Escrow Receipt
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToBookings();
                }}
                className="w-full sm:flex-1 h-11 bg-[#0B192C] text-white text-xs font-bold rounded-lg hover:bg-[#162B47] cursor-pointer"
              >
                Go to My Bookings
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
