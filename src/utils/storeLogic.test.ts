import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsappOrderUrl,
  computeDiscountPercent,
  computeOrderMetrics,
  computePricePer100Coins,
  filterProductsByCategory,
  findBestValuePackageId,
  formatBDT,
  getCategoryLabel,
  getEnabledPaymentOptions,
  normalizeWhatsappNumber,
  safeExternalUrl,
  sanitizeId,
  splitStorefrontCatalog,
  validateOrderInput,
} from './storeLogic';
import { defaultStoreSettings, initialProducts, PLAYER_CARD_PATHS } from '../data/defaultStore';
import { Order } from '../types';

test('formatBDT formats currency cleanly', () => {
  assert.equal(formatBDT(950), '৳950');
  assert.equal(formatBDT(12500), '৳12,500');
  assert.equal(formatBDT(-10), '৳0');
});

test('computeDiscountPercent handles valid and invalid price pairs', () => {
  assert.equal(computeDiscountPercent(950, 1100), 14);
  assert.equal(computeDiscountPercent(500, 500), 0);
  assert.equal(computeDiscountPercent(500, 0), 0);
  assert.equal(computeDiscountPercent(600, 500), 0);
});

test('computePricePer100Coins and findBestValuePackageId calculate accurate rates', () => {
  assert.equal(computePricePer100Coins(950, 1050, 100), 83);
  assert.equal(computePricePer100Coins(850, 0, 0), null);
  assert.equal(computePricePer100Coins(0, 100, 0), null);

  const bestId = findBestValuePackageId(initialProducts, PLAYER_CARD_PATHS);
  assert.equal(bestId, 'pkg-web-1'); // 890 / 1200 * 100 = 74 BDT per 100 coins

  const withDummyPlayerCoins = [
    ...initialProducts,
    {
      ...initialProducts[7],
      id: 'pkg-player-dummy',
      coins: 5000,
      price: 100,
    },
  ];
  assert.equal(findBestValuePackageId(withDummyPlayerCoins, PLAYER_CARD_PATHS), 'pkg-web-1');
});

test('splitStorefrontCatalog separates coin top-ups from player packs', () => {
  const { topUpPackages, playerPacks } = splitStorefrontCatalog(initialProducts, PLAYER_CARD_PATHS);
  assert.ok(topUpPackages.length >= 6);
  assert.equal(playerPacks.length, 3);
  assert.ok(topUpPackages.every((p) => p.coins > 0));
  assert.ok(playerPacks.every((p) => PLAYER_CARD_PATHS.includes(p.image)));
});

test('sanitizeId strips invalid characters', () => {
  assert.equal(sanitizeId('EF-123/abc?'), 'EF-123-abc-');
  assert.equal(sanitizeId('  pkg_4  '), 'pkg_4');
});

test('filterProductsByCategory filters and sorts by sortOrder', () => {
  const all = filterProductsByCategory(initialProducts, 'all');
  assert.equal(all.length, initialProducts.length);
  assert.ok(all[0].sortOrder <= all[all.length - 1].sortOrder);

  const specials = filterProductsByCategory(initialProducts, 'special');
  assert.equal(specials.length, 2);
  assert.ok(specials.every((p) => p.category === 'special'));

  const starters = filterProductsByCategory(initialProducts, 'starter');
  assert.equal(starters.length, 1);
  assert.equal(getCategoryLabel('starter'), 'Starter Set');

  const webcoins = filterProductsByCategory(initialProducts, 'webcoin');
  assert.equal(webcoins.length, 1);
  assert.equal(getCategoryLabel('webcoin'), 'Web Coin Offer');
});

test('getEnabledPaymentOptions returns only active configured methods', () => {
  const custom = {
    ...defaultStoreSettings,
    bkashEnabled: true,
    bkashNumber: '01711000000',
    nagadEnabled: false,
    rocketEnabled: true,
    rocketNumber: '',
    binanceEnabled: true,
    binanceId: '88997766',
  };
  const enabled = getEnabledPaymentOptions(custom);
  assert.deepEqual(
    enabled.map((o) => o.id),
    ['bkash', 'binance'],
  );
});

test('normalizeWhatsappNumber handles Bangladesh local numbers', () => {
  assert.equal(normalizeWhatsappNumber('01711-223344'), '8801711223344');
  assert.equal(normalizeWhatsappNumber('+880 1811 000000'), '8801811000000');
});

test('buildWhatsappOrderUrl includes order id and safe encoded text', () => {
  const sampleOrder: Order = {
    orderId: 'EF-ABC123',
    userId: 'u1',
    packageId: 'pkg-4',
    packageTitle: '1,050 eFootball Coins',
    price: 950,
    loginMethod: 'konami',
    accountIdentifier: 'player@example.com',
    inGameName: 'ArmanXI',
    phone: '01711223344',
    paymentMethod: 'bkash',
    senderNumber: '01711223344',
    trxId: 'TX998877',
    status: 'pending',
    adminNote: '',
    createdAtLabel: 'Now',
  };
  const url = buildWhatsappOrderUrl({ ...defaultStoreSettings, whatsappNumber: '01711223344' }, sampleOrder);
  assert.ok(url.startsWith('https://wa.me/8801711223344?text='));
  assert.ok(decodeURIComponent(url).includes('EF-ABC123'));
  assert.ok(decodeURIComponent(url).includes('TX998877'));
});

test('computeOrderMetrics computes counts and completed revenue only', () => {
  const base = {
    userId: 'u',
    packageId: 'pkg-1',
    packageTitle: 'Pack',
    loginMethod: 'konami' as const,
    accountIdentifier: 'a@b.c',
    inGameName: '',
    phone: '01700000000',
    paymentMethod: 'bkash' as const,
    senderNumber: '01700000000',
    trxId: 'TRX1',
    adminNote: '',
    createdAtLabel: '',
  };
  const orders: Order[] = [
    { ...base, orderId: 'EF-1', price: 500, status: 'pending' },
    { ...base, orderId: 'EF-2', price: 1000, status: 'completed' },
    { ...base, orderId: 'EF-3', price: 750, status: 'processing' },
    { ...base, orderId: 'EF-4', price: 300, status: 'completed' },
    { ...base, orderId: 'EF-5', price: 999, status: 'cancelled' },
  ];
  const metrics = computeOrderMetrics(orders);
  assert.deepEqual(metrics, {
    totalOrders: 5,
    pendingOrders: 1,
    processingOrders: 1,
    completedOrders: 2,
    revenueBDT: 1300,
  });
});

test('validateOrderInput catches missing required fields', () => {
  assert.ok(validateOrderInput({ accountIdentifier: 'a', phone: '01711223344', senderNumber: '01711223344', trxId: 'ABCD1' }));
  assert.ok(validateOrderInput({ accountIdentifier: 'player@mail.com', phone: '123', senderNumber: '01711223344', trxId: 'ABCD1' }));
  assert.equal(validateOrderInput({ accountIdentifier: 'player@mail.com', phone: '01711223344', senderNumber: '01711223344', trxId: 'ABCD1' }), null);
});

test('safeExternalUrl rejects javascript protocol', () => {
  assert.equal(safeExternalUrl('javascript:alert(1)'), '#');
  assert.equal(safeExternalUrl('https://facebook.com/armantopup'), 'https://facebook.com/armantopup');
  assert.equal(safeExternalUrl('/src/assets/images/test.jpg'), '/src/assets/images/test.jpg');
});
