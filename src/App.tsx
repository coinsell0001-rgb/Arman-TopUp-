import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Navbar, NavTab } from './components/Navbar';
import { Hero } from './components/Hero';
import { ExpressTopUpDesk } from './components/ExpressTopUpDesk';
import { PlayerPackShowcase } from './components/PlayerPackShowcase';
import { OrderTracker } from './components/OrderTracker';
import { ReviewsSection } from './components/ReviewsSection';
import { FaqSection } from './components/FaqSection';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import {
  auth,
  isPrimaryAdminUser,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './firebase';
import {
  defaultStoreSettings,
  initialFaqs,
  initialProducts,
  initialReviews,
  PLAYER_CARD_PATHS,
} from './data/defaultStore';
import {
  createFaq,
  createOrderAtomic,
  createProduct,
  createReview,
  deleteOrderAtomic,
  fetchFaqs,
  fetchOrdersForAdmin,
  fetchProducts,
  fetchReviews,
  fetchStoreSettings,
  removeFaq,
  removeProduct,
  removeReview,
  saveStoreSettings,
  seedInitialStoreData,
  updateFaq,
  updateOrderStatusAtomic,
  updateProduct,
  updateReview,
} from './services/storeService';
import {
  CoinPackage,
  FaqItem,
  Order,
  OrderStatusValue,
  Review,
  StoreSettings,
} from './types';
import { getThemeTokens, splitStorefrontCatalog } from './utils/storeLogic';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F7FA] text-slate-900 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-sm">
            <h1 className="text-2xl font-bold text-[#071426]">কিছু একটা সমস্যা হয়েছে</h1>
            <p className="text-sm text-slate-600">
              পৃষ্ঠাটি রিলোড করে আবার চেষ্টা করুন।
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              রিলোড করুন
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const LOCAL_ORDERS_KEY = 'arman_topup_local_orders_v2';

