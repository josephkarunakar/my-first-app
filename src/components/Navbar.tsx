import React from 'react';
import { Building2, Compass, FileCheck2, LayoutGrid } from 'lucide-react';
import { AppTab } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface NavbarProps {
  activeTab: AppTab;
  onNavigate: (tab: AppTab) => void;
  onJoinFeatured: () => void;
  bookingsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigate,
  onJoinFeatured,
  bookingsCount,
}) => {
  const { t } = useLanguage();
  const navItems: { id: AppTab; label: string }[] = [
    { id: 'discover', label: t('navDiscover') },
    { id: 'detail', label: t('navConfigurator') },
    { id: 'makes', label: t('navMakes') },
    { id: 'bookings', label: `${t('navBookings')} (${bookingsCount})` },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="text-lg md:text-xl font-extrabold tracking-tight text-[#0B192C] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C] rounded-md"
          >
            Bharat AutoPool
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#44474C]" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#0B192C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C] rounded ${
                    isActive ? 'text-[#0B192C] font-semibold' : ''
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute left-0 right-0 -bottom-[21px] h-0.5 bg-[#0B192C]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onJoinFeatured}
              className="px-4 py-2.5 text-xs md:text-sm font-semibold text-white bg-[#0B192C] rounded-lg hover:bg-[#162B47] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C] focus-visible:ring-offset-2"
            >
              {t('joinActivePool')}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (compact height <= 60px to preserve 15% mobile sticky cap) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] grid grid-cols-4 h-14"
        aria-label="Mobile Navigation"
      >
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-semibold ${
            activeTab === 'discover' ? 'text-[#0B192C]' : 'text-[#64748B]'
          }`}
        >
          <Compass className="w-4 h-4 mb-0.5" />
          <span className="whitespace-nowrap">{t('mobilePools')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('detail')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-semibold ${
            activeTab === 'detail' ? 'text-[#0B192C]' : 'text-[#64748B]'
          }`}
        >
          <LayoutGrid className="w-4 h-4 mb-0.5" />
          <span className="whitespace-nowrap">{t('mobileConfigure')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('makes')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-semibold ${
            activeTab === 'makes' ? 'text-[#0B192C]' : 'text-[#64748B]'
          }`}
        >
          <Building2 className="w-4 h-4 mb-0.5" />
          <span className="whitespace-nowrap">{t('mobileDealers')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('bookings')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-semibold ${
            activeTab === 'bookings' ? 'text-[#0B192C]' : 'text-[#64748B]'
          }`}
        >
          <FileCheck2 className="w-4 h-4 mb-0.5" />
          <span className="whitespace-nowrap">
            {t('mobileBookings')} ({bookingsCount})
          </span>
        </button>
      </nav>
    </>
  );
};
