import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Gavel,
  IndianRupee,
  MessageSquare,
  Send,
  ShieldCheck,
  Store,
  X,
  XCircle,
} from 'lucide-react';
import { NegotiationMessage } from '../admin/adminTypes';
import { formatAdminINR } from '../admin/adminData';

interface NegotiationChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  poolId: string;
  poolTitle: string;
  standardOnRoadPrice: number;
  currentQuotePrice?: number | null;
  actorRole: 'admin' | 'dealer' | 'buyer';
  actorName: string;
  messages: NegotiationMessage[];
  onSendMessage: (payload: {
    poolId: string;
    senderName: string;
    senderRole: 'admin' | 'dealer' | 'buyer';
    message: string;
    counterOfferPrice?: number;
    counterPerks?: string[];
  }) => void;
  onRespondOffer: (messageId: string, status: 'Accepted' | 'Declined') => void;
}

const QUICK_PERKS = ['Zero-Dep Insurance', 'Free Floor Mats', 'Extended Warranty', 'Zero Handling'];

export const NegotiationChatModal: React.FC<NegotiationChatModalProps> = ({
  isOpen,
  onClose,
  poolId,
  poolTitle,
  standardOnRoadPrice,
  currentQuotePrice,
  actorRole,
  actorName,
  messages,
  onSendMessage,
  onRespondOffer,
}) => {
  const [text, setText] = useState('');
  const [includeOffer, setIncludeOffer] = useState(false);
  const [offerPrice, setOfferPrice] = useState<number>(
    currentQuotePrice
      ? Math.max(50000, currentQuotePrice - 15000)
      : Math.max(50000, standardOnRoadPrice - 125000)
  );
  const [offerPerks, setOfferPerks] = useState<string[]>(['Zero Handling']);

  const thread = useMemo(
    () => messages.filter((m) => m.poolId === poolId),
    [messages, poolId]
  );

  if (!isOpen) return null;

  const togglePerk = (perk: string) => {
    setOfferPerks((prev) =>
      prev.includes(perk) ? prev.filter((p) => p !== perk) : [...prev, perk]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !includeOffer) return;
    onSendMessage({
      poolId,
      senderName: actorName,
      senderRole: actorRole,
      message:
        text.trim() ||
        `Proposed counter-offer at ${formatAdminINR(offerPrice)} on-road for ${poolTitle}.`,
      counterOfferPrice: includeOffer ? offerPrice : undefined,
      counterPerks: includeOffer ? offerPerks : undefined,
    });
    setText('');
    setIncludeOffer(false);
  };

  const roleMeta = (role: NegotiationMessage['senderRole']) => {
    if (role === 'admin') {
      return {
        label: 'Admin Desk',
        badge: 'bg-[#0B192C] text-white',
        bubble: 'bg-[#F8FAFC] border-[#CBD5E1]',
        icon: <ShieldCheck className="w-3.5 h-3.5 text-[#82F5C1]" />,
      };
    }
    if (role === 'dealer') {
      return {
        label: 'Dealer Partner',
        badge: 'bg-amber-500 text-white',
        bubble: 'bg-amber-50/70 border-amber-200',
        icon: <Gavel className="w-3.5 h-3.5 text-amber-200" />,
      };
    }
    return {
      label: 'Buyer Cohort',
      badge: 'bg-[#059669] text-white',
      bubble: 'bg-[#ECFDF5] border-[#A7F3D0]',
      icon: <Store className="w-3.5 h-3.5 text-emerald-200" />,
    };
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="negotiation-chat-title"
    >
      <div className="w-full max-w-2xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="bg-[#0B192C] text-white px-6 py-4 flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#059669]/25 border border-[#10B981]/40 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4 text-[#82F5C1]" />
            </div>
            <div className="min-w-0">
              <h2 id="negotiation-chat-title" className="text-base font-extrabold truncate">
                Negotiation Thread · {poolTitle}
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5 tabular-nums">
                Market On-Road: {formatAdminINR(standardOnRoadPrice)}
                {currentQuotePrice ? ` · Current Quote: ${formatAdminINR(currentQuotePrice)}` : ''} · Posting as{' '}
                <strong className="text-white">{actorName}</strong> ({actorRole})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close negotiation chat"
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F8FAFC]/60">
          {thread.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#64748B]">
              No negotiation messages yet for this pool. Post a question or submit a formal counter-offer below.
            </div>
          ) : (
            thread.map((msg) => {
              const meta = roleMeta(msg.senderRole);
              const isSelf = msg.senderRole === actorRole;
              const canRespond =
                msg.counterOfferPrice && msg.offerStatus === 'Pending' && !isSelf;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 mb-1 px-1">
                    <span className="text-[11px] font-bold text-[#0F172A]">{msg.senderName}</span>
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${meta.badge}`}
                    >
                      {meta.label}
                    </span>
                    <span className="text-[10px] text-[#94A3B8]">{msg.createdAt}</span>
                  </div>

                  <div
                    className={`max-w-[88%] border rounded-xl p-3.5 text-xs space-y-2 ${meta.bubble}`}
                  >
                    <p className="text-[#0F172A] leading-relaxed">{msg.message}</p>

                    {msg.counterOfferPrice && (
                      <div className="bg-white border border-[#E2E8F0] rounded-lg p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 tabular-nums">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B192C]">
                            <IndianRupee className="w-3.5 h-3.5 text-[#059669]" />
                            Counter-Offer Price:
                          </span>
                          <span className="text-sm font-extrabold text-[#059669]">
                            {formatAdminINR(msg.counterOfferPrice)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#64748B] tabular-nums">
                          Savings vs market:{' '}
                          <strong className="text-[#059669]">
                            {formatAdminINR(Math.max(0, standardOnRoadPrice - msg.counterOfferPrice))}
                          </strong>
                        </div>
                        {msg.counterPerks && msg.counterPerks.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {msg.counterPerks.map((perk) => (
                              <span
                                key={perk}
                                className="px-2 py-0.5 rounded bg-[#F1F5F9] text-[#334155] text-[10px] font-semibold"
                              >
                                {perk}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="pt-1.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                              msg.offerStatus === 'Accepted'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : msg.offerStatus === 'Declined'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            Offer {msg.offerStatus || 'Pending'}
                          </span>

                          {canRespond && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onRespondOffer(msg.id, 'Declined')}
                                className="px-2.5 py-1 rounded-md bg-white border border-red-200 text-[#BA1A1A] hover:bg-red-50 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <XCircle className="w-3 h-3" />
                                Decline
                              </button>
                              <button
                                type="button"
                                onClick={() => onRespondOffer(msg.id, 'Accepted')}
                                className="px-2.5 py-1 rounded-md bg-[#059669] hover:bg-[#047857] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                Accept Offer
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 bg-white border-t border-[#E2E8F0] space-y-3 shrink-0"
        >
          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0B192C] cursor-pointer">
              <input
                type="checkbox"
                checked={includeOffer}
                onChange={(e) => setIncludeOffer(e.target.checked)}
                className="accent-[#059669] rounded"
              />
              Attach formal counter-offer price &amp; perks
            </label>
          </div>

          {includeOffer && (
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <label className="text-[11px] font-bold text-[#44474C] shrink-0">
                  Proposed On-Road (₹):
                </label>
                <input
                  type="number"
                  min={50000}
                  step={5000}
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(Math.max(50000, Number(e.target.value)))}
                  className="h-9 px-3 text-xs font-extrabold text-[#0B192C] bg-white border border-[#0B192C] rounded-lg tabular-nums w-44"
                />
                <span className="text-[11px] font-bold text-[#059669] tabular-nums">
                  Saves {formatAdminINR(Math.max(0, standardOnRoadPrice - offerPrice))}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PERKS.map((perk) => {
                  const active = offerPerks.includes(perk);
                  return (
                    <button
                      key={perk}
                      type="button"
                      onClick={() => togglePerk(perk)}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                        active
                          ? 'bg-[#059669] text-white border-[#059669]'
                          : 'bg-white text-[#44474C] border-[#E2E8F0]'
                      }`}
                    >
                      {perk}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a message about delivery timeline, colors, accessories, or fleet pricing..."
              className="flex-1 h-10 px-3.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
            />
            <button
              type="submit"
              className="h-10 px-4 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