function StorefrontApp() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [settings, setSettings] = useState<StoreSettings>(defaultStoreSettings);
  const [products, setProducts] = useState<CoinPackage[]>(initialProducts);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);
  const [cloudCatalogReady, setCloudCatalogReady] = useState(false);

  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [localOrders, setLocalOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_ORDERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore corrupted local storage
    }
    return [];
  });

  const [selectedProduct, setSelectedProduct] = useState<CoinPackage | null>(
    () => initialProducts.find((p) => p.popular && p.inStock) ?? initialProducts[0] ?? null,
  );
  const [latestOrder, setLatestOrder] = useState<Order | null>(null);

  const isAdmin = isPrimaryAdminUser(currentUser);
  const theme = getThemeTokens(settings.themePreset);
  const { playerPacks } = splitStorefrontCatalog(products, PLAYER_CARD_PATHS);

  useEffect(() => {
    document.title = `${settings.storeName} — ${settings.tagline}`;
  }, [settings.storeName, settings.tagline]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(localOrders.slice(0, 20)));
    } catch {
      // ignore storage quota errors
    }
  }, [localOrders]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    async function loadPublicStore() {
      void testConnection();
      try {
        const [{ settings: remoteSettings, exists }, remoteProducts, remoteFaqs, remoteReviews] =
          await Promise.all([
            fetchStoreSettings(),
            fetchProducts(),
            fetchFaqs(),
            fetchReviews(false),
          ]);
        if (!active) return;
        if (exists) {
          setSettings(remoteSettings);
        }
        if (remoteProducts.length > 0) {
          setProducts(remoteProducts);
          setCloudCatalogReady(true);
          setSelectedProduct(
            (prev) =>
              remoteProducts.find((p) => p.id === prev?.id) ??
              remoteProducts.find((p) => p.popular && p.inStock) ??
              remoteProducts[0] ??
              null,
          );
        }
        if (remoteFaqs.length > 0) {
          setFaqs(remoteFaqs);
        }
        if (remoteReviews.length > 0) {
          setReviews(remoteReviews);
        }
      } catch {
        // Keep bundled defaults gracefully if Firestore is empty or offline
      }
    }
    void loadPublicStore();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authReady || !isAdmin) {
      setAdminOrders([]);
      return;
    }
    let active = true;
    async function loadAdminData() {
      try {
        const [ordersData, allReviews] = await Promise.all([
          fetchOrdersForAdmin(),
          fetchReviews(true),
        ]);
        if (!active) return;
        setAdminOrders(ordersData);
        if (allReviews.length > 0) {
          setReviews(allReviews);
        }
      } catch {
        // Keep existing state on error
      }
    }
    void loadAdminData();
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  const jumpToSection = (sectionId: string) => {
    if (activeTab !== 'home') {
      setActiveTab('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectPlayerPack = (pkg: CoinPackage) => {
    setSelectedProduct(pkg);
    setActiveTab('home');
    setTimeout(() => {
      document.getElementById('express-checkout')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSignIn = async (): Promise<User | null> => {
    const user = await signInWithGoogle();
    setCurrentUser(user);
    return user;
  };

  const handleSignOut = async (): Promise<void> => {
    await signOutUser();
    setCurrentUser(null);
    setAdminOrders([]);
  };

  const handleSeedCloud = async (): Promise<void> => {
    if (!currentUser) return;
    await seedInitialStoreData(currentUser.uid);
    const [{ settings: remoteSettings }, remoteProducts, remoteFaqs, remoteReviews] =
      await Promise.all([
        fetchStoreSettings(),
        fetchProducts(),
        fetchFaqs(),
        fetchReviews(true),
      ]);
    setSettings(remoteSettings);
    setProducts(remoteProducts);
    setFaqs(remoteFaqs);
    setReviews(remoteReviews);
    setCloudCatalogReady(true);
  };

  const handleSaveSettings = async (next: StoreSettings): Promise<void> => {
    await saveStoreSettings(next);
    setSettings(next);
    setAnnouncementDismissed(false);
  };

  const handleAddProduct = async (pkg: CoinPackage): Promise<void> => {
    await createProduct(pkg);
    setProducts((prev) => [...prev, pkg].sort((a, b) => a.sortOrder - b.sortOrder));
    setCloudCatalogReady(true);
  };

  const handleUpdateProduct = async (pkg: CoinPackage): Promise<void> => {
    await updateProduct(pkg);
    setProducts((prev) =>
      prev.map((p) => (p.id === pkg.id ? pkg : p)).sort((a, b) => a.sortOrder - b.sortOrder),
    );
  };

  const handleDeleteProduct = async (id: string): Promise<void> => {
    await removeProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSubmitOrder = async (order: Order, saveToCloud: boolean): Promise<void> => {
    if (saveToCloud) {
      await createOrderAtomic(order);
      if (isAdmin) {
        setAdminOrders((prev) => [order, ...prev]);
      }
    }
    setLocalOrders((prev) => [order, ...prev]);
    setLatestOrder(order);
    setActiveTab('tracker');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderStatusValue,
    adminNote: string,
  ): Promise<void> => {
    await updateOrderStatusAtomic(orderId, status, adminNote);
    setAdminOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status, adminNote } : o)),
    );
    setLocalOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status, adminNote } : o)),
    );
  };

  const handleDeleteOrder = async (orderId: string): Promise<void> => {
    await deleteOrderAtomic(orderId);
    setAdminOrders((prev) => prev.filter((o) => o.orderId !== orderId));
  };

  const handleAddReview = async (review: Omit<Review, 'id'>): Promise<void> => {
    if (currentUser && currentUser.emailVerified) {
      const id = await createReview({ ...review, authorUid: currentUser.uid });
      setReviews((prev) => [{ ...review, id, authorUid: currentUser.uid }, ...prev]);
      return;
    }
    throw new Error('Authentication required to submit review.');
  };

  const handleUpdateReview = async (review: Review): Promise<void> => {
    await updateReview(review);
    setReviews((prev) => prev.map((r) => (r.id === review.id ? review : r)));
  };

  const handleDeleteReview = async (id: string): Promise<void> => {
    await removeReview(id);
    setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAddFaq = async (faq: FaqItem): Promise<void> => {
    await createFaq(faq);
    setFaqs((prev) => [...prev, faq].sort((a, b) => a.sortOrder - b.sortOrder));
  };

  const handleUpdateFaq = async (faq: FaqItem): Promise<void> => {
    await updateFaq(faq);
    setFaqs((prev) =>
      prev.map((f) => (f.id === faq.id ? faq : f)).sort((a, b) => a.sortOrder - b.sortOrder),
    );
  };

  const handleDeleteFaq = async (id: string): Promise<void> => {
    await removeFaq(id);
    setFaqs((prev) => prev.filter((f) => f.id !== id));
  };

  const pendingOrdersCount = isAdmin
    ? adminOrders.filter((o) => o.status === 'pending').length
    : 0;

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-950 flex flex-col">
      <Navbar
        settings={settings}
        theme={theme}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingOrdersCount={pendingOrdersCount}
        announcementDismissed={announcementDismissed}
        onDismissAnnouncement={() => setAnnouncementDismissed(true)}
        onJumpToSection={jumpToSection}
      />

      <main className="flex-1">
        {activeTab === 'home' && (
          <>
            <Hero
              settings={settings}
              theme={theme}
              onShopClick={() => jumpToSection('catalog')}
              onPlayerPacksClick={() => jumpToSection('player-packs')}
              onTrackClick={() => {
                setActiveTab('tracker');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <ExpressTopUpDesk
              products={products}
              selectedProduct={selectedProduct}
              onSelectProduct={(pkg) => setSelectedProduct(pkg)}
              settings={settings}
              theme={theme}
              currentUser={currentUser}
              cloudCatalogReady={cloudCatalogReady}
              onSignIn={handleSignIn}
              onSubmitOrder={handleSubmitOrder}
            />
            <PlayerPackShowcase
              playerPacks={playerPacks}
              selectedProductId={selectedProduct?.id}
              theme={theme}
              onSelectPack={handleSelectPlayerPack}
            />
            {settings.showReviews && (
              <ReviewsSection
                reviews={reviews}
                products={products}
                theme={theme}
                currentUser={currentUser}
                onSignIn={handleSignIn}
                onAddReview={handleAddReview}
              />
            )}
            {settings.showFaq && <FaqSection faqs={faqs} />}
          </>
        )}

        {activeTab === 'tracker' && (
          <OrderTracker
            settings={settings}
            theme={theme}
            localOrders={localOrders}
            latestOrder={latestOrder}
            onCloseLatestModal={() => setLatestOrder(null)}
          />
        )}

        {activeTab === 'reviews' && (
          <ReviewsSection
            reviews={reviews}
            products={products}
            theme={theme}
            currentUser={currentUser}
            onSignIn={handleSignIn}
            onAddReview={handleAddReview}
          />
        )}

        {activeTab === 'faq' && <FaqSection faqs={faqs} />}

        {activeTab === 'admin' && (
          <AdminPanel
            currentUser={currentUser}
            isAdmin={isAdmin}
            cloudCatalogReady={cloudCatalogReady}
            settings={settings}
            products={products}
            orders={adminOrders}
            reviews={reviews}
            faqs={faqs}
            theme={theme}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onSeedCloud={handleSeedCloud}
            onSaveSettings={handleSaveSettings}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeleteOrder={handleDeleteOrder}
            onUpdateReview={handleUpdateReview}
            onDeleteReview={handleDeleteReview}
            onAddFaq={handleAddFaq}
            onUpdateFaq={handleUpdateFaq}
            onDeleteFaq={handleDeleteFaq}
          />
        )}
      </main>

      <Footer settings={settings} onNavigate={setActiveTab} onJumpToSection={jumpToSection} />
    </div>
  );
}

export function App() {
  return (
    <AppErrorBoundary>
      <StorefrontApp />
    </AppErrorBoundary>
  );
}

export default App;
