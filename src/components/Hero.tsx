import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, ShieldCheck, Timer, Wallet, MessageCircle } from 'lucide-react';
import { StoreSettings } from '../types';
import { BRANDED_BANNER_PATHS, HERO_IMAGE_PATH } from '../data/defaultStore';
import { getEnabledPaymentOptions, safeExternalUrl, ThemeTokens } from '../utils/storeLogic';

interface HeroProps {
  settings: StoreSettings;
  theme: ThemeTokens;
  onShopClick: () => void;
  onTrackClick: () => void;
  onPlayerPacksClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  settings,
  theme,
  onShopClick,
  onTrackClick,
  onPlayerPacksClick,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const heroSrc = safeExternalUrl(settings.heroImageUrl, HERO_IMAGE_PATH);
  const isBrandedBanner = BRANDED_BANNER_PATHS.includes(heroSrc);
  const paymentMethods = getEnabledPaymentOptions(settings);

  useEffect(() => {
    setImgFailed(false);
  }, [heroSrc]);

  const serviceHighlights = [
    {
      icon: Timer,
      title: settings.statDeliveryLabel || '৫–১৫ মিনিট ডেলিভারি',
      detail: 'অর্ডার কনফার্ম হলে দ্রুত প্রসেস',
    },
    {
      icon: Wallet,
      title:
        paymentMethods.length > 0
          ? paymentMethods.map((m) => m.label.split(' ')[0]).join(' · ')
          : 'বিকাশ · নগদ · রকেট',
      detail: 'সহজ ও সরাসরি মোবাইল পেমেন্ট',
    },
    {
      icon: ShieldCheck,
      title: 'পাসওয়ার্ড নিরাপদ অর্ডার',
      detail: 'ওয়েবসাইটে কোনো পাসওয়ার্ড নেওয়া হয় না',
    },
    {
      icon: MessageCircle,
      title: settings.statOrdersLabel || '১৫,০০০+ সফল অর্ডার',
      detail: 'WhatsApp-এ তাৎক্ষণিক সাপোর্ট',
    },
  ];

  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 lg:pt-14 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className={`${isBrandedBanner ? 'lg:col-span-6' : 'lg:col-span-5'} flex flex-col justify-between gap-8`}>
            <div className="space-y-5">
              <p className="text-sm font-medium text-slate-500">
                {settings.tagline}
              </p>

              <h1
                className="font-bold tracking-tight text-[#071426] leading-[1.2] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.55rem)' }}
              >
                {settings.heroTitle}
                {settings.heroHighlight.trim() && (
                  <span className={`block mt-2 ${theme.accentTextClass}`}>
                    {settings.heroHighlight}
                  </span>
                )}
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-lg">
                {settings.heroSubtitle}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onShopClick}
                  className={`px-6 py-3 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${theme.accentBgClass} ${theme.accentBgHoverClass} ${theme.accentOnColorClass}`}
                >
                  <span>{settings.heroCtaText}</span>
                  <ArrowDown className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onPlayerPacksClick}
                  className="px-5 py-3 rounded-lg text-sm font-semibold text-slate-800 border border-slate-300 bg-white hover:bg-slate-50 inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>প্লেয়ার প্যাক</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 pt-1">
                <span>{settings.statTrustLabel}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={onTrackClick}
                  className="font-semibold text-slate-700 hover:text-slate-950 underline underline-offset-4 cursor-pointer"
                >
                  {settings.heroSecondaryText || 'অর্ডার ট্র্যাক করুন'}
                </button>
              </div>
            </div>
          </div>

          {/* Right Daylight Stadium Campaign Media */}
          <div
            className={`${isBrandedBanner ? 'lg:col-span-6' : 'lg:col-span-7'} relative rounded-2xl overflow-hidden border border-slate-200 ${
              isBrandedBanner
                ? 'bg-[#021235] flex items-center justify-center p-2'
                : 'bg-slate-100 min-h-[260px] lg:min-h-[390px]'
            }`}
          >
            {!imgFailed ? (
              <img
                src={heroSrc}
                alt={settings.storeName}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={
                  isBrandedBanner
                    ? 'w-full h-auto max-h-[460px] object-contain'
                    : 'w-full h-full object-cover lg:absolute lg:inset-0'
                }
              />
            ) : (
              <div className="w-full h-full min-h-[260px] flex items-center justify-center bg-gradient-to-br from-slate-200 via-slate-100 to-blue-50 p-8 text-center">
                <span className="text-3xl font-extrabold text-[#071426] font-display uppercase">
                  {settings.storeName}
                </span>
              </div>
            )}

            {!isBrandedBanner && (
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/85 via-[#071426]/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 flex flex-wrap items-end justify-between gap-3">
                  <p className="text-xs sm:text-sm font-medium text-white">
                    {settings.deliveryHours}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Full-Width 4-Column Service & Payment Strip */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {serviceHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className={`p-2.5 rounded-lg shrink-0 ${theme.accentSoftBgClass} ${theme.accentTextClass}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950 truncate">{item.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
