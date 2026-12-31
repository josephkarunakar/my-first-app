import { DealerBid, DealerPartner } from '../admin/adminTypes';

export interface DealerScoreResult {
  score: number;
  tierLabel: 'Gold SLA' | 'Silver SLA' | 'Rising Desk';
  tierTone: 'emerald' | 'amber' | 'slate';
  speedBadge: 'Fast Dispatch' | 'Standard SLA';
}

export interface BidScoreResult extends DealerScoreResult {
  rank: number;
  isTopPick: boolean;
  rebatePct: number;
}

/**
 * Computes a composite partner score (0-100) for a DealerPartner card
 * weighted across average rebate %, monthly VIN capacity, active bids, and verification status.
 */
export function scoreDealerPartner(dealer: DealerPartner): DealerScoreResult {
  const rebateComponent = Math.min(35, (dealer.avgRebatePct / 8.5) * 35);
  const capacityComponent = Math.min(25, (dealer.allocationCapacity / 35) * 25);
  const activityComponent = Math.min(18, (dealer.activeBids / 4) * 18);
  const verifiedComponent = dealer.status === 'Verified Partner' ? 22 : 8;

  const score = Math.round(
    Math.min(100, Math.max(40, rebateComponent + capacityComponent + activityComponent + verifiedComponent))
  );

  const tierLabel = score >= 84 ? 'Gold SLA' : score >= 70 ? 'Silver SLA' : 'Rising Desk';
  const tierTone = score >= 84 ? 'emerald' : score >= 70 ? 'amber' : 'slate';
  const speedBadge = dealer.allocationCapacity >= 20 ? 'Fast Dispatch' : 'Standard SLA';

  return { score, tierLabel, tierTone, speedBadge };
}

/**
 * Auto-ranks competing dealer bids for a pool using composite weighted scoring:
 * - Price competitiveness (50%)
 * - Delivery SLA speed (25%)
 * - Guaranteed VIN unit coverage vs cohort size (15%)
 * - Verified partner bonus (10%)
 */
export function rankDealerBids(
  bids: DealerBid[],
  standardOnRoadPrice: number,
  targetBuyers: number,
  dealers: DealerPartner[]
): Map<string, BidScoreResult> {
  const result = new Map<string, BidScoreResult>();
  if (bids.length === 0) return result;

  const lowestPrice = Math.min(...bids.map((b) => b.offeredOnRoadPrice));
  const highestPrice = Math.max(...bids.map((b) => b.offeredOnRoadPrice));
  const priceSpread = Math.max(1, highestPrice - lowestPrice);

  const scored = bids.map((bid) => {
    const partner = dealers.find((d) => d.id === bid.dealerId || d.dealerName === bid.dealerName);
    const priceRatio = bids.length === 1 ? 1 : (highestPrice - bid.offeredOnRoadPrice) / priceSpread;
    const priceScore = priceRatio * 50;

    const slaScore = Math.max(0, Math.min(25, ((30 - Math.min(30, bid.deliverySlaDays)) / 24) * 25));
    const vinCoverage = Math.min(1, bid.guaranteedVinUnits / Math.max(1, targetBuyers));
    const vinScore = vinCoverage * 15;
    const verifiedScore = !partner || partner.status === 'Verified Partner' ? 10 : 4;

    const score = Math.round(Math.min(100, Math.max(45, priceScore + slaScore + vinScore + verifiedScore)));
    const rebatePct =
      standardOnRoadPrice > 0
        ? Math.max(0, ((standardOnRoadPrice - bid.offeredOnRoadPrice) / standardOnRoadPrice) * 100)
        : 0;

    const tierLabel: BidScoreResult['tierLabel'] =
      score >= 84 ? 'Gold SLA' : score >= 70 ? 'Silver SLA' : 'Rising Desk';
    const tierTone: BidScoreResult['tierTone'] =
      score >= 84 ? 'emerald' : score >= 70 ? 'amber' : 'slate';
    const speedBadge: BidScoreResult['speedBadge'] =
      bid.deliverySlaDays <= 14 ? 'Fast Dispatch' : 'Standard SLA';

    return {
      bidId: bid.id,
      score,
      price: bid.offeredOnRoadPrice,
      rebatePct,
      tierLabel,
      tierTone,
      speedBadge,
    };
  });

  scored.sort((a, b) => b.score - a.score || a.price - b.price);

  scored.forEach((entry, idx) => {
    result.set(entry.bidId, {
      score: entry.score,
      rank: idx + 1,
      isTopPick: idx === 0,
      rebatePct: entry.rebatePct,
      tierLabel: entry.tierLabel,
      tierTone: entry.tierTone,
      speedBadge: entry.speedBadge,
    });
  });

  return result;
}
