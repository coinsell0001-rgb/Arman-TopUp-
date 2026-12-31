import React, { useState } from 'react';
import { StoreSettings, ThemePreset } from '../../types';
import { SAVED_IMAGE_PRESETS } from '../../data/defaultStore';
import { THEME_PRESETS, ThemeTokens } from '../../utils/storeLogic';

interface StoreSettingsEditorProps {
  settings: StoreSettings;
  theme: ThemeTokens;
  onSave: (next: StoreSettings) => Promise<void>;
}

const PRESET_LIST: ThemePreset[] = ['cobalt', 'emerald', 'gold', 'crimson'];

export const StoreSettingsEditor: React.FC<StoreSettingsEditorProps> = ({
  settings,
  theme,
  onSave,
}) => {
  const [draft, setDraft] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const update = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setNotice('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await onSave(draft);
      setNotice('স্টোর সেটিংস সফলভাবে সেভ হয়েছে।');
    } catch {
      setNotice('সেটিংস সেভ করতে সমস্যা হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {notice && (
        <div className="rounded-lg bg-white border border-slate-300 px-4 py-3 text-sm text-slate-900">
          {notice}
        </div>
      )}

      {/* Brand & Theme */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h3 className="text-base font-bold text-[#071426]">ব্র্যান্ডিং ও কালার থিম</h3>
          <p className="text-xs text-slate-500 mt-0.5">পুরো সাইটের নাম, ট্যাগলাইন এবং মূল অ্যাকসেন্ট রঙ পরিবর্তন করুন।</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="cfg-storeName" className="text-xs font-semibold text-slate-700 block">
              শপের নাম
            </label>
            <input
              id="cfg-storeName"
              type="text"
              required
              maxLength={60}
              value={draft.storeName}
              onChange={(e) => update('storeName', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950 focus:outline-none focus:bg-white focus:border-slate-600"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-tagline" className="text-xs font-semibold text-slate-700 block">
              ট্যাগলাইন
            </label>
            <input
              id="cfg-tagline"
              type="text"
              required
              maxLength={120}
              value={draft.tagline}
              onChange={(e) => update('tagline', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950 focus:outline-none focus:bg-white focus:border-slate-600"
            />
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-700 block">কালার থিম প্রিসেট</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PRESET_LIST.map((presetId) => {
              const t = THEME_PRESETS[presetId];
              const active = draft.themePreset === presetId;
              return (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => update('themePreset', presetId)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${t.swatchClass}`} />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.showReviews}
              onChange={(e) => update('showReviews', e.target.checked)}
              className="w-4 h-4 accent-blue-700"
            />
            <span>রিভিউ সেকশন দেখান</span>
          </label>
          <label className="inline-flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.showFaq}
              onChange={(e) => update('showFaq', e.target.checked)}
              className="w-4 h-4 accent-blue-700"
            />
            <span>FAQ সেকশন দেখান</span>
          </label>
        </div>
      </div>

      {/* Announcement Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#071426]">উপরের নোটিশ ব্যানার</h3>
            <p className="text-xs text-slate-500 mt-0.5">বিশেষ অফার বা জরুরি ঘোষণার জন্য ব্যবহার করুন।</p>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-slate-800 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={draft.announcementEnabled}
              onChange={(e) => update('announcementEnabled', e.target.checked)}
              className="w-4 h-4 accent-blue-700"
            />
            <span>চালু</span>
          </label>
        </div>

        <input
          type="text"
          maxLength={180}
          aria-label="নোটিশ ব্যানারের লেখা"
          value={draft.announcementText}
          onChange={(e) => update('announcementText', e.target.value)}
          placeholder="যেমন: আজ ১,০৫০ কয়েন মাত্র ৳৯৫০ টাকা!"
          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950 focus:outline-none focus:bg-white focus:border-slate-600"
        />
      </div>

      {/* Hero Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#071426]">হিরো ব্যানার কাস্টমাইজেশন</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="cfg-heroTitle" className="text-xs font-semibold text-slate-700 block">
              মূল শিরোনাম
            </label>
            <input
              id="cfg-heroTitle"
              type="text"
              maxLength={120}
              value={draft.heroTitle}
              onChange={(e) => update('heroTitle', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-heroHighlight" className="text-xs font-semibold text-slate-700 block">
              রঙিন হাইলাইট লাইন
            </label>
            <input
              id="cfg-heroHighlight"
              type="text"
              maxLength={100}
              value={draft.heroHighlight}
              onChange={(e) => update('heroHighlight', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="cfg-heroSub" className="text-xs font-semibold text-slate-700 block">
            বিবরণ
          </label>
          <textarea
            id="cfg-heroSub"
            rows={2}
            maxLength={320}
            value={draft.heroSubtitle}
            onChange={(e) => update('heroSubtitle', e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="cfg-heroCta" className="text-xs font-semibold text-slate-700 block">
              প্রধান বাটনের লেখা
            </label>
            <input
              id="cfg-heroCta"
              type="text"
              maxLength={50}
              value={draft.heroCtaText}
              onChange={(e) => update('heroCtaText', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-heroSec" className="text-xs font-semibold text-slate-700 block">
              দ্বিতীয় লিংকের লেখা
            </label>
            <input
              id="cfg-heroSec"
              type="text"
              maxLength={50}
              value={draft.heroSecondaryText}
              onChange={(e) => update('heroSecondaryText', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="cfg-heroImg" className="text-xs font-semibold text-slate-700 block">
            হিরো ব্যানার ছবির লিংক
          </label>
          <input
            id="cfg-heroImg"
            type="text"
            maxLength={500}
            value={draft.heroImageUrl}
            onChange={(e) => update('heroImageUrl', e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
          />
          <div className="space-y-2 pt-2">
            <p className="text-xs text-slate-500">অথবা সেভ করা ছবি থেকে নির্বাচন করুন:</p>
            <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
              {SAVED_IMAGE_PRESETS.map((preset) => {
                const selected = draft.heroImageUrl === preset.url;
                return (
                  <button
                    key={preset.url + preset.label}
                    type="button"
                    onClick={() => update('heroImageUrl', preset.url)}
                    aria-pressed={selected}
                    className={`rounded-lg overflow-hidden border transition-colors cursor-pointer bg-slate-100 ${
                      selected
                        ? `${theme.accentBorderClass} ring-2 ring-blue-200`
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div className="aspect-[3/4] w-full bg-slate-200 overflow-hidden">
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className={`w-full h-full ${preset.portrait ? 'object-contain p-0.5 bg-[#071426]' : 'object-cover'}`}
                      />
                    </div>
                    <span className="block px-1 py-1 text-[10px] font-semibold text-slate-700 truncate text-center">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="space-y-1.5">
            <label htmlFor="cfg-stat1" className="text-xs font-semibold text-slate-700 block">
              তথ্য ১
            </label>
            <input
              id="cfg-stat1"
              type="text"
              maxLength={30}
              value={draft.statOrdersLabel}
              onChange={(e) => update('statOrdersLabel', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-950"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cfg-stat2" className="text-xs font-semibold text-slate-700 block">
              তথ্য ২
            </label>
            <input
              id="cfg-stat2"
              type="text"
              maxLength={30}
              value={draft.statDeliveryLabel}
              onChange={(e) => update('statDeliveryLabel', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-950"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cfg-stat3" className="text-xs font-semibold text-slate-700 block">
              তথ্য ৩
            </label>
            <input
              id="cfg-stat3"
              type="text"
              maxLength={30}
              value={draft.statTrustLabel}
              onChange={(e) => update('statTrustLabel', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-950"
            />
          </div>
        </div>
      </div>

      {/* Footer Disclaimer */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <label htmlFor="cfg-disclaimer" className="text-base font-bold text-[#071426] block">
          ফুটার ডিসক্লেইমার
        </label>
        <textarea
          id="cfg-disclaimer"
          rows={2}
          maxLength={320}
          value={draft.footerDisclaimer}
          onChange={(e) => update('footerDisclaimer', e.target.value)}
          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className={`px-6 py-3 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-50 ${theme.accentBgClass} ${theme.accentBgHoverClass} ${theme.accentOnColorClass}`}
        >
          {saving ? 'সেভ হচ্ছে...' : 'স্টোর সেটিংস সেভ করুন'}
        </button>
      </div>
    </form>
  );
};
