import React, { useState } from 'react';
import { ArrowUpRight, Shield } from 'lucide-react';
import { CoinPackage } from '../types';
import {
  computeDiscountPercent,
  formatBDT,
  getCategoryLabel,
  safeExternalUrl,
  ThemeTokens,
} from '../utils/storeLogic';

interface PlayerPackShowcaseProps {
  playerPacks: CoinPackage[];
  selectedProductId?: string;
  theme: ThemeTokens;
  onSelectPack: (pkg: CoinPackage) => void;
}

export const PlayerPackShowcase: React.FC<PlayerPackShowcaseProps> = ({
  playerPacks,
  selectedProductId,
  theme,
  onSelectPack,
}) => {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  if (playerPacks.length === 0) return null;

  return (
    <section
      id="player-packs"
      className="bg-[#071426] text-white py-16 lg:py-20 scroll-mt-20 border-y border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs font-medium text-amber-300 tracking-wide">
              স্পেশাল কালেকশন · সীমিত স্টক
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              এপিক ও স্টার্টার প্লেয়ার প্যাক
            </h2>
            <p className="text-sm text-slate-300 max-w-xl">
              পছন্দের প্লেয়ার কার্ড বেছে নিন — ক্লিক করলেই উপরের এক্সপ্রেস চেকআউটে যুক্ত হবে।
            </p>
          </div>
          <p className="text-xs text-slate-400">
            মোট {playerPacks.length} টি প্লেয়ার প্যাক উপলব্ধ
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {playerPacks.map((pack) => {
            const imgUrl = safeExternalUrl(pack.image, '');
            const showFallback = !imgUrl || brokenImages[pack.id];
            const discount = computeDiscountPercent(pack.price, pack.originalPrice);
            const isSelected = selectedProductId === pack.id;

            return (
              <article
                key={pack.id}
                className={`rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1 border ${
                  isSelected
                    ? 'bg-slate-900 border-amber-400'
                    : 'bg-[#0C1D36] border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="p-5 pb-0">
                  <div className="relative aspect-[3/4] w-full rounded-xl bg-[#040D1A] overflow-hidden flex items-center justify-center">
                    {!showFallback ? (
                      <img
                        src={imgUrl}
                        alt={pack.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [pack.id]: true }))
                        }
                        className="w-full h-full object-contain p-2 transition-transform duration-300 hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-500">
                        <Shield className="w-10 h-10" />
                        <span className="text-xs">{pack.badge || 'Player Pack'}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">
                      {getCategoryLabel(pack.category)}
                      {pack.badge.trim() && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-amber-300 font-medium">{pack.badge}</span>
                        </>
                      )}
                    </p>
                    <h3 className="text-xl font-bold text-white leading-snug">
                      {pack.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                      {pack.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-2xl font-bold font-mono text-white">
                        {formatBDT(pack.price)}
                      </span>
                      {discount > 0 && (
                        <span className="text-xs text-slate-400 line-through">
                          {formatBDT(pack.originalPrice)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!pack.inStock}
                      onClick={() => onSelectPack(pack)}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                          : 'bg-white text-[#071426] hover:bg-slate-200'
                      }`}
                      style={
                        !isSelected && !pack.inStock
                          ? undefined
                          : undefined
                      }
                    >
                      <span>{!pack.inStock ? 'স্টক আউট' : isSelected ? 'নির্বাচিত' : 'এই প্যাক নিন'}</span>
                      {pack.inStock && <ArrowUpRight className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Quiet reassurance line */}
        <p className="mt-8 text-xs text-slate-400 text-center">
          প্যাক নির্বাচন করলে সরাসরি এক্সপ্রেস চেকআউট ফর্মটি আপডেট হয়ে যাবে ·{' '}
          <span className={theme.id === 'cobalt' ? 'text-blue-300' : 'text-amber-300'}>
            ৫–১৫ মিনিটে ডেলিভারি
          </span>
        </p>
      </div>
    </section>
  );
};
