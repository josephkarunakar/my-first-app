import React from 'react';
import {
  Building2,
  CarFront,
  Layers,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AdminNavId } from '../adminTypes';

interface AdminSidebarProps {
  activeNav: AdminNavId;
  onSelectNav: (nav: AdminNavId) => void;
  pendingRefundCount: number;
  readyPoolsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogoutClick: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeNav,
  onSelectNav,
  pendingRefundCount,
  readyPoolsCount,
  mobileOpen,
  onCloseMobile,
  onLogoutClick,
}) => {
  const navItems: {
    id: AdminNavId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'catalog', label: 'Vehicle Catalog & City Prices', icon: CarFront },
    { id: 'pools', label: 'Active Buyer Pools', icon: Layers, count: readyPoolsCount },
    {
      id: 'refunds',
      label: 'Bookings & ₹5,000 Refunds',
      icon: RotateCcw,
      count: pendingRefundCount,
    },
    { id: 'dealers', label: 'Dealer Network', icon: Building2 },
  ];

  const sidebarContent = (
    <div className="w-[240px] h-full bg-[#0B192C] text-white flex flex-col justify-between select-none">
      {/* Top Logo & Admin Portal Badge */}
      <div>
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#059669] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-extrabold tracking-tight text-white whitespace-nowrap">
                Bharat AutoPool
              </span>
            </div>
            <div className="mt-2 inline-block px-2 py-0.5 rounded bg-white/10 border border-white/15 text-[11px] font-semibold text-[#82F5C1]">
              Admin Portal
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 py-5 space-y-1" aria-label="Admin Portal Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-left text-[13px] transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#0B192C] font-bold shadow-sm'
                    : 'text-slate-300 font-medium hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#0B192C]' : 'text-slate-400'
                    }`}
                  />
                  <span className="leading-snug">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[11px] font-bold tabular-nums shrink-0 ${
                      isActive
                        ? 'bg-[#0B192C] text-white'
                        : 'bg-white/10 text-amber-300'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile Card */}
      <div className="p-3 border-t border-white/10">
        <div className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#059669]/20 border border-[#10B981]/30 flex items-center justify-center text-xs font-extrabold text-[#82F5C1] shrink-0">
              OA
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">Operations Admin</div>
              <div className="text-[11px] text-slate-400 truncate">Pricing & Pool Desk</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogoutClick}
            title="Session Options / Switch Portal"
            aria-label="Session Options and Logout"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Fixed Desktop Sidebar (240px) */}
      <aside className="hidden lg:block w-[240px] shrink-0 fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0B192C]/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
