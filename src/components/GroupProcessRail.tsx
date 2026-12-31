import React from 'react';
import { Check } from 'lucide-react';
import { BookingStage } from '../types';

interface GroupProcessRailProps {
  activeStage?: BookingStage;
  compact?: boolean;
}

const STEPS: { stage: BookingStage; title: string; subtitle: string }[] = [
  { stage: 1, title: 'Pool Formation', subtitle: 'Buyers align on model & city' },
  { stage: 2, title: 'Token Commitment', subtitle: '₹10,000 refundable escrow' },
  { stage: 3, title: 'Dealer Bidding', subtitle: 'OEM dealers bid fleet slabs' },
  { stage: 4, title: 'Delivery', subtitle: 'Priority VIN & RTO invoice' },
];

export const GroupProcessRail: React.FC<GroupProcessRailProps> = ({
  activeStage = 2,
  compact = false,
}) => {
  return (
    <div className="w-full" aria-label="Group buying process steps">
      <div className={`grid grid-cols-2 lg:grid-cols-4 ${compact ? 'gap-3' : 'gap-4'}`}>
        {STEPS.map((step, index) => {
          const isCompleted = step.stage < activeStage;
          const isActive = step.stage === activeStage;

          return (
            <div
              key={step.stage}
              className={`relative flex items-start gap-3 ${
                compact ? 'p-3' : 'p-3.5'
              } rounded-xl border transition-colors ${
                isActive
                  ? 'bg-white border-[#0B192C]/25 shadow-[0_4px_16px_-2px_rgba(11,25,44,0.05)]'
                  : isCompleted
                  ? 'bg-[#F8FAFC] border-[#E2E8F0]'
                  : 'bg-[#F8FAFC] border-[#E2E8F0]/80'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-bold tabular-nums ${
                  isCompleted
                    ? 'bg-[#059669] text-white'
                    : isActive
                    ? 'bg-[#0B192C] text-white'
                    : 'bg-white border border-[#CBD5E1] text-[#64748B]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" strokeWidth={2.5} /> : step.stage}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0F172A] leading-snug truncate">
                  {index + 1}. {step.title}
                </div>
                {!compact && (
                  <div className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
                    {step.subtitle}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
