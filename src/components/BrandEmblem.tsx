import React, { useState } from 'react';
import { CarFront } from 'lucide-react';

interface BrandEmblemProps {
  brand: string;
  className?: string;
}

export const BrandEmblem: React.FC<BrandEmblemProps> = ({ brand, className = 'w-8 h-8' }) => {
  const normalized = brand.toLowerCase();

  if (normalized.includes('hyundai')) {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <ellipse cx="20" cy="20" rx="17" ry="11" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M12 25 L16 14 M28 15 L24 26 M14 21 C18 17, 22 23, 26 19" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (normalized.includes('mahindra')) {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <path d="M7 28 L13 12 L20 20 L27 12 L33 28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M13 28 L20 21 L27 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (normalized.includes('tata')) {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <ellipse cx="20" cy="20" rx="16" ry="12" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M11 16 H29 M20 16 V29 M11 29 C14 23, 26 23, 29 29" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (normalized.includes('toyota')) {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <ellipse cx="20" cy="20" rx="16" ry="11" fill="none" stroke="currentColor" strokeWidth="2" />
        <ellipse cx="20" cy="17" rx="10" ry="5" fill="none" stroke="currentColor" strokeWidth="2" />
        <ellipse cx="20" cy="20" rx="4.5" ry="10.5" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  if (normalized.includes('honda')) {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <rect x="7" y="8" width="26" height="24" rx="5" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M13 13 L15 27 M27 13 L25 27 M14.5 21 H25.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (normalized.includes('kia')) {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <path d="M8 25 V15 L16 25 V15 M20 15 V25 M24 25 L29 15 L33 25" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (normalized.includes('maruti')) {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <path d="M10 15 L22 9 L30 15 L18 21 L30 27 L18 33 L10 27 L22 21 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <polygon points="20,6 32,13 32,27 20,34 8,27 8,13" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M14 24 V16 L20 22 L26 16 V24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

interface VehicleImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const VehicleImage: React.FC<VehicleImageProps> = ({ src, alt, className = '' }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F8FAFC] to-[#E2E8F0] text-[#0B192C] p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <CarFront className="w-10 h-10 text-[#64748B] mb-2" strokeWidth={1.5} />
        <span className="text-xs font-semibold text-[#44474C] text-center">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
