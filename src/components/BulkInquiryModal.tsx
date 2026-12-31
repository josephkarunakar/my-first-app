import React, { useState } from 'react';
import { Building2, CheckCircle2, Send, X } from 'lucide-react';
import { AdminCity, BulkInquiryRecord } from '../admin/adminTypes';
import { ADMIN_CITIES } from '../admin/adminData';
import { CarPool } from '../types';

interface BulkInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  pools: CarPool[];
  selectedCity: string;
  onSubmitInquiry: (payload: {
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
}

export const BulkInquiryModal: React.FC<BulkInquiryModalProps> = ({
  isOpen,
  onClose,
  pools,
  selectedCity,
  onSubmitInquiry,
}) => {
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState<BulkInquiryRecord['orgType']>('Gated Community / RWA');
  const [vehicleModel, setVehicleModel] = useState(
    pools[0] ? `${pools[0].brand} ${pools[0].model}` : 'Hyundai Creta'
  );
  const [unitsNeeded, setUnitsNeeded] = useState(12);
  const [city, setCity] = useState<AdminCity>(
    (ADMIN_CITIES.includes(selectedCity as AdminCity) ? selectedCity : 'Hyderabad') as AdminCity
  );
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState<BulkInquiryRecord | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setSubmitted(null);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !contactName.trim() || !contactPhone.trim()) return;
    const rec = onSubmitInquiry({
      orgName: orgName.trim(),
      orgType,
      vehicleModel,
      unitsNeeded: Math.max(5, unitsNeeded),
      city,
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      contactEmail: contactEmail.trim() || 'contact@organization.in',
      notes: notes.trim(),
    });
    setSubmitted(rec);
    setOrgName('');
    setContactName('');
    setContactPhone('');
    setContactEmail('');
    setNotes('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/55 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-inquiry-title"
    >
      <div className="w-full max-w-xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden my-8">
        <div className="bg-[#0B192C] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 id="bulk-inquiry-title" className="text-lg font-extrabold tracking-tight">
                Corporate &amp; Gated-Community Bulk Inquiry
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Request a private institutional cohort for 5–50+ vehicles with dedicated OEM fleet pricing.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bulk inquiry modal"
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0B192C]">
                  Bulk Cohort Request Logged
                </h3>
                <p className="text-xs text-[#64748B] mt-1 max-w-sm mx-auto">
                  Reference <span className="font-mono-tabular font-bold text-[#0B192C]">{submitted.id.toUpperCase()}</span>{' '}
                  for <strong>{submitted.unitsNeeded} units</strong> of {submitted.vehicleModel} ({submitted.city}) has
                  been routed directly to the Admin Operations queue.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="h-10 px-6 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">
                    Organization / Society Name
                  </label>
                  <input
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="e.g. My Home Bhooja RWA"
                    className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">Group Type</label>
                  <select
                    value={orgType}
                    onChange={(e) => setOrgType(e.target.value as BulkInquiryRecord['orgType'])}
                    className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                  >
                    <option value="Gated Community / RWA">Gated Community / RWA</option>
                    <option value="Corporate Fleet">Corporate Fleet</option>
                    <option value="Startup Group">Startup Group</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">
                    Primary Model
                  </label>
                  <select
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                  >
                    {pools.map((p) => (
                      <option key={p.id} value={`${p.brand} ${p.model}`}>
                        {p.brand} {p.model}
                      </option>
                    ))}
                    <option value="Mixed Multi-Model Cohort">Mixed Multi-Model</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">
                    Est. Units (min 5)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={200}
                    required
                    value={unitsNeeded}
                    onChange={(e) => setUnitsNeeded(Number(e.target.value))}
                    className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg tabular-nums focus:outline-none focus:bg-white focus:border-[#0B192C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">City</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value as AdminCity)}
                    className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                  >
                    {ADMIN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">
                    Coordinator Name
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full name"
                    className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 98xxx xxxxx"
                    className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">Work Email</label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="name@org.in"
                    className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  Delivery Timeline &amp; Fleet Requirements (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred delivery window, corporate leasing, charging setup for EVs..."
                  className="w-full p-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="h-10 px-4 text-xs font-semibold text-[#44474C] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 text-xs font-bold text-white bg-[#059669] hover:bg-[#047857] rounded-lg inline-flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Bulk Request
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
