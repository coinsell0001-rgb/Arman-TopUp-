import {
  CoinPackage,
  Order,
  OrderStatusValue,
  PackageCategory,
  PaymentMethod,
  StoreSettings,
  ThemePreset,
} from '../types';

export interface ThemeTokens {
  id: ThemePreset;
  label: string;
  accentHex: string;
  accentHoverHex: string;
  accentSoftHex: string;
  accentTextClass: string;
  accentBgClass: string;
  accentBgHoverClass: string;
  accentBorderClass: string;
  accentSoftBgClass: string;
  accentOnColorClass: string;
  ringClass: string;
  swatchClass: string;
}

export const THEME_PRESETS: Record<ThemePreset, ThemeTokens> = {
  cobalt: {
    id: 'cobalt',
    label: 'স্টেডিয়াম কোবাল্ট',
    accentHex: '#1d4ed8',
    accentHoverHex: '#1e40af',
    accentSoftHex: 'rgba(29, 78, 216, 0.08)',
    accentTextClass: 'text-blue-700',
    accentBgClass: 'bg-blue-700',
    accentBgHoverClass: 'hover:bg-blue-800',
    accentBorderClass: 'border-blue-700',
    accentSoftBgClass: 'bg-blue-50',
    accentOnColorClass: 'text-white',
    ringClass: 'focus-visible:ring-blue-600',
    swatchClass: 'bg-blue-700',
  },
  emerald: {
    id: 'emerald',
    label: 'পিচ এমারেল্ড',
    accentHex: '#047857',
    accentHoverHex: '#065f46',
    accentSoftHex: 'rgba(4, 120, 87, 0.08)',
    accentTextClass: 'text-emerald-700',
    accentBgClass: 'bg-emerald-700',
    accentBgHoverClass: 'hover:bg-emerald-800',
    accentBorderClass: 'border-emerald-700',
    accentSoftBgClass: 'bg-emerald-50',
    accentOnColorClass: 'text-white',
    ringClass: 'focus-visible:ring-emerald-600',
    swatchClass: 'bg-emerald-700',
  },
  gold: {
    id: 'gold',
    label: 'চ্যাম্পিয়ন গোল্ড',
    accentHex: '#b45309',
    accentHoverHex: '#92400e',
    accentSoftHex: 'rgba(217, 119, 6, 0.1)',
    accentTextClass: 'text-amber-700',
    accentBgClass: 'bg-amber-500',
    accentBgHoverClass: 'hover:bg-amber-600',
    accentBorderClass: 'border-amber-600',
    accentSoftBgClass: 'bg-amber-50',
    accentOnColorClass: 'text-slate-950',
    ringClass: 'focus-visible:ring-amber-600',
    swatchClass: 'bg-amber-500',
  },
  crimson: {
    id: 'crimson',
    label: 'স্ট্রাইকার ক্রিমসন',
    accentHex: '#be123c',
    accentHoverHex: '#9f1239',
    accentSoftHex: 'rgba(190, 18, 60, 0.08)',
    accentTextClass: 'text-rose-700',
    accentBgClass: 'bg-rose-700',
    accentBgHoverClass: 'hover:bg-rose-800',
    accentBorderClass: 'border-rose-700',
    accentSoftBgClass: 'bg-rose-50',
    accentOnColorClass: 'text-white',
    ringClass: 'focus-visible:ring-rose-600',
    swatchClass: 'bg-rose-700',
  },
};

export function getThemeTokens(preset: ThemePreset): ThemeTokens {
  return THEME_PRESETS[preset] || THEME_PRESETS.cobalt;
}

export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `৳${safe.toLocaleString('en-US')}`;
}

