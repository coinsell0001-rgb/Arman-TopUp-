import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { CoinPackage, PackageCategory } from '../../types';
import {
  COIN_IMAGE_PATH,
  SAVED_IMAGE_PRESETS,
} from '../../data/defaultStore';
import { formatBDT, getCategoryLabel, ThemeTokens } from '../../utils/storeLogic';

interface ProductsEditorProps {
  products: CoinPackage[];
  theme: ThemeTokens;
  onAdd: (pkg: CoinPackage) => Promise<void>;
  onUpdate: (pkg: CoinPackage) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const EMPTY_FORM: CoinPackage = {
  id: '',
  title: '',
  coins: 0,
  bonusCoins: 0,
  price: 100,
  originalPrice: 0,
  category: 'coins',
  badge: '',
  image: COIN_IMAGE_PATH,
  popular: false,
  inStock: true,
  sortOrder: 10,
  description: '',
};

export const ProductsEditor: React.FC<ProductsEditorProps> = ({
  products,
  theme,
  onAdd,
  onUpdate,
  onDelete,
}) => {
  const [form, setForm] = useState<CoinPackage>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const handleEdit = (pkg: CoinPackage) => {
    setForm(pkg);
    setEditingId(pkg.id);
    setNotice('');
  };

  const resetForm = () => {
    setForm({ ...EMPTY_FORM, sortOrder: products.length + 1 });
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || form.price <= 0) return;

    setSaving(true);
    setNotice('');
    try {
      if (editingId) {
        await onUpdate(form);
        setNotice('প্যাকেজ আপডেট হয়েছে।');
      } else {
        await onAdd({ ...form, id: `pkg-${Date.now()}` });
        setNotice('নতুন প্যাকেজ যুক্ত হয়েছে।');
      }
      resetForm();
    } catch {
      setNotice('প্যাকেজ সেভ করতে সমস্যা হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#071426]">
            {editingId ? 'প্যাকেজ এডিট করুন' : 'নতুন প্যাকেজ যোগ করুন'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-500 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
            >
              বাতিল
            </button>
          )}
        </div>

        {notice && (
          <div className="rounded-lg bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-xs text-slate-900">
            {notice}
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="pkg-title" className="text-xs font-semibold text-slate-700 block">
            প্যাকেজের নাম *
          </label>
          <input
            id="pkg-title"
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="যেমন: 1,500 eFootball Coins"
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="pkg-price" className="text-xs font-semibold text-slate-700 block">
              বিক্রয় মূল্য (৳) *
            </label>
            <input
              id="pkg-price"
              type="number"
              min={1}
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950 font-mono tabular-nums"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pkg-orig" className="text-xs font-semibold text-slate-700 block">
              আগের মূল্য (ঐচ্ছিক)
            </label>
            <input
              id="pkg-orig"
              type="number"
              min={0}
              value={form.originalPrice}
              onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950 font-mono tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="pkg-coins" className="text-xs font-semibold text-slate-700 block">
              কয়েন সংখ্যা
            </label>
            <input
              id="pkg-coins"
              type="number"
              min={0}
              value={form.coins}
              onChange={(e) => setForm({ ...form, coins: Number(e.target.value) })}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950 font-mono tabular-nums"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pkg-bonus" className="text-xs font-semibold text-slate-700 block">
              বোনাস কয়েন
            </label>
            <input
              id="pkg-bonus"
              type="number"
              min={0}
              value={form.bonusCoins}
              onChange={(e) => setForm({ ...form, bonusCoins: Number(e.target.value) })}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-950 font-mono tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="pkg-cat" className="text-xs font-semibold text-slate-700 block">
              ক্যাটাগরি
            </label>
            <select
              id="pkg-cat"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as PackageCategory })}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-950"
            >
              <option value="coins">কয়েন প্যাক</option>
              <option value="webcoin">Web Coin Offer</option>
              <option value="starter">Starter Set</option>
              <option value="special">স্পেশাল / প্লেয়ার প্যাক</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pkg-badge" className="text-xs font-semibold text-slate-700 block">
              ট্যাগ / ব্যাজ
            </label>
            <input
              id="pkg-badge"
              type="text"
              maxLength={40}
              value={form.badge}
              onChange={(e) => setForm({ ...form, badge: e.target.value })}
              placeholder="Best Seller"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-950"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pkg-img" className="text-xs font-semibold text-slate-700 block">
            ছবির লিংক
          </label>
          <input
            id="pkg-img"
            type="text"
            maxLength={500}
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-950"
          />
          <div className="space-y-2 pt-1.5">
            <p className="text-[11px] text-slate-500">সেভ করা ছবি থেকে নির্বাচন করুন:</p>
            <div className="grid grid-cols-4 sm:grid-cols-4 gap-2">
              {SAVED_IMAGE_PRESETS.map((preset) => {
                const selected = form.image === preset.url;
                return (
                  <button
                    key={preset.url + preset.label}
                    type="button"
                    onClick={() => setForm({ ...form, image: preset.url })}
                    aria-pressed={selected}
                    className={`group rounded-lg overflow-hidden border text-left transition-colors cursor-pointer bg-slate-100 ${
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

        <div className="space-y-1.5">
          <label htmlFor="pkg-desc" className="text-xs font-semibold text-slate-700 block">
            সংক্ষিপ্ত বিবরণ
          </label>
          <textarea
            id="pkg-desc"
            rows={2}
            maxLength={240}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-950"
          />
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.inStock}
              onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
              className="w-4 h-4 accent-blue-700"
            />
            <span>স্টক চালু</span>
          </label>
          <div className="flex items-center gap-2">
            <label htmlFor="pkg-sort" className="text-xs text-slate-500">
              ক্রম
            </label>
            <input
              id="pkg-sort"
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
              className="w-20 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-950 font-mono tabular-nums"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className={`w-full py-2.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${theme.accentBgClass} ${theme.accentBgHoverClass} ${theme.accentOnColorClass}`}
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'সেভ হচ্ছে...' : editingId ? 'পরিবর্তন সেভ করুন' : 'প্যাকেজ যোগ করুন'}</span>
        </button>
      </form>

      {/* Product list */}
      <div className="lg:col-span-7 space-y-3">
        <h3 className="text-base font-bold text-[#071426]">বর্তমান প্যাকেজসমূহ ({products.length})</h3>
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {products.map((pkg) => (
            <div key={pkg.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-bold text-[#071426] truncate">{pkg.title}</p>
                <p className="text-xs text-slate-500 tabular-nums">
                  <span className="font-mono font-semibold text-slate-800">{formatBDT(pkg.price)}</span> ·{' '}
                  {getCategoryLabel(pkg.category)} ·{' '}
                  <span className={pkg.inStock ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                    {pkg.inStock ? 'স্টকে আছে' : 'স্টক আউট'}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(pkg)}
                  aria-label={`${pkg.title} এডিট করুন`}
                  className="p-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                {confirmDeleteId === pkg.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await onDelete(pkg.id);
                        setConfirmDeleteId(null);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      নিশ্চিত
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
                    >
                      না
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(pkg.id)}
                    aria-label={`${pkg.title} ডিলিট করুন`}
                    className="p-2 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
