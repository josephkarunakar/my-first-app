import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FolderLock,
  KeyRound,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  KycStatus,
  PDI_CHECKLIST_ITEMS,
  PdiStatus,
  PoolBooking,
} from '../types';
import { BookingFulfillmentPatch } from '../store/AutoPoolContext';

interface FulfillmentTrackerModalProps {
  booking: PoolBooking | null;
  actorRole: 'admin' | 'dealer' | 'buyer';
  onClose: () => void;
  onSave: (bookingId: string, patch: BookingFulfillmentPatch) => void;
  onOpenKycVault?: (booking: PoolBooking) => void;
}

const DELIVERY_SLOTS = [
  '10:00 AM - 12:00 PM',
  '11:00 AM - 01:00 PM',
  '02:00 PM - 04:00 PM',
  '04:30 PM - 06:30 PM',
];

export const FulfillmentTrackerModal: React.FC<FulfillmentTrackerModalProps> = ({
  booking,
  actorRole,
  onClose,
  onSave,
  onOpenKycVault,
}) => {
  const [vinNumber, setVinNumber] = useState('');
  const [kycStatus, setKycStatus] = useState<KycStatus>('Pending');
  const [pdiChecks, setPdiChecks] = useState<string[]>([]);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0]);
  const [deliveryNotes, setDeliveryNotes] = useState('');

  useEffect(() => {
    if (booking) {
      setVinNumber(booking.vinNumber || '');
      setKycStatus(booking.kycStatus || 'Pending');
      setPdiChecks(booking.pdiChecks || []);
      setDeliveryDate(booking.deliveryDate || '');
      setDeliverySlot(booking.deliverySlot || DELIVERY_SLOTS[0]);
      setDeliveryNotes(booking.deliveryNotes || '');
    }
  }, [booking]);

  if (!booking) return null;

  const canEditDealerFields = actorRole === 'admin' || actorRole === 'dealer';
  const pdiPct = Math.round((pdiChecks.length / PDI_CHECKLIST_ITEMS.length) * 100);
  const derivedPdiStatus: PdiStatus =
    pdiChecks.length >= PDI_CHECKLIST_ITEMS.length
      ? 'Passed'
      : pdiChecks.length > 0
      ? 'In Progress'
      : 'Pending';

  const toggleCheck = (id: string) => {
    if (!canEditDealerFields) return;
    setPdiChecks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(booking.id, {
      vinNumber: canEditDealerFields ? vinNumber.trim().toUpperCase() || null : booking.vinNumber,
      kycStatus,
      pdiChecks,
      pdiStatus: derivedPdiStatus,
      deliveryDate: deliveryDate || null,
      deliverySlot: deliveryDate ? deliverySlot : null,
      deliveryNotes: deliveryNotes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fulfillment-modal-title"
    >
      <div className="w-full max-w-2xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0B192C] text-white flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <h2 id="fulfillment-modal-title" className="text-base font-extrabold text-[#0B192C]">
                VIN Allocation, PDI &amp; Delivery Tracker
              </h2>
              <p className="text-xs text-[#64748B]">
                {booking.tokenReference} · {booking.brand} {booking.model} ({booking.city})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onOpenKycVault && (
              <button
                type="button"
                onClick={() => onOpenKycVault(booking)}
                className="h-8 px-2.5 rounded-lg border border-[#E2E8F0] bg-white hover:border-[#0B192C] text-[#0B192C] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <FolderLock className="w-3.5 h-3.5 text-[#059669]" />
                KYC Vault
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close fulfillment tracker"
              className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#E2E8F0]/60 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-6 overflow-y-auto">
          {/* Status Summary Bar */}
          <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3">
              <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5" /> Chassis VIN
              </div>
              <div className="font-mono-tabular font-extrabold text-[#0B192C] mt-1 truncate">
                {vinNumber || 'Pending Allotment'}
              </div>
            </div>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3">
              <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1">
                <FileCheck2 className="w-3.5 h-3.5" /> KYC Docs
              </div>
              <div
                className={`font-extrabold mt-1 ${
                  kycStatus === 'Verified'
                    ? 'text-[#059669]'
                    : kycStatus === 'Submitted'
                    ? 'text-amber-700'
                    : 'text-[#64748B]'
                }`}
              >
                {kycStatus}
              </div>
            </div>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3">
              <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1">
                <ClipboardCheck className="w-3.5 h-3.5" /> PDI Progress
              </div>
              <div
                className={`font-extrabold mt-1 ${
                  derivedPdiStatus === 'Passed' ? 'text-[#059669]' : 'text-[#0B192C]'
                }`}
              >
                {pdiChecks.length}/8 ({pdiPct}%)
              </div>
            </div>
          </div>

          {/* VIN & KYC Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="vin-input"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Assigned Chassis VIN Number
              </label>
              <input
                id="vin-input"
                type="text"
                readOnly={!canEditDealerFields}
                value={vinNumber}
                onChange={(e) => setVinNumber(e.target.value)}
                placeholder="e.g. MAT624189P8L14209"
                className={`w-full h-10 px-3 text-xs font-mono-tabular font-bold border border-[#E2E8F0] rounded-lg uppercase ${
                  canEditDealerFields
                    ? 'bg-white text-[#0B192C] focus:outline-none focus:border-[#0B192C]'
                    : 'bg-[#F1F5F9] text-[#64748B] cursor-default'
                }`}
              />
              {!canEditDealerFields && (
                <p className="text-[10px] text-[#64748B] mt-1">
                  Assigned by partner dealership / Admin once quote is locked.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="kyc-select"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                KYC &amp; Registration Docs Status
              </label>
              <select
                id="kyc-select"
                value={kycStatus}
                onChange={(e) => setKycStatus(e.target.value as KycStatus)}
                className="w-full h-10 px-3 text-xs font-bold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                <option value="Pending">Pending Upload</option>
                <option value="Submitted">Submitted (PAN + Aadhaar + Address)</option>
                {canEditDealerFields && <option value="Verified">Verified for RTO</option>}
              </select>
            </div>
          </div>

          {/* 8-Point Pre-Delivery Inspection (PDI) Checklist */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0B192C]">
                8-Point Pre-Delivery Inspection (PDI) Checklist
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                  derivedPdiStatus === 'Passed'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : derivedPdiStatus === 'In Progress'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {derivedPdiStatus}
              </span>
            </div>

            <div className="h-2 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#059669] rounded-full transition-all"
                style={{ width: `${pdiPct}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {PDI_CHECKLIST_ITEMS.map((item) => {
                const checked = pdiChecks.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs transition-colors ${
                      checked
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#44474C]'
                    } ${canEditDealerFields ? 'cursor-pointer' : 'cursor-default opacity-90'}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!canEditDealerFields}
                      onChange={() => toggleCheck(item.id)}
                      className="mt-0.5 accent-[#059669]"
                    />
                    <span className="leading-snug">
                      <span className="font-semibold block">{item.label}</span>
                      <span className="text-[10px] opacity-75">{item.group}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Delivery Scheduler */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E8F0]">
            <div>
              <label
                htmlFor="delivery-date-input"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Preferred Handover Date
              </label>
              <div className="relative flex items-center">
                <Calendar className="w-4 h-4 text-[#64748B] absolute left-3 pointer-events-none" />
                <input
                  id="delivery-date-input"
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 text-xs font-bold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="delivery-slot-select"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Delivery Time Slot
              </label>
              <select
                id="delivery-slot-select"
                value={deliverySlot}
                onChange={(e) => setDeliverySlot(e.target.value)}
                className="w-full h-10 px-3 text-xs font-semibold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg"
              >
                {DELIVERY_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="delivery-notes-input"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Handover &amp; Inspection Notes
              </label>
              <textarea
                id="delivery-notes-input"
                rows={2}
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="Accessories requested, preferred insurance nominee, or PDI remarks..."
                className="w-full px-3 py-2 text-xs text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
            <span className="text-[11px] text-[#64748B] inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
              Updates sync live to notifications &amp; all portals
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 h-10 text-xs font-bold text-[#0B192C] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 h-10 text-xs font-bold text-white bg-[#059669] hover:bg-[#047857] rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Save Tracking Update
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
