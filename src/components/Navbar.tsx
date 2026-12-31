import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { StoreSettings } from '../types';
import { ThemeTokens } from '../utils/storeLogic';

export type NavTab = 'home' | 'tracker' | 'reviews' | 'faq' | 'admin';

interface NavbarProps {
  settings: StoreSettings;
  theme: ThemeTokens;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  pendingOrdersCount: number;
  announcementDismissed: boolean;
  onDismissAnnouncement: () => void;
  onJumpToSection?: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  theme,
  activeTab,
  setActiveTab,
  pendingOrdersCount,
  announcementDismissed,
  onDismissAnnouncement,
  onJumpToSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpTo = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (onJumpToSection) {
      onJumpToSection(sectionId);
      return;
    }
    setActiveTab('home');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const navActions: { id: string; label: string; isActive: boolean; onClick: () => void }[] = [
    {
      id: 'store',
      label: 'কয়েন স্টোর',
      isActive: activeTab === 'home',
      onClick: () => jumpTo('catalog'),
    },
    {
      id: 'players',
      label: 'প্লেয়ার প্যাক',
      isActive: false,
      onClick: () => jumpTo('player-packs'),
    },
    {
      id: 'tracker',
      label: 'অর্ডার ট্র্যাক',
      isActive: activeTab === 'tracker',
      onClick: () => navigate('tracker'),
    },
    ...(settings.showReviews
      ? [
          {
            id: 'reviews',
            label: 'রিভিউ',
            isActive: activeTab === 'reviews',
            onClick: () => navigate('reviews'),
          },
        ]
      : []),
    ...(settings.showFaq
      ? [
          {
            id: 'faq',
            label: 'জিজ্ঞাসা',
            isActive: activeTab === 'faq',
            onClick: () => navigate('faq'),
          },
        ]
      : []),
  ];

  return (
    <div className="sticky top-0 z-40">
      {settings.announcementEnabled && settings.announcementText.trim() && !announcementDismissed && (
        <div className="bg-[#071426] text-slate-100 px-10 h-8 flex items-center justify-center relative">
          <p className="text-xs font-medium truncate max-w-full">{settings.announcementText}</p>
          <button
            type="button"
            onClick={onDismissAnnouncement}
            aria-label="নোটিশ বন্ধ করুন"
            className="absolute right-3 p-1 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-2xl font-extrabold tracking-tight text-[#071426] whitespace-nowrap shrink-0 font-display uppercase cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
          >
            {settings.storeName}
          </button>

          {/* Zone 2: 4-5 Clean single-line text nav links */}
          <nav aria-label="প্রধান মেনু" className="hidden md:flex items-center gap-7">
            {navActions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`relative py-1 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  item.isActive ? 'text-slate-950' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
                {item.isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5"
                    style={{ backgroundColor: theme.accentHex }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigate('admin')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'admin'
                  ? `${theme.accentBgClass} ${theme.accentOnColorClass}`
                  : 'bg-[#071426] text-white hover:bg-slate-800'
              }`}
            >
              {pendingOrdersCount > 0 ? `অ্যাডমিন (${pendingOrdersCount})` : 'অ্যাডমিন প্যানেল'}
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-lg text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="মোবাইল মেনু"
            className="md:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1 shadow-lg"
          >
            {navActions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  item.isActive
                    ? 'bg-slate-100 text-slate-950'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigate('admin')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold mt-1 cursor-pointer ${theme.accentBgClass} ${theme.accentOnColorClass}`}
            >
              {pendingOrdersCount > 0 ? `অ্যাডমিন প্যানেল (${pendingOrdersCount})` : 'অ্যাডমিন প্যানেল'}
            </button>
          </nav>
        )}
      </header>
    </div>
  );
};
