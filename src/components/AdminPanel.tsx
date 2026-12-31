import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Database, Lock, LogOut, Trash2 } from 'lucide-react';
import {
  CoinPackage,
  FaqItem,
  Order,
  OrderStatusValue,
  Review,
  StoreSettings,
} from '../types';
import { ADMIN_EMAIL } from '../firebase';
import {
  computeOrderMetrics,
  formatBDT,
  getStatusLabel,
  ThemeTokens,
} from '../utils/storeLogic';
import { StoreSettingsEditor } from './admin/StoreSettingsEditor';
import { PaymentsEditor } from './admin/PaymentsEditor';
import { ProductsEditor } from './admin/ProductsEditor';
import { ContentEditor } from './admin/ContentEditor';

type AdminTab = 'orders' | 'settings' | 'payments' | 'products' | 'content';

interface AdminPanelProps {
  currentUser: User | null;
  isAdmin: boolean;
  cloudCatalogReady: boolean;
  settings: StoreSettings;
  products: CoinPackage[];
  orders: Order[];
  reviews: Review[];
  faqs: FaqItem[];
  theme: ThemeTokens;
  onSignIn: () => Promise<User | null>;
  onSignOut: () => Promise<void>;
  onSeedCloud: () => Promise<void>;
  onSaveSettings: (next: StoreSettings) => Promise<void>;
  onAddProduct: (pkg: CoinPackage) => Promise<void>;
  onUpdateProduct: (pkg: CoinPackage) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatusValue, adminNote: string) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
  onUpdateReview: (review: Review) => Promise<void>;
  onDeleteReview: (id: string) => Promise<void>;
  onAddFaq: (faq: FaqItem) => Promise<void>;
  onUpdateFaq: (faq: FaqItem) => Promise<void>;
  onDeleteFaq: (id: string) => Promise<void>;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUser,
  isAdmin,
  cloudCatalogReady,
  settings,
  products,
  orders,
  reviews,
  faqs,
  theme,
  onSignIn,
  onSignOut,
  onSeedCloud,
  onSaveSettings,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onDeleteOrder,
  onUpdateReview,
  onDeleteReview,
  onAddFaq,
  onUpdateFaq,
  onDeleteFaq,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const metrics = computeOrderMetrics(orders);

  const handleLogin = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await onSignIn();
    } catch {
      setAuthError('Google লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setSeedNotice('');
    try {
      await onSeedCloud();
      setSeedNotice('ডিফল্ট শপ ডেটা সফলভাবে ক্লাউড ডেটাবেজে সংরক্ষণ হয়েছে।');
    } catch {
      setSeedNotice('ডেটা সিড করতে সমস্যা হয়েছে।');
    } finally {
      setSeeding(false);
    }
  };

  if (!currentUser || !isAdmin) {
    return (
      <section className="py-20 px-4 bg-[#F5F7FA] min-h-[75vh] flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 space-y-6 text-center shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-[#071426] mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-3xl font-bold text-[#071426]">অ্যাডমিন কাস্টমাইজেশন প্যানেল</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              শপের নাম, থিম, পেমেন্ট নাম্বার, প্যাকেজ ও অর্ডার পরিচালনা করতে অনুমোদিত Google অ্যাকাউন্ট ({ADMIN_EMAIL}) দিয়ে লগইন করুন।
            </p>
          </div>

          {currentUser && !isAdmin && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800 space-y-2">
              <p>বর্তমান অ্যাকাউন্ট ({currentUser.email}) অ্যাডমিন হিসেবে অনুমোদিত নয়।</p>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="underline font-semibold cursor-pointer"
              >
                অন্য অ্যাকাউন্টে লগইন করুন
              </button>
            </div>
          )}

          {authError && (
            <div role="alert" className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleLogin}
            className={`w-full py-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 ${theme.accentBgClass} ${theme.accentBgHoverClass} ${theme.accentOnColorClass}`}
          >
            {signingIn ? 'লগইন হচ্ছে...' : 'Google দিয়ে অ্যাডমিন লগইন'}
          </button>
        </div>
      </section>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'orders', label: `অর্ডারসমূহ (${orders.length})` },
    { id: 'settings', label: 'স্টোর সেটিংস' },
    { id: 'payments', label: 'পেমেন্ট ও যোগাযোগ' },
    { id: 'products', label: `প্যাকেজ (${products.length})` },
    { id: 'content', label: 'রিভিউ ও FAQ' },
  ];

  return (
    <section className="py-12 bg-[#F5F7FA] min-h-[80vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-3xl font-bold text-[#071426]">{settings.storeName} — ড্যাশবোর্ড</h1>
            <p className="text-xs text-slate-500 mt-1">{currentUser.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!cloudCatalogReady && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${theme.accentBgClass} ${theme.accentBgHoverClass} ${theme.accentOnColorClass}`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>{seeding ? 'সেটআপ হচ্ছে...' : 'ক্লাউডে ডিফল্ট ডেটা চালু করুন'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>লগআউট</span>
            </button>
          </div>
        </div>

        {seedNotice && (
          <div className="rounded-lg bg-white border border-slate-300 px-4 py-3 text-sm text-slate-900">
            {seedNotice}
          </div>
        )}

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500 font-medium">মোট অর্ডার</p>
            <p className="text-3xl font-bold font-mono text-[#071426] tabular-nums mt-1">{metrics.totalOrders}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500 font-medium">অপেক্ষমাণ</p>
            <p className="text-3xl font-bold font-mono text-amber-700 tabular-nums mt-1">{metrics.pendingOrders}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500 font-medium">সম্পন্ন</p>
            <p className="text-3xl font-bold font-mono text-emerald-700 tabular-nums mt-1">{metrics.completedOrders}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500 font-medium">মোট বিক্রয়</p>
            <p className="text-3xl font-bold font-mono text-[#071426] tabular-nums mt-1">{formatBDT(metrics.revenueBDT)}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="অ্যাডমিন সেকশন"
          className="flex flex-wrap gap-1 p-1 bg-white border border-slate-200 rounded-lg w-fit"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={activeTab === t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === t.id
                  ? `${theme.accentBgClass} ${theme.accentOnColorClass}`
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        {activeTab === 'orders' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {orders.length === 0 ? (
              <div className="p-12 text-center space-y-1.5">
                <p className="text-sm font-semibold text-[#071426]">এখনো কোনো অর্ডার নেই</p>
                <p className="text-xs text-slate-500">
                  গ্রাহক অর্ডার করলে তা সরাসরি এখানে দেখা যাবে।
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                      <th className="py-3.5 px-4 font-semibold">অর্ডার আইডি</th>
                      <th className="py-3.5 px-4 font-semibold">প্যাকেজ ও মূল্য</th>
                      <th className="py-3.5 px-4 font-semibold">অ্যাকাউন্ট / যোগাযোগ</th>
                      <th className="py-3.5 px-4 font-semibold">পেমেন্ট ও TrxID</th>
                      <th className="py-3.5 px-4 font-semibold">স্ট্যাটাস</th>
                      <th className="py-3.5 px-4 font-semibold text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {orders.map((order) => (
                      <tr key={order.orderId} className="hover:bg-slate-50/70">
                        <td className="py-4 px-4 font-mono font-bold text-[#071426] whitespace-nowrap">
                          {order.orderId}
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-slate-900 font-semibold">{order.packageTitle}</div>
                          <div className="text-xs text-slate-500 font-mono tabular-nums">{formatBDT(order.price)}</div>
                        </td>
                        <td className="py-4 px-4 text-xs space-y-0.5">
                          <div className="text-slate-900 font-medium">{order.accountIdentifier}</div>
                          <div className="text-slate-500">
                            {order.loginMethod.toUpperCase()} · {order.phone}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-xs space-y-0.5">
                          <div className="text-slate-900 uppercase font-semibold">
                            {order.paymentMethod} · {order.senderNumber}
                          </div>
                          <div className="font-mono text-slate-500">TrxID: {order.trxId}</div>
                        </td>
                        <td className="py-4 px-4">
                          <select
                            aria-label={`${order.orderId} স্ট্যাটাস`}
                            value={order.status}
                            onChange={(e) =>
                              void onUpdateOrderStatus(
                                order.orderId,
                                e.target.value as OrderStatusValue,
                                order.adminNote,
                              )
                            }
                            className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-900"
                          >
                            <option value="pending">{getStatusLabel('pending')}</option>
                            <option value="processing">{getStatusLabel('processing')}</option>
                            <option value="completed">{getStatusLabel('completed')}</option>
                            <option value="cancelled">{getStatusLabel('cancelled')}</option>
                          </select>
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          {confirmDeleteId === order.orderId ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await onDeleteOrder(order.orderId);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1 rounded-md bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                              >
                                ডিলিট
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded-md bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
                              >
                                না
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(order.orderId)}
                              aria-label={`${order.orderId} ডিলিট করুন`}
                              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <StoreSettingsEditor
            settings={settings}
            theme={theme}
            onSave={onSaveSettings}
          />
        )}

        {activeTab === 'payments' && (
          <PaymentsEditor
            settings={settings}
            theme={theme}
            onSave={onSaveSettings}
          />
        )}

        {activeTab === 'products' && (
          <ProductsEditor
            products={products}
            theme={theme}
            onAdd={onAddProduct}
            onUpdate={onUpdateProduct}
            onDelete={onDeleteProduct}
          />
        )}

        {activeTab === 'content' && (
          <ContentEditor
            reviews={reviews}
            faqs={faqs}
            theme={theme}
            onUpdateReview={onUpdateReview}
            onDeleteReview={onDeleteReview}
            onAddFaq={onAddFaq}
            onUpdateFaq={onUpdateFaq}
            onDeleteFaq={onDeleteFaq}
          />
        )}
      </div>
    </section>
  );
};
