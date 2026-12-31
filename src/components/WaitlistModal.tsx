import React, { useState } from 'react';
import { BellRing, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { CarPool, CityCode, PoolWaitlistEntry } from '../types';
import { CITIES } from '../data/poolsData';

interface WaitlistModalProps {
  pool: CarPool | null;
  selectedCity: CityCode;
  existingWaitlistCount: number;
  onClose: () => void;
  onSubmitWaitlist: (payload: {
    pool: CarPool;
    city: CityCode;
    fullName: string;
    phone: string;
    email: string;
    notifySms: boolean;
  }) => PoolWaitlistEntry;
}

export const WaitlistModal: React.FC<WaitlistModalProps> = ({
  pool,
  selectedCity,
  existingWaitlistCount,
  onClose,
  onSubmitWaitlist,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState<CityCode>(selectedCity);
  const [notifySms, setNotifySms] = useState(true);
  const [submittedEntry, setSubmittedEntry] = useState<PoolWaitlistEntry | null>(null);

  if (!pool) return null;

  const isFull = pool.bookedCount >= pool.targetCount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry = onSubmitWaitlist({
      pool,
      city,
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      notifySms,
    });
    setSubmittedEntry(entry);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="waitlist-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
              <BellRing className="w-4 h-4" />
            </div>
            <div>
              <h2 id="waitlist-modal-title" className="text-sm font-extrabold text-[#0B192C]">
                {isFull ? 'Full-Pool Waitlist & Next-Batch Alert' : 'Priority Slot Drop Alert'}
              </h2>
              <p className="text-[11px] text-[#64748B]">
                {pool.brand} {pool.model} · {pool.bookedCount}/{pool.targetCount} Target Filled
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmittedEntry(null);
              onClose();
            }}
            aria-label="Close waitlist modal"
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#E2E8F0]/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {submittedEntry ? (
            <div className="text-center space-y-4 py-2">
              <div className="w-12 h-12 rounded-full bg-[#ECFDF5] text-[#059669] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-[#0B192C]">
                  You&apos;re on the Waitlist (#{existingWaitlistCount})
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  We&apos;ll notify <span className="font-bold text-[#0F172A]">{submittedEntry.fullName}</span>{' '}
                  the moment a ₹5,000 cancellation slot opens or the next{' '}
                  <span className="font-bold text-[#0F172A]">{submittedEntry.city}</span> batch launches.
                </p>
              </div>
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 text-[11px] text-[#44474C] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                Zero charge until you choose to lock a slot. Synced to Admin demand queue.
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmittedEntry(null);
                  onClose();
                }}
                className="w-full h-10 bg-[#0B192C] text-white text-xs font-bold rounded-lg hover:bg-[#162B47] cursor-pointer"
              >
                Back to Storefront
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900 leading-relaxed">
                {isFull
                  ? 'This cohort reached its target buyers and is under dealer negotiation. Join the waitlist for instant priority if a slot frees up or Batch #2 opens.'
                  : 'Get an instant alert before this batch closes or drops a bonus fleet discount slab.'}
              </div>

              <div>
                <label htmlFor="wl-name" className="block font-bold text-[#0F172A] mb-1">
                  Full Name
                </label>
                <input
                  id="wl-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rajesh Verma"
                  className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="wl-phone" className="block font-bold text-[#0F172A] mb-1">
                    Mobile Number
                  </label>
                  <input
                    id="wl-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98490 12345"
                    className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
                <div>
                  <label htmlFor="wl-city" className="block font-bold text-[#0F172A] mb-1">
                    Delivery City
                  </label>
                  <select
                    id="wl-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value as CityCode)}
                    className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-lg font-semibold text-[#0B192C]"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="wl-email" className="block font-bold text-[#0F172A] mb-1">
                  Email Address
                </label>
                <input
                  id="wl-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rajesh@example.com"
                  className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
                />
              </div>

              <label className="flex items-center gap-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifySms}
                  onChange={(e) => setNotifySms(e.target.checked)}
                  className="accent-[#059669]"
                />
                <span className="text-[11px] text-[#44474C]">
                  Send instant WhatsApp / SMS alert when a cancellation slot opens (no spam)
                </span>
              </label>

              <button
                type="submit"
                className="w-full h-11 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-bold rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <BellRing className="w-4 h-4 text-[#82F5C1]" />
                Activate Waitlist Alert (Free)
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