export function computeDiscountPercent(price: number, originalPrice: number): number {
  if (!Number.isFinite(price) || !Number.isFinite(originalPrice) || originalPrice <= price || originalPrice <= 0) {
    return 0;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function computePricePer100Coins(price: number, coins: number, bonusCoins = 0): number | null {
  const totalCoins = (Number.isFinite(coins) ? coins : 0) + (Number.isFinite(bonusCoins) ? bonusCoins : 0);
  if (!Number.isFinite(price) || price <= 0 || totalCoins <= 0) {
    return null;
  }
  return Math.round((price / totalCoins) * 100);
}

export function findBestValuePackageId(
  products: CoinPackage[],
  knownPlayerCardPaths: string[] = [],
): string | null {
  let bestId: string | null = null;
  let bestRate = Infinity;
  for (const pkg of products) {
    if (!pkg.inStock) continue;
    if (knownPlayerCardPaths.length > 0 && isPlayerPackProduct(pkg, knownPlayerCardPaths)) {
      continue;
    }
    const rate = computePricePer100Coins(pkg.price, pkg.coins, pkg.bonusCoins);
    if (rate !== null && rate < bestRate) {
      bestRate = rate;
      bestId = pkg.id;
    }
  }
  return bestId;
}

export function isPlayerPackProduct(pkg: CoinPackage, knownPlayerCardPaths: string[]): boolean {
  if (knownPlayerCardPaths.includes(pkg.image)) return true;
  if (pkg.coins === 0 && (pkg.category === 'special' || pkg.category === 'starter' || pkg.category === 'account')) {
    return true;
  }
  return false;
}

export function splitStorefrontCatalog(
  products: CoinPackage[],
  knownPlayerCardPaths: string[],
): { topUpPackages: CoinPackage[]; playerPacks: CoinPackage[] } {
  const sorted = [...products].sort((a, b) => a.sortOrder - b.sortOrder);
  const playerPacks = sorted.filter((p) => isPlayerPackProduct(p, knownPlayerCardPaths));
  const topUpPackages = sorted.filter((p) => !isPlayerPackProduct(p, knownPlayerCardPaths));
  return { topUpPackages, playerPacks };
}

export function sanitizeId(raw: string): string {
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
}

export function clampString(raw: string, maxLen: number): string {
  return (raw ?? '').trim().slice(0, maxLen);
}

export function generateOrderId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `EF-${suffix}`;
}

export function filterProductsByCategory(
  products: CoinPackage[],
  category: 'all' | PackageCategory,
): CoinPackage[] {
  const sorted = [...products].sort((a, b) => a.sortOrder - b.sortOrder);
  if (category === 'all') return sorted;
  return sorted.filter((p) => p.category === category);
}

export interface EnabledPaymentOption {
  id: PaymentMethod;
  label: string;
  account: string;
  accountType: string;
  instruction: string;
}

export function getEnabledPaymentOptions(settings: StoreSettings): EnabledPaymentOption[] {
  const options: EnabledPaymentOption[] = [];
  if (settings.bkashEnabled && settings.bkashNumber.trim()) {
    options.push({
      id: 'bkash',
      label: 'বিকাশ (bKash)',
      account: settings.bkashNumber.trim(),
      accountType: settings.bkashType.trim() || 'Personal',
      instruction: 'Send Money করে Sender Number এবং TrxID দিন',
    });
  }
  if (settings.nagadEnabled && settings.nagadNumber.trim()) {
    options.push({
      id: 'nagad',
      label: 'নগদ (Nagad)',
      account: settings.nagadNumber.trim(),
      accountType: settings.nagadType.trim() || 'Personal',
      instruction: 'Send Money করে Sender Number এবং TrxID দিন',
    });
  }
  if (settings.rocketEnabled && settings.rocketNumber.trim()) {
    options.push({
      id: 'rocket',
      label: 'রকেট (Rocket)',
      account: settings.rocketNumber.trim(),
      accountType: settings.rocketType.trim() || 'Personal',
      instruction: 'Send Money করে Sender Number এবং TrxID দিন',
    });
  }
  if (settings.binanceEnabled && settings.binanceId.trim()) {
    options.push({
      id: 'binance',
      label: 'Binance Pay',
      account: settings.binanceId.trim(),
      accountType: 'Pay ID',
      instruction: 'USDT পাঠিয়ে Pay ID এবং Order Reference দিন',
    });
  }
  return options;
}

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('01')) return `88${digits}`;
  return digits;
}

