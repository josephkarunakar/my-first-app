import React, { useMemo, useState } from 'react';
import { Check, Copy, MessageSquare, Send, Smartphone, X } from 'lucide-react';
import { NegotiationPool } from '../adminTypes';
import { formatAdminINR } from '../adminData';

interface WhatsAppComposerModalProps {
  isOpen: boolean;
  onClose: () => void;
  pools: NegotiationPool[];
  onDispatch: (payload: {
    channel: 'WhatsApp' | 'SMS';
    poolId: string;
    audienceLabel: string;
    recipientCount: number;
    message: string;
  }) => void;
}

type TemplateId = 'quote_published' | 'slot_closing' | 'vin_allocated' | 'refund_settled';

const TEMPLATES: { id: TemplateId; label: string; build: (pool: NegotiationPool) => string }[] = [
  {
    id: 'quote_published',
    label: 'Final Quote Published',
    build: (pool) =>
      `Bharat AutoPool Update: Winning dealer quote for ${pool.vehicleModel} (${pool.city}) is now live at ${formatAdminINR(
        pool.finalNegotiatedPrice ?? pool.standardOnRoadPrice - 110000
      )} on-road via ${pool.assignedDealer || 'Verified OEM Partner'}. Confirm your ₹5,000 slot within 48 hrs to lock VIN priority.`,
  },
  {
    id: 'slot_closing',
    label: 'Slot Closing Reminder',
    build: (pool) =>
      `Final Call · ${pool.vehicleModel} (${pool.city}) Pool is at ${pool.bookedBuyers}/${pool.targetBuyers} buyers! Complete your commitment today to unlock full fleet-slab dealer rebates before the batch closes.`,
  },
  {
    id: 'vin_allocated',
    label: 'VIN Allocated & PDI Ready',
    build: (pool) =>
      `Good news from Bharat AutoPool! Chassis VIN allotment has begun for your ${pool.vehicleModel} cohort in ${pool.city}. Review your 8-point PDI checklist and upload pending KYC docs in the RC Vault.`,
  },
  {
    id: 'refund_settled',
    label: 'Refund Settled Confirmation',
    build: (pool) =>
      `Escrow Confirmation: Your ₹5,000 refundable booking deposit for ${pool.vehicleModel} (${pool.city}) has been reversed to your original UPI/card source. Reference logged inside Bharat AutoPool.`,
  },
];

export const WhatsAppComposerModal: React.FC<WhatsAppComposerModalProps> = ({
  isOpen,
  onClose,
  pools,
  onDispatch,
}) => {
  const [channel, setChannel] = useState<'WhatsApp' | 'SMS'>('WhatsApp');
  const [selectedPoolId, setSelectedPoolId] = useState<string>(pools[0]?.id || '');
  const [templateId, setTemplateId] = useState<TemplateId>('quote_published');
  const [customMessage, setCustomMessage] = useState<string>(() =>
    pools[0] ? TEMPLATES[0].build(pools[0]) : ''
  );
  const [copied, setCopied] = useState(false);

  const activePool = useMemo(
    () => pools.find((p) => p.id === selectedPoolId) || pools[0],
    [pools, selectedPoolId]
  );

  if (!isOpen || !activePool) return null;

  const applyTemplate = (id: TemplateId, pool: NegotiationPool) => {
    setTemplateId(id);
    const tpl = TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
    setCustomMessage(tpl.build(pool));
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(customMessage).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSend = () => {
    if (!customMessage.trim()) return;
    onDispatch({
      channel,
      poolId: activePool.id,
      audienceLabel: `${activePool.vehicleModel} · ${activePool.city}`,
      recipientCount: activePool.bookedBuyers,
      message: customMessage.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/55 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-composer-title"
    >
      <div className="w-full max-w-2xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden my-8">
        <div className="bg-[#0B192C] text-white px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#059669]/25 border border-[#10B981]/40 flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-[#82F5C1]" />
            </div>
            <div>
              <h2 id="wa-composer-title" className="text-base font-extrabold">
                WhatsApp &amp; SMS Broadcast Composer
              </h2>
              <p className="text-[11px] text-slate-300">
                Notify city cohorts with templated alerts — logged automatically in Audit Log &amp; Notifications.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification composer"
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1.5">Channel</label>
              <div className="grid grid-cols-2 gap-2">
                {(['WhatsApp', 'SMS'] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannel(ch)}
                    className={`h-9 rounded-lg text-xs font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      channel === ch
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'bg-[#F8FAFC] text-[#44474C] border-[#E2E8F0]'
                    }`}
                  >
                    {ch === 'WhatsApp' ? (
                      <MessageSquare className="w-3.5 h-3.5" />
                    ) : (
                      <Smartphone className="w-3.5 h-3.5" />
                    )}
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                Target Pool Cohort ({activePool.bookedBuyers} buyers)
              </label>
              <select
                value={activePool.id}
                onChange={(e) => {
                  const next = pools.find((p) => p.id === e.target.value);
                  setSelectedPoolId(e.target.value);
                  if (next) applyTemplate(templateId, next);
                }}
                className="w-full h-9 px-3 text-xs font-semibold bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
              >
                {pools.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.vehicleModel} · {p.city} ({p.bookedBuyers} buyers)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-[#0F172A] mb-1.5">Quick Template</div>
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl.id, activePool)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    templateId === tpl.id
                      ? 'bg-[#0B192C] text-white border-[#0B192C]'
                      : 'bg-[#F8FAFC] text-[#44474C] border-[#E2E8F0] hover:border-[#0B192C]/40'
                  }`}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-7">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-[#0F172A]">Message Body</label>
                <span className="text-[11px] text-[#64748B] tabular-nums">
                  {customMessage.length} chars
                </span>
              </div>
              <textarea
                rows={5}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="w-full p-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:bg-white focus:border-[#0B192C] leading-relaxed"
              />
            </div>

            <div className="md:col-span-5">
              <div className="text-xs font-bold text-[#0F172A] mb-1">Live Device Preview</div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#ECFDF5]/60 p-3.5 space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#059669]">
                  {channel} · Bharat AutoPool Verified
                </div>
                <p className="text-xs text-[#0F172A] leading-relaxed whitespace-pre-wrap">
                  {customMessage || 'Type your announcement...'}
                </p>
                <div className="text-[10px] text-[#64748B] text-right pt-1">
                  To: {activePool.bookedBuyers} buyers · Just now
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={handleCopy}
              className="h-9 px-3.5 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-xs font-bold text-[#0B192C] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied Text' : 'Copy Message'}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 rounded-lg text-xs font-semibold text-[#44474C] border border-[#E2E8F0] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSend}
                className="h-9 px-4 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Dispatch {channel} Broadcast
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
