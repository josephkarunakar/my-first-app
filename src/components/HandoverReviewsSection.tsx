import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { HandoverReview } from '../types';
import { HANDOVER_REVIEWS } from '../data/handoverReviewsData';
import { formatINR } from '../data/poolsData';
import { VehicleImage } from './BrandEmblem';

interface HandoverReviewsSectionProps {
  activeBrand: string;
  activeModel: string;
}

export const HandoverReviewsSection: React.FC<HandoverReviewsSectionProps> = ({
  activeBrand,
  activeModel,
}) => {
  const [scope, setScope] = useState<'model' | 'all'>('model');
  const [lightboxReview, setLightboxReview] = useState<HandoverReview | null>(null);

  const modelReviews = useMemo(() => {
    const matched = HANDOVER_REVIEWS.filter(
      (r) => r.brand === activeBrand || r.model.toLowerCase().includes(activeModel.toLowerCase().split(' ')[0])
    );
    return matched.length > 0 ? matched : HANDOVER_REVIEWS.slice(0, 3);
  }, [activeBrand, activeModel]);

  const displayed = scope === 'all' ? HANDOVER_REVIEWS : modelReviews;
  const avgRating = (
    HANDOVER_REVIEWS.reduce((sum, r) => sum + r.rating, 0) / HANDOVER_REVIEWS.length
  ).toFixed(1);
  const avgSavings = Math.round(
    HANDOVER_REVIEWS.reduce((sum, r) => sum + r.savingsRealized, 0) / HANDOVER_REVIEWS.length
  );

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0B192C]">
            Verified Buyer Handover Reviews &amp; Delivery Gallery
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Real showroom handovers completed through Bharat AutoPool dealer batches
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg self-start">
          <button
            type="button"
            onClick={() => setScope('model')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
              scope === 'model' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-[#64748B]'
            }`}
          >
            This Model ({modelReviews.length})
          </button>
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
              scope === 'all' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-[#64748B]'
            }`}
          >
            All Deliveries ({HANDOVER_REVIEWS.length})
          </button>
        </div>
      </div>

      {/* Trust KPI Strip */}
      <div className="grid grid-cols-3 gap-3 tabular-nums">
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
          <div className="text-[11px] font-semibold text-[#64748B]">Avg Handover Rating</div>
          <div className="text-lg font-extrabold text-[#0B192C] mt-0.5 flex items-center gap-1.5">
            <span>{avgRating}</span>
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          </div>
        </div>
        <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3.5">
          <div className="text-[11px] font-semibold text-[#065F46]">Avg Verified Savings</div>
          <div className="text-lg font-extrabold text-[#059669] mt-0.5">
            {formatINR(avgSavings)}
          </div>
        </div>
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
          <div className="text-[11px] font-semibold text-[#64748B]">8-Point PDI Pass Rate</div>
          <div className="text-lg font-extrabold text-[#0B192C] mt-0.5">100%</div>
        </div>
      </div>

      {/* Delivery Photo Gallery Row */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
          <Camera className="w-3.5 h-3.5 text-[#059669]" />
          Recent Handover Gallery (click to inspect batch details)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {displayed.map((review) => (
            <button
              key={`gal-${review.id}`}
              type="button"
              onClick={() => setLightboxReview(review)}
              className="group relative aspect-[16/10] rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] text-left cursor-pointer"
            >
              <VehicleImage
                src={review.imageUrl}
                alt={`${review.brand} ${review.model} handover in ${review.city}`}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B192C]/90 via-[#0B192C]/55 to-transparent p-2.5">
                <div className="text-[11px] font-extrabold text-white truncate">
                  {review.buyerName} · {review.city}
                </div>
                <div className="text-[10px] font-bold text-[#82F5C1] tabular-nums">
                  Saved {formatINR(review.savingsRealized)}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Verified Review Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayed.map((review) => (
          <article
            key={review.id}
            className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B192C]">
                    <span>{review.buyerName}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                  </div>
                  <div className="text-[11px] text-[#64748B] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    <span>{review.city}</span>
                    <span>·</span>
                    <span>{review.handoverDate}</span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-0.5 bg-white border border-[#E2E8F0] rounded-md px-2 py-0.5 text-[11px] font-extrabold text-[#0B192C] tabular-nums shrink-0">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {review.rating.toFixed(1)}
                </div>
              </div>

              <h3 className="text-xs font-extrabold text-[#0B192C] leading-snug">
                &ldquo;{review.headline}&rdquo;
              </h3>
              <p className="text-xs text-[#44474C] leading-relaxed">{review.comment}</p>
            </div>

            <div className="pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="text-[#64748B] truncate max-w-[60%]">{review.dealerName}</span>
              <span className="font-bold text-[#059669] tabular-nums inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Saved {formatINR(review.savingsRealized)} · {review.verifiedBatchCode}
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Photo Lightbox Modal */}
      {lightboxReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxReview(null)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#E2E8F0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-[#0B192C]">
              <VehicleImage
                src={lightboxReview.imageUrl}
                alt={`${lightboxReview.brand} ${lightboxReview.model}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLightboxReview(null)}
                aria-label="Close handover photo"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 text-[#0B192C] flex items-center justify-center hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-[#0B192C]">
                    {lightboxReview.brand} {lightboxReview.model} ({lightboxReview.variant})
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    {lightboxReview.buyerName} · {lightboxReview.dealerName}, {lightboxReview.city} · {lightboxReview.handoverDate}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-extrabold text-[#059669] tabular-nums">
                  Saved {formatINR(lightboxReview.savingsRealized)}
                </span>
              </div>
              <p className="text-xs text-[#44474C] leading-relaxed">{lightboxReview.comment}</p>
              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#E2E8F0] text-[11px] font-semibold text-[#64748B]">
                <span>Batch Code: {lightboxReview.verifiedBatchCode}</span>
                <span>PDI Passed: {lightboxReview.pdiPassedCount}/8 Checks</span>
                <span className="inline-flex items-center gap-1 text-[#059669]">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Escrow Handover
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
