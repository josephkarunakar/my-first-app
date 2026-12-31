import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Bell,
  CheckCheck,
  Gavel,
  Layers,
  RotateCcw,
  ShieldCheck,
  TicketCheck,
  Truck,
} from 'lucide-react';
import { NotificationAudience, NotificationCategory } from '../types';
import { useAutoPool } from '../store/AutoPoolContext';

interface NotificationCenterProps {
  audience: NotificationAudience;
  variant?: 'light' | 'dark';
}

type NotifFilter = 'all' | 'unread' | 'quote' | 'fulfillment';

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  audience,
  variant = 'light',
}) => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAutoPool();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<NotifFilter>('all');
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const relevant = useMemo(() => {
    if (audience === 'admin') return notifications;
    return notifications.filter((n) => n.audience === 'all' || n.audience === audience);
  }, [notifications, audience]);

  const filtered = useMemo(() => {
    return relevant.filter((n) => {
      if (filter === 'unread') return !n.isRead;
      if (filter === 'quote') return n.category === 'quote' || n.category === 'bid';
      if (filter === 'fulfillment') return n.category === 'fulfillment';
      return true;
    });
  }, [relevant, filter]);

  const unreadCount = relevant.filter((n) => !n.isRead).length;

  const getIcon = (category: NotificationCategory) => {
    switch (category) {
      case 'bid':
        return <Gavel className="w-3.5 h-3.5 text-amber-700" />;
      case 'quote':
        return <TicketCheck className="w-3.5 h-3.5 text-[#059669]" />;
      case 'refund':
        return <RotateCcw className="w-3.5 h-3.5 text-[#BA1A1A]" />;
      case 'fulfillment':
        return <Truck className="w-3.5 h-3.5 text-[#0B192C]" />;
      case 'booking':
        return <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />;
      default:
        return <Layers className="w-3.5 h-3.5 text-[#0B192C]" />;
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications (${unreadCount} unread)`}
        className={`relative h-9 px-2.5 rounded-lg border inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
          variant === 'dark'
            ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
            : 'bg-white hover:bg-[#F8FAFC] border-[#E2E8F0] text-[#0B192C]'
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#059669] text-white text-[10px] font-extrabold tabular-nums flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[340px] sm:w-[390px] bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl z-50 overflow-hidden text-[#0F172A]">
          <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-extrabold text-[#0B192C]">
                Live Activity &amp; Notifications
              </h3>
              <p className="text-[11px] text-[#64748B]">
                {unreadCount} unread updates across portals
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-[11px] font-bold text-[#059669] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="px-3 py-2 border-b border-[#E2E8F0] flex items-center gap-1">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'unread', label: `Unread (${unreadCount})` },
                { id: 'quote', label: 'Bids & Quotes' },
                { id: 'fulfillment', label: 'VIN & PDI' },
              ] as { id: NotifFilter; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                  filter === t.id
                    ? 'bg-[#0B192C] text-white'
                    : 'text-[#64748B] hover:bg-[#F1F5F9]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="max-h-[360px] overflow-y-auto divide-y divide-[#F1F5F9]">
            {filtered.length === 0 ? (
              <div className="py-10 px-4 text-center text-xs text-[#64748B]">
                No notifications match this filter.
              </div>
            ) : (
              filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => markNotificationRead(item.id)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-[#F8FAFC] transition-colors cursor-pointer ${
                    !item.isRead ? 'bg-[#ECFDF5]/35' : ''
                  }`}
                >
                  <div className="w-7 h-7 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center shrink-0 mt-0.5">
                    {getIcon(item.category)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B192C] leading-snug">
                        {item.title}
                      </span>
                      {!item.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[#059669] shrink-0 mt-1" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#44474C] mt-0.5 leading-relaxed">
                      {item.message}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[10px] font-semibold text-[#64748B] uppercase tracking-wide">
                      <span>{item.actorRole}</span>
                      <span>·</span>
                      <span>{item.createdAtLabel}</span>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
