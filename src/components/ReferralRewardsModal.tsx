import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Gift,
  Plus,
  Share2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { AdminCity, ReferralInviteRecord } from '../admin/adminTypes';
import { ADMIN_CITIES, formatAdminINR } from '../admin/adminData';
import { CarPool } from '../types';

interface ReferralRewardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  invites: ReferralInviteRecord[];
  pools: CarPool[];
  selectedCity: string;
  onAddInvite: (payload: {
    friendName: string;
    friendPhone: string;
    vehicleInterest: string;
    city: AdminCity;
    status: 'Invited' | 'Joined Pool' | 'Delivered';
  }) => void;
}

const REWARD_TIERS = [
  { target: 1, reward: 2500, label: 'Accessory Voucher' },
  { target: 3, reward: 5000, label: 'Zero-Dep Insurance Credit' },
  { target: 5, reward: 10000, label: 'Cashback Bonus' },
];

export const ReferralRewardsModal: React.FC<ReferralRewardsModalProps> = ({
  isOpen,
  onClose,
  invites,
  pools,
  selectedCity,
  onAddInvite,
}) => {
  const referralCode = 'BAP-HYD-POOL25';
  const shareUrl = `https://bharatautopool.in/join?ref=${referralCode}`;

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [friendName, setFriendName] = useState('');
  const [friendPhone, setFriendPhone] = useState('');
  const [vehicleInterest, setVehicleInterest] = useState(
    pools[0] ? `${pools[0].brand} ${pools[0].model}` : 'Hyundai Creta'
  );
  const [inviteCity, setInviteCity] = useState<AdminCity>(
    (ADMIN_CITIES.includes(selectedCity as AdminCity) ? selectedCity : 'Hyderabad') as AdminCity
  );

  const stats = useMemo(() => {
    const joinedCount = invites.filter((i) => i.status === 'Joined Pool' || i.status === 'Delivered').length;
    const totalEarned = invites
      .filter((i) => i.status === 'Joined Pool' || i.status === 'Delivered')
      .reduce((sum, i) => sum + i.rewardAmount, 0);
    const pendingRewards = invites
      .filter((i) => i.status === 'Invited')
      .reduce((sum, i) => sum + i.rewardAmount, 0);
    const progressPct = Math.min(100, Math.round((joinedCount / 5) * 100));
    return { joinedCount, totalEarned, pendingRewards, progressPct };
  }, [invites]);

  if (!isOpen) return null;

  const copyText = (text: string, type: 'code' | 'link') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    if (type === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendName.trim() || !friendPhone.trim()) return;
    onAddInvite({
      friendName: friendName.trim(),
      friendPhone: friendPhone.trim(),
      vehicleInterest,
      city: inviteCity,
      status: 'Invited',
    });
    setFriendName('');
    setFriendPhone('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/55 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="referral-modal-title"
    >
      <div className="w-full max-w-2xl bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden my-8">
        <div className="bg-[#0B192C] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#059669]/25 border border-[#10B981]/40 flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5 text-[#82F5C1]" />
            </div>
            <div>
              <h2 id="referral-modal-title" className="text-lg font-extrabold tracking-tight">
                Refer Friends &amp; Unlock Group Cashback
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Invite neighbors, colleagues, or family to join a pool and earn up to ₹10,000 in delivery vouchers.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close referral rewards modal"
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Code + Share URL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold text-[#64748B]">Your Referral Code</div>
                <div className="text-sm font-extrabold text-[#0B192C] font-mono-tabular mt-0.5">
                  {referralCode}
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyText(referralCode, 'code')}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#0B192C] text-xs font-bold text-[#0B192C] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCode ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#065F46]">Group Invite Link</div>
                <div className="text-xs font-bold text-[#047857] truncate mt-0.5">{shareUrl}</div>
              </div>
              <button
                type="button"
                onClick={() => copyText(shareUrl, 'link')}
                className="px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                {copiedLink ? 'Copied' : 'Share'}
              </button>
            </div>
          </div>

          {/* KPI + Tier Progress */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-4">
            <div className="grid grid-cols-3 gap-3 tabular-nums">
              <div>
                <div className="text-[11px] text-[#64748B] font-semibold">Joined via Invite</div>
                <div className="text-lg font-extrabold text-[#0B192C]">{stats.joinedCount} / 5</div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B] font-semibold">Unlocked Credit</div>
                <div className="text-lg font-extrabold text-[#059669]">
                  {formatAdminINR(stats.totalEarned)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B] font-semibold">Pending Invites</div>
                <div className="text-lg font-extrabold text-amber-600">
                  {formatAdminINR(stats.pendingRewards)}
                </div>
              </div>
            </div>

            <div>
              <div className="h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#059669] rounded-full transition-all duration-300"
                  style={{ width: `${stats.progressPct}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2.5">
                {REWARD_TIERS.map((tier) => {
                  const unlocked = stats.joinedCount >= tier.target;
                  return (
                    <div
                      key={tier.target}
                      className={`rounded-lg border px-2.5 py-2 text-[11px] ${
                        unlocked
                          ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      <div className="font-extrabold tabular-nums">
                        {tier.target} {tier.target === 1 ? 'Friend' : 'Friends'} · {formatAdminINR(tier.reward)}
                      </div>
                      <div className="mt-0.5 truncate">{tier.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Add Referral Invite Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#0B192C] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#059669]" />
                Log a Group Referral Invite
              </div>
              <button
                type="button"
                onClick={() =>
                  onAddInvite({
                    friendName: `Cohort Friend #${invites.length + 1}`,
                    friendPhone: `+91 98490 ${String(10200 + invites.length * 111)}`,
                    vehicleInterest,
                    city: inviteCity,
                    status: 'Joined Pool',
                  })
                }
                className="text-[11px] font-bold text-[#059669] hover:underline cursor-pointer"
              >
                + Simulate Friend Joined
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                type="text"
                required
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                placeholder="Friend's name"
                className="h-9 px-3 text-xs bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
              />
              <input
                type="tel"
                required
                value={friendPhone}
                onChange={(e) => setFriendPhone(e.target.value)}
                placeholder="+91 98xxx xxxxx"
                className="h-9 px-3 text-xs bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
              />
              <select
                value={vehicleInterest}
                onChange={(e) => setVehicleInterest(e.target.value)}
                className="h-9 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#0B192C]"
              >
                {pools.map((p) => (
                  <option key={p.id} value={`${p.brand} ${p.model}`}>
                    {p.brand} {p.model}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="h-9 px-3 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-bold rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Send Invite
              </button>
            </div>
          </form>

          {/* Tracker Table */}
          <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between text-xs font-bold text-[#0B192C]">
              <span>Live Invite Tracker ({invites.length})</span>
              <span className="text-[11px] font-semibold text-[#64748B]">₹2,500 per joined buyer</span>
            </div>
            {invites.length === 0 ? (
              <div className="py-6 px-4 text-center text-xs text-[#64748B]">
                No invites logged yet. Share your link or add a friend above to start earning.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0] text-xs">
                {invites.map((inv) => (
                  <div
                    key={inv.id}
                    className="px-4 py-3 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-[#0B192C] flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-[#059669]" />
                        {inv.friendName}
                      </div>
                      <div className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                        {inv.vehicleInterest} · {inv.city} · {inv.createdAt}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 tabular-nums">
                      <span className="font-bold text-[#059669]">
                        +{formatAdminINR(inv.rewardAmount)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                          inv.status === 'Joined Pool' || inv.status === 'Delivered'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
