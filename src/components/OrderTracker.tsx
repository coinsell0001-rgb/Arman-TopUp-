import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Search } from 'lucide-react';
import { Order, OrderStatusSummary, StoreSettings } from '../types';
import {
  buildWhatsappOrderUrl,
  formatBDT,
  getStatusLabel,
  ThemeTokens,
} from '../utils/storeLogic';
import { lookupOrderStatusById } from '../services/storeService';

interface OrderTrackerProps {
  settings: StoreSettings;
  theme: ThemeTokens;
  localOrders: Order[];
  latestOrder: Order | null;
  onCloseLatestModal: () => void;
}

function statusBadgeStyle(status: Order['status']): string {
  switch (status) {
    case 'completed':
      return 'text-emerald-700';
    case 'processing':
      return 'text-blue-700';
    case 'cancelled':
      return 'text-rose-700';
    default:
      return 'text-amber-700';
  }
}

function statusStepIndex(status: Order['status']): number {
  switch (status) {
    case 'pending':
      return 0;
    case 'processing':
      return 1;
    case 'completed':
      return 2;
    case 'cancelled':
      return -1;
  }
}

export const OrderTracker: React.FC<OrderTrackerProps> = ({
  settings,
  theme,
  localOrders,
  latestOrder,
  onCloseLatestModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [results, setResults] = useState<OrderStatusSummary[]>([]);
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyId = async (orderId: string) => {
    try {
      await navigator.clipboard.writeText(orderId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      setCopiedId(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;

    setSearching(true);
    setSearched(true);
    const matches: OrderStatusSummary[] = [];
    const seen = new Set<string>();

    try {
      const cloudStatus = await lookupOrderStatusById(q);
      if (cloudStatus) {
        matches.push(cloudStatus);
        seen.add(cloudStatus.orderId.toUpperCase());
      }
    } catch {
      // Ignore network/offline lookup errors and fall through to local matches
    }

    const lower = q.toLowerCase();
    for (const o of localOrders) {
      if (
        !seen.has(o.orderId.toUpperCase()) &&
        (o.orderId.toLowerCase().includes(lower) ||
          o.phone.includes(q) ||
          o.trxId.toLowerCase().includes(lower))
      ) {
        matches.push({
          orderId: o.orderId,
          packageTitle: o.packageTitle,
          price: o.price,
          paymentMethod: o.paymentMethod,
          status: o.status,
          createdAtLabel: o.createdAtLabel,
        });
        seen.add(o.orderId.toUpperCase());
      }
    }

    setResults(matches);
    setSearching(false);
  };

  const STEPS = ['অর্ডার জমা', 'প্রসেসিং চলছে', 'সম্পন্ন হয়েছে'];

  return (
    <section className="py-16 bg-[#F5F7FA] min-h-[70vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {latestOrder && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-success-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseLatestModal}
          >
            <div
              className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-1">
                <h2 id="order-success-title" className="text-2xl font-bold text-[#071426]">
                  অর্ডার সফলভাবে তৈরি হয়েছে
                </h2>
                <p className="text-sm text-slate-600">
                  {latestOrder.source === 'cloud'
                    ? 'আপনার অর্ডারটি অ্যাডমিন প্যানেলে জমা হয়েছে। দ্রুত কনফার্মেশনের জন্য নিচের WhatsApp বাটনে ক্লিক করে পাঠিয়ে দিন।'
                    : 'অর্ডার রসিদ তৈরি হয়েছে। দ্রুত ডেলিভারির জন্য নিচের বাটনে ক্লিক করে WhatsApp-এ অর্ডারটি পাঠিয়ে দিন।'}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">অর্ডার আইডি</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#071426]">{latestOrder.orderId}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyId(latestOrder.orderId)}
                      aria-label="অর্ডার আইডি কপি করুন"
                      className="text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      {copiedId ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">প্যাকেজ</span>
                  <span className="text-slate-900 font-semibold">{latestOrder.packageTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">মূল্য</span>
                  <span className="text-[#071426] font-mono font-bold tabular-nums">{formatBDT(latestOrder.price)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">স্ট্যাটাস</span>
                  <span className={`font-semibold ${statusBadgeStyle(latestOrder.status)}`}>
                    {getStatusLabel(latestOrder.status)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <a
                  href={buildWhatsappOrderUrl(settings, latestOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full py-3 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${theme.accentBgClass} ${theme.accentBgHoverClass} ${theme.accentOnColorClass}`}
                >
                  <span>WhatsApp-এ অর্ডার পাঠান</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={onCloseLatestModal}
                  className="w-full py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-[#071426]">অর্ডার স্ট্যাটাস ট্র্যাক করুন</h1>
          <p className="text-sm text-slate-600">
            আপনার ইউনিক অর্ডার আইডি (যেমন: EF-ABC123) লিখে লাইভ স্ট্যাটাস দেখুন।
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor="tracker-input" className="sr-only">
              অর্ডার আইডি বা ফোন নাম্বার
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="tracker-input"
              type="text"
              required
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="অর্ডার আইডি লিখুন (যেমন: EF-ABC123)"
              className="w-full bg-white border border-slate-300 rounded-lg pl-10 pr-4 py-3 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:border-slate-600"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className={`px-6 py-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50 ${theme.accentBgClass} ${theme.accentBgHoverClass} ${theme.accentOnColorClass}`}
          >
            {searching ? 'খোঁজা হচ্ছে...' : 'স্ট্যাটাস দেখুন'}
          </button>
        </form>

        {searched && (
          <div className="space-y-4">
            {results.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-1.5">
                <p className="text-base font-bold text-[#071426]">কোনো অর্ডার পাওয়া যায়নি</p>
                <p className="text-sm text-slate-600">
                  অর্ডার আইডিটি সঠিকভাবে মিলিয়ে আবার চেষ্টা করুন অথবা WhatsApp-এ যোগাযোগ করুন।
                </p>
              </div>
            ) : (
              results.map((order) => {
                const currentStep = statusStepIndex(order.status);
                return (
                  <div
                    key={order.orderId}
                    className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                      <div>
                        <p className="text-xs text-slate-500">অর্ডার আইডি</p>
                        <p className="font-mono font-bold text-xl text-[#071426]">{order.orderId}</p>
                      </div>
                      <span className={`text-sm font-bold ${statusBadgeStyle(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>

                    {/* Visual Progress Steps */}
                    {currentStep >= 0 && (
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        {STEPS.map((label, idx) => {
                          const done = idx <= currentStep;
                          return (
                            <div key={label} className="space-y-1.5">
                              <div
                                className={`h-1.5 rounded-full ${
                                  done ? theme.accentBgClass : 'bg-slate-200'
                                }`}
                              />
                              <p
                                className={`text-xs font-semibold ${
                                  done ? 'text-[#071426]' : 'text-slate-400'
                                }`}
                              >
                                {label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm pt-1">
                      <div>
                        <p className="text-xs text-slate-500">প্যাকেজ</p>
                        <p className="text-slate-900 font-semibold mt-0.5">{order.packageTitle}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">মূল্য</p>
                        <p className="text-[#071426] font-mono font-bold tabular-nums mt-0.5">
                          {formatBDT(order.price)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">পেমেন্ট</p>
                        <p className="text-slate-900 uppercase font-medium mt-0.5">{order.paymentMethod}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">সময়</p>
                        <p className="text-slate-600 mt-0.5">{order.createdAtLabel}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {localOrders.length > 0 && !searched && (
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h2 className="text-sm font-semibold text-slate-700">এই ব্রাউজারের সাম্প্রতিক অর্ডার</h2>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
              {localOrders.slice(0, 5).map((o) => (
                <div key={o.orderId} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-bold text-[#071426]">{o.orderId}</p>
                    <p className="text-xs text-slate-500">
                      {o.packageTitle} · <span className="tabular-nums font-mono">{formatBDT(o.price)}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-xs font-bold ${statusBadgeStyle(o.status)}`}>
                      {getStatusLabel(o.status)}
                    </span>
                    <a
                      href={buildWhatsappOrderUrl(settings, o)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-xs font-semibold underline underline-offset-4 ${theme.accentTextClass}`}
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
