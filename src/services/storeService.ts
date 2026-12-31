import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  defaultStoreSettings,
  initialFaqs,
  initialProducts,
  initialReviews,
} from '../data/defaultStore';
import {
  CoinPackage,
  FaqItem,
  Order,
  OrderStatusSummary,
  OrderStatusValue,
  Review,
  StoreSettings,
} from '../types';
import { clampString, sanitizeId } from '../utils/storeLogic';

function formatTimestamp(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    const dt = (value as { toDate: () => Date }).toDate();
    return `${dt.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })}, ${dt.toLocaleDateString('bn-BD')}`;
  }
  return 'এইমাত্র';
}

export async function fetchStoreSettings(): Promise<{ settings: StoreSettings; exists: boolean }> {
  const path = 'storeSettings/main';
  try {
    const snap = await getDoc(doc(db, 'storeSettings', 'main'));
    if (!snap.exists()) {
      return { settings: defaultStoreSettings, exists: false };
    }
    const d = snap.data();
    return {
      exists: true,
      settings: {
        storeName: String(d.storeName ?? defaultStoreSettings.storeName),
        tagline: String(d.tagline ?? defaultStoreSettings.tagline),
        themePreset: (['emerald', 'gold', 'cobalt', 'crimson'].includes(d.themePreset)
          ? d.themePreset
          : defaultStoreSettings.themePreset) as StoreSettings['themePreset'],
        announcementEnabled: Boolean(d.announcementEnabled ?? defaultStoreSettings.announcementEnabled),
        announcementText: String(d.announcementText ?? defaultStoreSettings.announcementText),
        heroTitle: String(d.heroTitle ?? defaultStoreSettings.heroTitle),
        heroHighlight: String(d.heroHighlight ?? defaultStoreSettings.heroHighlight),
        heroSubtitle: String(d.heroSubtitle ?? defaultStoreSettings.heroSubtitle),
        heroCtaText: String(d.heroCtaText ?? defaultStoreSettings.heroCtaText),
        heroSecondaryText: String(d.heroSecondaryText ?? defaultStoreSettings.heroSecondaryText),
        heroImageUrl: String(d.heroImageUrl ?? defaultStoreSettings.heroImageUrl),
        statOrdersLabel: String(d.statOrdersLabel ?? defaultStoreSettings.statOrdersLabel),
        statDeliveryLabel: String(d.statDeliveryLabel ?? defaultStoreSettings.statDeliveryLabel),
        statTrustLabel: String(d.statTrustLabel ?? defaultStoreSettings.statTrustLabel),
        deliveryHours: String(d.deliveryHours ?? defaultStoreSettings.deliveryHours),
        whatsappNumber: String(d.whatsappNumber ?? defaultStoreSettings.whatsappNumber),
        facebookUrl: String(d.facebookUrl ?? defaultStoreSettings.facebookUrl),
        supportEmail: String(d.supportEmail ?? defaultStoreSettings.supportEmail),
        footerDisclaimer: String(d.footerDisclaimer ?? defaultStoreSettings.footerDisclaimer),
        bkashEnabled: Boolean(d.bkashEnabled ?? defaultStoreSettings.bkashEnabled),
        bkashNumber: String(d.bkashNumber ?? defaultStoreSettings.bkashNumber),
        bkashType: String(d.bkashType ?? defaultStoreSettings.bkashType),
        nagadEnabled: Boolean(d.nagadEnabled ?? defaultStoreSettings.nagadEnabled),
        nagadNumber: String(d.nagadNumber ?? defaultStoreSettings.nagadNumber),
        nagadType: String(d.nagadType ?? defaultStoreSettings.nagadType),
        rocketEnabled: Boolean(d.rocketEnabled ?? defaultStoreSettings.rocketEnabled),
        rocketNumber: String(d.rocketNumber ?? defaultStoreSettings.rocketNumber),
        rocketType: String(d.rocketType ?? defaultStoreSettings.rocketType),
        binanceEnabled: Boolean(d.binanceEnabled ?? defaultStoreSettings.binanceEnabled),
        binanceId: String(d.binanceId ?? defaultStoreSettings.binanceId),
        showReviews: Boolean(d.showReviews ?? true),
        showFaq: Boolean(d.showFaq ?? true),
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  const path = 'storeSettings/main';
  try {
    await setDoc(doc(db, 'storeSettings', 'main'), {
      storeName: clampString(settings.storeName, 60) || 'Arman TopUp',
      tagline: clampString(settings.tagline, 120) || 'ই-ফুটবল কয়েন স্টোর',
      themePreset: settings.themePreset,
      announcementEnabled: Boolean(settings.announcementEnabled),
      announcementText: clampString(settings.announcementText, 180),
      heroTitle: clampString(settings.heroTitle, 120) || 'ই-ফুটবল কয়েন কিনুন',
      heroHighlight: clampString(settings.heroHighlight, 100),
      heroSubtitle: clampString(settings.heroSubtitle, 320),
      heroCtaText: clampString(settings.heroCtaText, 50) || 'প্যাকেজ দেখুন',
      heroSecondaryText: clampString(settings.heroSecondaryText, 50),
      heroImageUrl: clampString(settings.heroImageUrl, 500),
      statOrdersLabel: clampString(settings.statOrdersLabel, 30),
      statDeliveryLabel: clampString(settings.statDeliveryLabel, 30),
      statTrustLabel: clampString(settings.statTrustLabel, 30),
      deliveryHours: clampString(settings.deliveryHours, 160),
      whatsappNumber: clampString(settings.whatsappNumber, 30),
      facebookUrl: clampString(settings.facebookUrl, 250),
      supportEmail: clampString(settings.supportEmail, 120),
      footerDisclaimer: clampString(settings.footerDisclaimer, 320),
      bkashEnabled: Boolean(settings.bkashEnabled),
      bkashNumber: clampString(settings.bkashNumber, 50),
      bkashType: clampString(settings.bkashType, 30) || 'Personal',
      nagadEnabled: Boolean(settings.nagadEnabled),
      nagadNumber: clampString(settings.nagadNumber, 50),
      nagadType: clampString(settings.nagadType, 30) || 'Personal',
      rocketEnabled: Boolean(settings.rocketEnabled),
      rocketNumber: clampString(settings.rocketNumber, 50),
      rocketType: clampString(settings.rocketType, 30) || 'Personal',
      binanceEnabled: Boolean(settings.binanceEnabled),
      binanceId: clampString(settings.binanceId, 80),
      showReviews: Boolean(settings.showReviews),
      showFaq: Boolean(settings.showFaq),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchProducts(): Promise<CoinPackage[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        title: String(d.title ?? ''),
        coins: Number(d.coins ?? 0),
        bonusCoins: Number(d.bonusCoins ?? 0),
        price: Number(d.price ?? 0),
        originalPrice: Number(d.originalPrice ?? 0),
        category: d.category as CoinPackage['category'],
        badge: String(d.badge ?? ''),
        image: String(d.image ?? ''),
        popular: Boolean(d.popular),
        inStock: Boolean(d.inStock ?? true),
        sortOrder: Number(d.sortOrder ?? 0),
        description: String(d.description ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProduct(pkg: CoinPackage): Promise<void> {
  const id = sanitizeId(pkg.id || `pkg-${Date.now()}`);
  const path = `products/${id}`;
  try {
    await setDoc(doc(db, 'products', id), {
      title: clampString(pkg.title, 80),
      coins: Math.max(0, Math.min(1000000, Number(pkg.coins) || 0)),
      bonusCoins: Math.max(0, Math.min(500000, Number(pkg.bonusCoins) || 0)),
      price: Math.max(1, Math.min(500000, Number(pkg.price) || 1)),
      originalPrice: Math.max(0, Math.min(500000, Number(pkg.originalPrice) || 0)),
      category: pkg.category,
      badge: clampString(pkg.badge, 40),
      image: clampString(pkg.image, 500),
      popular: Boolean(pkg.popular),
      inStock: Boolean(pkg.inStock),
      sortOrder: Math.max(0, Math.min(10000, Number(pkg.sortOrder) || 0)),
      description: clampString(pkg.description, 240),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProduct(pkg: CoinPackage): Promise<void> {
  const id = sanitizeId(pkg.id);
  const path = `products/${id}`;
  const ref = doc(db, 'products', id);
  const fields = {
    title: clampString(pkg.title, 80),
    coins: Math.max(0, Math.min(1000000, Number(pkg.coins) || 0)),
    bonusCoins: Math.max(0, Math.min(500000, Number(pkg.bonusCoins) || 0)),
    price: Math.max(1, Math.min(500000, Number(pkg.price) || 1)),
    originalPrice: Math.max(0, Math.min(500000, Number(pkg.originalPrice) || 0)),
    category: pkg.category,
    badge: clampString(pkg.badge, 40),
    image: clampString(pkg.image, 500),
    popular: Boolean(pkg.popular),
    inStock: Boolean(pkg.inStock),
    sortOrder: Math.max(0, Math.min(10000, Number(pkg.sortOrder) || 0)),
    description: clampString(pkg.description, 240),
    updatedAt: serverTimestamp(),
  };
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...fields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, fields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeProduct(id: string): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchReviews(includePending = false): Promise<Review[]> {
  const path = 'reviews';
  try {
    const q = includePending
      ? query(collection(db, path), orderBy('createdAt', 'desc'), limit(60))
      : query(collection(db, path), where('approved', '==', true), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        authorUid: String(d.authorUid ?? ''),
        name: String(d.name ?? ''),
        rating: Number(d.rating ?? 5),
        comment: String(d.comment ?? ''),
        packageName: String(d.packageName ?? ''),
        dateLabel: String(d.dateLabel ?? ''),
        verified: Boolean(d.verified),
        approved: Boolean(d.approved),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createReview(review: Omit<Review, 'id'>): Promise<string> {
  const id = sanitizeId(`rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
  const path = `reviews/${id}`;
  try {
    await setDoc(doc(db, 'reviews', id), {
      authorUid: review.authorUid,
      name: clampString(review.name, 60),
      rating: Math.max(1, Math.min(5, Math.round(review.rating))),
      comment: clampString(review.comment, 400),
      packageName: clampString(review.packageName, 80),
      dateLabel: clampString(review.dateLabel, 40) || 'আজ',
      verified: Boolean(review.verified),
      approved: Boolean(review.approved),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateReview(review: Review): Promise<void> {
  const id = sanitizeId(review.id);
  const path = `reviews/${id}`;
  const ref = doc(db, 'reviews', id);
  const fields = {
    name: clampString(review.name, 60),
    rating: Math.max(1, Math.min(5, Math.round(review.rating))),
    comment: clampString(review.comment, 400),
    packageName: clampString(review.packageName, 80),
    dateLabel: clampString(review.dateLabel, 40) || 'আজ',
    verified: Boolean(review.verified),
    approved: Boolean(review.approved),
  };
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...fields,
        authorUid: auth.currentUser?.uid || review.authorUid || 'admin',
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, fields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeReview(id: string): Promise<void> {
  const path = `reviews/${id}`;
  try {
    await deleteDoc(doc(db, 'reviews', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchFaqs(): Promise<FaqItem[]> {
  const path = 'faqs';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        question: String(d.question ?? ''),
        answer: String(d.answer ?? ''),
        sortOrder: Number(d.sortOrder ?? 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFaq(faq: FaqItem): Promise<void> {
  const id = sanitizeId(faq.id || `faq-${Date.now()}`);
  const path = `faqs/${id}`;
  try {
    await setDoc(doc(db, 'faqs', id), {
      question: clampString(faq.question, 180),
      answer: clampString(faq.answer, 600),
      sortOrder: Math.max(0, Math.min(10000, Number(faq.sortOrder) || 0)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFaq(faq: FaqItem): Promise<void> {
  const id = sanitizeId(faq.id);
  const path = `faqs/${id}`;
  const ref = doc(db, 'faqs', id);
  const fields = {
    question: clampString(faq.question, 180),
    answer: clampString(faq.answer, 600),
    sortOrder: Math.max(0, Math.min(10000, Number(faq.sortOrder) || 0)),
  };
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...fields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, fields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeFaq(id: string): Promise<void> {
  const path = `faqs/${id}`;
  try {
    await deleteDoc(doc(db, 'faqs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createOrderAtomic(order: Order): Promise<void> {
  const orderId = sanitizeId(order.orderId);
  const path = `orders/${orderId}`;
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();

    batch.set(doc(db, 'orders', orderId), {
      orderId,
      userId: order.userId,
      packageId: sanitizeId(order.packageId),
      packageTitle: clampString(order.packageTitle, 100),
      price: Math.max(1, Math.min(500000, Number(order.price) || 1)),
      loginMethod: order.loginMethod,
      accountIdentifier: clampString(order.accountIdentifier, 120),
      inGameName: clampString(order.inGameName, 80),
      phone: clampString(order.phone, 30),
      paymentMethod: order.paymentMethod,
      senderNumber: clampString(order.senderNumber, 40),
      trxId: clampString(order.trxId, 40).toUpperCase(),
      status: 'pending',
      adminNote: '',
      createdAt: now,
      updatedAt: now,
    });

    batch.set(doc(db, 'orderStatus', orderId), {
      orderId,
      userId: order.userId,
      packageTitle: clampString(order.packageTitle, 100),
      price: Math.max(1, Math.min(500000, Number(order.price) || 1)),
      paymentMethod: order.paymentMethod,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchOrdersForAdmin(): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        orderId: String(d.orderId ?? docSnap.id),
        userId: String(d.userId ?? ''),
        packageId: String(d.packageId ?? ''),
        packageTitle: String(d.packageTitle ?? ''),
        price: Number(d.price ?? 0),
        loginMethod: d.loginMethod as Order['loginMethod'],
        accountIdentifier: String(d.accountIdentifier ?? ''),
        inGameName: String(d.inGameName ?? ''),
        phone: String(d.phone ?? ''),
        paymentMethod: d.paymentMethod as Order['paymentMethod'],
        senderNumber: String(d.senderNumber ?? ''),
        trxId: String(d.trxId ?? ''),
        status: d.status as OrderStatusValue,
        adminNote: String(d.adminNote ?? ''),
        createdAtLabel: formatTimestamp(d.createdAt),
        source: 'cloud',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatusAtomic(
  orderId: string,
  status: OrderStatusValue,
  adminNote: string,
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    batch.update(doc(db, 'orders', orderId), {
      status,
      adminNote: clampString(adminNote, 240),
      updatedAt: now,
    });
    batch.update(doc(db, 'orderStatus', orderId), {
      status,
      updatedAt: now,
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderAtomic(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'orders', orderId));
    batch.delete(doc(db, 'orderStatus', orderId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function lookupOrderStatusById(orderId: string): Promise<OrderStatusSummary | null> {
  const safeId = sanitizeId(orderId.toUpperCase());
  if (!safeId) return null;
  const path = `orderStatus/${safeId}`;
  try {
    const snap = await getDoc(doc(db, 'orderStatus', safeId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      orderId: String(d.orderId ?? snap.id),
      packageTitle: String(d.packageTitle ?? ''),
      price: Number(d.price ?? 0),
      paymentMethod: d.paymentMethod as OrderStatusSummary['paymentMethod'],
      status: d.status as OrderStatusValue,
      createdAtLabel: formatTimestamp(d.createdAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function seedInitialStoreData(adminUid: string): Promise<void> {
  const path = 'storeSettings/main';
  try {
    const [settingsSnap, productsSnap, reviewsSnap, faqsSnap] = await Promise.all([
      getDoc(doc(db, 'storeSettings', 'main')),
      getDocs(query(collection(db, 'products'), limit(100))),
      getDocs(query(collection(db, 'reviews'), limit(100))),
      getDocs(query(collection(db, 'faqs'), limit(100))),
    ]);

    const existingProductIds = new Set(productsSnap.docs.map((d) => d.id));
    const existingReviewIds = new Set(reviewsSnap.docs.map((d) => d.id));
    const existingFaqIds = new Set(faqsSnap.docs.map((d) => d.id));

    const batch = writeBatch(db);
    const now = serverTimestamp();

    if (!settingsSnap.exists()) {
      batch.set(doc(db, 'storeSettings', 'main'), {
        ...defaultStoreSettings,
        updatedAt: now,
      });
    }

    for (const pkg of initialProducts) {
      if (existingProductIds.has(pkg.id)) continue;
      batch.set(doc(db, 'products', pkg.id), {
        title: pkg.title,
        coins: pkg.coins,
        bonusCoins: pkg.bonusCoins,
        price: pkg.price,
        originalPrice: pkg.originalPrice,
        category: pkg.category,
        badge: pkg.badge,
        image: pkg.image,
        popular: pkg.popular,
        inStock: pkg.inStock,
        sortOrder: pkg.sortOrder,
        description: pkg.description,
        createdAt: now,
        updatedAt: now,
      });
    }

    for (const rev of initialReviews) {
      if (existingReviewIds.has(rev.id)) continue;
      batch.set(doc(db, 'reviews', rev.id), {
        authorUid: adminUid,
        name: rev.name,
        rating: rev.rating,
        comment: rev.comment,
        packageName: rev.packageName,
        dateLabel: rev.dateLabel,
        verified: true,
        approved: true,
        createdAt: now,
      });
    }

    for (const faq of initialFaqs) {
      if (existingFaqIds.has(faq.id)) continue;
      batch.set(doc(db, 'faqs', faq.id), {
        question: faq.question,
        answer: faq.answer,
        sortOrder: faq.sortOrder,
        createdAt: now,
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
