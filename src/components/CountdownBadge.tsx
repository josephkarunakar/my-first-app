import React, { useEffect, useMemo, useState } from 'react';
import { Clock } from 'lucide-react';

interface CountdownBadgeProps {
  poolId: string;
  hoursRemaining: number;
  variant?: 'default' | 'light' | 'compact';
}

function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) % 3599;
  }
  return Math.abs(h);
}

// Compute a stable target epoch per poolId + hoursRemaining for the session
const TARGET_CACHE = new Map<string, number>();

function getTargetEpochMs(poolId: string, hoursRemaining: number): number {
  const key = `${poolId}:${hoursRemaining}`;
  const cached = TARGET_CACHE.get(key);
  if (cached) return cached;
  const jitterSeconds = hashSeed(poolId) % 3000;
  const target = Date.now() + Math.max(1, hoursRemaining) * 3600 * 1000 - jitterSeconds * 1000;
  TARGET_CACHE.set(key, target);
  return target;
}

export const CountdownBadge: React.FC<CountdownBadgeProps> = ({
  poolId,
  hoursRemaining,
  variant = 'default',
}) => {
  const targetMs = useMemo(
    () => getTargetEpochMs(poolId, hoursRemaining),
    [poolId, hoursRemaining]
  );

  const [remainingSec, setRemainingSec] = useState<number>(() =>
    Math.max(0, Math.floor((targetMs - Date.now()) / 1000))
  );

  useEffect(() => {
    setRemainingSec(Math.max(0, Math.floor((targetMs - Date.now()) / 1000)));
    const interval = window.setInterval(() => {
      setRemainingSec(Math.max(0, Math.floor((targetMs - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [targetMs]);

  const hours = Math.floor(remainingSec / 3600);
  const mins = Math.floor((remainingSec % 3600) / 60);
  const secs = remainingSec % 60;
  const formatted = `${String(hours).padStart(2, '0')}:${String(mins).padStart(
    2,
    '0'
  )}:${String(secs).padStart(2, '0')}`;

  const isUrgent = remainingSec <= 24 * 3600;

  if (variant === 'light') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono-tabular font-bold text-white text-xs">
        <Clock className="w-3.5 h-3.5 text-[#82F5C1]" />
        <span>{formatted}</span>
        <span className="text-white/75 font-sans font-medium">left</span>
      </span>
    );
  }

  if (variant === 'compact') {
    return (
      <span
        className={`inline-flex items-center gap-1 font-mono-tabular text-xs font-bold ${
          isUrgent ? 'text-[#B45309]' : 'text-[#44474C]'
        }`}
      >
        <Clock className="w-3.5 h-3.5" />
        {formatted}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono-tabular text-xs font-extrabold ${
        isUrgent
          ? 'bg-amber-50 border-amber-200 text-amber-800'
          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0B192C]'
      }`}
    >
      <Clock className={`w-3.5 h-3.5 ${isUrgent ? 'text-amber-600' : 'text-[#059669]'}`} />
      <span>{formatted}</span>
    </span>
  );
};
