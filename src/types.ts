export type ThemePreset = 'emerald' | 'gold' | 'cobalt' | 'crimson';

export type PackageCategory = 'coins' | 'matchpass' | 'special' | 'account' | 'starter' | 'webcoin';
export type PaymentMethod = 'bkash' | 'nagad' | 'rocket' | 'binance';
export type OrderStatusValue = 'pending' | 'processing' | 'completed' | 'cancelled';
export type LoginMethod = 'konami' | 'google' | 'apple' | 'userid';

export interface StoreSettings {
  storeName: string;
  tagline: string;
  themePreset: ThemePreset;
  announcementEnabled: boolean;
  announcementText: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroSecondaryText: string;
  heroImageUrl: string;
  statOrdersLabel: string;
  statDeliveryLabel: string;
  statTrustLabel: string;
  deliveryHours: string;
  whatsappNumber: string;
  facebookUrl: string;
  supportEmail: string;
  footerDisclaimer: string;
  bkashEnabled: boolean;
  bkashNumber: string;
  bkashType: string;
  nagadEnabled: boolean;
  nagadNumber: string;
  nagadType: string;
  rocketEnabled: boolean;
  rocketNumber: string;
  rocketType: string;
  binanceEnabled: boolean;
  binanceId: string;
  showReviews: boolean;
  showFaq: boolean;
}

export interface CoinPackage {
  id: string;
  title: string;
  coins: number;
  bonusCoins: number;
  price: number; // in BDT
  originalPrice: number;
  category: PackageCategory;
  badge: string;
  image: string;
  popular: boolean;
  inStock: boolean;
  sortOrder: number;
  description: string;
}

export interface Order {
  orderId: string;
  userId: string;
  packageId: string;
  packageTitle: string;
  price: number;
  loginMethod: LoginMethod;
  accountIdentifier: string;
  inGameName: string;
  phone: string;
  paymentMethod: PaymentMethod;
  senderNumber: string;
  trxId: string;
  status: OrderStatusValue;
  adminNote: string;
  createdAtLabel: string;
  source?: 'cloud' | 'local';
}

export interface OrderStatusSummary {
  orderId: string;
  packageTitle: string;
  price: number;
  paymentMethod: PaymentMethod;
  status: OrderStatusValue;
  createdAtLabel: string;
}

export interface Review {
  id: string;
  authorUid: string;
  name: string;
  rating: number;
  comment: string;
  packageName: string;
  dateLabel: string;
  verified: boolean;
  approved: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
}
