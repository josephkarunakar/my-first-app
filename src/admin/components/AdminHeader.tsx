import React from 'react';
import { Menu, Plus, Search, X } from 'lucide-react';

interface AdminHeaderProps {
  title: string;
  subtitle: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenAddVehicle: () => void;
  onOpenMobileMenu: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  title,
  subtitle,
  searchQuery,
  onSearchChange,
  onOpenAddVehicle,
  onOpenMobileMenu,
}) => {
  return (
    <header className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0]">
      <div className="px-4 md:px-8 h-[72px] flex items-center justify-between gap-4">
        {/* Left: Mobile Trigger + Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#0B192C] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg md:text-xl font-extrabold text-[#0B192C] tracking-tight truncate">
              {title}
            </h1>
            <p className="hidden sm:block text-xs text-[#64748B] truncate">{subtitle}</p>
          </div>
        </div>

        {/* Right: Quick Search Bar + Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative hidden md:block w-80 lg:w-96">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search booking ID, customer phone, or car model..."
              aria-label="Search booking ID, customer phone, or car model"
              className="w-full h-10 pl-10 pr-8 text-xs font-medium bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#0B192C] focus:ring-3 focus:ring-[#0B192C]/10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0B192C] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenAddVehicle}
            className="h-10 px-4 bg-[#0B192C] text-white text-xs md:text-sm font-bold rounded-lg hover:bg-[#162B47] active:scale-[0.99] transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Vehicle</span>
          </button>
        </div>
      </div>

      {/* Mobile Search Strip */}
      <div className="md:hidden px-4 pb-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search booking ID, customer phone, or car model..."
            aria-label="Mobile search"
            className="w-full h-10 pl-10 pr-4 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B192C]"
          />
        </div>
      </div>
    </header>
  );
};