export function buildWhatsappOrderUrl(settings: StoreSettings, order: Order): string {
  const wa = normalizeWhatsappNumber(settings.whatsappNumber);
  const message = [
    `নতুন অর্ডার — ${settings.storeName}`,
    `অর্ডার আইডি: ${order.orderId}`,
    `প্যাকেজ: ${order.packageTitle}`,
    `মূল্য: ${formatBDT(order.price)}`,
    `লগইন মাধ্যম: ${order.loginMethod.toUpperCase()}`,
    `অ্যাকাউন্ট / আইডি: ${order.accountIdentifier}`,
    order.inGameName ? `ইন-গেম নাম: ${order.inGameName}` : '',
    `পেমেন্ট মাধ্যম: ${order.paymentMethod.toUpperCase()}`,
    `সেন্ডার নাম্বার: ${order.senderNumber}`,
    `TrxID: ${order.trxId}`,
    `যোগাযোগ নাম্বার: ${order.phone}`,
  ]
    .filter(Boolean)
    .join('\n');

  const encoded = encodeURIComponent(message);
  return wa ? `https://wa.me/${wa}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function buildWhatsappSupportUrl(settings: StoreSettings): string {
  const wa = normalizeWhatsappNumber(settings.whatsappNumber);
  const text = encodeURIComponent(`হ্যালো ${settings.storeName}, আমি ই-ফুটবল কয়েন ও প্লেয়ার প্যাক সম্পর্কে জানতে চাই।`);
  return wa ? `https://wa.me/${wa}?text=${text}` : `https://wa.me/?text=${text}`;
}

export interface OrderMetrics {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  completedOrders: number;
  revenueBDT: number;
}

export function computeOrderMetrics(orders: Order[]): OrderMetrics {
  return orders.reduce<OrderMetrics>(
    (acc, o) => {
      acc.totalOrders += 1;
      if (o.status === 'pending') acc.pendingOrders += 1;
      if (o.status === 'processing') acc.processingOrders += 1;
      if (o.status === 'completed') {
        acc.completedOrders += 1;
        acc.revenueBDT += o.price;
      }
      return acc;
    },
    { totalOrders: 0, pendingOrders: 0, processingOrders: 0, completedOrders: 0, revenueBDT: 0 },
  );
}

export function getStatusLabel(status: OrderStatusValue): string {
  switch (status) {
    case 'pending':
      return 'অপেক্ষমাণ';
    case 'processing':
      return 'প্রসেসিং চলছে';
    case 'completed':
      return 'সম্পন্ন হয়েছে';
    case 'cancelled':
      return 'বাতিল হয়েছে';
  }
}

export function getCategoryLabel(category: PackageCategory): string {
  switch (category) {
    case 'coins':
      return 'কয়েন প্যাক';
    case 'matchpass':
      return 'ম্যাচ পাস';
    case 'special':
      return 'স্পেশাল প্যাক';
    case 'account':
      return 'প্রিমিয়াম আইডি';
    case 'starter':
      return 'Starter Set';
    case 'webcoin':
      return 'Web Coin Offer';
  }
}

export interface OrderInputValidation {
  accountIdentifier: string;
  phone: string;
  senderNumber: string;
  trxId: string;
}

export function validateOrderInput(input: OrderInputValidation): string | null {
  if (input.accountIdentifier.trim().length < 2) {
    return 'সঠিক Konami ID ইমেইল বা User ID দিন।';
  }
  if (input.senderNumber.trim().length < 4) {
    return 'যে নাম্বার থেকে টাকা পাঠিয়েছেন সেটি সঠিকভাবে দিন।';
  }
  if (input.trxId.trim().length < 4) {
    return 'সঠিক ট্রানজেকশন আইডি (TrxID) লিখুন।';
  }
  if (input.phone.trim().length < 6) {
    return 'আপনার WhatsApp বা যোগাযোগ নাম্বার দিন।';
  }
  return null;
}

export function safeExternalUrl(url: string, fallback = '#'): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  return fallback;
}
