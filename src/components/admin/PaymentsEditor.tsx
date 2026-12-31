import React, { useState } from 'react';
import { StoreSettings } from '../../types';
import { ThemeTokens } from '../../utils/storeLogic';

interface PaymentsEditorProps {
  settings: StoreSettings;
  theme: ThemeTokens;
  onSave: (next: StoreSettings) => Promise<void>;
}

export const PaymentsEditor: React.FC<PaymentsEditorProps> = ({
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
      setNotice('পেমেন্ট ও যোগাযোগের তথ্য সেভ হয়েছে।');
    } catch {
      setNotice('তথ্য সেভ করতে সমস্যা হয়েছে।');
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

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h3 className="text-base font-bold text-[#071426]">পেমেন্ট মাধ্যম ও নাম্বার</h3>
          <p className="text-xs text-slate-500 mt-0.5">চেকআউটে কোন কোন মাধ্যম দেখাবে এবং কোন নাম্বারে টাকা পাঠাবে তা সেট করুন।</p>
        </div>

        {/* bKash */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center py-3 border-t border-slate-100">
          <label className="sm:col-span-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.bkashEnabled}
              onChange={(e) => update('bkashEnabled', e.target.checked)}
              className="w-4 h-4 accent-blue-700"
            />
            <span>বিকাশ (bKash)</span>
          </label>
          <input
            type="text"
            maxLength={50}
            aria-label="bKash নাম্বার"
            value={draft.bkashNumber}
            onChange={(e) => update('bkashNumber', e.target.value)}
            placeholder="017xxxxxxxx"
            className="sm:col-span-6 bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-950 font-mono tabular-nums"
          />
          <select
            aria-label="bKash ধরন"
            value={draft.bkashType}
            onChange={(e) => update('bkashType', e.target.value)}
            className="sm:col-span-3 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-950"
          >
            <option value="Personal">Personal</option>
            <option value="Agent">Agent</option>
            <option value="Merchant">Merchant</option>
          </select>
        </div>

        {/* Nagad */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center py-3 border-t border-slate-100">
          <label className="sm:col-span-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.nagadEnabled}
              onChange={(e) => update('nagadEnabled', e.target.checked)}
              className="w-4 h-4 accent-blue-700"
            />
            <span>নগদ (Nagad)</span>
          </label>
          <input
            type="text"
            maxLength={50}
            aria-label="Nagad নাম্বার"
            value={draft.nagadNumber}
            onChange={(e) => update('nagadNumber', e.target.value)}
            placeholder="018xxxxxxxx"
            className="sm:col-span-6 bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-950 font-mono tabular-nums"
          />
          <select
            aria-label="Nagad ধরন"
            value={draft.nagadType}
            onChange={(e) => update('nagadType', e.target.value)}
            className="sm:col-span-3 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-950"
          >
            <option value="Personal">Personal</option>
            <option value="Agent">Agent</option>
            <option value="Merchant">Merchant</option>
          </select>
        </div>

        {/* Rocket */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center py-3 border-t border-slate-100">
          <label className="sm:col-span-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.rocketEnabled}
              onChange={(e) => update('rocketEnabled', e.target.checked)}
              className="w-4 h-4 accent-blue-700"
            />
            <span>রকেট (Rocket)</span>
          </label>
          <input
            type="text"
            maxLength={50}
            aria-label="Rocket নাম্বার"
            value={draft.rocketNumber}
            onChange={(e) => update('rocketNumber', e.target.value)}
            placeholder="019xxxxxxxx"
            className="sm:col-span-6 bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-950 font-mono tabular-nums"
          />
          <select
            aria-label="Rocket ধরন"
            value={draft.rocketType}
            onChange={(e) => update('rocketType', e.target.value)}
            className="sm:col-span-3 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-950"
          >
            <option value="Personal">Personal</option>
            <option value="Agent">Agent</option>
            <option value="Merchant">Merchant</option>
          </select>
        </div>

        {/* Binance */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center py-3 border-t border-slate-100">
          <label className="sm:col-span-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.binanceEnabled}
              onChange={(e) => update('binanceEnabled', e.target.checked)}
              className="w-4 h-4 accent-blue-700"
            />
            <span>Binance Pay</span>
          </label>
          <input
            type="text"
            maxLength={80}
            aria-label="Binance Pay ID"
            value={draft.binanceId}
            onChange={(e) => update('binanceId', e.target.value)}
            placeholder="Pay ID"
            className="sm:col-span-9 bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-950 font-mono"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#071426]">যোগাযোগ ও ডেলিভারি সময়</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="cfg-wa" className="text-xs font-semibold text-slate-700 block">
              WhatsApp নাম্বার
            </label>
            <input
              id="cfg-wa"
              type="text"
              maxLength={30}
              value={draft.whatsappNumber}
              onChange={(e) => update('whatsappNumber', e.target.value)}
              placeholder="017xxxxxxxx"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950 font-mono tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-email" className="text-xs font-semibold text-slate-700 block">
              সাপোর্ট ইমেইল
            </label>
            <input
              id="cfg-email"
              type="email"
              maxLength={120}
              value={draft.supportEmail}
              onChange={(e) => update('supportEmail', e.target.value)}
              placeholder="support@yourshop.com"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="cfg-fb" className="text-xs font-semibold text-slate-700 block">
            Facebook পেজ লিংক
          </label>
          <input
            id="cfg-fb"
            type="url"
            maxLength={250}
            value={draft.facebookUrl}
            onChange={(e) => update('facebookUrl', e.target.value)}
            placeholder="https://facebook.com/yourpage"
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="cfg-hours" className="text-xs font-semibold text-slate-700 block">
            ডেলিভারি সময়সূচি
          </label>
          <input
            id="cfg-hours"
            type="text"
            maxLength={160}
            value={draft.deliveryHours}
            onChange={(e) => update('deliveryHours', e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className={`px-6 py-3 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-50 ${theme.accentBgClass} ${theme.accentBgHoverClass} ${theme.accentOnColorClass}`}
        >
          {saving ? 'সেভ হচ্ছে...' : 'পেমেন্ট তথ্য সেভ করুন'}
        </button>
      </div>
    </form>
  );
};
