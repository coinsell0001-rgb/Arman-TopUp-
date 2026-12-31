import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Copy, ExternalLink, ShieldCheck } from 'lucide-react';
import {
  CoinPackage,
  LoginMethod,
  Order,
  PackageCategory,
  PaymentMethod,
  StoreSettings,
} from '../types';
import {
  buildWhatsappOrderUrl,
  computeDiscountPercent,
  computePricePer100Coins,
  filterProductsByCategory,
  findBestValuePackageId,
  formatBDT,
  generateOrderId,
  getCategoryLabel,
  getEnabledPaymentOptions,
  safeExternalUrl,
  ThemeTokens,
  validateOrderInput,
} from '../utils/storeLogic';
import { PLAYER_CARD_PATHS } from '../data/defaultStore';

interface ExpressTopUpDeskProps {
  products: CoinPackage[];
  selectedProduct: CoinPackage | null;
  onSelectProduct: (pkg: CoinPackage) => void;
  settings: StoreSettings;
  theme: ThemeTokens;
  currentUser: User | null;
  cloudCatalogReady: boolean;
  onSignIn: () => Promise<User | null>;
  onSubmitOrder: (order: Order, saveToCloud: boolean) => Promise<void>;
}

const LOGIN_METHODS: { id: LoginMethod; label: string; placeholder: string }[] = [
  { id: 'konami', label: 'Konami ID', placeholder: 'player@gmail.com' },
  { id: 'userid', label: 'User ID', placeholder: '123-456-789' },
  { id: 'google', label: 'Google', placeholder: 'player@gmail.com' },
  { id: 'apple', label: 'Apple ID', placeholder: 'player@icloud.com' },
];

const CATEGORIES: { id: 'all' | PackageCategory; label: string }[] = [
  { id: 'all', label: 'সবগুলো' },
  { id: 'coins', label: 'কয়েন প্যাক' },
  { id: 'webcoin', label: 'Web Coin' },
  { id: 'starter', label: 'Starter Set' },
  { id: 'special', label: 'প্লেয়ার / স্পেশাল' },
];

function CoinEmblem({ active }: { active: boolean }) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle
        cx="16"
        cy="16"
        r="14"
        fill={active ? '#F59E0B' : '#FEF3C7'}
        stroke={active ? '#B45309' : '#D97706'}
        strokeWidth="1.75"
      />
      <circle
        cx="16"
        cy="16"
        r="9.5"
        stroke={active ? '#78350F' : '#B45309'}
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      <polygon
        points="16,9.5 21.5,13.5 19.4,20 12.6,20 10.5,13.5"
        fill={active ? '#FEF3C7' : '#F59E0B'}
        stroke="#92400E"
        strokeWidth="1"
      />
    </svg>
  );
}

