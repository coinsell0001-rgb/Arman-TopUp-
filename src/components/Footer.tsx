import React from 'react';
import { StoreSettings } from '../types';
import { buildWhatsappSupportUrl, getEnabledPaymentOptions, safeExternalUrl } from '../utils/storeLogic';
import { NavTab } from './Navbar';

interface FooterProps {
  settings: StoreSettings;
  onNavigate: (tab: NavTab) => void;
  onJumpToSection?: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigate, onJumpToSection }) => {
  const payments = getEnabledPaymentOptions(settings);
  const waUrl = buildWhatsappSupportUrl(settings);
  const fbUrl = safeExternalUrl(settings.facebookUrl, '');

  const jumpTo = (id: string) => {
    if (onJumpToSection) {
      onJumpToSection(id);
      return;
    }
    onNavigate('home');
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 80);
  };

  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-200">
          <div className="md:col-span-2 space-y-3">
            <h2 className="text-2xl font-extrabold text-[#071426] font-display uppercase tracking-tight">
              {settings.storeName}
            </h2>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              {settings.tagline}। {settings.deliveryHours}
            </p>
            <div className="flex flex-wrap items-center gap-5 text-sm pt-1">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#071426] hover:text-blue-700 underline underline-offset-4 transition-colors"
              >
                WhatsApp সাপোর্ট
              </a>
              {fbUrl && fbUrl !== '#' && (
                <a
                  href={fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#071426] hover:text-blue-700 underline underline-offset-4 transition-colors"
                >
                  Facebook পেজ
                </a>
              )}
              {settings.supportEmail.trim() && (
                <a
                  href={`mailto:${settings.supportEmail.trim()}`}
                  className="text-slate-500 hover:text-slate-900 transition-colors"
                >
                  {settings.supportEmail}
                </a>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#071426]">দ্রুত লিংক</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => jumpTo('catalog')}
                  className="hover:text-[#071426] transition-colors cursor-pointer"
                >
                  কয়েন টপ-আপ ডেস্ক
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpTo('player-packs')}
                  className="hover:text-[#071426] transition-colors cursor-pointer"
                >
                  প্লেয়ার প্যাক
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tracker')}
                  className="hover:text-[#071426] transition-colors cursor-pointer"
                >
                  অর্ডার ট্র্যাক
                </button>
              </li>
              {settings.showReviews && (
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('reviews')}
                    className="hover:text-[#071426] transition-colors cursor-pointer"
                  >
                    গ্রাহক রিভিউ
                  </button>
                </li>
              )}
              {settings.showFaq && (
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('faq')}
                    className="hover:text-[#071426] transition-colors cursor-pointer"
                  >
                    সাধারণ জিজ্ঞাসা
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#071426]">পেমেন্ট মাধ্যম</h3>
            {payments.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {payments.map((m) => (
                  <li key={m.id} className="text-slate-600">
                    {m.label}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">অ্যাডমিন প্যানেল থেকে পেমেন্ট নাম্বার যোগ করুন।</p>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p className="max-w-2xl leading-relaxed">{settings.footerDisclaimer}</p>
          <p className="whitespace-nowrap">© {new Date().getFullYear()} {settings.storeName}</p>
        </div>
      </div>
    </footer>
  );
};
