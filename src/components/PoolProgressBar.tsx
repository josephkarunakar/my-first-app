import React from 'react';

interface PoolProgressBarProps {
  bookedCount: number;
  targetCount: number;
  maxCapacity: number;
  lightTrack?: boolean;
  showNotches?: boolean;
}

export const PoolProgressBar: React.FC<PoolProgressBarProps> = ({
  bookedCount,
  targetCount,
  maxCapacity,
  lightTrack = false,
  showNotches = true,
}) => {
  const pct = Math.min(100, Math.round((bookedCount / maxCapacity) * 100));
  const targetNotchPct = Math.min(95, Math.round((targetCount / maxCapacity) * 100));
  const tier1NotchPct = Math.min(50, Math.round((5 / maxCapacity) * 100));

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
        <span className={lightTrack ? 'text-white/90 font-semibold' : 'text-[#0F172A] font-semibold'}>
          {bookedCount}/{targetCount} Target Booked
        </span>
        <span className={lightTrack ? 'text-white/80 font-medium' : 'text-[#64748B] font-medium'}>
          {bookedCount >= targetCount
            ? `Tier Unlocked · Cap ${maxCapacity}`
            : `${targetCount - bookedCount} slots to next tier`}
        </span>
      </div>
      <div
        className={`relative h-2 w-full rounded-full overflow-hidden ${
          lightTrack ? 'bg-white/20' : 'bg-[#F1F5F9]'
        }`}
        role="progressbar"
        aria-valuenow={bookedCount}
        aria-valuemin={0}
        aria-valuemax={maxCapacity}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            lightTrack
              ? 'bg-white'
              : 'bg-gradient-to-r from-[#10B981] to-[#059669]'
          }`}
          style={{ width: `${pct}%` }}
        />
        {showNotches && (
          <>
            <span
              className={`absolute top-0 bottom-0 w-0.5 ${
                lightTrack ? 'bg-[#059669]/40' : 'bg-white/80'
              }`}
              style={{ left: `${tier1NotchPct}%` }}
              aria-hidden="true"
            />
            <span
              className={`absolute top-0 bottom-0 w-0.5 ${
                lightTrack ? 'bg-[#059669]/50' : 'bg-white/90'
              }`}
              style={{ left: `${targetNotchPct}%` }}
              aria-hidden="true"
            />
          </>
        )}
      </div>
    </div>
  );
};