export const ExpressTopUpDesk: React.FC<ExpressTopUpDeskProps> = ({
  products,
  selectedProduct,
  onSelectProduct,
  settings,
  theme,
  currentUser,
  cloudCatalogReady,
  onSignIn,
  onSubmitOrder,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | PackageCategory>('all');

  const paymentOptions = getEnabledPaymentOptions(settings);
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('konami');
  const [accountIdentifier, setAccountIdentifier] = useState('');
  const [inGameName, setInGameName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    paymentOptions[0]?.id ?? 'bkash',
  );
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [phone, setPhone] = useState('');
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const activeCategoryProducts =
    selectedCategory === 'all'
      ? filterProductsByCategory(
          products.filter((p) => !PLAYER_CARD_PATHS.includes(safeExternalUrl(p.image, ''))),
          'all',
        )
      : filterProductsByCategory(
          products.filter((p) =>
            ['coins', 'webcoin', 'starter', 'special', 'matchpass', 'account'].includes(p.category),
          ),
          selectedCategory,
        );
  const bestValueId = findBestValuePackageId(products, PLAYER_CARD_PATHS);

  const currentSelection =
    selectedProduct ??
    activeCategoryProducts.find((p) => p.popular && p.inStock) ??
    activeCategoryProducts.find((p) => p.inStock) ??
    products[0] ??
    null;

  const selectedPayment =
    paymentOptions.find((p) => p.id === paymentMethod) ?? paymentOptions[0];

  useEffect(() => {
    if (paymentOptions.length > 0 && !paymentOptions.some((p) => p.id === paymentMethod)) {
      setPaymentMethod(paymentOptions[0].id);
    }
  }, [paymentOptions, paymentMethod]);

  const activeLoginOption =
    LOGIN_METHODS.find((m) => m.id === loginMethod) ?? LOGIN_METHODS[0];

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handlePackageClick = (pkg: CoinPackage) => {
    if (!pkg.inStock) return;
    onSelectProduct(pkg);
    setErrorMsg('');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      document.getElementById('express-checkout')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!currentSelection || !currentSelection.inStock) {
      setErrorMsg('অনুগ্রহ করে একটি সক্রিয় প্যাকেজ নির্বাচন করুন।');
      return;
    }

    const validationError = validateOrderInput({
      accountIdentifier,
      senderNumber,
      trxId,
      phone,
    });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    if (!selectedPayment) {
      setErrorMsg('বর্তমানে কোনো পেমেন্ট মাধ্যম সক্রিয় নেই।');
      return;
    }

    const canSaveCloud = Boolean(currentUser && currentUser.emailVerified && cloudCatalogReady);
    const nowLabel = `${new Date().toLocaleTimeString('bn-BD', {
      hour: '2-digit',
      minute: '2-digit',
    })}, ${new Date().toLocaleDateString('bn-BD')}`;

    const newOrder: Order = {
      orderId: generateOrderId(),
      userId: currentUser?.uid ?? 'guest-local',
      packageId: currentSelection.id,
      packageTitle: currentSelection.title,
      price: currentSelection.price,
      loginMethod,
      accountIdentifier: accountIdentifier.trim(),
      inGameName: inGameName.trim(),
      phone: phone.trim(),
      paymentMethod: selectedPayment.id,
      senderNumber: senderNumber.trim(),
      trxId: trxId.trim().toUpperCase(),
      status: 'pending',
      adminNote: '',
      createdAtLabel: nowLabel,
      source: canSaveCloud ? 'cloud' : 'local',
    };

    setSubmitting(true);
    try {
      await onSubmitOrder(newOrder, canSaveCloud);
      setAccountIdentifier('');
      setInGameName('');
      setSenderNumber('');
      setTrxId('');
      setPhone('');
    } catch {
      setErrorMsg('অর্ডার জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন অথবা WhatsApp-এ যোগাযোগ করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSigningIn(true);
    try {
      await onSignIn();
    } catch {
      setErrorMsg('Google লগইন সম্পন্ন হয়নি। চাইলে সরাসরি অর্ডার সাবমিট করে WhatsApp-এ পাঠান।');
    } finally {
      setSigningIn(false);
    }
  };

  const previewWhatsappUrl = currentSelection
    ? buildWhatsappOrderUrl(settings, {
        orderId: 'DRAFT',
        userId: 'guest',
        packageId: currentSelection.id,
        packageTitle: currentSelection.title,
        price: currentSelection.price,
        loginMethod,
        accountIdentifier: accountIdentifier || '-',
        inGameName,
        phone: phone || '-',
        paymentMethod: selectedPayment?.id ?? 'bkash',
        senderNumber: senderNumber || '-',
        trxId: trxId || '-',
        status: 'pending',
        adminNote: '',
        createdAtLabel: '',
      })
    : '#';

  return (
    <section id="catalog" className="py-12 lg:py-16 bg-[#F5F7FA] scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div className="space-y-1">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#071426]">
              এক্সপ্রেস টপ-আপ ডেস্ক
            </h2>
            <p className="text-sm text-slate-600">
              বাম পাশ থেকে প্যাকেজ নির্বাচন করুন, ডান পাশের ফর্ম পূরণ করে সরাসরি অর্ডার সম্পন্ন করুন।
            </p>
          </div>

          {/* Interactive Category Segmented Control */}
          <div
            role="tablist"
            aria-label="প্যাকেজ ক্যাটাগরি"
            className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg overflow-x-auto max-w-full self-start"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? `${theme.accentBgClass} ${theme.accentOnColorClass}`
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Package Selector Matrix */}
          <div className="lg:col-span-7 space-y-6">
            {activeCategoryProducts.length === 0 ? (
              <div className="rounded-xl bg-white border border-slate-200 p-12 text-center space-y-1.5">
                <p className="text-base font-semibold text-slate-900">এই ক্যাটাগরিতে কোনো প্যাকেজ নেই</p>
                <p className="text-sm text-slate-500">অন্য ক্যাটাগরি নির্বাচন করুন বা অ্যাডমিন প্যানেল থেকে নতুন প্যাকেজ যোগ করুন।</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {activeCategoryProducts.map((pkg) => {
                  const isSelected = currentSelection?.id === pkg.id;
                  const discount = computeDiscountPercent(pkg.price, pkg.originalPrice);
                  const isPlayerCard = PLAYER_CARD_PATHS.includes(safeExternalUrl(pkg.image, ''));
                  const unitRate = isPlayerCard
                    ? null
                    : computePricePer100Coins(pkg.price, pkg.coins, pkg.bonusCoins);
                  const isBestValue = !isPlayerCard && pkg.id === bestValueId;

                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      disabled={!pkg.inStock}
                      aria-pressed={isSelected}
                      onClick={() => handlePackageClick(pkg)}
                      className={`group text-left w-full rounded-xl p-4 border transition-all duration-150 flex flex-col justify-between gap-4 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        isSelected
                          ? `bg-white ${theme.accentBorderClass} ring-2 ring-offset-1 shadow-sm`
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                      }`}
                      style={
                        isSelected
                          ? ({ '--tw-ring-color': theme.accentSoftHex } as React.CSSProperties)
                          : undefined
                      }
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {isPlayerCard ? (
                            <img
                              src={safeExternalUrl(pkg.image, '')}
                              alt={pkg.title}
                              referrerPolicy="no-referrer"
                              className="w-11 h-14 object-contain rounded-md bg-[#071426] p-0.5 shrink-0"
                            />
                          ) : (
                            <CoinEmblem active={isSelected} />
                          )}
                          <div className="min-w-0">
                            <p className="text-base font-bold text-[#071426] leading-tight truncate">
                              {!isPlayerCard && pkg.coins > 0
                                ? `${pkg.coins.toLocaleString('en-US')} Coins`
                                : pkg.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 truncate">
                              {getCategoryLabel(pkg.category)}
                              {!isPlayerCard && pkg.bonusCoins > 0 && (
                                <>
                                  <span aria-hidden="true"> · </span>
                                  <span className={`font-semibold ${theme.accentTextClass}`}>
                                    +{pkg.bonusCoins} বোনাস
                                  </span>
                                </>
                              )}
                              {isBestValue && (
                                <>
                                  <span aria-hidden="true"> · </span>
                                  <span className="font-semibold text-amber-700">সেরা ভ্যালু</span>
                                </>
                              )}
                              {!isBestValue && pkg.popular && (
                                <>
                                  <span aria-hidden="true"> · </span>
                                  <span className={`font-semibold ${theme.accentTextClass}`}>জনপ্রিয়</span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isSelected
                              ? `${theme.accentBgClass} border-transparent text-white`
                              : 'border-slate-300 bg-white'
                          }`}
                          aria-hidden="true"
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2 pt-3 border-t border-slate-100 tabular-nums">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold font-mono text-[#071426]">
                            {formatBDT(pkg.price)}
                          </span>
                          {discount > 0 && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatBDT(pkg.originalPrice)}
                            </span>
                          )}
                        </div>

                        <span className="text-xs text-slate-500 font-medium">
                          {!pkg.inStock
                            ? 'স্টক আউট'
                            : unitRate !== null
                            ? `৳${unitRate}/১০০ কয়েন`
                            : discount > 0
                            ? `${discount}% ছাড়`
                            : pkg.badge || 'ইন স্টক'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Concise 3-Step Ordering Guide */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <p className="text-xs font-semibold text-slate-400">০১. প্যাকেজ বাছাই</p>
                <p className="text-sm font-semibold text-slate-900 mt-1">কয়েন বা প্লেয়ার কার্ড নিন</p>
              </div>
              <div className="sm:border-l sm:border-slate-100 sm:pl-5">
                <p className="text-xs font-semibold text-slate-400">০২. পেমেন্ট তথ্য</p>
                <p className="text-sm font-semibold text-slate-900 mt-1">Send Money করে TrxID দিন</p>
              </div>
              <div className="sm:border-l sm:border-slate-100 sm:pl-5">
                <p className="text-xs font-semibold text-slate-400">০৩. দ্রুত ডেলিভারি</p>
                <p className="text-sm font-semibold text-slate-900 mt-1">৫–১৫ মিনিটে অ্যাকাউন্টে পাবেন</p>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Live Express Checkout Form */}
          <aside
            id="express-checkout"
            className="lg:col-span-5 lg:sticky lg:top-[104px] bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm scroll-mt-24"
          >
            {/* Selected Pack Summary Header */}
            <div className="bg-[#071426] text-white px-5 py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] text-slate-300 font-medium">নির্বাচিত প্যাকেজ</p>
                <h3 className="text-lg font-bold truncate mt-0.5">
                  {currentSelection ? currentSelection.title : 'প্যাকেজ নির্বাচন করুন'}
                </h3>
              </div>
              {currentSelection && (
                <div className="text-right shrink-0 tabular-nums">
                  <p className="text-[11px] text-slate-300">মোট মূল্য</p>
                  <p className="text-xl font-bold font-mono text-white leading-none mt-0.5">
                    {formatBDT(currentSelection.price)}
                  </p>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                >
                  {errorMsg}
                </div>
              )}

              {/* Step 1: Account Method */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700 block">
                  ১. অ্যাকাউন্টের মাধ্যম ও তথ্য
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {LOGIN_METHODS.map((m) => {
                    const active = loginMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setLoginMethod(m.id)}
                        className={`py-1.5 px-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap truncate cursor-pointer ${
                          active
                            ? `${theme.accentSoftBgClass} ${theme.accentBorderClass} ${theme.accentTextClass}`
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label htmlFor="desk-account" className="text-[11px] font-medium text-slate-700 block">
                      {activeLoginOption.label} *
                    </label>
                    <input
                      id="desk-account"
                      type="text"
                      required
                      value={accountIdentifier}
                      onChange={(e) => setAccountIdentifier(e.target.value)}
                      placeholder={activeLoginOption.placeholder}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="desk-ign" className="text-[11px] font-medium text-slate-700 block">
                      ইন-গেম নাম (ঐচ্ছিক)
                    </label>
                    <input
                      id="desk-ign"
                      type="text"
                      value={inGameName}
                      onChange={(e) => setInGameName(e.target.value)}
                      placeholder="যেমন: ArmanXI"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-500"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Payment Method */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                <span className="text-xs font-semibold text-slate-700 block pt-2">
                  ২. পেমেন্ট মাধ্যম নির্বাচন করুন
                </span>

                {paymentOptions.length === 0 ? (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    অ্যাডমিন প্যানেল থেকে অন্তত একটি পেমেন্ট নাম্বার চালু করুন।
                  </p>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {paymentOptions.map((opt) => {
                        const active = selectedPayment?.id === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPaymentMethod(opt.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                              active
                                ? `${theme.accentSoftBgClass} ${theme.accentBorderClass} ${theme.accentTextClass}`
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            {opt.label.split(' ')[0]}
                          </button>
                        );
                      })}
                    </div>

                    {selectedPayment && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] text-slate-500">
                            {selectedPayment.label} · {selectedPayment.accountType}
                          </p>
                          <p className="text-base font-mono font-bold text-[#071426] tabular-nums tracking-wide truncate">
                            {selectedPayment.account}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {selectedPayment.instruction}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(selectedPayment.account)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copied ? 'কপি হয়েছে' : 'কপি'}</span>
                        </button>
                      </div>
                    )}
                  </>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label htmlFor="desk-sender" className="text-[11px] font-medium text-slate-700 block">
                      সেন্ডার নাম্বার / Pay ID *
                    </label>
                    <input
                      id="desk-sender"
                      type="text"
                      required
                      value={senderNumber}
                      onChange={(e) => setSenderNumber(e.target.value)}
                      placeholder="017xxxxxxxx"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-950 font-mono tabular-nums placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="desk-trx" className="text-[11px] font-medium text-slate-700 block">
                      ট্রানজেকশন আইডি (TrxID) *
                    </label>
                    <input
                      id="desk-trx"
                      type="text"
                      required
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                      placeholder="9N8K7L6M"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-950 uppercase font-mono placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="desk-phone" className="text-[11px] font-medium text-slate-700 block">
                    আপনার WhatsApp নাম্বার *
                  </label>
                  <input
                    id="desk-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017xxxxxxxx"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-950 font-mono tabular-nums placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-500"
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${theme.accentTextClass}`} />
                <span>পাসওয়ার্ড নেওয়া হয় না · কনফার্ম হলে WhatsApp-এ যোগাযোগ করা হবে।</span>
              </p>

              {!currentUser && cloudCatalogReady && (
                <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-3">
                  <p className="text-[11px] text-slate-600">
                    ক্লাউডে অর্ডার সেভ করতে Google লগইন করুন।
                  </p>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={handleGoogleSignIn}
                    className="px-2.5 py-1 rounded-md bg-[#071426] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {signingIn ? 'লগইন...' : 'Google লগইন'}
                  </button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2 pt-0.5">
                <button
                  type="submit"
                  disabled={submitting || !selectedPayment || !currentSelection?.inStock}
                  className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 ${theme.accentBgClass} ${theme.accentBgHoverClass} ${theme.accentOnColorClass}`}
                >
                  {submitting
                    ? 'অর্ডার জমা হচ্ছে...'
                    : currentSelection
                    ? `অর্ডার কনফার্ম (${formatBDT(currentSelection.price)})`
                    : 'অর্ডার কনফার্ম করুন'}
                </button>
                <a
                  href={previewWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <span>WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </form>
          </aside>
        </div>
      </div>
    </section>
  );
};
