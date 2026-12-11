import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppInquiryUrl,
  calculateInvoiceTotals,
  filterFragrancesByBrandAndGender,
  formatIDRCurrency,
  lookupTrackingOrder,
  resolvePrivateInvoice,
  validateB2BInput,
  validateConciergeEmail,
  validatePreOrderInput,
} from './businessRules';
import { FRAGRANCE_CATALOG, LUXURY_BRAND_HOUSES } from '../data/catalog';

test('Catalog contains 31 Apex Prestige, 52 Urban Signatures, and covers all 19 luxury houses and 83 official fragrances with real bottle images', () => {
  const apex = FRAGRANCE_CATALOG.filter((f) => f.tier === 'apex_prestige');
  const urban = FRAGRANCE_CATALOG.filter((f) => f.tier === 'urban_signatures');
  assert.equal(apex.length, 31);
  assert.equal(urban.length, 52);
  assert.equal(LUXURY_BRAND_HOUSES.length, 19);
  assert.equal(FRAGRANCE_CATALOG.length, 83);

  const expectedBrands = [
    'louis-vuitton',
    'dior',
    'tom-ford',
    'ysl',
    'creed',
    'mfk',
    'le-labo',
    'celine',
    'chanel',
    'armani',
    'jpg',
    'versace',
    'byredo',
    'diptyque',
    'maison-margiela',
    'jo-malone',
    'prada',
    'gucci',
    'valentino',
  ] as const;

  for (const id of expectedBrands) {
    assert.ok(
      LUXURY_BRAND_HOUSES.some((h) => h.id === id),
      `Expected ${id} to be in LUXURY_BRAND_HOUSES`
    );
    const allForHouse = filterFragrancesByBrandAndGender(id, 'ALL');
    assert.ok(allForHouse.length >= 2, `House ${id} should have its official fragrances`);
  }

  for (const item of FRAGRANCE_CATALOG) {
    assert.ok(
      item.image.startsWith('https://fimgs.net/mdimg/perfume-thumbs/') ||
        item.image.startsWith('/assets/'),
      `${item.name} must have its official bottle image URL`
    );
    assert.ok(item.pyramid.top.length > 0, `${item.name} must have top notes`);
    assert.ok(item.pyramid.heart.length > 0, `${item.name} must have heart notes`);
    assert.ok(item.pyramid.base.length > 0, `${item.name} must have base notes`);
    assert.ok(item.volumes.length > 0, `${item.name} must have volume options`);
  }
});

test('filterFragrancesByBrandAndGender accurately filters Dior by GENTLEMAN, FEMME, and UNISEX', () => {
  const diorGentleman = filterFragrancesByBrandAndGender('dior', 'GENTLEMAN');
  const diorFemme = filterFragrancesByBrandAndGender('dior', 'FEMME');
  const diorUnisex = filterFragrancesByBrandAndGender('dior', 'UNISEX');

  assert.ok(diorGentleman.some((f) => f.name.includes('Sauvage')));
  assert.ok(diorFemme.some((f) => f.name.includes("J'adore")));
  assert.ok(diorUnisex.some((f) => f.name.includes('Oud Ispahan')));
});

test('validateConciergeEmail validates passwordless single-input email', () => {
  assert.equal(validateConciergeEmail('').valid, false);
  assert.equal(validateConciergeEmail('invalid-email').valid, false);

  const valid = validateConciergeEmail('  Client.VIP@Vorvan.id ');
  assert.equal(valid.valid, true);
  assert.equal(valid.normalizedEmail, 'client.vip@vorvan.id');
});

test('buildWhatsAppInquiryUrl embeds fragrance house, name, gender, volume, and registered client email', () => {
  const url = buildWhatsAppInquiryUrl(
    {
      house: 'Maison Francis Kurkdjian',
      name: 'Baccarat Rouge 540',
      concentration: 'Eau de Parfum',
      gender: 'UNISEX',
    },
    '70ml',
    'Segel Eropa',
    'vip@vorvan.id'
  );
  assert.ok(url.startsWith('https://wa.me/'));
  const decoded = decodeURIComponent(url);
  assert.ok(decoded.includes('Maison Francis Kurkdjian'));
  assert.ok(decoded.includes('Baccarat Rouge 540'));
  assert.ok(decoded.includes('Unisex'));
  assert.ok(decoded.includes('70ml'));
  assert.ok(decoded.includes('vip@vorvan.id'));
});

test('resolvePrivateInvoice supports INV-SAMPLE, INV-VRV-8829, and arbitrary invoice IDs', () => {
  const sample = resolvePrivateInvoice('INV-SAMPLE');
  assert.equal(sample.invoiceId, 'INV-SAMPLE');
  const sampleTotals = calculateInvoiceTotals(sample);
  assert.equal(sampleTotals.grandTotalIDR, 4850000 + 2350000 + 45000);

  const seeded = resolvePrivateInvoice('INV-VRV-8829');
  const totals = calculateInvoiceTotals(seeded);
  assert.equal(totals.grandTotalIDR, 7545000);
});

test('lookupTrackingOrder and form validators function deterministically', () => {
  const byId = lookupTrackingOrder('vrv-id-994021');
  assert.ok(byId);
  assert.equal(formatIDRCurrency(4850000), 'Rp 4.850.000');
  assert.equal(
    validatePreOrderInput({
      clientName: 'Budi Santoso',
      whatsappNumber: '081234567890',
      house: 'Xerjoff',
      fragranceName: '1861 Naxos',
    }).valid,
    true
  );
  assert.equal(
    validateB2BInput({
      companyName: 'PT Atelier Aroma Nusantara',
      contactPerson: 'Nadia Larasati',
      whatsappOrEmail: 'nadia@atelieraroma.id',
      city: 'Jakarta',
    }).valid,
    true
  );
});

test('computeParallaxOffset calculates smooth clamped vertical parallax shifts', async () => {
  const { computeParallaxOffset } = await import('./businessRules.ts');
  // Centered element in viewport -> 0px shift
  assert.equal(computeParallaxOffset(900, 250, 400, 0.2), 0);
  // Element below viewport center -> negative shift
  const shiftBelow = computeParallaxOffset(900, 550, 400, 0.2);
  assert.equal(shiftBelow, -60);
  // Element above viewport center -> positive shift
  const shiftAbove = computeParallaxOffset(900, -150, 400, 0.2);
  assert.equal(shiftAbove, 80);
  // Clamped to maxShiftPx
  const clamped = computeParallaxOffset(900, 2000, 400, 0.25, 88);
  assert.equal(clamped, -88);
});

test('getTranslation resolves distinct international language dictionaries for ID, EN, FR, AR, and ZH', async () => {
  const { getTranslation, SUPPORTED_LOCALES } = await import(
    '../i18n/translations.ts'
  );
  assert.equal(SUPPORTED_LOCALES.length, 5);
  const idDict = getTranslation('ID');
  const enDict = getTranslation('EN');
  const frDict = getTranslation('FR');
  const arDict = getTranslation('AR');
  const zhDict = getTranslation('ZH');

  assert.notEqual(idDict.hero.headline, enDict.hero.headline);
  assert.notEqual(enDict.hero.headline, frDict.hero.headline);
  assert.notEqual(frDict.hero.headline, arDict.hero.headline);
  assert.notEqual(arDict.hero.headline, zhDict.hero.headline);
  assert.equal(enDict.footer.clientServicesTitle, 'Client Services');
  assert.equal(frDict.footer.clientServicesTitle, 'Services Clients');
});

test('Private Selection Tray helpers add, toggle, update quantities, and format multi-fragrance WhatsApp bundle URLs', async () => {
  const {
    togglePrivateTrayItem,
    isFragranceInPrivateTray,
    updatePrivateTrayQuantity,
    buildWhatsAppTrayInquiryUrl,
  } = await import('./businessRules.ts');

  const item1 = FRAGRANCE_CATALOG[0];
  const item2 = FRAGRANCE_CATALOG[1];

  // Add item 1 (70 ml)
  const step1 = togglePrivateTrayItem([], item1, '70 ml');
  assert.equal(step1.added, true);
  assert.equal(step1.nextItems.length, 1);
  assert.equal(
    isFragranceInPrivateTray(step1.nextItems, item1.id, '70 ml'),
    true
  );

  // Add item 2 (100 ml)
  const step2 = togglePrivateTrayItem(step1.nextItems, item2, '100 ml');
  assert.equal(step2.added, true);
  assert.equal(step2.nextItems.length, 2);

  // Increment quantity of item 1 to 2
  const step3 = updatePrivateTrayQuantity(
    step2.nextItems,
    step2.nextItems[0].key,
    1
  );
  assert.equal(step3[0].quantity, 2);

  // Build WhatsApp Bundle URL
  const waUrl = buildWhatsAppTrayInquiryUrl(
    step3,
    'Mohon sertakan gift box hitam VORVAN',
    'collector@vorvan.id'
  );
  const decoded = decodeURIComponent(waUrl);
  assert.ok(decoded.includes(item1.name));
  assert.ok(decoded.includes(item2.name));
  assert.ok(decoded.includes('× 2 flacon'));
  assert.ok(decoded.includes('collector@vorvan.id'));
  assert.ok(decoded.includes('Mohon sertakan gift box hitam VORVAN'));

  // Toggle item 1 again removes it
  const step4 = togglePrivateTrayItem(step3, item1, '70 ml');
  assert.equal(step4.added, false);
  assert.equal(step4.nextItems.length, 1);
});

test('Dual-Concierge Telegram VIP URL and Ultra-Short Smart Shareable Order URL (?v=...) encoding/decoding work accurately', async () => {
  const {
    buildTelegramInquiryUrl,
    buildSmartShareUrl,
    encodeSmartOrderParam,
    decodeSmartOrderParam,
    resolvePrivateInvoice,
    lookupTrackingOrder,
  } = await import('./businessRules.ts');

  const tgUrl = buildTelegramInquiryUrl(
    {
      house: 'Louis Vuitton',
      name: 'Ombre Nomade',
      concentration: 'Eau de Parfum',
      gender: 'UNISEX',
    },
    '100ml',
    'Segel Resmi',
    'vip@vorvan.id'
  );
  assert.ok(tgUrl.startsWith('https://t.me/vorvanofficial?text='));
  assert.ok(decodeURIComponent(tgUrl).includes('Ombre Nomade'));

  const customOrder = {
    invoiceId: 'INV-VRV-9750',
    trackingId: 'JNE-99887766',
    createdAt: '29 Okt 2026 · 19:00 WIB',
    buyerName: 'Bpk. Andrean Wijaya',
    buyerCity: 'Surabaya, Jawa Timur',
    house: 'Creed',
    fragranceName: 'Aventus',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    batchCode: 'CRD-26A1',
    dealPriceIDR: 4350000,
    shippingMethod: 'JNE' as const,
    awbNumber: 'JNE-99887766',
    shippingStage: 3 as const,
    status: 'PAID' as const,
  };

  const encoded = encodeSmartOrderParam(customOrder);
  // Ensure the encoded token is ultra-short (< 100 chars, ~85% shorter than old >600 char JSON+URI encoding)
  assert.ok(
    encoded.length < 100,
    `Expected ultra-short token (<100 chars), got ${encoded.length}: ${encoded}`
  );
  assert.ok(!encoded.includes('%'), 'Base64url token should not contain URI percent-encoding');

  const shareInvoiceUrl = buildSmartShareUrl(
    customOrder,
    'invoice',
    'https://vorvan.id'
  );
  assert.ok(shareInvoiceUrl.startsWith('https://vorvan.id/pay/INV-VRV-9750?v='));

  const shareTrackUrl = buildSmartShareUrl(
    customOrder,
    'track',
    'https://vorvan.id'
  );
  assert.ok(shareTrackUrl.startsWith('https://vorvan.id/track/JNE-99887766?v='));

  const decoded = decodeSmartOrderParam(encoded);
  assert.ok(decoded);
  assert.equal(decoded.invoiceId, 'INV-VRV-9750');
  assert.equal(decoded.buyerName, 'Bpk. Andrean Wijaya');
  assert.equal(decoded.buyerCity, 'Surabaya, Jawa Timur');
  assert.equal(decoded.house, 'Creed');
  assert.equal(decoded.fragranceName, 'Aventus');
  assert.equal(decoded.dealPriceIDR, 4350000);
  assert.equal(decoded.status, 'PAID');
  assert.equal(decoded.awbNumber, 'JNE-99887766');

  const invoice = resolvePrivateInvoice('INV-VRV-9750', [], decoded);
  assert.equal(
    invoice.conciergeAdvisor,
    'VORVAN Official Concierge'
  );
  assert.equal(invoice.items[0].unitPriceIDR, 4350000);

  const track = lookupTrackingOrder('JNE-99887766', [], decoded);
  assert.ok(track);
  assert.equal(track.milestones.length, 4);
  assert.ok(
    track.milestones[0].title.includes(
      'Lolos QC Vault VORVAN (Inspeksi Fisik Botol & Fungsi Sprayer)'
    )
  );
});

test('Automated courier tracking helpers compute time-based stages, Binderbyte URLs, and official satellite links for JNE, J&T, SiCepat, Paxel, Anteraja, and COD', async () => {
  const {
    resolveCourierMetadata,
    computeAutoShippingStage,
    buildBinderbyteTrackUrl,
    buildTrackingFromCustomOrder,
  } = await import('./businessRules.ts');

  assert.equal(resolveCourierMetadata('JNE').binderbyteCode, 'jne');
  assert.equal(resolveCourierMetadata('J&T Express').binderbyteCode, 'jnt');
  assert.equal(resolveCourierMetadata('SiCepat').binderbyteCode, 'sicepat');
  assert.equal(resolveCourierMetadata('Paxel').binderbyteCode, 'paxel');
  assert.equal(resolveCourierMetadata('Anteraja').binderbyteCode, 'anteraja');
  assert.equal(
    resolveCourierMetadata('COD Kurir Internal VORVAN').isInternalCod,
    true
  );

  const apiEndpoint = buildBinderbyteTrackUrl(
    'TEST_KEY_123',
    'sicepat',
    'SCP-0049182731'
  );
  assert.equal(
    apiEndpoint,
    'https://api.binderbyte.com/v1/track?api_key=TEST_KEY_123&courier=sicepat&awb=SCP-0049182731'
  );

  const resiInputAt = 1700000000000;
  const baseOrder = {
    invoiceId: 'INV-VRV-4020',
    trackingId: 'PX-8812901',
    createdAt: '29 Okt 2026 · 10:00 WIB',
    createdAtTimestampMs: resiInputAt - 3600000,
    resiInputAt,
    buyerName: 'Ibu Clarissa',
    buyerCity: 'Jakarta Selatan',
    house: 'Maison Francis Kurkdjian',
    fragranceName: 'Baccarat Rouge 540 Extrait',
    concentration: 'Extrait de Parfum',
    volume: '70ml',
    batchCode: 'MFK-26A',
    dealPriceIDR: 4950000,
    shippingMethod: 'Paxel' as const,
    awbNumber: 'PX-8812901',
    status: 'PAID' as const,
  };

  // As soon as Nomor Resi is present -> Stages 1, 2, and 3 automatically active (stage = 3)
  assert.equal(computeAutoShippingStage(baseOrder, resiInputAt + 2 * 60000), 3);

  // When Admin confirms package arrival (Stage 4) -> Stage 4 active
  const confirmedOrder = {
    ...baseOrder,
    isDelivered: true,
    shippingStage: 4 as const,
    shippingStageOverride: 4 as const,
  };
  assert.equal(computeAutoShippingStage(confirmedOrder, resiInputAt + 10 * 60000), 4);

  const trackConfirmed = buildTrackingFromCustomOrder(
    confirmedOrder,
    resiInputAt + 10 * 60000
  );
  assert.equal(trackConfirmed.courierService, 'Paxel');
  assert.equal(
    trackConfirmed.courierOfficialUrl,
    'https://paxel.co/id/lacak-kiriman'
  );
  assert.equal(trackConfirmed.milestones[3].completed, true);
  assert.equal(trackConfirmed.milestones[3].current, true);
});

test('loadVorvanSettings includes official Bank BRI credentials and auto-updates legacy localStorage entries', async () => {
  const { loadVorvanSettings, VORVAN_SETTINGS_STORAGE_KEY } = await import(
    './businessRules.ts'
  );
  const { DEFAULT_VORVAN_SETTINGS } = await import('../data/catalog.ts');

  assert.equal(DEFAULT_VORVAN_SETTINGS.briAccount, '001101186645501');
  assert.equal(DEFAULT_VORVAN_SETTINGS.briHolder, 'ALFANDI FIRMAN SYAH');
  assert.equal(DEFAULT_VORVAN_SETTINGS.briSwift, 'BRINIDJA');

  // Simulate legacy localStorage without BRI fields
  const mockStore: Record<string, string> = {
    [VORVAN_SETTINGS_STORAGE_KEY]: JSON.stringify({
      whatsappNumber: '628133866590',
      mandiriAccount: '1780011825615',
      bniAccount: '1812664893',
    }),
  };
  (globalThis as unknown as { window: unknown }).window = {
    localStorage: {
      getItem: (k: string) => mockStore[k] || null,
      setItem: (k: string, v: string) => {
        mockStore[k] = v;
      },
    },
  };

  const loaded = loadVorvanSettings();
  assert.equal(loaded.briAccount, '001101186645501');
  assert.equal(loaded.briHolder, 'ALFANDI FIRMAN SYAH');
  assert.equal(loaded.briSwift, 'BRINIDJA');

  // Verify localStorage was automatically updated with BRI credentials
  const persisted = JSON.parse(mockStore[VORVAN_SETTINGS_STORAGE_KEY]);
  assert.equal(persisted.briAccount, '001101186645501');
  assert.equal(persisted.briHolder, 'ALFANDI FIRMAN SYAH');
  assert.equal(persisted.briSwift, 'BRINIDJA');

  delete (globalThis as unknown as { window?: unknown }).window;
});

test('VORVAN 81 SKU Official Pricing, Auto-Detect Shipping Zones, Cheat Sheet Filter, and Retail/Shipping Invoice Breakdown work deterministically', async () => {
  const {
    resolveVorvanSkuPricing,
    autoDetectShippingZoneByCity,
    filterVorvanCheatSheet,
    encodeSmartOrderParam,
    decodeSmartOrderParam,
    resolvePrivateInvoice,
    calculateInvoiceTotals,
  } = await import('./businessRules.ts');
  const { VORVAN_81_CATALOG } = await import('../data/catalog.ts');

  assert.equal(VORVAN_81_CATALOG.length, 83);
  assert.equal(VORVAN_81_CATALOG[0].name, 'Afternoon Swim');
  assert.equal(VORVAN_81_CATALOG[0].retail, 6500000);
  assert.equal(VORVAN_81_CATALOG[0].disc, 30);
  assert.equal(VORVAN_81_CATALOG[0].price, 4550000);

  const byIndex = resolveVorvanSkuPricing(0);
  assert.ok(byIndex);
  assert.equal(byIndex.price, 4550000);

  const byName = resolveVorvanSkuPricing('Baccarat Rouge 540 Extrait');
  assert.ok(byName);
  assert.equal(byName.retail, 7650000);
  assert.equal(byName.disc, 30);
  assert.equal(byName.price, 5355000);

  // Auto-detect shipping zones
  assert.equal(autoDetectShippingZoneByCity('Brebes, Jawa Tengah')?.zoneKey, 'FREE_VIP');
  assert.equal(autoDetectShippingZoneByCity('Brebes, Jawa Tengah')?.cost, 0);
  assert.equal(
    autoDetectShippingZoneByCity('Kebayoran Baru, Jakarta Selatan')?.zoneKey,
    'ZONA_1'
  );
  assert.equal(
    autoDetectShippingZoneByCity('Kebayoran Baru, Jakarta Selatan')?.cost,
    25000
  );
  assert.equal(autoDetectShippingZoneByCity('Denpasar, Bali')?.zoneKey, 'ZONA_2');
  assert.equal(autoDetectShippingZoneByCity('Denpasar, Bali')?.cost, 45000);
  assert.equal(autoDetectShippingZoneByCity('Makassar, Sulawesi')?.zoneKey, 'ZONA_3');
  assert.equal(autoDetectShippingZoneByCity('Makassar, Sulawesi')?.cost, 65000);
  assert.equal(autoDetectShippingZoneByCity('Jayapura, Papua')?.zoneKey, 'ZONA_4');
  assert.equal(autoDetectShippingZoneByCity('Jayapura, Papua')?.cost, 95000);

  // Cheat sheet filtering
  const tier1Only = filterVorvanCheatSheet('', '1');
  assert.ok(tier1Only.length > 0);
  assert.ok(tier1Only.every((item) => item.tier === 1));

  const searchAventus = filterVorvanCheatSheet('Aventus', 'ALL');
  assert.ok(searchAventus.some((item) => item.name.includes('Aventus')));

  // Smart URL roundtrip preserves shipping cost and auto-resolves retail price & discount %
  const orderWithShip = {
    invoiceId: 'INV-VRV-7711',
    trackingId: 'JNE-771122',
    createdAt: '31 Okt 2026 · 10:00 WIB',
    buyerName: 'Bpk. Raditya',
    buyerCity: 'Kebayoran Baru, Jakarta Selatan',
    house: 'Louis Vuitton',
    fragranceName: 'Afternoon Swim',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    batchCode: 'LV-26A',
    dealPriceIDR: 4550000,
    retailPriceIDR: 6500000,
    discountPct: 30,
    shippingCostIDR: 25000,
    shippingLabel: 'Jawa & Jabodetabek (1 Kg + Asuransi Kargo)',
    shippingMethod: 'JNE' as const,
    awbNumber: 'JNE-771122',
    status: 'PENDING_PAYMENT' as const,
  };

  const token = encodeSmartOrderParam(orderWithShip);
  const decoded = decodeSmartOrderParam(token);
  assert.ok(decoded);
  assert.equal(decoded.dealPriceIDR, 4550000);
  assert.equal(decoded.retailPriceIDR, 6500000);
  assert.equal(decoded.discountPct, 30);
  assert.equal(decoded.shippingCostIDR, 25000);

  const invoice = resolvePrivateInvoice('INV-VRV-7711', [], decoded);
  assert.equal(invoice.retailPriceTotalIDR, 6500000);
  assert.equal(invoice.discountPct, 30);
  assert.equal(invoice.shippingInsuranceIDR, 25000);
  const totals = calculateInvoiceTotals(invoice);
  assert.equal(totals.grandTotalIDR, 4575000);
});

test('VORVAN Legal Shield Clickwrap Agreement timestamp and WhatsApp verification message preserve official WhatsApp number and exact legal paragraph', async () => {
  const {
    formatLegalTimestampWIB,
    buildVerifiedLegalWhatsAppMessage,
    buildVerifiedLegalWhatsAppUrl,
  } = await import('./businessRules.ts');
  const { VORVAN_WHATSAPP_NUMBER } = await import('../data/catalog.ts');

  const fixedDate = new Date('2026-10-31T08:30:15Z');
  const ts = formatLegalTimestampWIB(fixedDate);
  assert.ok(ts.endsWith(' WIB'));

  const msg = buildVerifiedLegalWhatsAppMessage({
    docNo: 'INV-VRV-8829',
    clientName: 'Bpk. Raditya Pratama',
    perfumeDesc: 'Maison Francis Kurkdjian — Baccarat Rouge 540 Extrait (70ml)',
    grandTotal: 'Rp 5.355.000',
    agreedTimestamp: '31 Okt 2026, 15.30.15 WIB',
  });

  assert.ok(
    msg.startsWith(
      'Halo VORVAN Official Concierge, saya ingin mengonfirmasi pembayaran untuk Private Invoice berikut:'
    )
  );
  assert.ok(!msg.includes('Andre Satria P'));
  assert.ok(
    msg.includes(
      '✅ [Persetujuan Layanan Elektronik Tercatat pada 31 Okt 2026, 15.30.15 WIB: Saya telah membaca dan menyetujui Ketentuan Layanan, Garansi Unboxing & Sprayer, Kebijakan Final Sale, serta Karakteristik Subjektif Aroma VORVAN].'
    )
  );
  assert.ok(!msg.includes('BCA'));
  assert.ok(!msg.includes('KUHPerdata'));

  const url = buildVerifiedLegalWhatsAppUrl({
    docNo: 'INV-VRV-8829',
    clientName: 'Bpk. Raditya Pratama',
    perfumeDesc: 'Maison Francis Kurkdjian — Baccarat Rouge 540 Extrait (70ml)',
    grandTotal: 'Rp 5.355.000',
    agreedTimestamp: '31 Okt 2026, 15.30.15 WIB',
  });

  assert.ok(url.startsWith(`https://wa.me/${VORVAN_WHATSAPP_NUMBER}?text=`));
});

test('Tab 4 Concierge Guide (Panduan 81 Parfum — Iklim Indonesia) filters by moment, gender, and Indonesian scent keywords and formats WA recommendation', async () => {
  const { filterConciergeGuide81, buildConciergeRecommendationWaText } =
    await import('./businessRules.ts');
  const { CONCIERGE_81_GUIDE } = await import('../data/conciergeGuide81.ts');

  assert.equal(CONCIERGE_81_GUIDE.length, 83);

  const allItems = filterConciergeGuide81('', 'ALL', 'All');
  assert.equal(allItems.length, 83);

  // Filter by moment
  const hotDayItems = filterConciergeGuide81('', 'HOT_DAY', 'All');
  assert.ok(hotDayItems.length > 0);
  assert.ok(hotDayItems.some((item) => item.name === 'Afternoon Swim'));
  assert.ok(hotDayItems.some((item) => item.name === 'Imagination'));

  const sultanItems = filterConciergeGuide81('', 'SULTAN_GALA', 'All');
  assert.ok(sultanItems.some((item) => item.name === 'Ombre Nomade'));
  assert.ok(
    sultanItems.some((item) => item.name === 'Baccarat Rouge 540 Extrait')
  );

  // Filter by gender + keyword ("vanilla")
  const menVanilla = filterConciergeGuide81('vanilla', 'ALL', 'Men');
  assert.ok(menVanilla.length > 0);
  assert.ok(menVanilla.every((item) => item.gender === 'Men'));
  assert.ok(
    menVanilla.some((item) => item.name.includes('Uomo Born in Roma Intense'))
  );

  // Format WA recommendation
  const ubirIntense = CONCIERGE_81_GUIDE.find((item) => item.no === 78)!;
  assert.equal(
    ubirIntense.simpleNotes,
    'Vanilla Bourbon hangat, Lavender bersih, & Smoky Vetiver maskulin'
  );
  assert.equal(
    ubirIntense.climateAdvice,
    '🌙 SPESIALIS MALAM, NGEDATE & RUANGAN AC (Hindari panas terik siang bolong)'
  );

  const waText = buildConciergeRecommendationWaText(ubirIntense);
  assert.ok(waText.includes('✨ *Rekomendasi Concierge VORVAN:*'));
  assert.ok(
    waText.includes(
      '• *Koleksi:* Valentino — Uomo Born in Roma Intense EDP (100ml)'
    )
  );
  assert.ok(
    waText.includes(
      '• *Karakter Aroma:* Vanilla Bourbon hangat, Lavender bersih, & Smoky Vetiver maskulin'
    )
  );
  assert.ok(waText.includes('• *Valuasi Resmi Butik:* ~Rp 2.650.000~'));
  assert.ok(
    waText.includes(
      '• *Harga Kurasi VORVAN (Hemat 23%):* *Rp 2.040.000* (Full-Size Sealed · Private Fragrance Curation + Digital Certificate)'
    )
  );
});

test('FormSubmit AJAX Gmail delivery and Cross-Device/Incognito Cloud Sync helpers format payload and merge leads & orders without duplicates', async () => {
  const {
    FORMSUBMIT_GMAIL_ENDPOINT,
    sendVisitorLeadToGmail,
    mergeVisitorLeads,
    mergeCustomAdminOrders,
  } = await import('./cloudSync.ts');

  assert.equal(
    FORMSUBMIT_GMAIL_ENDPOINT,
    'https://formsubmit.co/ajax/vorvanlifestyle@gmail.com'
  );

  let capturedUrl = '';
  let capturedBody: Record<string, string> = {};
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedBody = JSON.parse(String(init?.body || '{}'));
    return { ok: true } as Response;
  }) as typeof fetch;

  try {
    const ok = await sendVisitorLeadToGmail({
      leadId: 'LEAD-VRV-03',
      visitorEmail: 'vip.buyer@gmail.com',
      waktuDaftar: '1/11/2026, 12.00.00',
      sumberWeb: 'https://vorvan-official.vercel.app/',
    });
    assert.equal(ok, true);
    assert.equal(
      capturedUrl,
      'https://formsubmit.co/ajax/vorvanlifestyle@gmail.com'
    );
    assert.equal(
      capturedBody._subject,
      '🌟 VIP Lead Baru VORVAN: vip.buyer@gmail.com'
    );
    assert.equal(capturedBody.ID_Lead, 'LEAD-VRV-03');
    assert.equal(capturedBody.Email_Klien, 'vip.buyer@gmail.com');
    assert.equal(capturedBody.Waktu_Daftar, '1/11/2026, 12.00.00');
    assert.equal(capturedBody.Sumber_Web, 'https://vorvan-official.vercel.app/');
  } finally {
    globalThis.fetch = originalFetch;
  }

  const mergedLeads = mergeVisitorLeads(
    [
      {
        id: 'LEAD-VRV-01',
        email: 'raditya@capital.co.id',
        registeredAt: '26 Okt 2026',
        syncedToVorvanMail: true,
      },
    ],
    [
      {
        id: 'LEAD-VRV-02',
        email: 'incognito.user@gmail.com',
        registeredAt: '1 Nov 2026',
        syncedToVorvanMail: true,
      },
      {
        id: 'LEAD-VRV-01-DUP',
        email: 'RADITYA@capital.co.id',
        registeredAt: '26 Okt 2026',
        syncedToVorvanMail: true,
      },
    ]
  );
  assert.equal(mergedLeads.length, 2);
  assert.equal(mergedLeads[0].email, 'incognito.user@gmail.com');

  const mergedOrders = mergeCustomAdminOrders(
    [],
    [
      {
        invoiceId: 'INV-VRV-9991',
        trackingId: 'JNE9991',
        createdAt: '01 Nov 2026 · 12:00 WIB',
        createdAtTimestampMs: 1700000000000,
        buyerName: 'Bpk. Dimas',
        buyerCity: 'Surabaya',
        house: 'LV (Louis Vuitton)',
        fragranceName: 'Imagination',
        concentration: 'Eau de Parfum',
        volume: '100ml',
        batchCode: 'LV-99',
        dealPriceIDR: 4550000,
        shippingMethod: 'JNE',
        awbNumber: 'JNE9991',
        status: 'PENDING_PAYMENT',
      },
    ]
  );
  assert.equal(mergedOrders.length, 1);
  assert.equal(mergedOrders[0].invoiceId, 'INV-VRV-9991');
});

test('Tab 1 Admin: Buyer Email, Buyer Phone, 1-Click WhatsApp URL, and Email Webhook work seamlessly', async () => {
  const {
    encodeSmartOrderParam,
    decodeSmartOrderParam,
    normalizeIndonesianPhoneNumber,
    buildBuyerInvoiceWhatsAppUrl,
  } = await import('./businessRules.ts');
  const { VORVAN_EMAIL_WEBHOOK, sendBuyerInvoiceEmailWebhook } = await import(
    './cloudSync.ts'
  );

  // 1. Phone Normalizer
  assert.equal(normalizeIndonesianPhoneNumber('081234567890'), '6281234567890');
  assert.equal(normalizeIndonesianPhoneNumber('6281234567890'), '6281234567890');
  assert.equal(normalizeIndonesianPhoneNumber('+62 812-3456-7890'), '6281234567890');
  assert.equal(normalizeIndonesianPhoneNumber(''), '');

  // 2. CustomAdminOrder with buyerEmail and buyerPhone
  const orderWithContact = {
    invoiceId: 'INV-VRV-9011',
    trackingId: 'VRV-RESI-9011',
    createdAt: '01 Nov 2026 · 14:00 WIB',
    buyerName: 'Bpk. Hendra Wijaya',
    buyerCity: 'Kebayoran Baru, Jakarta Selatan',
    buyerEmail: 'hendra.wijaya@gmail.com',
    buyerPhone: '081298765432',
    house: 'Louis Vuitton',
    fragranceName: 'Afternoon Swim',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    batchCode: 'VRV-9011',
    dealPriceIDR: 4550000,
    retailPriceIDR: 6500000,
    discountPct: 30,
    shippingCostIDR: 25000,
    shippingLabel: 'Jawa & Jabodetabek',
    shippingMethod: 'JNE' as const,
    awbNumber: 'JNE881920194',
    status: 'PENDING_PAYMENT' as const,
  };

  const token = encodeSmartOrderParam(orderWithContact);
  const decoded = decodeSmartOrderParam(token);
  assert.ok(decoded);
  assert.equal(decoded.buyerName, 'Bpk. Hendra Wijaya');
  assert.equal(decoded.buyerEmail, 'hendra.wijaya@gmail.com');
  assert.equal(decoded.buyerPhone, '081298765432');
  assert.equal(decoded.invoiceId, 'INV-VRV-9011');
  assert.equal(decoded.dealPriceIDR, 4550000);

  // 3. 1-Click WhatsApp URL Generation targeting buyer phone directly (WhatsApp-First format)
  const waUrl = buildBuyerInvoiceWhatsAppUrl(orderWithContact, 'https://vorvan-official.vercel.app');
  assert.ok(waUrl.startsWith('https://wa.me/6281298765432?text='));
  const decodedMsg = decodeURIComponent(waUrl);
  assert.ok(decodedMsg.includes('*Salam hangat dari VORVAN Private Concierge ✨*'));
  assert.ok(decodedMsg.includes('*No. Invoice:* #INV-VRV-9011'));
  assert.ok(decodedMsg.includes('*Klien:* Bpk. Hendra Wijaya'));
  assert.ok(decodedMsg.includes('Afternoon Swim'));
  assert.ok(decodedMsg.includes('Rp 4.575.000'));
  assert.ok(decodedMsg.includes('🔗 https://vorvan-official.vercel.app/?inv=INV-VRV-9011'));

  // 4. Official Google Apps Script Webhook & Admin Backup Email (Anti-Spam: Clean https://vorvanofficial.com domain, zero ?v= query strings)
  assert.equal(
    VORVAN_EMAIL_WEBHOOK,
    'https://script.google.com/macros/s/AKfycbwZnH1EY8q-hV0o-E-Gz0DsbGQAOKs7v4VqwOiSYvEIjKykV_80TCzroPM95yVMEpwlCw/exec'
  );

  // Test webhook invoker with mock fetch
  let interceptedUrl = '';
  let interceptedMode = '';
  let interceptedBody: Record<string, string> = {};
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    interceptedUrl = String(input);
    interceptedMode = init?.mode || '';
    if (typeof init?.body === 'string') {
      interceptedBody = JSON.parse(init.body);
    }
    return new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
  }) as typeof fetch;

  try {
    const fullExpectedInvoiceUrl =
      `https://vorvan-official.vercel.app/pay/INV-VRV-9011?v=${token}&inv=${token}&id=INV-VRV-9011`;
    const success = await sendBuyerInvoiceEmailWebhook({
      buyerEmail: 'hendra.wijaya@gmail.com',
      buyerName: 'Bpk. Hendra Wijaya',
      invNo: 'INV-VRV-9011',
      itemName: 'Louis Vuitton — Afternoon Swim (100ml)',
      totalPrice: 'Rp 4.575.000',
      invoiceUrl: fullExpectedInvoiceUrl,
    });
    assert.equal(success, true);
    assert.equal(interceptedUrl, VORVAN_EMAIL_WEBHOOK);
    assert.equal(interceptedMode, 'no-cors');
    assert.equal(interceptedBody.buyerEmail, 'hendra.wijaya@gmail.com');
    assert.equal(interceptedBody.buyerName, 'Bpk. Hendra Wijaya');
    assert.equal(interceptedBody.invNo, 'INV-VRV-9011');
    assert.equal(interceptedBody.itemName, 'Louis Vuitton — Afternoon Swim (100ml)');
    assert.equal(interceptedBody.totalPrice, 'Rp 4.575.000');
    assert.equal(interceptedBody.invoiceUrl, fullExpectedInvoiceUrl);
    assert.equal(interceptedBody.buttonUrl, fullExpectedInvoiceUrl);
    assert.ok(interceptedBody.ctaButtonHtml.includes(fullExpectedInvoiceUrl));
    assert.ok(interceptedBody.ctaButtonHtml.includes('BUKA DOKUMEN &amp; PEMBAYARAN'));
    assert.ok(interceptedBody.htmlBody.includes(`href="${fullExpectedInvoiceUrl}"`));
    assert.ok(interceptedBody.htmlBody.includes('BUKA DOKUMEN &amp; PEMBAYARAN'));

    const { sendAdminOrderBackupToGmail } = await import('./cloudSync.ts');
    const adminBackupOk = await sendAdminOrderBackupToGmail(
      orderWithContact,
      fullExpectedInvoiceUrl
    );
    assert.equal(adminBackupOk, true);
    assert.equal(interceptedBody.Nomor_Invoice_Resmi, 'INV-VRV-9011');
    assert.equal(interceptedBody.Parfum, 'Louis Vuitton — Afternoon Swim (100ml)');
    assert.equal(interceptedBody.Total_Tagihan, 'Rp 4.575.000');
    assert.equal(
      interceptedBody.Link_Buka_Dokumen_Pembayaran,
      fullExpectedInvoiceUrl
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('3-Stage Gate Payment Proof: Proof storage, WhatsApp confirmation format, and webhook trigger', async () => {
  const {
    savePaymentProofRecord,
    loadPaymentProofsMap,
    buildVerifiedLegalWhatsAppMessage,
    buildVerifiedLegalWhatsAppUrl,
    resolvePrivateInvoice,
  } = await import('./businessRules.ts');
  const { sendPaymentProofWebhook, VORVAN_EMAIL_WEBHOOK } = await import('./cloudSync.ts');

  // 1. Proof Storage in Local Map
  savePaymentProofRecord('INV-VRV-TEST88', 'data:image/jpeg;base64,/9j/testsample...', '01 Nov 2026 · 14:35 WIB');
  const proofsMap = loadPaymentProofsMap();
  assert.equal(proofsMap['INV-VRV-TEST88'].proofUrl, 'data:image/jpeg;base64,/9j/testsample...');
  assert.equal(proofsMap['INV-VRV-TEST88'].uploadedAt, '01 Nov 2026 · 14:35 WIB');

  // 2. Resolve Private Invoice attaches proof if in storage
  const inv = resolvePrivateInvoice('INV-VRV-TEST88');
  assert.equal(inv.paymentProofUrl, 'data:image/jpeg;base64,/9j/testsample...');
  assert.equal(inv.paymentProofUploadedAt, '01 Nov 2026 · 14:35 WIB');

  // 3. WhatsApp Message incorporates payment proof uploaded timestamp
  const waMsg = buildVerifiedLegalWhatsAppMessage({
    docNo: 'INV-VRV-TEST88',
    clientName: 'Bpk. Hendra Wijaya',
    perfumeDesc: 'Louis Vuitton — Afternoon Swim (100ml)',
    grandTotal: 'Rp 4.550.000',
    paymentMethodLabel: 'Transfer Bank Mandiri',
    agreedTimestamp: '01 Nov 2026 · 14:30 WIB',
    paymentProofUploadedAt: '01 Nov 2026 · 14:35 WIB',
  });

  assert.ok(waMsg.includes('TERUPLOAD & TEREKAM DI VAULT ADMIN (01 Nov 2026 · 14:35 WIB)'));
  assert.ok(waMsg.includes('Foto bukti transfer telah terunggah'));

  const waUrl = buildVerifiedLegalWhatsAppUrl(
    {
      docNo: 'INV-VRV-TEST88',
      clientName: 'Bpk. Hendra Wijaya',
      perfumeDesc: 'Louis Vuitton — Afternoon Swim (100ml)',
      grandTotal: 'Rp 4.550.000',
      paymentMethodLabel: 'Transfer Bank Mandiri',
      agreedTimestamp: '01 Nov 2026 · 14:30 WIB',
      paymentProofUploadedAt: '01 Nov 2026 · 14:35 WIB',
    },
    '628133866590'
  );
  assert.ok(waUrl.startsWith('https://wa.me/628133866590?text='));
  assert.ok(decodeURIComponent(waUrl).includes('TERUPLOAD & TEREKAM DI VAULT ADMIN'));

  // 4. Test Payment Proof Webhook with mock fetch
  let interceptedUrl = '';
  let interceptedBody: Record<string, unknown> = {};
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    interceptedUrl = String(input);
    if (typeof init?.body === 'string') {
      interceptedBody = JSON.parse(init.body);
    }
    return new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
  }) as typeof fetch;

  try {
    const success = await sendPaymentProofWebhook({
      invNo: 'INV-VRV-TEST88',
      buyerName: 'Bpk. Hendra Wijaya',
      itemName: 'Afternoon Swim (100ml)',
      totalPrice: 'Rp 4.550.000',
      uploadedAt: '01 Nov 2026 · 14:35 WIB',
      autoMarkPaid: true,
      hasProofImage: true,
    });
    assert.equal(success, true);
    assert.equal(interceptedUrl, VORVAN_EMAIL_WEBHOOK);
    assert.equal(interceptedBody.action, 'PAYMENT_PROOF_UPLOADED');
    assert.equal(interceptedBody.invNo, 'INV-VRV-TEST88');
    assert.equal(interceptedBody.status, 'PAID');
    assert.equal(interceptedBody.hasProofImage, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('getVorvanBaseDomain dynamically detects preview vs custom domain (.com / .id)', async () => {
  const { getVorvanBaseDomain, buildSmartShareUrl, buildBuyerInvoiceWhatsAppUrl } =
    await import('./businessRules.ts');

  // 1. SSR / fallback behavior
  assert.equal(getVorvanBaseDomain(), 'https://vorvan-official.vercel.app');

  // 2. Mocking AI Studio environment
  const originalWindow = globalThis.window;
  try {
    // Test AI Studio hostname
    globalThis.window = {
      location: {
        hostname: 'ais-dev-xcmczlfphkvyyzk747zp6h-17818997828.aistudio.google.com',
        origin: 'https://ais-dev-xcmczlfphkvyyzk747zp6h-17818997828.aistudio.google.com',
      },
    } as unknown as Window & typeof globalThis;
    assert.equal(getVorvanBaseDomain(), 'https://vorvan-official.vercel.app');

    // Test localhost
    globalThis.window = {
      location: {
        hostname: 'localhost',
        origin: 'http://localhost:3000',
      },
    } as unknown as Window & typeof globalThis;
    assert.equal(getVorvanBaseDomain(), 'https://vorvan-official.vercel.app');

    // Test googleusercontent
    globalThis.window = {
      location: {
        hostname: 'web-123456.googleusercontent.com',
        origin: 'https://web-123456.googleusercontent.com',
      },
    } as unknown as Window & typeof globalThis;
    assert.equal(getVorvanBaseDomain(), 'https://vorvan-official.vercel.app');

    // Test custom domain (.com / .id)
    globalThis.window = {
      location: {
        hostname: 'vorvan.id',
        origin: 'https://vorvan.id',
      },
    } as unknown as Window & typeof globalThis;
    assert.equal(getVorvanBaseDomain(), 'https://vorvan.id');

    // Test custom domain .com
    globalThis.window = {
      location: {
        hostname: 'www.vorvan-perfume.com',
        origin: 'https://www.vorvan-perfume.com',
      },
    } as unknown as Window & typeof globalThis;
    assert.equal(getVorvanBaseDomain(), 'https://www.vorvan-perfume.com');

    const sampleOrder = {
      invoiceId: 'INV-VRV-DOMAIN',
      trackingId: 'VRV-RESI-DOMAIN',
      createdAt: '01 Nov 2026',
      buyerName: 'Bpk. Andre',
      buyerCity: 'Jakarta',
      house: 'Louis Vuitton',
      fragranceName: 'Afternoon Swim',
      concentration: 'EDP',
      volume: '100ml',
      batchCode: 'LV-01',
      dealPriceIDR: 4550000,
      shippingMethod: 'JNE' as const,
      awbNumber: 'JNE991',
      status: 'PENDING_PAYMENT' as const,
    };

    const invUrl = buildSmartShareUrl(sampleOrder, 'invoice');
    assert.ok(invUrl.startsWith('https://www.vorvan-perfume.com/pay/INV-VRV-DOMAIN?v='));

    const waUrl = buildBuyerInvoiceWhatsAppUrl(sampleOrder);
    assert.ok(decodeURIComponent(waUrl).includes('https://www.vorvan-perfume.com/?inv=INV-VRV-DOMAIN'));
  } finally {
    globalThis.window = originalWindow;
  }
});

test('applyPaymentProofToOrders strictly updates ONLY the exact matching invoiceId and never leaks paymentProof or PAID status to other customers', async () => {
  const {
    applyPaymentProofToOrders,
    removePaymentProofRecord,
    resolvePrivateInvoice,
  } = await import('./businessRules.ts');

  const firstCustomerOrder = {
    invoiceId: 'INV-VRV-8899',
    trackingId: 'JNE-8899',
    createdAt: '01 Nov 2026 · 14:00 WIB',
    buyerName: 'Bpk. Hendra',
    buyerCity: 'Surabaya',
    house: 'Creed',
    fragranceName: 'Aventus',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    batchCode: 'CRD-88',
    dealPriceIDR: 4200000,
    shippingMethod: 'JNE' as const,
    awbNumber: 'JNE-8899',
    shippingStage: 2 as const,
    status: 'PENDING_PAYMENT' as const,
  };

  const secondCustomerNewOrder = {
    invoiceId: 'INV-VRV-9901',
    trackingId: 'JNE-9901',
    createdAt: '01 Nov 2026 · 15:00 WIB',
    buyerName: 'Ibu Clarissa',
    buyerCity: 'Jakarta',
    house: 'Creed',
    fragranceName: 'Aventus',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    batchCode: 'CRD-89',
    dealPriceIDR: 4200000,
    shippingMethod: 'JNE' as const,
    awbNumber: 'JNE-9901',
    shippingStage: 2 as const,
    status: 'PENDING_PAYMENT' as const,
    paymentProof: null,
    paymentProofUrl: null,
    paymentProofUploadedAt: null,
  };

  removePaymentProofRecord('INV-VRV-8899');
  removePaymentProofRecord('INV-VRV-9901');
  removePaymentProofRecord('INV-SAMPLE');

  const fakeBase64Proof = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/';
  const uploadedTime = '01 Nov 2026 · 14:05:12 WIB';

  // 1. Upload proof for firstCustomerOrder (INV-VRV-8899) while secondCustomerNewOrder (INV-VRV-9901) is also in the list
  const exactRes = applyPaymentProofToOrders(
    [secondCustomerNewOrder, firstCustomerOrder],
    'INV-VRV-8899',
    fakeBase64Proof,
    uploadedTime
  );
  assert.deepEqual(exactRes.matchedInvoiceIds, ['INV-VRV-8899']);

  const updatedSecond = exactRes.updatedOrders.find(
    (o) => o.invoiceId === 'INV-VRV-9901'
  )!;
  const updatedFirst = exactRes.updatedOrders.find(
    (o) => o.invoiceId === 'INV-VRV-8899'
  )!;

  // First customer is PAID with proof
  assert.equal(updatedFirst.status, 'PAID');
  assert.equal(updatedFirst.paymentProof, fakeBase64Proof);
  assert.equal(updatedFirst.paymentProofUrl, fakeBase64Proof);
  assert.equal(updatedFirst.paymentProofUploadedAt, uploadedTime);
  assert.equal(updatedFirst.shippingStage, 3);

  // Second customer MUST remain PENDING_PAYMENT with null proof (no cross-customer bleed!)
  assert.equal(updatedSecond.status, 'PENDING_PAYMENT');
  assert.equal(updatedSecond.paymentProof, null);
  assert.equal(updatedSecond.paymentProofUrl, null);
  assert.equal(updatedSecond.paymentProofUploadedAt, null);

  // 2. Uploading on INV-SAMPLE must NEVER mark INV-VRV-9901 as PAID
  const sampleRes = applyPaymentProofToOrders(
    [secondCustomerNewOrder],
    'INV-SAMPLE',
    fakeBase64Proof,
    uploadedTime
  );
  assert.equal(sampleRes.matchedInvoiceIds.length, 0);
  assert.equal(sampleRes.updatedOrders[0].status, 'PENDING_PAYMENT');
  assert.equal(sampleRes.updatedOrders[0].paymentProof, null);

  // 3. resolvePrivateInvoice for secondCustomerNewOrder remains PENDING_PAYMENT with undefined proof
  const resolvedNewCustomer = resolvePrivateInvoice(
    'INV-VRV-9901',
    exactRes.updatedOrders,
    secondCustomerNewOrder
  );
  assert.equal(resolvedNewCustomer.status, 'PENDING_PAYMENT');
  assert.equal(resolvedNewCustomer.paymentProof, undefined);
  assert.equal(resolvedNewCustomer.paymentProofUrl, undefined);

  // 4. resolvePrivateInvoice for firstCustomerOrder is PAID with its proof
  const resolvedFirstCustomer = resolvePrivateInvoice(
    'INV-VRV-8899',
    exactRes.updatedOrders,
    firstCustomerOrder
  );
  assert.equal(resolvedFirstCustomer.status, 'PAID');
  assert.equal(resolvedFirstCustomer.paymentProof, fakeBase64Proof);
  assert.equal(resolvedFirstCustomer.paymentProofUrl, fakeBase64Proof);

  // Cleanup test records
  removePaymentProofRecord('INV-VRV-8899');
  removePaymentProofRecord('INV-VRV-9901');
  removePaymentProofRecord('INV-SAMPLE');
});

test('reindexVisitorLeads enforces sequential 3-digit IDs (LEAD-VRV-001..N) with zero duplicates, and Deferred AWB / COD Face-to-Face tracking statuses work accurately', async () => {
  const {
    reindexVisitorLeads,
    markLeadEmailDeleted,
    unmarkLeadEmailDeleted,
    buildTrackingFromCustomOrder,
    encodeSmartOrderParam,
    decodeSmartOrderParam,
    PENDING_AWB_STATUS_LABEL,
    COD_FACE_TO_FACE_STATUS_LABEL,
  } = await import('./businessRules.ts');

  // 1. Mixed legacy IDs (001, 03, duplicate 03) -> strictly LEAD-VRV-001, LEAD-VRV-002, LEAD-VRV-003, LEAD-VRV-004
  const messyLeads = [
    {
      id: 'LEAD-VRV-001',
      email: 'alexander.w@private-wealth.id',
      registeredAt: '27 Okt 2026 · 14:22 WIB',
      triggeredByFragrance: 'MFK — BR540 (70ml)',
      syncedToVorvanMail: true,
    },
    {
      id: 'LEAD-VRV-002',
      email: 'clarissa.tan@atelier-jakarta.com',
      registeredAt: '27 Okt 2026 · 15:08 WIB',
      triggeredByFragrance: 'LV — Ombre Nomade (100ml)',
      syncedToVorvanMail: true,
    },
    {
      id: 'LEAD-VRV-03',
      email: 'dummy1@gmail.com',
      registeredAt: '01 Nov 2026 · 10:00 WIB',
      triggeredByFragrance: 'Akses Concierge Katalog',
      syncedToVorvanMail: true,
    },
    {
      id: 'LEAD-VRV-03',
      email: 'dummy2@gmail.com',
      registeredAt: '01 Nov 2026 · 10:05 WIB',
      triggeredByFragrance: 'Akses Concierge Katalog',
      syncedToVorvanMail: true,
    },
  ];

  const indexed = reindexVisitorLeads(messyLeads);
  assert.equal(indexed.length, 4);
  assert.deepEqual(
    indexed.map((l) => l.id),
    ['LEAD-VRV-001', 'LEAD-VRV-002', 'LEAD-VRV-003', 'LEAD-VRV-004']
  );

  // Deleting dummy1@gmail.com re-indexes remaining leads cleanly to 001..003
  markLeadEmailDeleted('dummy1@gmail.com');
  const afterDelete = reindexVisitorLeads(messyLeads);
  assert.equal(afterDelete.length, 3);
  assert.deepEqual(
    afterDelete.map((l) => l.id),
    ['LEAD-VRV-001', 'LEAD-VRV-002', 'LEAD-VRV-003']
  );
  assert.equal(afterDelete[2].email, 'dummy2@gmail.com');
  unmarkLeadEmailDeleted('dummy1@gmail.com');

  // 2. Deferred AWB flow: New order created without AWB -> PENDING_AWB_STATUS_LABEL & isAwbPending: true
  const newOrderWithoutResi = {
    invoiceId: 'INV-VRV-7710',
    trackingId: 'INV-VRV-7710',
    createdAt: '01 Nov 2026 · 16:00 WIB',
    buyerName: 'Bpk. Dimas',
    buyerCity: 'Bandung, Jawa Barat',
    house: 'Dior',
    fragranceName: 'Sauvage Elixir',
    concentration: 'Parfum',
    volume: '60ml',
    batchCode: 'DR-60A',
    dealPriceIDR: 2650000,
    shippingMethod: 'JNE' as const,
    awbNumber: '',
    status: 'PENDING_PAYMENT' as const,
  };

  const trackBeforeResi = buildTrackingFromCustomOrder(newOrderWithoutResi);
  assert.equal(trackBeforeResi.isAwbPending, true);
  assert.equal(trackBeforeResi.isCodFaceToFace, false);
  assert.equal(trackBeforeResi.statusLabel, PENDING_AWB_STATUS_LABEL);

  // Smart token preserves empty AWB (never fabricates fake VRV-RESI-XXXX)
  const encodedPending = encodeSmartOrderParam(newOrderWithoutResi);
  const decodedPending = decodeSmartOrderParam(encodedPending);
  assert.ok(decodedPending);
  assert.equal(decodedPending.awbNumber, '');

  // After Admin inputs follow-up Resi via "✏️ Input / Edit Resi & Kurir" -> active expedition tracking
  const orderAfterFollowUpResi = {
    ...newOrderWithoutResi,
    shippingMethod: 'Pos Indonesia' as const,
    awbNumber: 'POS-9988112233',
    trackingId: 'POS-9988112233',
    status: 'PAID' as const,
  };
  const trackAfterResi = buildTrackingFromCustomOrder(orderAfterFollowUpResi);
  assert.equal(trackAfterResi.isAwbPending, false);
  assert.equal(trackAfterResi.isCodFaceToFace, false);
  assert.equal(trackAfterResi.awbNumber, 'POS-9988112233');
  assert.equal(trackAfterResi.binderbyteCourierCode, 'pos');

  // 3. Dedicated COD Face-to-Face Hand-Delivery -> COD_FACE_TO_FACE_STATUS_LABEL & isCodFaceToFace: true
  const codOrder = {
    ...newOrderWithoutResi,
    invoiceId: 'INV-VRV-7711',
    shippingMethod: 'COD / Tatap Muka' as const,
    awbNumber: '',
    status: 'PAID' as const,
  };
  const trackCod = buildTrackingFromCustomOrder(codOrder);
  assert.equal(trackCod.isCodFaceToFace, true);
  assert.equal(trackCod.isAwbPending, false);
  assert.equal(trackCod.statusLabel, COD_FACE_TO_FACE_STATUS_LABEL);
  assert.equal(trackCod.binderbyteCourierCode, '');
});

test('All 83 fragrances use VRV-[NomorSKU] archive codes (VRV-001..VRV-083) and boutique Olfactory Sillage & Presence descriptions with zero hour claims ("... Jam")', async () => {
  const { resolveArchiveRefCode, buildInvoiceFromCustomOrder } = await import(
    './businessRules.ts'
  );

  assert.equal(FRAGRANCE_CATALOG.length, 83);
  FRAGRANCE_CATALOG.forEach((frag, idx) => {
    const expectedArchiveCode = `VRV-${String(idx + 1).padStart(3, '0')}`;
    assert.equal(
      frag.batchCode,
      expectedArchiveCode,
      `Fragrance #${idx + 1} (${frag.name}) should have archive code ${expectedArchiveCode}`
    );
    assert.equal(
      resolveArchiveRefCode(frag.name, frag.batchCode),
      expectedArchiveCode
    );
    assert.ok(
      !/\bjam\b/i.test(frag.longevity),
      `Fragrance #${idx + 1} (${frag.name}) must NOT contain hour claims ("Jam"): got "${frag.longevity}"`
    );
    assert.ok(
      frag.longevity.includes('·'),
      `Fragrance #${idx + 1} (${frag.name}) should have boutique Olfactory Sillage & Presence format: got "${frag.longevity}"`
    );
  });

  // Legacy batch code (e.g. YSL-41M2 for MYSLF Eau de Parfum, SKU #28) automatically resolves to VRV-028 on Invoice
  const legacyOrder = {
    invoiceId: 'INV-VRV-5501',
    trackingId: 'INV-VRV-5501',
    createdAt: '01 Nov 2026 · 17:00 WIB',
    buyerName: 'Bpk. Raka',
    buyerCity: 'Jakarta Selatan',
    house: 'Yves Saint Laurent',
    fragranceName: 'MYSLF Eau de Parfum',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    batchCode: 'YSL-41M2',
    dealPriceIDR: 2195000,
    shippingMethod: 'JNE' as const,
    awbNumber: '',
    status: 'PENDING_PAYMENT' as const,
  };
  const inv = buildInvoiceFromCustomOrder(legacyOrder);
  assert.equal(inv.items[0].sku, 'VRV-028');
  assert.equal(inv.items[0].batchCode, 'VRV-028');
});

test('Extra Closing Discount / VIP Voucher (extraDiscountIDR) preserves full catalog Subtotal while deducting from Grand Total, Smart URL, and WhatsApp message', async () => {
  const {
    buildInvoiceFromCustomOrder,
    calculateInvoiceTotals,
    encodeSmartOrderParam,
    decodeSmartOrderParam,
    buildBuyerInvoiceWhatsAppUrl,
  } = await import('./businessRules.ts');

  // 1. Default without Extra Discount (0)
  const baseOrderNoExtra = {
    invoiceId: 'INV-VRV-6001',
    trackingId: 'INV-VRV-6001',
    createdAt: '02 Nov 2026 · 10:00 WIB',
    buyerName: 'Bpk. Aditya',
    buyerCity: 'Jakarta Selatan',
    house: 'Louis Vuitton',
    fragranceName: 'Afternoon Swim',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    batchCode: 'VRV-001',
    dealPriceIDR: 4550000,
    retailPriceIDR: 6500000,
    discountPct: 30,
    extraDiscountIDR: 0,
    shippingCostIDR: 25000,
    shippingMethod: 'JNE' as const,
    awbNumber: '',
    status: 'PENDING_PAYMENT' as const,
  };

  const invNoExtra = buildInvoiceFromCustomOrder(baseOrderNoExtra);
  const totalsNoExtra = calculateInvoiceTotals(invNoExtra);
  assert.equal(totalsNoExtra.itemsSubtotalIDR, 4550000);
  assert.equal(totalsNoExtra.extraDiscountIDR, 0);
  assert.equal(totalsNoExtra.protectionTotalIDR, 25000);
  assert.equal(totalsNoExtra.grandTotalIDR, 4575000);

  // 2. With 1-Click Extra Closing Discount (e.g. -Rp 100.000)
  const orderWith100k = {
    ...baseOrderNoExtra,
    invoiceId: 'INV-VRV-6002',
    extraDiscountIDR: 100000,
  };
  const inv100k = buildInvoiceFromCustomOrder(orderWith100k);
  const totals100k = calculateInvoiceTotals(inv100k);
  // Catalog price (Harga Jual VORVAN) stays intact at 4.550.000
  assert.equal(totals100k.itemsSubtotalIDR, 4550000);
  assert.equal(totals100k.extraDiscountIDR, 100000);
  // Grand Total = 4.550.000 - 100.000 + 25.000 = 4.475.000
  assert.equal(totals100k.grandTotalIDR, 4475000);

  // 3. With Custom Manual Extra Closing Discount (e.g. Rp 140.000 to make total round)
  const orderWithCustom140k = {
    ...baseOrderNoExtra,
    invoiceId: 'INV-VRV-6003',
    dealPriceIDR: 3140000,
    extraDiscountIDR: 140000,
    shippingCostIDR: 0,
  };
  const encodedCustom = encodeSmartOrderParam(orderWithCustom140k);
  const decodedCustom = decodeSmartOrderParam(encodedCustom);
  assert.ok(decodedCustom);
  assert.equal(decodedCustom.dealPriceIDR, 3140000);
  assert.equal(decodedCustom.extraDiscountIDR, 140000);
  assert.equal(decodedCustom.shippingCostIDR, 0);

  const invCustom = buildInvoiceFromCustomOrder(decodedCustom);
  const totalsCustom = calculateInvoiceTotals(invCustom);
  assert.equal(totalsCustom.itemsSubtotalIDR, 3140000);
  assert.equal(totalsCustom.extraDiscountIDR, 140000);
  assert.equal(totalsCustom.grandTotalIDR, 3000000);

  const waUrl = buildBuyerInvoiceWhatsAppUrl(
    orderWith100k,
    'https://vorvan-official.vercel.app'
  );
  const decodedWa = decodeURIComponent(waUrl);
  assert.ok(decodedWa.includes('- Rp 100.000'));
  assert.ok(decodedWa.includes('Rp 4.475.000'));
});

test('Public Invoice & Tracking Privacy: lookupPrivateInvoice and lookupTrackingOrder never leak other customers or match empty AWB', async () => {
  const { lookupPrivateInvoice } = await import('./businessRules.ts');

  const multiCustomerOrders = [
    {
      invoiceId: 'INV-VRV-7001',
      trackingId: 'INV-VRV-7001',
      createdAt: '03 Nov 2026 · 10:00 WIB',
      buyerName: 'Bpk. Rahmat Darmawan',
      buyerCity: 'Jakarta Selatan',
      house: 'Louis Vuitton',
      fragranceName: 'Afternoon Swim',
      concentration: 'Eau de Parfum',
      volume: '100ml',
      batchCode: 'VRV-001',
      dealPriceIDR: 4550000,
      shippingMethod: 'JNE' as const,
      awbNumber: '', // Deferred resi (empty string)
      status: 'PENDING_PAYMENT' as const,
    },
    {
      invoiceId: 'INV-VRV-7002',
      trackingId: 'JNE99887766',
      createdAt: '03 Nov 2026 · 11:00 WIB',
      buyerName: 'Ibu Sinta Maharani',
      buyerCity: 'Surabaya',
      house: 'Creed',
      fragranceName: 'Aventus EDP',
      concentration: 'Eau de Parfum',
      volume: '100ml',
      batchCode: 'VRV-031',
      dealPriceIDR: 4760000,
      shippingMethod: 'JNE' as const,
      awbNumber: 'JNE99887766',
      status: 'PAID' as const,
    },
  ];

  // 1. Empty query without smartOrder must NEVER match an order with empty awbNumber or fall back to INV-SAMPLE
  assert.equal(lookupPrivateInvoice('', multiCustomerOrders, null), null);
  assert.equal(lookupPrivateInvoice('   ', multiCustomerOrders, null), null);
  assert.equal(lookupPrivateInvoice('INV-SAMPLE', multiCustomerOrders, null), null);
  assert.equal(lookupTrackingOrder('', multiCustomerOrders, null), null);
  assert.equal(lookupTrackingOrder('   ', multiCustomerOrders, null), null);

  // 2. Random / unknown codes must return null (never synthesize fake invoice or return another customer)
  assert.equal(
    lookupPrivateInvoice('INV-TIDAK-ADA', multiCustomerOrders, null),
    null
  );
  assert.equal(
    lookupTrackingOrder('RESI-TIDAK-ADA', multiCustomerOrders, null),
    null
  );

  // 3. Exact valid Invoice ID returns ONLY that 1 customer's invoice & tracking
  const invCustomer1 = lookupPrivateInvoice(
    'inv-vrv-7001',
    multiCustomerOrders,
    null
  );
  assert.ok(invCustomer1);
  assert.equal(invCustomer1.invoiceId, 'INV-VRV-7001');
  assert.equal(invCustomer1.buyerName, 'Bpk. Rahmat Darmawan');

  const trkCustomer2 = lookupTrackingOrder(
    'jne99887766',
    multiCustomerOrders,
    null
  );
  assert.ok(trkCustomer2);
  assert.equal(trkCustomer2.invoiceId, 'INV-VRV-7002');
  assert.equal(trkCustomer2.recipientName, 'Ibu Sinta Maharani');
});

test('SEO Meta Tags & JSON-LD Organization Schema in index.html include vorvanofficial, https://vorvanofficial.com, Private Fragrance Curation, and Direct International Curation', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  assert.ok(
    html.includes('VORVAN Official (vorvanofficial) — Fine Fragrances') &&
      html.includes('Luxury Parfums</title>')
  );
  assert.ok(
    html.includes(
      'content="VORVAN Official (vorvanofficial.com) — 83 Kurasi Utama dari 19 Rumah Mode Eropa &amp; 668 Koleksi Tambahan (Total 63 Merk Internasional) Full-Size Sealed Presentation. Valuasi 20%–30% di bawah ritel butik resmi."'
    )
  );
  assert.ok(
    html.includes(
      'content="vorvanofficial, vorvan official, vorvan, vorvan parfum, vorvan luxury parfums, vorvanofficial.com, private fragrance curation, direct international curation"'
    )
  );
  assert.ok(
    html.includes('<link rel="canonical" href="https://vorvanofficial.com/" />')
  );
  assert.ok(html.includes('"@type": "Organization"'));
  assert.ok(html.includes('"name": "VORVAN Official"'));
  assert.ok(html.includes('"alternateName": "vorvanofficial"'));
  assert.ok(html.includes('"url": "https://vorvanofficial.com"'));
  assert.ok(!/parallel\s+import/i.test(html));
});

test('Admin Tab 1 Real-Time Two-Way Sync Calculator: Discount (%), Deal Price, Retail Price, Qty, Extra Discount, and Ongkir synchronize accurately', async () => {
  const {
    calculateAdminTab1PricingFromDiscount,
    calculateAdminTab1PricingFromDealPrice,
    calculateAdminTab1PricingFromRetailPrice,
    encodeSmartOrderParam,
    decodeSmartOrderParam,
    buildInvoiceFromCustomOrder,
    calculateInvoiceTotals,
  } = await import('./businessRules.ts');

  // 1. Changing Diskon (%) recalculates Nominal Potongan (Rp 5.000 rounding), Harga Jual VORVAN, and Grand Total
  const fromDisc20 = calculateAdminTab1PricingFromDiscount({
    retailPriceIDR: 6500000,
    discountPct: 20,
    quantity: 1,
    extraDiscountIDR: 0,
    shippingCostIDR: 25000,
  });
  assert.equal(fromDisc20.unitCutIDR, 1300000);
  assert.equal(fromDisc20.dealPriceIDR, 5200000);
  assert.equal(fromDisc20.subtotalIDR, 5200000);
  assert.equal(fromDisc20.grandTotalIDR, 5225000);

  // Test Rp 5.000 rounding: 3.350.000 * 22% = 737.000 -> rounded to Rp 5.000 = 735.000 -> dealPrice = 2.615.000
  const fromDisc22 = calculateAdminTab1PricingFromDiscount({
    retailPriceIDR: 3350000,
    discountPct: 22,
    quantity: 2,
    extraDiscountIDR: 100000,
    shippingCostIDR: 45000,
  });
  assert.equal(fromDisc22.unitCutIDR, 735000);
  assert.equal(fromDisc22.dealPriceIDR, 2615000);
  assert.equal(fromDisc22.totalCutIDR, 1470000);
  assert.equal(fromDisc22.subtotalIDR, 5230000);
  assert.equal(fromDisc22.grandTotalIDR, 5230000 - 100000 + 45000);

  // 2. Changing Harga Jual / Harga Deal manually recalculates Nominal Potongan and Diskon (%)
  const fromDeal = calculateAdminTab1PricingFromDealPrice({
    retailPriceIDR: 6500000,
    dealPriceIDR: 4875000,
    quantity: 2,
    extraDiscountIDR: 50000,
    shippingCostIDR: 25000,
  });
  assert.equal(fromDeal.unitCutIDR, 1625000);
  assert.equal(fromDeal.discountPct, 25);
  assert.equal(fromDeal.subtotalIDR, 9750000);
  assert.equal(fromDeal.grandTotalIDR, 9725000);

  // 3. Changing Harga Resmi Ritel recalculates Nominal Potongan, Harga Jual, Subtotal, and Total Akhir
  const fromRetail = calculateAdminTab1PricingFromRetailPrice({
    retailPriceIDR: 7000000,
    discountPct: 30,
    quantity: 2,
    extraDiscountIDR: 150000,
    shippingCostIDR: 25000,
  });
  assert.equal(fromRetail.unitCutIDR, 2100000);
  assert.equal(fromRetail.dealPriceIDR, 4900000);
  assert.equal(fromRetail.totalCutIDR, 4200000);
  assert.equal(fromRetail.subtotalIDR, 9800000);
  assert.equal(fromRetail.grandTotalIDR, 9675000);

  // 4. Smart URL & Invoice preserve custom retailPriceIDR, discountPct, and quantity
  const customOrder = {
    invoiceId: 'INV-VRV-SYNC99',
    trackingId: 'INV-VRV-SYNC99',
    createdAt: '03 Nov 2026 · 10:00 WIB',
    buyerName: 'Bpk. Darmawan',
    buyerCity: 'Jakarta Selatan',
    house: 'Louis Vuitton',
    fragranceName: 'Afternoon Swim',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    quantity: 2,
    batchCode: 'VRV-001',
    dealPriceIDR: 4900000,
    retailPriceIDR: 7000000,
    discountPct: 30,
    extraDiscountIDR: 150000,
    shippingCostIDR: 25000,
    shippingMethod: 'JNE' as const,
    awbNumber: '',
    status: 'PENDING_PAYMENT' as const,
  };

  const token = encodeSmartOrderParam(customOrder);
  const decoded = decodeSmartOrderParam(token);
  assert.ok(decoded);
  assert.equal(decoded.dealPriceIDR, 4900000);
  assert.equal(decoded.retailPriceIDR, 7000000);
  assert.equal(decoded.discountPct, 30);
  assert.equal(decoded.quantity, 2);
  assert.equal(decoded.extraDiscountIDR, 150000);
  assert.equal(decoded.shippingCostIDR, 25000);

  const invoice = buildInvoiceFromCustomOrder(decoded);
  assert.equal(invoice.retailPriceTotalIDR, 14000000);
  assert.equal(invoice.discountPct, 30);
  assert.equal(invoice.items[0].quantity, 2);
  assert.equal(invoice.items[0].unitPriceIDR, 4900000);

  const totals = calculateInvoiceTotals(invoice);
  assert.equal(totals.itemsSubtotalIDR, 9800000);
  assert.equal(totals.extraDiscountIDR, 150000);
  assert.equal(totals.protectionTotalIDR, 25000);
  assert.equal(totals.grandTotalIDR, 9675000);
});

test('Auto-Open Invoice URLs (?inv=..., ?id=..., #inv=...) parse and auto-bypass manual code gate while manual /pay click stays locked', async () => {
  const {
    encodeSmartOrderParam,
    buildSmartShareUrl,
    parseAutoOpenInvoiceUrl,
  } = await import('./businessRules.ts');
  const { buildBuyerInvoiceEmailHtmlTemplate } = await import('./cloudSync.ts');

  const sampleOrder = {
    invoiceId: 'INV-VRV-5404',
    trackingId: 'VRV-RESI-5404',
    createdAt: '03 Nov 2026 · 14:00 WIB',
    buyerName: 'Bpk. Raditya Pratama',
    buyerCity: 'Kebayoran Baru, Jakarta Selatan',
    buyerEmail: 'raditya@vorvan.id',
    buyerPhone: '081234567890',
    house: 'Louis Vuitton',
    fragranceName: 'Afternoon Swim',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    quantity: 1,
    batchCode: 'VRV-001',
    dealPriceIDR: 4875000,
    retailPriceIDR: 6500000,
    discountPct: 25,
    shippingCostIDR: 25000,
    shippingMethod: 'JNE' as const,
    awbNumber: 'VRV-RESI-5404',
    status: 'PENDING_PAYMENT' as const,
  };

  const token = encodeSmartOrderParam(sampleOrder);
  const shareUrl = buildSmartShareUrl(
    sampleOrder,
    'invoice',
    'https://vorvanofficial.com'
  );
  assert.ok(shareUrl.includes(`inv=${token}`));
  assert.ok(shareUrl.includes('id=INV-VRV-5404'));

  // 1. Email button HTML contains exact Auto-Open URL
  const emailHtml = buildBuyerInvoiceEmailHtmlTemplate({
    buyerName: sampleOrder.buyerName,
    invNo: sampleOrder.invoiceId,
    itemName: 'Louis Vuitton — Afternoon Swim (100ml)',
    totalPrice: 'Rp 4.900.000',
    invoiceUrl: shareUrl,
  });
  assert.ok(emailHtml.includes(`href="${shareUrl}"`));
  assert.ok(emailHtml.includes('BUKA DOKUMEN &amp; PEMBAYARAN'));

  // 2. Parse ?inv=[ENCRYPTED]&id=[INV_CODE] on root path
  const parsedRootInvAndId = parseAutoOpenInvoiceUrl(
    '/',
    `?inv=${token}&id=INV-VRV-5404`,
    ''
  );
  assert.equal(parsedRootInvAndId.isInvoiceRoute, true);
  assert.equal(parsedRootInvAndId.isDirectLinkAutoOpen, true);
  assert.equal(parsedRootInvAndId.invoiceId, 'INV-VRV-5404');
  assert.ok(parsedRootInvAndId.smartOrder);
  assert.equal(parsedRootInvAndId.smartOrder.buyerName, 'Bpk. Raditya Pratama');

  // 3. Parse ?id=INV-VRV-5404 only
  const parsedIdOnly = parseAutoOpenInvoiceUrl('/', '?id=INV-VRV-5404', '');
  assert.equal(parsedIdOnly.isInvoiceRoute, true);
  assert.equal(parsedIdOnly.isDirectLinkAutoOpen, true);
  assert.equal(parsedIdOnly.invoiceId, 'INV-VRV-5404');

  // 4. Parse #inv=[ENCRYPTED] hash
  const parsedHashToken = parseAutoOpenInvoiceUrl('/', '', `#inv=${token}`);
  assert.equal(parsedHashToken.isInvoiceRoute, true);
  assert.equal(parsedHashToken.isDirectLinkAutoOpen, true);
  assert.equal(parsedHashToken.invoiceId, 'INV-VRV-5404');
  assert.ok(parsedHashToken.smartOrder);

  // 5. Parse #inv=INV-VRV-5404 plain hash
  const parsedHashPlain = parseAutoOpenInvoiceUrl('/', '', '#inv=INV-VRV-5404');
  assert.equal(parsedHashPlain.isInvoiceRoute, true);
  assert.equal(parsedHashPlain.isDirectLinkAutoOpen, true);
  assert.equal(parsedHashPlain.invoiceId, 'INV-VRV-5404');

  // 6. Manual click on INVOICE menu (/pay with no params) -> isDirectLinkAutoOpen is false
  const parsedManualPay = parseAutoOpenInvoiceUrl('/pay', '', '');
  assert.equal(parsedManualPay.isInvoiceRoute, true);
  assert.equal(parsedManualPay.isDirectLinkAutoOpen, false);
  assert.equal(parsedManualPay.invoiceId, '');
  assert.equal(parsedManualPay.smartOrder, null);
});

test('28. Shipping Mode (Expedition vs COD) saves isCOD to Invoice Data and encodes into WhatsApp & Email URLs', async () => {
  const {
    encodeSmartOrderParam,
    decodeSmartOrderParam,
    buildSmartShareUrl,
    buildInvoiceFromCustomOrder,
    parseAutoOpenInvoiceUrl,
  } = await import('./businessRules.ts');

  // Case A: Expedition Shipping (isCOD: false)
  const expeditionOrder = {
    invoiceId: 'INV-VRV-7101',
    trackingId: 'VRV-RESI-7101',
    createdAt: '03 Nov 2026 · 15:00 WIB',
    buyerName: 'Bpk. Arya Nugraha',
    buyerCity: 'Surabaya, Jawa Timur',
    buyerEmail: 'arya@vorvan.id',
    buyerPhone: '081234567890',
    house: 'Maison Francis Kurkdjian',
    fragranceName: 'Baccarat Rouge 540 Extrait de Parfum',
    concentration: 'Extrait de Parfum',
    volume: '70ml',
    quantity: 1,
    batchCode: 'VRV-022',
    dealPriceIDR: 5250000,
    retailPriceIDR: 7500000,
    discountPct: 30,
    shippingCostIDR: 25000,
    shippingMethod: 'JNE' as const,
    isCOD: false,
    awbNumber: 'JNE99182736',
    status: 'PENDING_PAYMENT' as const,
  };

  const expToken = encodeSmartOrderParam(expeditionOrder);
  const expDecoded = decodeSmartOrderParam(expToken);
  assert.ok(expDecoded);
  assert.equal(expDecoded.isCOD, false);
  assert.equal(expDecoded.shippingMethod, 'JNE');

  const expShareUrl = buildSmartShareUrl(
    expeditionOrder,
    'invoice',
    'https://vorvanofficial.com'
  );
  assert.ok(expShareUrl.includes('cod=0'));

  const expInvoice = buildInvoiceFromCustomOrder(expDecoded);
  assert.equal(expInvoice.isCOD, false);
  assert.equal(expInvoice.shippingMethod, 'JNE');

  // Case B: COD / Private Hand-Delivery (isCOD: true)
  const codOrder = {
    ...expeditionOrder,
    invoiceId: 'INV-VRV-7102',
    shippingCostIDR: 0,
    shippingMethod: 'COD / Tatap Muka' as const,
    isCOD: true,
    awbNumber: '',
  };

  const codToken = encodeSmartOrderParam(codOrder);
  const codDecoded = decodeSmartOrderParam(codToken);
  assert.ok(codDecoded);
  assert.equal(codDecoded.isCOD, true);
  assert.equal(codDecoded.shippingMethod, 'COD / Tatap Muka');

  const codShareUrl = buildSmartShareUrl(
    codOrder,
    'invoice',
    'https://vorvanofficial.com'
  );
  assert.ok(codShareUrl.includes('cod=1'));

  const parsedCodUrl = parseAutoOpenInvoiceUrl(
    '/pay/INV-VRV-7102',
    `?v=${codToken}&inv=${codToken}&id=INV-VRV-7102&cod=1`,
    ''
  );
  assert.equal(parsedCodUrl.isDirectLinkAutoOpen, true);
  assert.ok(parsedCodUrl.smartOrder);
  assert.equal(parsedCodUrl.smartOrder.isCOD, true);

  const codInvoice = buildInvoiceFromCustomOrder(parsedCodUrl.smartOrder);
  assert.equal(codInvoice.isCOD, true);
  assert.equal(codInvoice.shippingMethod, 'COD / Tatap Muka');
});

test('29. Admin Package Shipping Data Copy Text and Direct Buyer WhatsApp URL format complete buyer & order details accurately', async () => {
  const {
    buildAdminPackageCopyText,
    buildDirectBuyerWhatsAppUrl,
  } = await import('./businessRules.ts');

  const fullOrder = {
    invoiceId: 'INV-VRV-8812',
    trackingId: 'JNE-88120099',
    createdAt: '03 Nov 2026 · 18:30 WIB',
    buyerName: 'Bpk. Hendra Wijaya',
    buyerCity:
      'Jl. Senopati No. 88, Kel. Selong, Kec. Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12110',
    buyerEmail: 'hendra.wijaya@vorvan.id',
    buyerPhone: '081298765432',
    house: 'Louis Vuitton',
    fragranceName: 'Afternoon Swim',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    quantity: 2,
    batchCode: 'VRV-001',
    dealPriceIDR: 4550000,
    retailPriceIDR: 6500000,
    discountPct: 30,
    shippingCostIDR: 25000,
    shippingLabel: 'Jawa & Jabodetabek (1 Kg + Asuransi Kargo)',
    shippingMethod: 'JNE' as const,
    isCOD: false,
    awbNumber: 'JNE-88120099',
    status: 'PAID' as const,
  };

  const copyText = buildAdminPackageCopyText(fullOrder);
  assert.equal(
    copyText,
    'Penerima: Bpk. Hendra Wijaya | WA: 081298765432 | Email: hendra.wijaya@vorvan.id | Alamat: Jl. Senopati No. 88, Kel. Selong, Kec. Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12110 | Item: Louis Vuitton — Afternoon Swim 100ml × 2 Botol (#INV-VRV-8812)'
  );

  const directWaUrl = buildDirectBuyerWhatsAppUrl(fullOrder);
  assert.ok(directWaUrl.startsWith('https://wa.me/6281298765432?text='));
  const decodedWa = decodeURIComponent(directWaUrl);
  assert.ok(decodedWa.includes('Halo Bpk. Hendra Wijaya'));
  assert.ok(decodedWa.includes('#INV-VRV-8812'));
  assert.ok(decodedWa.includes('Louis Vuitton — Afternoon Swim (100ml) × 2'));
  assert.ok(decodedWa.includes('JNE — JNE-88120099'));
});

test('30. AI Bot Readability (index.html static HTML + JSON-LD, robots.txt, llms.txt) and Full-Bleed Sticky 19-Brand Bar CSS are properly configured', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const rootDir = process.cwd();
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const robotsTxt = fs.readFileSync(
    path.join(rootDir, 'public', 'robots.txt'),
    'utf8'
  );
  const llmsTxt = fs.readFileSync(
    path.join(rootDir, 'public', 'llms.txt'),
    'utf8'
  );
  const indexCss = fs.readFileSync(
    path.join(rootDir, 'src', 'index.css'),
    'utf8'
  );

  // 1. Verify index.html has JSON-LD Organization, LuxuryGoodsStore, ItemList (19 Houses) and static semantic article inside #root + noscript
  assert.ok(indexHtml.includes('"@type": "Organization"'));
  assert.ok(indexHtml.includes('"@type": "LuxuryGoodsStore"'));
  assert.ok(indexHtml.includes('"@type": "ItemList"'));
  assert.ok(indexHtml.includes('"@id": "https://vorvanofficial.com/#catalog"'));
  assert.ok(indexHtml.includes('data-ai-catalog="vorvan-official"'));
  assert.ok(
    indexHtml.includes(
      '<meta name="google-site-verification" content="vpVebsXWh7vDIbzcu3D8REaFNQyk0E4WXsH2hfKPzqg" />'
    )
  );
  assert.ok(
    indexHtml.includes(
      '<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />'
    )
  );
  assert.ok(
    indexHtml.includes(
      '<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png" />'
    )
  );
  assert.ok(
    indexHtml.includes(
      '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />'
    )
  );
  assert.ok(
    indexHtml.includes(
      '<meta property="og:image" content="https://www.vorvanofficial.com/assets/aistudio/1793899381212_11a88212.jpg" />'
    )
  );
  assert.ok(
    fs.existsSync(path.join(process.cwd(), 'public', 'favicon-48x48.png'))
  );
  assert.ok(
    fs.existsSync(path.join(process.cwd(), 'public', 'favicon-192x192.png'))
  );
  assert.ok(
    fs.existsSync(path.join(process.cwd(), 'public', 'apple-touch-icon.png'))
  );
  assert.ok(
    indexHtml.includes(
      'style="position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; opacity:0; pointer-events:none;"'
    )
  );
  assert.ok(indexHtml.includes('background-color: #050505;'));
  assert.ok(
    indexHtml.includes(
      'Full-Size Sealed Presentation melalui jalur Private Fragrance Curation &amp; Direct International Curation'
    )
  );
  assert.ok(!indexHtml.includes('(100% Original BNIB)'));
  assert.ok(!indexHtml.includes('bukan tiruan'));
  assert.ok(indexHtml.includes('<noscript>'));
  assert.ok(indexHtml.includes('Digital Certificate of Curation'));
  assert.ok(indexHtml.includes('20%–30%'));
  // Ensure no overflow-x-hidden on html/body/#root that breaks position: sticky
  assert.ok(!indexHtml.includes('overflow-x-hidden'));

  // 2. Verify robots.txt allows AI crawlers & search bots and includes Sitemap
  for (const agent of [
    'User-agent: *',
    'User-agent: GPTBot',
    'User-agent: ChatGPT-User',
    'User-agent: OAI-SearchBot',
    'User-agent: Google-Extended',
    'User-agent: Googlebot',
    'User-agent: ClaudeBot',
    'User-agent: PerplexityBot',
  ]) {
    assert.ok(robotsTxt.includes(agent), `Missing ${agent} in robots.txt`);
  }
  assert.ok(robotsTxt.includes('Allow: /'));
  assert.ok(
    robotsTxt.includes('Sitemap: https://www.vorvanofficial.com/sitemap.xml')
  );

  // 2b. Verify sitemap.xml contains https://www.vorvanofficial.com/ and https://vorvanofficial.com/ with priority 1.0
  const sitemapXml = fs.readFileSync(
    path.join(process.cwd(), 'public', 'sitemap.xml'),
    'utf8'
  );
  assert.ok(sitemapXml.includes('<loc>https://www.vorvanofficial.com/</loc>'));
  assert.ok(sitemapXml.includes('<loc>https://vorvanofficial.com/</loc>'));
  assert.ok(sitemapXml.includes('<priority>1.0</priority>'));

  // 3. Verify llms.txt has official profile, Private Fragrance Curation & Direct International Curation, warranty, and all 19 European Houses
  assert.ok(llmsTxt.includes('https://vorvanofficial.com'));
  assert.ok(
    llmsTxt.includes(
      'Full-Size Sealed Presentation melalui jalur Private Fragrance Curation & Direct International Curation'
    )
  );
  assert.ok(!llmsTxt.includes('(100% Original BNIB)'));
  assert.ok(!llmsTxt.includes('bukan tiruan'));
  assert.ok(llmsTxt.includes('Private Fragrance Curation'));
  assert.ok(llmsTxt.includes('Direct International Curation'));
  assert.ok(llmsTxt.includes('20%–30%'));
  assert.ok(llmsTxt.includes('Digital Certificate of Curation'));
  for (const house of [
    'LOUIS VUITTON',
    'MAISON FRANCIS KURKDJIAN',
    'THE HOUSE OF CREED',
    'TOM FORD',
    'LE LABO',
    'CELINE',
    'CHRISTIAN DIOR',
    'CHANEL',
    'YVES SAINT LAURENT',
    'BYREDO',
    'DIPTYQUE',
    'GIORGIO ARMANI',
    'MAISON MARGIELA',
    'JO MALONE LONDON',
    'JEAN PAUL GAULTIER',
    'PRADA',
    'GUCCI',
    'VALENTINO',
    'VERSACE',
  ]) {
    assert.ok(llmsTxt.includes(house), `Missing ${house} in llms.txt`);
  }

  // 4. Verify .vorvan-quick-brand-bar sticky & full-width CSS in src/index.css
  assert.ok(indexCss.includes('position: sticky;'));
  assert.ok(indexCss.includes('z-index: 40;'));
  assert.ok(indexCss.includes('background: rgba(5, 5, 5, 0.96);'));
  assert.ok(indexCss.includes('backdrop-filter: blur(12px);'));
  assert.ok(indexCss.includes('padding-inline: 16px;'));
});

test('31. Zero "Parallel Import" strings remain anywhere in the codebase; Private Fragrance Curation, Direct International Curation, The Direct Curation Privilege, Privilege Kurasi VORVAN, and Clause 1 are active', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { TRANSLATIONS } = await import('../i18n/translations.ts');
  const { buildBuyerInvoiceEmailHtmlTemplate } = await import('./cloudSync.ts');
  const { buildConciergeRecommendationWaText } = await import('./businessRules.ts');
  const { CONCIERGE_81_GUIDE } = await import('../data/conciergeGuide81.ts');

  // 1. Check Showroom, Splash Screen & Translations
  assert.equal(
    TRANSLATIONS.ID.splash.bottomNote,
    'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE'
  );
  assert.equal(
    TRANSLATIONS.ID.hero.kickerLeft,
    'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE'
  );
  assert.equal(
    TRANSLATIONS.ID.directCuration.title,
    'The Direct Curation Privilege'
  );
  assert.equal(
    TRANSLATIONS.EN.directCuration.title,
    'The Direct Curation Privilege'
  );

  // 2. Check PrivateInvoiceView.tsx Clause 1 & discount row label
  const invoiceViewCode = fs
    .readFileSync(
      path.join(process.cwd(), 'src', 'components', 'PrivateInvoiceView.tsx'),
      'utf8'
    )
    .replace(/\s+/g, ' ');
  assert.ok(invoiceViewCode.includes('Privilege Kurasi VORVAN (Diskon'));
  assert.ok(
    invoiceViewCode.includes(
      '1. Status Kurasi Independen (Private Fragrance Curation):'
    )
  );
  assert.ok(
    invoiceViewCode.includes(
      'Pembeli memahami dan menyetujui bahwa VORVAN beroperasi sebagai kurator independen melalui jalur Direct International Curation (pengadaan langsung lintas negara non-afiliasi ritel mal lokal), di mana efisiensi harga 20%–30% merupakan keuntungan langsung dari pemangkasan rantai distribusi konvensional tersebut.'
    )
  );

  // 3. Check Email template footer & WhatsApp recommendation
  const emailHtml = buildBuyerInvoiceEmailHtmlTemplate({
    buyerName: 'Bpk. Aditya',
    invNo: 'INV-VRV-9001',
    itemName: 'Louis Vuitton — Imagination (100ml)',
    totalPrice: 'Rp 4.450.000',
    invoiceUrl: 'https://vorvanofficial.com/?inv=test&id=INV-VRV-9001',
  });
  assert.ok(emailHtml.includes('Private Fragrance Curation'));
  assert.ok(emailHtml.includes('Direct International Curation'));

  const waRec = buildConciergeRecommendationWaText(CONCIERGE_81_GUIDE[0]);
  assert.ok(waRec.includes('Private Fragrance Curation'));

  // 4. Verify zero occurrences of "parallel import" across index.html, metadata.json, public/, and src/ (excluding this test assertion string)
  const checkFiles = [
    'index.html',
    'metadata.json',
    'public/llms.txt',
    'src/App.tsx',
    'src/i18n/translations.ts',
    'src/components/PrivateInvoiceView.tsx',
    'src/components/EmailGatewayModal.tsx',
    'src/components/FragranceDossierModal.tsx',
    'src/components/OrderTrackingView.tsx',
    'src/data/catalog.ts',
    'src/utils/businessRules.ts',
    'src/utils/cloudSync.ts',
  ];
  for (const relPath of checkFiles) {
    const content = fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
    assert.ok(
      !/parallel\s*import/i.test(content),
      `Found forbidden "Parallel Import" in ${relPath}`
    );
  }
});

test('32. Splash Screen exit enforces window.scrollTo({ top: 0, left: 0, behavior: "instant" }), manual scrollRestoration, and BrandHierarchyExplorer never calls scrollIntoView in useEffect on initial mount', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );
  const splashCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'WelcomeSplashScreen.tsx'),
    'utf8'
  );
  const explorerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'BrandHierarchyExplorer.tsx'),
    'utf8'
  );

  assert.ok(appCode.includes("window.history.scrollRestoration = 'manual'"));
  assert.ok(
    appCode.includes(
      "window.scrollTo({ top: 0, left: 0, behavior: 'instant' })"
    )
  );
  assert.ok(splashCode.includes("window.history.scrollRestoration = 'manual'"));
  assert.ok(
    splashCode.includes(
      "window.scrollTo({ top: 0, left: 0, behavior: 'instant' })"
    )
  );
  assert.ok(
    !explorerCode.includes('useEffect'),
    'BrandHierarchyExplorer must not run scrollIntoView automatically inside useEffect on initial mount'
  );
  assert.ok(explorerCode.includes('centerRibbonChipManual'));
});

test('33. Cheat Sheet 81 SKU interactive discount input recalculates Potongan (nearest Rp 5.000) & Harga VORVAN in real-time, syncs with resolveVorvanSkuPricing, and resets to Excel defaults', async () => {
  const {
    computeCheatSheetRowFromDiscount,
    filterVorvanCheatSheet,
    resolveVorvanSkuPricing,
  } = await import('./businessRules.ts');
  const fs = await import('node:fs');
  const path = await import('node:path');

  // 1. Real-time row calculation with Rp 5.000 rounding:
  // LV Afternoon Swim (Retail Rp 6.500.000):
  // Default 30% -> Potongan = Rp 1.950.000, Harga VORVAN = Rp 4.550.000
  const def30 = computeCheatSheetRowFromDiscount(6500000, 30);
  assert.deepEqual(def30, { disc: 30, cut: 1950000, price: 4550000 });

  // Custom 25% -> Potongan = Math.round((6500000 * 0.25) / 5000) * 5000 = 1.625.000, Harga VORVAN = 4.875.000
  const custom25 = computeCheatSheetRowFromDiscount(6500000, 25);
  assert.deepEqual(custom25, { disc: 25, cut: 1625000, price: 4875000 });

  // Clamping: >90 clamps to 90, <0 clamps to 0
  assert.equal(computeCheatSheetRowFromDiscount(6500000, 99).disc, 90);
  assert.equal(computeCheatSheetRowFromDiscount(6500000, -5).disc, 0);

  // 2. filterVorvanCheatSheet & resolveVorvanSkuPricing apply overrides and reset cleanly
  const overrides = { 1: 25, 2: 20 };
  const filteredWithOverrides = filterVorvanCheatSheet('', 'ALL', overrides);
  assert.equal(filteredWithOverrides[0].no, 1);
  assert.equal(filteredWithOverrides[0].disc, 25);
  assert.equal(filteredWithOverrides[0].cut, 1625000);
  assert.equal(filteredWithOverrides[0].price, 4875000);

  assert.equal(filteredWithOverrides[1].no, 2);
  assert.equal(filteredWithOverrides[1].disc, 20);
  assert.equal(filteredWithOverrides[1].cut, 1630000);
  assert.equal(filteredWithOverrides[1].price, 6520000);

  const resolvedSku1 = resolveVorvanSkuPricing(0, overrides);
  assert.ok(resolvedSku1);
  assert.equal(resolvedSku1.disc, 25);
  assert.equal(resolvedSku1.cut, 1625000);
  assert.equal(resolvedSku1.price, 4875000);

  // Reset overrides ({}) -> back to default Excel values (30% / Rp 4.550.000)
  const resetSku1 = resolveVorvanSkuPricing(0, {});
  assert.ok(resetSku1);
  assert.equal(resetSku1.disc, 30);
  assert.equal(resetSku1.cut, 1950000);
  assert.equal(resetSku1.price, 4550000);

  // 3. Verify EmailGatewayModal.tsx has the interactive number input and Reset Default Excel button
  const modalCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'EmailGatewayModal.tsx'),
    'utf8'
  );
  assert.ok(modalCode.includes('cheatsheet-disc-input-'));
  assert.ok(modalCode.includes('reset-cheatsheet-discounts-btn'));
  assert.ok(modalCode.includes('↺ Reset Default Excel'));
});

test('34. Official Instagram (@vorvanofficial — https://www.instagram.com/vorvanofficial/) is integrated in Header IG button, Footer, and index.html JSON-LD sameAs, while Showroom is streamlined without Instagram banner or PreOrderConciergeSection', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );
  const indexHtml = fs.readFileSync(
    path.join(process.cwd(), 'index.html'),
    'utf8'
  );

  // 1. Header IG button next to TG & Footer Instagram link
  assert.ok(appCode.includes('https://www.instagram.com/vorvanofficial/'));
  assert.ok(appCode.includes('data-testid="header-instagram-cta"'));
  assert.ok(appCode.includes('<span>IG</span>'));
  assert.ok(appCode.includes('data-testid="footer-instagram-link"'));

  // 2. Showroom does NOT contain the redundant Official Social Archive Instagram card or PreOrderConciergeSection
  assert.ok(!appCode.includes('data-testid="showroom-instagram-banner"'));
  assert.ok(!appCode.includes('OFFICIAL SOCIAL ARCHIVE · INSTAGRAM'));
  assert.ok(!appCode.includes('<PreOrderConciergeSection'));

  // 3. index.html JSON-LD Organization sameAs contains https://www.instagram.com/vorvanofficial/
  const ldJsonMatches = [
    ...indexHtml.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    ),
  ];
  assert.ok(ldJsonMatches.length >= 1);
  const orgJson = JSON.parse(ldJsonMatches[0][1]);
  assert.equal(orgJson['@type'], 'Organization');
  assert.ok(Array.isArray(orgJson.sameAs));
  assert.ok(
    orgJson.sameAs.includes('https://www.instagram.com/vorvanofficial/')
  );
});

test('35. Header right-zone buttons (ID, CONCIERGE WA, TG, IG) share uniform height (32px mobile / 36px desktop), identical TG & IG box sizing, and 12px inline padding on mobile', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );
  const cssCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'index.css'),
    'utf8'
  );

  assert.ok(cssCode.includes('.vorvan-header-btn'));
  assert.ok(cssCode.includes('height: 32px;'));
  assert.ok(cssCode.includes('height: 36px;'));
  assert.ok(cssCode.includes('.vorvan-header-social-btn'));

  assert.ok(appCode.includes('px-[12px] sm:px-6 lg:px-8'));
  assert.ok(appCode.includes('gap-[5px] sm:gap-2'));
  assert.ok(appCode.includes('data-testid="header-language-box"'));
  assert.ok(appCode.includes('<span>TG</span>'));
  assert.ok(appCode.includes('<span>IG</span>'));
});

test('36. Footer CONCIERGE & B2B list has 5 uniform 13px non-italic icon items with 12px gap, and bottom copyright replaces duplicate contact line with PRIVATE FRAGRANCE CURATION · VORVANOFFICIAL.COM', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );

  // 1. Duplicate "Official Email:" contact line is removed from App.tsx
  assert.ok(!appCode.includes('Official Email:'));

  // 2. Bottom copyright subline is PRIVATE FRAGRANCE CURATION · VORVANOFFICIAL.COM with 0.2em tracking
  assert.ok(appCode.includes('data-testid="footer-copyright-subline"'));
  assert.ok(
    appCode.includes('PRIVATE FRAGRANCE CURATION · VORVANOFFICIAL.COM')
  );

  // 3. All 5 CONCIERGE & B2B items exist with uniform 13px non-italic no-underline styling and 12px gap
  assert.ok(appCode.includes('data-testid="footer-concierge-b2b-list"'));
  assert.ok(appCode.includes('data-testid="footer-email-concierge-link"'));
  assert.ok(appCode.includes('data-testid="footer-b2b-link"'));
  assert.ok(appCode.includes('data-testid="footer-instagram-link"'));
  assert.ok(appCode.includes('data-testid="footer-whatsapp-link"'));
  assert.ok(appCode.includes('data-testid="footer-telegram-link"'));
});

test('37. APEX PRESTIGE and URBAN SIGNATURES are separated from SHOWROOM into dedicated tabs, and Bottom Bar displays 6 uniform tabs (SHOWROOM, APEX, URBAN, 19 HOUSES, CEK RESI, INVOICE)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );

  // 1. Dedicated route views for apex, urban, and houses
  assert.ok(appCode.includes("route.view === 'apex'"));
  assert.ok(appCode.includes("route.view === 'urban'"));
  assert.ok(appCode.includes("route.view === 'houses'"));
  assert.ok(appCode.includes('data-testid="apex-tab-view"'));
  assert.ok(appCode.includes('data-testid="urban-tab-view"'));

  // 2. Showroom block does NOT contain #apex-prestige or #urban-signatures
  const showroomBlockMatch = appCode.match(
    /\{route\.view === 'showroom' && \([\s\S]*?\{\/\* DEDICATED TAB 2: APEX PRESTIGE/
  );
  assert.ok(showroomBlockMatch);
  assert.ok(!showroomBlockMatch[0].includes('id="apex-prestige"'));
  assert.ok(!showroomBlockMatch[0].includes('id="urban-signatures"'));

  // 3. 6-tab bottom bar in exact order with grid-cols-6 and 18px icons
  assert.ok(appCode.includes('data-testid="bottom-navigation-bar"'));
  assert.ok(appCode.includes('grid-cols-6'));
  assert.ok(appCode.includes('data-testid="bottom-nav-showroom"'));
  assert.ok(appCode.includes('data-testid="bottom-nav-apex"'));
  assert.ok(appCode.includes('data-testid="bottom-nav-urban"'));
  assert.ok(appCode.includes('data-testid="bottom-nav-houses"'));
  assert.ok(appCode.includes('data-testid="bottom-nav-track"'));
  assert.ok(appCode.includes('data-testid="bottom-nav-invoice"'));
});

test('38. Extended Private Archive (668 Extended Parfums · 63 Maisons) Showroom mode, 19 Houses Empty-Search WhatsApp & Telegram buttons, and removal of duplicate Explorer in Showroom work accurately', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    buildExtendedArchiveTelegramUrl,
    buildExtendedArchiveWhatsAppMessage,
    buildExtendedArchiveWhatsAppUrl,
    searchCatalogFragrances81,
  } = await import('./businessRules.ts');
  const { TRANSLATIONS } = await import('../i18n/translations.ts');

  // 1. Verify exact WhatsApp message with custom perfume input
  const customMsg = buildExtendedArchiveWhatsAppMessage('Bvlgari Tygar 100ml');
  assert.equal(
    customMsg,
    'Halo Concierge VORVAN ✨ Saya melihat informasi Extended Vault Archive (668 tipe parfum tambahan · Total 63 Merk: +342 SKU dari 19 Merk Web & +326 SKU dari 44 Merk Baru, di luar 83 Kurasi Utama) di vorvanofficial.com. Saya ingin menanyakan ketersediaan dan harga efisiensi VORVAN (20%-30% off) untuk parfum: Bvlgari Tygar 100ml. Terima kasih.'
  );

  // 2. Verify fallback when input is empty
  const emptyMsg = buildExtendedArchiveWhatsAppMessage('   ');
  assert.equal(
    emptyMsg,
    'Halo Concierge VORVAN ✨ Saya melihat informasi Extended Vault Archive (668 tipe parfum tambahan · Total 63 Merk: +342 SKU dari 19 Merk Web & +326 SKU dari 44 Merk Baru, di luar 83 Kurasi Utama) di vorvanofficial.com. Saya ingin menanyakan ketersediaan dan harga efisiensi VORVAN (20%-30% off) untuk parfum: [Tulis Merk / Nama Parfum di Sini]. Terima kasih.'
  );

  // 3. Verify WhatsApp & Telegram URLs point to official VORVAN accounts with encoded message
  const waUrl = buildExtendedArchiveWhatsAppUrl('Parfums de Marly Layton');
  assert.ok(waUrl.startsWith('https://wa.me/628133866590?text='));
  assert.ok(decodeURIComponent(waUrl).includes('Parfums de Marly Layton'));

  const tgUrl = buildExtendedArchiveTelegramUrl('Parfums de Marly Layton');
  assert.ok(tgUrl.startsWith('https://t.me/vorvanofficial?text='));
  assert.ok(decodeURIComponent(tgUrl).includes('Parfums de Marly Layton'));

  // 4. Verify searchCatalogFragrances81 finds existing items and returns empty array for non-83 items
  const lvMatches = searchCatalogFragrances81('Afternoon Swim');
  assert.ok(lvMatches.length >= 1);
  assert.equal(lvMatches[0].name, 'Afternoon Swim');

  const nonListedMatches = searchCatalogFragrances81('Bvlgari Tygar');
  assert.equal(nonListedMatches.length, 0);

  // 5. Verify ExtendedArchiveBanner symmetrical layout & Showroom vs 19 Houses modes
  const bannerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'ExtendedArchiveBanner.tsx'),
    'utf8'
  );
  const explorerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'BrandHierarchyExplorer.tsx'),
    'utf8'
  );
  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );

  assert.equal(TRANSLATIONS.ID.extendedArchive.badge, '✨ EXTENDED VAULT ARCHIVE');
  assert.equal(
    TRANSLATIONS.ID.extendedArchive.showroomTitle,
    '83 Kurasi Utama & 668 Koleksi Tambahan Dunia'
  );
  assert.ok(
    TRANSLATIONS.ID.extendedArchive.showroomDescPrefix.includes(
      'Jelajahi 83 kurasi utama dari 19 Rumah Mode Eropa di etalase kami.'
    )
  );
  assert.equal(
    TRANSLATIONS.ID.extendedArchive.ctaExploreHouses,
    'JELAJAHI & CARI DI 19 HOUSES'
  );
  assert.equal(
    TRANSLATIONS.ID.extendedArchive.ctaWhatsapp,
    'TANYAKAN VIA WHATSAPP CONCIERGE'
  );
  assert.equal(
    TRANSLATIONS.ID.extendedArchive.ctaTelegram,
    'TANYAKAN VIA TELEGRAM VIP'
  );
  assert.ok(bannerCode.includes('gap-[10px]'));
  assert.ok(bannerCode.includes('max-w-[660px]'));
  assert.ok(bannerCode.includes("textWrap: 'balance'"));
  assert.ok(!bannerCode.includes('<input'));
  assert.equal(
    TRANSLATIONS.ID.extendedArchive.catalogFooterTitle,
    'Koleksi atau Varian yang Anda Cari Belum Tertera di Atas?'
  );

  // Verify BrandHierarchyExplorer is NOT duplicated inside Showroom block
  const showroomBlockMatch = appCode.match(
    /\{route\.view === 'showroom' && \([\s\S]*?\{\/\* DEDICATED TAB 2: APEX PRESTIGE/
  );
  assert.ok(showroomBlockMatch);
  assert.ok(!showroomBlockMatch[0].includes('<BrandHierarchyExplorer'));
  assert.ok(showroomBlockMatch[0].includes('mode="showroom"'));

  // Verify 19 Houses renders ExtendedArchiveBanner on empty search AND as catalog-footer below houses-fragrance-grid
  assert.ok(explorerCode.includes('data-testid="houses-search-input"'));
  assert.ok(
    explorerCode.includes('const isEmptySearch = isSearching && searchResults.length === 0;')
  );
  assert.ok(
    explorerCode.includes('testIdPrefix="houses-empty-search-extended-archive"')
  );
  assert.ok(
    explorerCode.includes('testIdPrefix="houses-extended-archive-banner"')
  );
  assert.ok(
    explorerCode.indexOf('testIdPrefix="houses-extended-archive-banner"') >
      explorerCode.indexOf('data-testid="houses-fragrance-grid"')
  );
});

test('39. ExtendedArchiveBanner uses L’Archive Privée Étendue script crown & font-latin-italic, Catalog grids use 2-column mobile layout (grid-cols-2 gap-3), and FragranceCard shows strikethrough Retail price + Privilege 20%-30% OFF + 💬 TANYA HARGA & ✈️ while hiding final price on public storefront', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { VORVAN_81_CATALOG } = await import('../data/catalog.ts');

  const bannerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'ExtendedArchiveBanner.tsx'),
    'utf8'
  );
  const cardCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'FragranceCard.tsx'),
    'utf8'
  );
  const explorerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'BrandHierarchyExplorer.tsx'),
    'utf8'
  );
  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );

  const { TRANSLATIONS } = await import('../i18n/translations.ts');

  // 1. ExtendedArchiveBanner script crown & Semi-Latin italic description
  assert.equal(TRANSLATIONS.ID.extendedArchive.scriptCrown, 'L’Archive Privée Étendue');
  assert.ok(bannerCode.includes('{t.scriptCrown}'));
  assert.ok(bannerCode.includes('font-latin-script'));
  assert.ok(bannerCode.includes('font-latin-italic italic'));

  // 2. 2-column mobile catalog grid across 19 HOUSES, APEX, and URBAN
  assert.ok(
    explorerCode.includes(
      'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6'
    )
  );
  assert.ok(
    appCode.includes(
      'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6'
    )
  );

  // 3. FragranceCard: aspect-[4/5], Ritel Butik strikethrough, Privilege 20%–30% OFF, Tanya Harga Final via Concierge, 💬 TANYA HARGA & ✈️
  assert.ok(cardCode.includes('aspect-[4/5]'));
  assert.ok(cardCode.includes('Ritel Butik:'));
  assert.ok(cardCode.includes('line-through'));
  assert.ok(cardCode.includes('Privilege 20%–30% OFF'));
  assert.ok(cardCode.includes('Tanya Harga Final via Concierge'));
  assert.ok(cardCode.includes('TANYA HARGA'));
  assert.ok(cardCode.includes('💬'));
  assert.ok(cardCode.includes('✈️'));

  // Ensure FragranceCard does NOT expose skuPricing.price or skuPricing.disc on the public card
  assert.ok(!cardCode.includes('skuPricing.price'));
  assert.ok(!cardCode.includes('skuPricing?.price'));
  assert.ok(!cardCode.includes('skuPricing.disc'));
  assert.ok(!cardCode.includes('skuPricing?.disc'));

  // 4. Ensure all 83 SKUs in VORVAN_81_CATALOG retain full retail, disc, cut, and final price for Admin Console
  assert.equal(VORVAN_81_CATALOG.length, 83);
  for (const sku of VORVAN_81_CATALOG) {
    assert.ok(sku.retail > 0);
    assert.ok(sku.disc > 0);
    assert.ok(sku.price > 0 && sku.price < sku.retail);
  }
});

test('40. 19 Houses animates cards with motion.div on scroll in/out across 19 Houses, APEX, and URBAN', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const explorerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'BrandHierarchyExplorer.tsx'),
    'utf8'
  );
  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );

  for (const code of [explorerCode, appCode]) {
    assert.ok(code.includes('<motion.div'));
    assert.ok(code.includes('initial={{ opacity: 0, y: 32, scale: 0.95 }}'));
    assert.ok(code.includes('whileInView={{ opacity: 1, y: 0, scale: 1 }}'));
    assert.ok(
      code.includes(
        'viewport={{ once: false, amount: 0.12, margin: "0px 0px -20px 0px" }}'
      )
    );
    assert.ok(
      code.includes('transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}')
    );
  }
});

test('41. Mobile bottom navigation bar uses solid #0B0A0E anti-gap seal (.vorvan-bottom-nav-bar) so underlying text never bleeds at the bottom edge', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );
  const cssCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'index.css'),
    'utf8'
  );

  assert.ok(appCode.includes('vorvan-bottom-nav-bar'));
  assert.ok(cssCode.includes('.vorvan-bottom-nav-bar'));
  assert.ok(cssCode.includes('.vorvan-bottom-nav-bar::after'));
  assert.ok(cssCode.includes('padding-bottom: env(safe-area-inset-bottom, 0px);'));
});

test('42. Hero narrative uses inspeksi kualitas segel Vault berlapis & jaminan keamanan pengiriman penuh, and zero keaslian/otentikasi/100% Original/100% Authentic strings remain across translations and codebase', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { TRANSLATIONS } = await import('../i18n/translations');

  const idHeroFull =
    TRANSLATIONS.ID.hero.narrativePrefix +
    'VORVAN' +
    TRANSLATIONS.ID.hero.narrativeMiddle +
    TRANSLATIONS.ID.hero.narrativePriceOnRequest +
    TRANSLATIONS.ID.hero.narrativeSuffix;

  assert.equal(
    idHeroFull,
    'Selamat datang di ruang kurasi privat VORVAN. Kami menghadirkan mahakarya wewangian dari rumah mode dan atelier niche paling dihormati di Eropa melalui skema kuotasi privat (Price on Request), inspeksi kualitas segel Vault berlapis, serta jaminan keamanan pengiriman penuh hingga ke tangan Anda.'
  );

  assert.ok(
    TRANSLATIONS.EN.hero.narrativeSuffix.includes(
      'multi-layered Vault seal quality inspection'
    )
  );
  assert.ok(
    TRANSLATIONS.EN.hero.narrativeSuffix.includes(
      'Full-Size Sealed precision standard'
    )
  );
  assert.ok(
    TRANSLATIONS.EN.hero.narrativeSuffix.includes(
      'guaranteed shipping & flacon physical integrity'
    )
  );

  const filesToScan = [
    path.join(process.cwd(), 'src', 'i18n', 'translations.ts'),
    path.join(process.cwd(), 'src', 'App.tsx'),
    path.join(process.cwd(), 'src', 'utils', 'businessRules.ts'),
    path.join(process.cwd(), 'src', 'data', 'catalog.ts'),
    path.join(process.cwd(), 'src', 'components', 'ReturnPolicySection.tsx'),
    path.join(process.cwd(), 'src', 'components', 'PrivateInvoiceView.tsx'),
    path.join(process.cwd(), 'index.html'),
    path.join(process.cwd(), 'public', 'llms.txt'),
  ];

  const forbiddenTerms = [
    /jaminan keaslian mutlak/i,
    /\bkeaslian\b/i,
    /\botentikasi\b/i,
    /100%\s*original/i,
    /100%\s*authentic/i,
    /100%\s*authenticity/i,
    /hologram/i,
    /ber-qr\s*code/i,
    /qr-coded/i,
  ];

  for (const filePath of filesToScan) {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const regex of forbiddenTerms) {
      assert.equal(
        regex.test(content),
        false,
        `Forbidden term ${regex} found in ${filePath}`
      );
    }
  }

  assert.ok(
    TRANSLATIONS.ID.returnPolicy.deadlineDesc.includes(
      'Kartu Sertifikat Kurasi & Garansi Resmi (Official Curation & Warranty Card · Concierge Support Card)'
    )
  );
  assert.ok(
    TRANSLATIONS.EN.returnPolicy.deadlineDesc.includes(
      'Official Curation & Warranty Card (Concierge Support Card)'
    )
  );
  const invoiceViewCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'PrivateInvoiceView.tsx'),
    'utf8'
  );
  assert.ok(
    invoiceViewCode.includes('Segel &amp; Sertifikat Kurasi Resmi VORVAN')
  );
});

test('43. Strict 19 Houses gender filter: starts as null on open and brand switch with subtle prompt, zero fallback to allBrandFragrances, shows empty-gender info card with non-wrapping bracket & updated Extended Archive message when count is 0', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const explorerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'BrandHierarchyExplorer.tsx'),
    'utf8'
  );

  // 1. Every brand + gender combination strictly returns ONLY items matching that gender
  const genders: ('GENTLEMAN' | 'FEMME' | 'UNISEX')[] = [
    'GENTLEMAN',
    'FEMME',
    'UNISEX',
  ];
  for (const brand of LUXURY_BRAND_HOUSES) {
    const allItems = filterFragrancesByBrandAndGender(brand.id, 'ALL');
    let sumByGender = 0;
    for (const g of genders) {
      const items = filterFragrancesByBrandAndGender(brand.id, g);
      sumByGender += items.length;
      for (const item of items) {
        assert.equal(item.brandId, brand.id);
        assert.equal(item.gender, g);
      }
    }
    assert.equal(sumByGender, allItems.length);
  }

  // Verify specific zero-count cases return [] (e.g. le-labo GENTLEMAN/FEMME, creed FEMME, mfk GENTLEMAN)
  assert.equal(
    filterFragrancesByBrandAndGender('le-labo', 'GENTLEMAN').length,
    0
  );
  assert.equal(filterFragrancesByBrandAndGender('le-labo', 'FEMME').length, 0);
  assert.equal(filterFragrancesByBrandAndGender('creed', 'FEMME').length, 0);
  assert.equal(filterFragrancesByBrandAndGender('mfk', 'GENTLEMAN').length, 0);

  // 2. BrandHierarchyExplorer starts selectedGender at null, resets to null on brand switch, and shows subtle prompt before click
  assert.equal(
    explorerCode.includes('filteredByGender.length > 0'),
    false
  );
  assert.ok(explorerCode.includes('>(null);'));
  assert.ok(explorerCode.includes('setSelectedGender(null);'));
  assert.ok(
    explorerCode.includes('Silakan ketuk kategori') &&
      explorerCode.includes('pada bar di atas untuk membuka etalase flacon.')
  );
  assert.ok(explorerCode.includes('data-testid="empty-gender-filter-card"'));
  assert.ok(explorerCode.includes('whitespace-nowrap inline-block'));
  assert.ok(explorerCode.includes('{archiveT.emptyGenderNoticePrefix}'));
  assert.ok(explorerCode.includes('{archiveT.box1Tag}'));
  assert.ok(explorerCode.includes('{archiveT.box2Tag}'));
  assert.ok(explorerCode.includes('[ LIHAT SEMUA KOLEKSI ]'));
  assert.ok(explorerCode.includes('[ TANYA CONCIERGE WA ]'));
});

test('44. Splash screen uses z-[9999] with unified GPU smooth exit, zero-CLS header spacer, hidden Header & Bottom Navigation Bar until entered, and 22s linear infinite 2-set seamless marquee', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const splashCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'WelcomeSplashScreen.tsx'),
    'utf8'
  );
  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );
  const cssCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'index.css'),
    'utf8'
  );

  // 1. Splash screen z-[9999], unified GPU exit & conditional rendering of Header and Bottom Bar with zero-CLS spacer
  assert.ok(splashCode.includes('z-[9999]'));
  assert.ok(splashCode.includes('triggerSmoothExit'));
  assert.ok(splashCode.includes('clearSplashTimers'));
  assert.ok(splashCode.includes('if (!shouldRender) return null;'));
  const showSplashGuards = appCode.match(/\{!showSplash && \(/g) || [];
  assert.equal(showSplashGuards.length, 2);
  assert.ok(
    appCode.includes(
      'className="w-full shrink-0 pointer-events-none border-b border-transparent"'
    )
  );

  // 2. Seamless 2-set infinite marquee moving from translateX(0%) to translateX(-50%) over 22s linear infinite
  assert.ok(
    appCode.includes(
      '...CURATED_FRAGRANCE_HOUSES,\n    ...CURATED_FRAGRANCE_HOUSES'
    )
  );
  assert.ok(appCode.includes('className="animate-marquee items-center"'));
  assert.ok(cssCode.includes('transform: translateX(0%);'));
  assert.ok(cssCode.includes('transform: translateX(-50%);'));
  assert.ok(cssCode.includes('animation: marquee-scroll 22s linear infinite;'));
});

test('45. Admin invoice delete permanently removes invoice in localStorage and Cloud KV via vorvan_deleted_invoice_ids blacklist and never resurrects on refresh or Cloud sync', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    VORVAN_DELETED_INVOICES_STORAGE_KEY,
    clearDeletedInvoiceIdsForTest,
    loadCustomAdminOrders,
    loadDeletedInvoiceIds,
    markInvoiceIdDeleted,
    normalizeInvoiceIdKey,
    saveCustomAdminOrders,
  } = await import('./businessRules.ts');
  const {
    VORVAN_RESTFUL_KV_URL,
    mergeCustomAdminOrders,
    pullCloudVaultState,
    saveSharedCloudLeadsAndOrders,
  } = await import('./cloudSync.ts');

  clearDeletedInvoiceIdsForTest();

  // Mock localStorage to verify exact key 'vorvan_deleted_invoice_ids'
  const mockStore = new Map<string, string>();
  const origLocalStorage = (globalThis as Record<string, unknown>).localStorage;
  const origFetch = globalThis.fetch;

  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => (mockStore.has(k) ? mockStore.get(k)! : null),
    setItem: (k: string, v: string) => {
      mockStore.set(k, v);
    },
    removeItem: (k: string) => {
      mockStore.delete(k);
    },
  };

  try {
    assert.equal(
      VORVAN_DELETED_INVOICES_STORAGE_KEY,
      'vorvan_deleted_invoice_ids'
    );
    assert.equal(normalizeInvoiceIdKey('#inv-vrv-2289'), 'INV-VRV-2289');

    const deletedTargetOrder = {
      invoiceId: 'INV-VRV-2289',
      trackingId: 'JNE-2289',
      createdAt: '12 Nov 2026 · 10:00 WIB',
      buyerName: 'Bpk. Kevan',
      buyerCity: 'Jakarta',
      house: 'Dior',
      fragranceName: 'Sauvage Elixir',
      concentration: 'Extrait',
      volume: '100ml',
      batchCode: 'DR-2289',
      dealPriceIDR: 3150000,
      shippingMethod: 'JNE' as const,
      awbNumber: 'JNE-2289',
      shippingStage: 2 as const,
      status: 'PENDING_PAYMENT' as const,
    };

    const survivingOrder = {
      invoiceId: 'INV-VRV-3301',
      trackingId: 'JNE-3301',
      createdAt: '12 Nov 2026 · 11:00 WIB',
      buyerName: 'Ibu Nadia',
      buyerCity: 'Surabaya',
      house: 'Chanel',
      fragranceName: 'Coco Mademoiselle',
      concentration: 'Eau de Parfum',
      volume: '100ml',
      batchCode: 'CH-3301',
      dealPriceIDR: 2950000,
      shippingMethod: 'JNE' as const,
      awbNumber: 'JNE-3301',
      shippingStage: 2 as const,
      status: 'PAID' as const,
    };

    // Save both initially
    saveCustomAdminOrders([deletedTargetOrder, survivingOrder]);
    assert.equal(loadCustomAdminOrders().length, 2);

    // Admin deletes #INV-VRV-2289
    markInvoiceIdDeleted('#INV-VRV-2289');

    const storedBlacklistRaw = mockStore.get('vorvan_deleted_invoice_ids');
    assert.ok(storedBlacklistRaw, 'vorvan_deleted_invoice_ids must be stored in localStorage');
    const parsedBlacklist = JSON.parse(storedBlacklistRaw!) as string[];
    assert.ok(parsedBlacklist.includes('INV-VRV-2289'));
    assert.ok(loadDeletedInvoiceIds().has('INV-VRV-2289'));

    // Even if localStorage still had INV-VRV-2289 before overwrite, loadCustomAdminOrders filters it out
    const loadedAfterDelete = loadCustomAdminOrders();
    assert.equal(loadedAfterDelete.length, 1);
    assert.equal(loadedAfterDelete[0].invoiceId, 'INV-VRV-3301');

    // mergeCustomAdminOrders must never resurrect INV-VRV-2289 even if passed in cloudOrders
    const mergedOrders = mergeCustomAdminOrders(
      [survivingOrder],
      [deletedTargetOrder, survivingOrder]
    );
    assert.equal(mergedOrders.length, 1);
    assert.equal(mergedOrders[0].invoiceId, 'INV-VRV-3301');

    // Verify saveSharedCloudLeadsAndOrders overwrites Cloud KV and strips INV-VRV-2289 from existing cloud orders
    let cloudOrdersPayloadWritten: Record<string, unknown> | null = null;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method || 'GET').toUpperCase();
      if (url === VORVAN_RESTFUL_KV_URL && method === 'GET') {
        // Cloud previously still held INV-VRV-2289
        return new Response(
          JSON.stringify({
            data: {
              orders: [deletedTargetOrder, survivingOrder],
              vorvan_deleted_invoice_ids: [],
            },
          }),
          { status: 200 }
        );
      }
      if (url === VORVAN_RESTFUL_KV_URL && method === 'PUT') {
        cloudOrdersPayloadWritten = JSON.parse(String(init?.body || '{}'));
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }
      // NTFY poll returns an older VORVAN_ORDER_UPSERT for INV-VRV-2289 followed by VORVAN_ORDER_DELETE
      if (url.includes('/json?poll=1')) {
        const line1 = JSON.stringify({
          message: JSON.stringify({
            kind: 'VORVAN_ORDER_UPSERT',
            order: deletedTargetOrder,
            ts: 1000,
          }),
        });
        const line2 = JSON.stringify({
          message: JSON.stringify({
            kind: 'VORVAN_ORDER_UPSERT',
            order: survivingOrder,
            ts: 1001,
          }),
        });
        return new Response(`${line1}\n${line2}\n`, { status: 200 });
      }
      return new Response('{}', { status: 200 });
    }) as typeof fetch;

    await saveSharedCloudLeadsAndOrders([], [survivingOrder], ['INV-VRV-2289']);
    assert.ok(cloudOrdersPayloadWritten, 'Cloud KV PUT must be called');
    const writtenData = (
      cloudOrdersPayloadWritten as {
        data: {
          orders: { invoiceId: string }[];
          vorvan_deleted_invoice_ids: string[];
        };
      }
    ).data;
    assert.equal(writtenData.orders.length, 1);
    assert.equal(writtenData.orders[0].invoiceId, 'INV-VRV-3301');
    assert.ok(writtenData.vorvan_deleted_invoice_ids.includes('INV-VRV-2289'));

    // Verify pullCloudVaultState filters out INV-VRV-2289 even if Cloud KV or NTFY stream still had an older upsert
    const pulled = await pullCloudVaultState();
    assert.ok(pulled);
    assert.ok(pulled!.deletedInvoiceIds.has('INV-VRV-2289'));
    assert.equal(
      pulled!.orders.some((o) => o.invoiceId === 'INV-VRV-2289'),
      false,
      'pullCloudVaultState must never return a blacklisted invoice'
    );
    assert.equal(
      pulled!.orders.some((o) => o.invoiceId === 'INV-VRV-3301'),
      true
    );

    // Verify App.tsx handleDeleteCustomOrder calls markInvoiceIdDeleted & saveSharedCloudLeadsAndOrders
    const appCode = fs.readFileSync(
      path.join(process.cwd(), 'src', 'App.tsx'),
      'utf8'
    );
    assert.ok(appCode.includes('markInvoiceIdDeleted(cleanId);'));
    assert.ok(
      appCode.includes(
        'void saveSharedCloudLeadsAndOrders(emailLeads, updated, [cleanId]);'
      )
    );
  } finally {
    clearDeletedInvoiceIdsForTest();
    (globalThis as Record<string, unknown>).localStorage = origLocalStorage;
    globalThis.fetch = origFetch;
  }
});

test('Invoice bottom confirmation section is centered across devices, QRIS & is removed from locked payment box, and CEK RESI stages 1-4 auto-progress from resiInputAt with manual override', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    computeAutoShippingStage,
    buildTrackingFromCustomOrder,
    encodeSmartOrderParam,
    decodeSmartOrderParam,
    isJavaDestinationCity,
  } = await import('./businessRules.ts');

  const invoiceViewCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'PrivateInvoiceView.tsx'),
    'utf8'
  );

  // 1. Locked payment box says "Rincian Rekening Resmi & Pembayaran" without "QRIS &"
  assert.ok(
    invoiceViewCode.includes('Rincian Rekening Resmi &amp; Pembayaran') ||
      invoiceViewCode.includes('Rincian Rekening Resmi & Pembayaran'),
    'PrivateInvoiceView must contain "Rincian Rekening Resmi & Pembayaran"'
  );
  assert.equal(
    invoiceViewCode.includes('QRIS &amp; Pembayaran') ||
      invoiceViewCode.includes('QRIS & Pembayaran'),
    false,
    'PrivateInvoiceView must NOT contain "QRIS &"'
  );

  // 2. Bottom confirmation heading and link have text-center w-full mx-auto block
  assert.ok(
    invoiceViewCode.includes('data-testid="invoice-bottom-confirmation-header"')
  );
  assert.ok(
    invoiceViewCode.includes('data-testid="invoice-bottom-confirmation-title"')
  );
  assert.ok(
    invoiceViewCode.includes('text-center w-full mx-auto block'),
    'Bottom confirmation heading and sub-link must have text-center w-full mx-auto block'
  );

  // 3. Auto-tracking stage progression based on resiInputAt
  const t0 = 1710000000000;
  const orderWithoutResi = {
    invoiceId: 'INV-VRV-9910',
    trackingId: 'PENDING-RESI-9910',
    createdAt: '13 Nov 2026 · 10:00 WIB',
    createdAtTimestampMs: t0,
    buyerName: 'Bapak Hendra',
    buyerCity: 'Surabaya, Jawa Timur',
    house: 'Creed',
    fragranceName: 'Aventus',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    batchCode: 'CRD-26A',
    dealPriceIDR: 4950000,
    shippingMethod: 'J&T Express' as const,
    awbNumber: '',
    status: 'PAID' as const,
  };

  // 3. Expedition Regular: Before Resi is input -> Only Stage 1 active
  assert.equal(computeAutoShippingStage(orderWithoutResi, t0 + 10 * 3600 * 1000), 1);
  const trackBeforeResi = buildTrackingFromCustomOrder(
    orderWithoutResi,
    t0 + 10 * 3600 * 1000
  );
  assert.equal(trackBeforeResi.milestones[0].completed, true);
  assert.equal(trackBeforeResi.milestones[0].current, true);
  assert.equal(trackBeforeResi.milestones[1].completed, false);
  assert.equal(trackBeforeResi.milestones[2].completed, false);
  assert.equal(trackBeforeResi.milestones[3].completed, false);

  // 4. Expedition Regular: As soon as Admin inputs Nomor Resi -> Stages 1, 2, and 3 (Dalam Perjalanan menuju Kota Tujuan) immediately light up automatically!
  const resiTime = t0 + 2 * 3600 * 1000;
  const orderWithResi = {
    ...orderWithoutResi,
    awbNumber: 'JT-9988776655',
    trackingId: 'JT-9988776655',
    resiInputAt: resiTime,
  };
  assert.equal(isJavaDestinationCity(orderWithResi.buyerCity), true);
  assert.equal(computeAutoShippingStage(orderWithResi, resiTime), 3);
  const trackWithResi = buildTrackingFromCustomOrder(orderWithResi, resiTime);
  assert.equal(trackWithResi.milestones[0].completed, true);
  assert.equal(trackWithResi.milestones[1].completed, true);
  assert.equal(trackWithResi.milestones[2].completed, true);
  assert.equal(trackWithResi.milestones[2].current, true);
  assert.ok(
    trackWithResi.milestones[2].title.includes('Dalam Perjalanan menuju')
  );
  assert.equal(trackWithResi.milestones[3].completed, false);

  // 5. COD / VIP Hand-Delivery: Immediately upon COD Invoice issuance (without AWB and without manual button click), Stages 1, 2, and 3 light up automatically!
  const codOrder = {
    ...orderWithoutResi,
    invoiceId: 'INV-VRV-9912',
    shippingMethod: 'COD / Tatap Muka' as const,
    isCOD: true,
    awbNumber: '',
    status: 'PENDING_PAYMENT' as const,
  };
  assert.equal(computeAutoShippingStage(codOrder, t0), 3);
  const trackCod = buildTrackingFromCustomOrder(codOrder, t0);
  assert.equal(trackCod.milestones.length, 4);
  assert.equal(trackCod.milestones[0].completed, true);
  assert.equal(trackCod.milestones[1].completed, true);
  assert.equal(trackCod.milestones[2].completed, true);
  assert.equal(trackCod.milestones[2].current, true);
  assert.ok(
    trackCod.milestones[2].detail.includes(
      'Unit sedang dalam pengantaran oleh Kurir VIP COD VORVAN menuju lokasi penerima'
    ),
    'COD Stage 3 must contain the exact VIP COD courier detail text'
  );
  assert.equal(trackCod.milestones[3].completed, false);

  // 6. Uploading payment proof on Expedition WITHOUT Resi MUST stay at Stage 1 and MUST keep awbNumber empty (never INV-VRV-...)
  const { applyPaymentProofToOrders, removePaymentProofRecord } = await import(
    './businessRules.ts'
  );
  const expNoResi = {
    ...orderWithoutResi,
    invoiceId: 'INV-VRV-9915',
    awbNumber: '',
    isDelivered: false,
    shippingStage: 1 as const,
    status: 'PENDING_PAYMENT' as const,
  };
  const expWithResiAt3 = {
    ...orderWithResi,
    invoiceId: 'INV-VRV-9916',
    awbNumber: 'JT-9988776655',
    isDelivered: false,
    shippingStage: 3 as const,
    status: 'PENDING_PAYMENT' as const,
  };
  removePaymentProofRecord('INV-VRV-9915');
  removePaymentProofRecord('INV-VRV-9916');

  const proofNoResiRes = applyPaymentProofToOrders(
    [expNoResi],
    'INV-VRV-9915',
    'data:image/jpeg;base64,TESTPROOF',
    '13 Nov 2026 · 12:00 WIB'
  );
  assert.equal(proofNoResiRes.updatedOrders[0].status, 'PAID');
  assert.equal(proofNoResiRes.updatedOrders[0].awbNumber, '');
  assert.equal(proofNoResiRes.updatedOrders[0].isDelivered, false);
  assert.equal(proofNoResiRes.updatedOrders[0].shippingStage, 1);
  assert.equal(computeAutoShippingStage(proofNoResiRes.updatedOrders[0]), 1);

  // Uploading payment proof on Expedition WITH Resi (already at Stage 3) MUST stay at Stage 3 (NEVER jump to Stage 4!)
  const proofWithResiRes = applyPaymentProofToOrders(
    [expWithResiAt3],
    'INV-VRV-9916',
    'data:image/jpeg;base64,TESTPROOF',
    '13 Nov 2026 · 12:05 WIB'
  );
  assert.equal(proofWithResiRes.updatedOrders[0].status, 'PAID');
  assert.equal(proofWithResiRes.updatedOrders[0].isDelivered, false);
  assert.equal(proofWithResiRes.updatedOrders[0].shippingStage, 3);
  assert.equal(computeAutoShippingStage(proofWithResiRes.updatedOrders[0]), 3);

  removePaymentProofRecord('INV-VRV-9915');
  removePaymentProofRecord('INV-VRV-9916');

  // 7. Admin clicks single button '[ ✅ KONFIRMASI PAKET TIBA / SELESAI (AKTIFKAN TAHAP 4) ]' (isDelivered = true) -> Stage 4 lights up!
  const confirmedCodOrder = {
    ...codOrder,
    isDelivered: true,
    shippingStage: 4 as const,
    shippingStageOverride: 4 as const,
    status: 'PAID' as const,
  };
  assert.equal(computeAutoShippingStage(confirmedCodOrder, t0), 4);
  const trackCodStage4 = buildTrackingFromCustomOrder(confirmedCodOrder, t0);
  assert.equal(trackCodStage4.milestones[3].completed, true);
  assert.equal(trackCodStage4.milestones[3].current, true);
  assert.ok(
    trackCodStage4.milestones[3].title.includes('Paket Telah Diterima oleh Pembeli')
  );

  // Verify Admin Tab 2 UI has the single clear Stage 4 button and "✅ TAHAP 4 AKTIF (SELESAI)" badge
  const emailGatewayCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'EmailGatewayModal.tsx'),
    'utf8'
  );
  assert.ok(
    emailGatewayCode.includes(
      '[ ✅ KONFIRMASI PAKET TIBA / SELESAI (AKTIFKAN TAHAP 4) ]'
    ),
    'Admin Tab 2 must display [ ✅ KONFIRMASI PAKET TIBA / SELESAI (AKTIFKAN TAHAP 4) ]'
  );
  assert.ok(
    emailGatewayCode.includes('✅ TAHAP 4 AKTIF (SELESAI)'),
    'Admin Tab 2 must display ✅ TAHAP 4 AKTIF (SELESAI) when Stage 4 is active'
  );
  assert.equal(
    emailGatewayCode.includes('Paksa Tahap 3'),
    false,
    'Admin Tab 2 must not contain old Paksa Tahap 3 button'
  );

  // Smart URL round-trip preserves resiInputAt and isDelivered: true
  const forcedStage4Order = {
    ...orderWithResi,
    isDelivered: true,
    shippingStage: 4 as const,
    shippingStageOverride: 4 as const,
  };
  const encoded = encodeSmartOrderParam(forcedStage4Order);
  const decoded = decodeSmartOrderParam(encoded);
  assert.ok(decoded);
  assert.equal(decoded!.resiInputAt, resiTime);
  assert.equal(decoded!.isDelivered, true);
  assert.equal(decoded!.shippingStageOverride, 4);
});

test('Dynamic Resi Sync across all AWB fields (resi, trackingNumber, noResi, awbNumber), URL smartOrder protection, and 4 Dynamic Tracking Conditions (A, B, C, D)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    extractOrderAwb,
    syncOrderDynamicResiFields,
    mergeStoredWithSmartOrder,
    buildTrackingFromCustomOrder,
    lookupTrackingOrder,
    lookupPrivateInvoice,
    applyPaymentProofToOrders,
    removePaymentProofRecord,
  } = await import('./businessRules.ts');

  const t0 = 1710500000000;
  removePaymentProofRecord('INV-VRV-4401');

  // 1. KONDISI A — BELUM BAYAR & BELUM UPLOAD BUKTI BAYAR (Status UNPAID, no paymentProof, not COD)
  const orderConditionA = syncOrderDynamicResiFields({
    invoiceId: 'INV-VRV-4401',
    trackingId: 'INV-VRV-4401',
    createdAt: '14 Nov 2026 · 09:00 WIB',
    createdAtTimestampMs: t0,
    buyerName: 'Bapak Rendra Pratama',
    buyerCity: 'Bandung, Jawa Barat',
    house: 'Maison Francis Kurkdjian',
    fragranceName: 'Baccarat Rouge 540 Extrait',
    concentration: 'Extrait de Parfum',
    volume: '70ml',
    batchCode: 'VRV-001',
    dealPriceIDR: 5250000,
    shippingMethod: 'Paxel',
    awbNumber: '',
    status: 'PENDING_PAYMENT',
  });

  const trackA = buildTrackingFromCustomOrder(orderConditionA, t0);
  assert.equal(trackA.orderCondition, 'A_UNPAID');
  assert.equal(trackA.isPaid, false);
  assert.equal(trackA.isDelivered, false);
  assert.equal(trackA.milestones[0].completed, true);
  assert.ok(
    trackA.milestones[0].title.includes('Menunggu Penyelesaian Pembayaran')
  );
  assert.equal(trackA.milestones[1].completed, false);
  assert.equal(trackA.milestones[2].completed, false);
  assert.equal(trackA.milestones[3].completed, false);

  // 2. KONDISI B — SUDAH UPLOAD BUKTI BAYAR ATAU STATUS SUDAH PAID, TAPI ADMIN BELUM INPUT NOMOR RESI ASLI
  const proofApplied = applyPaymentProofToOrders(
    [orderConditionA],
    'INV-VRV-4401',
    'data:image/jpeg;base64,PROOF_4401',
    '14 Nov 2026 · 09:15 WIB'
  );
  const orderConditionB = proofApplied.updatedOrders[0];
  const trackB = buildTrackingFromCustomOrder(orderConditionB, t0 + 900000);
  assert.equal(trackB.orderCondition, 'B_PAID_PACKING');
  assert.equal(trackB.isPaid, true);
  assert.equal(trackB.isDelivered, false);
  assert.equal(
    trackB.statusLabel,
    'STATUS: PEMBAYARAN DITERIMA · SEDANG DIKEMAS'
  );
  assert.equal(
    trackB.milestones[0].title,
    '1. Pembayaran Terverifikasi — Unit Sedang Dikemas'
  );
  assert.equal(
    trackB.milestones[1].title,
    '2. Menunggu Input Nomor Resi Ekspedisi'
  );
  assert.equal(trackB.milestones[0].completed, true);
  assert.equal(trackB.milestones[1].completed, false);
  assert.equal(trackB.milestones[2].completed, false);
  assert.equal(trackB.milestones[3].completed, false);

  // 3. KONDISI C — ADMIN INPUT NOMOR RESI ASLI DINAMIS (misal Paxel EM.PXL-9928172-A) & isDelivered === false
  const orderConditionC = syncOrderDynamicResiFields({
    ...orderConditionB,
    shippingMethod: 'Paxel',
    awbNumber: '',
    resi: 'EM.PXL-9928172-A', // Provided via alias field `resi` to verify dynamic extraction
    resiInputAt: t0 + 1800000,
    isDelivered: false,
  });
  assert.equal(extractOrderAwb(orderConditionC), 'EM.PXL-9928172-A');
  assert.equal(orderConditionC.awbNumber, 'EM.PXL-9928172-A');
  assert.equal(orderConditionC.resi, 'EM.PXL-9928172-A');
  assert.equal(orderConditionC.trackingNumber, 'EM.PXL-9928172-A');
  assert.equal(orderConditionC.noResi, 'EM.PXL-9928172-A');

  const trackC = buildTrackingFromCustomOrder(orderConditionC, t0 + 1800000);
  assert.equal(trackC.orderCondition, 'C_IN_TRANSIT');
  assert.equal(trackC.courierService, 'Paxel');
  assert.equal(trackC.awbNumber, 'EM.PXL-9928172-A');
  assert.ok(
    trackC.statusLabel.includes(
      '🚚 Paket Sedang Dalam Perjalanan Menuju Bandung, Jawa Barat (Resi: EM.PXL-9928172-A)'
    )
  );
  assert.equal(trackC.milestones[0].completed, true);
  assert.equal(trackC.milestones[1].completed, true);
  assert.equal(trackC.milestones[2].completed, true);
  assert.equal(trackC.milestones[3].completed, false);

  // Verify old URL smartOrder (which had empty awbNumber, JNE, PENDING_PAYMENT) NEVER overwrites updated orderConditionC!
  const staleSmartOrderFromOldUrl = {
    ...orderConditionA,
    shippingMethod: 'JNE' as const,
    awbNumber: '',
    status: 'PENDING_PAYMENT' as const,
    paymentProof: null,
    isDelivered: false,
  };
  const mergedAgainstStaleUrl = mergeStoredWithSmartOrder(
    orderConditionC,
    staleSmartOrderFromOldUrl
  );
  assert.equal(mergedAgainstStaleUrl.awbNumber, 'EM.PXL-9928172-A');
  assert.equal(mergedAgainstStaleUrl.resi, 'EM.PXL-9928172-A');
  assert.equal(mergedAgainstStaleUrl.shippingMethod, 'Paxel');
  assert.equal(mergedAgainstStaleUrl.status, 'PAID');

  const lookedUpTrack = lookupTrackingOrder(
    'INV-VRV-4401',
    [orderConditionC],
    staleSmartOrderFromOldUrl
  );
  assert.ok(lookedUpTrack);
  assert.equal(lookedUpTrack!.orderCondition, 'C_IN_TRANSIT');
  assert.equal(lookedUpTrack!.awbNumber, 'EM.PXL-9928172-A');
  assert.equal(lookedUpTrack!.courierService, 'Paxel');

  const lookedUpInv = lookupPrivateInvoice(
    'INV-VRV-4401',
    [orderConditionC],
    staleSmartOrderFromOldUrl
  );
  assert.ok(lookedUpInv);
  assert.equal(lookedUpInv!.status, 'PAID');
  assert.equal(lookedUpInv!.shippingMethod, 'Paxel');

  // 4. KONDISI D — ADMIN KLIK '[ ✅ KONFIRMASI PAKET TIBA / SELESAI (AKTIFKAN TAHAP 4) ]' (isDelivered === true)
  const orderConditionD = syncOrderDynamicResiFields({
    ...orderConditionC,
    isDelivered: true,
  });
  const trackD = buildTrackingFromCustomOrder(orderConditionD, t0 + 7200000);
  assert.equal(trackD.orderCondition, 'D_DELIVERED');
  assert.equal(trackD.isDelivered, true);
  assert.equal(
    trackD.statusLabel,
    '✅ PAKET TELAH DITERIMA OLEH PEMBELI — SELESAI'
  );
  assert.equal(trackD.milestones[0].completed, true);
  assert.equal(trackD.milestones[1].completed, true);
  assert.equal(trackD.milestones[2].completed, true);
  assert.equal(trackD.milestones[3].completed, true);

  // Verify OrderTrackingView.tsx contains all 4 condition UI texts & button
  const trackingViewCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'OrderTrackingView.tsx'),
    'utf8'
  );
  assert.ok(trackingViewCode.includes('STATUS: MENUNGGU PEMBAYARAN'));
  assert.ok(
    trackingViewCode.includes(
      '⏳ Silakan Selesaikan Pembayaran & Unggah Bukti Transfer pada Halaman Invoice'
    )
  );
  assert.ok(
    trackingViewCode.includes('[ BUKA HALAMAN INVOICE UNTUK PEMBAYARAN -> ]')
  );
  assert.ok(
    trackingViewCode.includes('STATUS: PEMBAYARAN DITERIMA · SEDANG DIKEMAS')
  );
  assert.ok(
    trackingViewCode.includes(
      '📦 Pembayaran Terverifikasi — Pesanan Sedang Dikemas di Vault &amp; Menunggu Nomor Resi Ekspedisi'
    )
  );
  assert.ok(
    trackingViewCode.includes('✅ PAKET TELAH DITERIMA OLEH PEMBELI — SELESAI')
  );

  removePaymentProofRecord('INV-VRV-4401');
});

test('48. Six Precision Improvements on INVOICE and CEK RESI (COD Tab Hiding, No QRIS, No COD Proof Upload, Real Issuance Timestamp, COD Inspection Protocol, Stage 1 & 4 Wording, and COD Stage 1 -> 3 -> 4 Progression)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    buildInvoiceFromCustomOrder,
    buildTrackingFromCustomOrder,
    computeAutoShippingStage,
    decodeSmartOrderParam,
    encodeSmartOrderParam,
    removeCodAgreedRecord,
    sanitizeInvoiceCreatedAt,
    saveCodAgreedRecord,
    syncOrderDynamicResiFields,
  } = await import('./businessRules.ts');

  const invoiceViewCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'PrivateInvoiceView.tsx'),
    'utf8'
  );
  const trackingViewCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'OrderTrackingView.tsx'),
    'utf8'
  );

  // 1. INVOICE: Tab 1 title has no "& QRIS", COD hides Tab 1 & Tab 3, Expedition hides Tab 2 (COD)
  assert.ok(
    invoiceViewCode.includes('TRANSFER BANK RESMI (INDONESIA)') &&
      !invoiceViewCode.includes('TRANSFER BANK RESMI & QRIS') &&
      !invoiceViewCode.includes('TRANSFER BANK RESMI &amp; QRIS')
  );
  assert.ok(invoiceViewCode.includes('{!isCodOrder && ('));
  assert.ok(
    invoiceViewCode.includes(') : isCodOrder ? (') &&
      invoiceViewCode.includes('data-testid="payment-content-cod"')
  );

  // 2. INVOICE: COD hides Upload Bukti Pembayaran & unlocks WA/Telegram COD confirmation immediately on S&K check; date never displays "Terverifikasi · WIB"
  assert.ok(invoiceViewCode.includes('{isPaymentUnlocked && !isCodOrder && ('));
  assert.ok(
    invoiceViewCode.includes(
      'const isConfirmationUnlocked = isCodOrder\n    ? isPaymentUnlocked\n    : isPaymentUnlocked && hasProof;'
    )
  );
  assert.ok(invoiceViewCode.includes('KONFIRMASI JADWAL COD VIA WHATSAPP'));
  assert.ok(invoiceViewCode.includes('KONFIRMASI VIA TELEGRAM'));

  const fixedMs = Date.UTC(2026, 10, 13, 18, 46, 0); // 14 Nov 2026 · 01.46 WIB
  const sanitized = sanitizeInvoiceCreatedAt('Terverifikasi · WIB', fixedMs);
  assert.ok(!sanitized.includes('Terverifikasi'));
  assert.ok(sanitized.includes('2026'));
  assert.ok(sanitized.includes('WIB'));

  // 3. CEK RESI: No duplicate "Status Integrasi:" line, and COD Inspection Protocol box replaces Video Unboxing box for COD
  assert.ok(!trackingViewCode.includes('Status Integrasi:'));
  assert.ok(
    trackingViewCode.includes(
      '🤝 PROTOKOL INSPEKSI SERAH TERIMA COD: Silakan periksa keutuhan segel kemasan dan fungsi semprotan (sprayer) secara langsung bersama Kurir VIP VORVAN saat serah terima di tempat.'
    )
  );
  assert.ok(trackingViewCode.includes('data-testid="cod-inspection-protocol-box"'));
  assert.ok(trackingViewCode.includes('data-testid="unboxing-warning-box"'));

  // 4 & 5. COD Stage 1 -> Stage 3 -> Stage 4 & Exact Stage 1 / Stage 4 Wording
  removeCodAgreedRecord('INV-VRV-9910');
  const codOrderUnagreed = syncOrderDynamicResiFields({
    invoiceId: 'INV-VRV-9910',
    trackingId: 'INV-VRV-9910',
    createdAt: 'Terverifikasi · WIB',
    createdAtTimestampMs: fixedMs,
    buyerName: 'Bapak Hendra Wijaya',
    buyerCity: 'Denpasar, Bali',
    house: 'Maison Francis Kurkdjian',
    fragranceName: 'Baccarat Rouge 540 Extrait',
    concentration: 'Extrait de Parfum',
    volume: '70ml',
    batchCode: 'VRV-26540B',
    dealPriceIDR: 4850000,
    shippingMethod: 'COD / Tatap Muka',
    isCOD: true,
    codTermsAgreed: false,
    isDelivered: false,
    awbNumber: '',
    shippingStage: 1,
    shippingStageOverride: 'AUTO',
    status: 'PENDING_PAYMENT',
  });

  // Verify invoice createdAt is sanitized
  const builtInv = buildInvoiceFromCustomOrder(codOrderUnagreed);
  assert.ok(!builtInv.createdAt.includes('Terverifikasi'));
  assert.ok(builtInv.createdAt.includes('WIB'));

  // Before S&K is checked on Invoice: COD is at Stage 1 (A_UNPAID)
  assert.equal(computeAutoShippingStage(codOrderUnagreed), 1);
  const trackCod1 = buildTrackingFromCustomOrder(codOrderUnagreed, fixedMs);
  assert.equal(trackCod1.orderCondition, 'A_UNPAID');
  assert.equal(
    trackCod1.statusLabel,
    '⏳ Menunggu Konfirmasi Persetujuan S&K & Jadwal COD pada Halaman Invoice'
  );
  assert.equal(trackCod1.milestones[0].completed, true);
  assert.equal(trackCod1.milestones[1].completed, false);
  assert.equal(trackCod1.milestones[2].completed, false);
  assert.equal(trackCod1.milestones[3].completed, false);

  // Verify Stage 1 detail has NO "tekanan sprayer" and matches exact required wording
  assert.ok(!trackCod1.milestones[0].detail.includes('tekanan sprayer'));
  assert.equal(
    trackCod1.milestones[0].detail,
    'Unit Maison Francis Kurkdjian — Baccarat Rouge 540 Extrait (70ml) telah melewati pemeriksaan integritas kemasan luar, verifikasi kode batch, dan inspeksi kualitas segel Vault berlapis.'
  );

  // Verify Stage 4 detail while isDelivered === false does NOT say "...telah selesai"
  assert.ok(!trackCod1.milestones[3].detail.includes('telah selesai'));
  assert.equal(
    trackCod1.milestones[3].detail,
    'Menunggu proses serah terima flacon parfum dan pengecekan fisik unit bersama Bapak Hendra Wijaya di Denpasar, Bali.'
  );

  // Once buyer checks S&K on Invoice: COD automatically lights up Stage 1, 2, and 3
  saveCodAgreedRecord('INV-VRV-9910', '14 Nov 2026 · 02.00 WIB');
  const codOrderAgreed = syncOrderDynamicResiFields({
    ...codOrderUnagreed,
    codTermsAgreed: true,
    codTermsAgreedAt: '14 Nov 2026 · 02.00 WIB',
  });
  assert.equal(computeAutoShippingStage(codOrderAgreed), 3);
  const trackCod3 = buildTrackingFromCustomOrder(codOrderAgreed, fixedMs + 600000);
  assert.equal(trackCod3.orderCondition, 'C_IN_TRANSIT');
  assert.equal(
    trackCod3.milestones[2].title,
    '3. Dalam Pengantaran Kurir VIP COD menuju Denpasar, Bali'
  );
  assert.ok(
    trackingViewCode.includes(
      '🚚 Dalam Pengantaran Kurir VIP COD menuju ${activeRecord.destination}'
    )
  );
  assert.equal(trackCod3.milestones[0].completed, true);
  assert.equal(trackCod3.milestones[1].completed, true);
  assert.equal(trackCod3.milestones[2].completed, true);
  assert.equal(trackCod3.milestones[3].completed, false);
  assert.equal(
    trackCod3.milestones[3].detail,
    'Menunggu proses serah terima flacon parfum dan pengecekan fisik unit bersama Bapak Hendra Wijaya di Denpasar, Bali.'
  );

  // Verify Smart URL preserves createdAtTimestampMs and codTermsAgreed
  const encodedToken = encodeSmartOrderParam(codOrderUnagreed);
  removeCodAgreedRecord('INV-VRV-9910');
  const decodedUnagreed = decodeSmartOrderParam(encodedToken);
  assert.ok(decodedUnagreed);
  assert.equal(decodedUnagreed!.codTermsAgreed, false);
  assert.ok(!decodedUnagreed!.createdAt.includes('Terverifikasi'));

  // Once Admin clicks '[ ✅ KONFIRMASI PAKET TIBA / SELESAI (AKTIFKAN TAHAP 4) ]' (isDelivered === true):
  const codOrderStage4 = syncOrderDynamicResiFields({
    ...codOrderAgreed,
    isDelivered: true,
    status: 'PAID',
  });
  assert.equal(computeAutoShippingStage(codOrderStage4), 4);
  const trackCod4 = buildTrackingFromCustomOrder(codOrderStage4, fixedMs + 3600000);
  assert.equal(trackCod4.orderCondition, 'D_DELIVERED');
  assert.equal(trackCod4.milestones[0].completed, true);
  assert.equal(trackCod4.milestones[1].completed, true);
  assert.equal(trackCod4.milestones[2].completed, true);
  assert.equal(trackCod4.milestones[3].completed, true);
  assert.ok(
    trackCod4.milestones[3].detail.includes(
      'telah selesai diterima dengan baik oleh Bapak Hendra Wijaya'
    )
  );

  removeCodAgreedRecord('INV-VRV-9910');
});

test('49. Admin Resi Save & Stage 4 Confirm populate all dynamic Resi/timestamp fields, keep ntfy payloads under 4KB, apply Field-Level Smart Merge, and enable 4-second polling & click-refresh in CEK RESI', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { mergeCloudAndLocalOrder, syncOrderDynamicResiFields } = await import(
    './businessRules.ts'
  );
  const { mergeCustomAdminOrders, prepareCloudVaultPacketForTransport } =
    await import('./cloudSync.ts');

  const nowMs = Date.UTC(2026, 10, 14, 7, 30, 0);
  const largeProof = 'data:image/jpeg;base64,' + 'A'.repeat(18000);

  // 1. Local browser (Buyer) has old stale data: PAID with proof, empty resi: ""
  const buyerLocalOrder = syncOrderDynamicResiFields({
    invoiceId: 'INV-VRV-7788',
    trackingId: 'INV-VRV-7788',
    createdAt: '14 Nov 2026 · 14.00 WIB',
    createdAtTimestampMs: nowMs - 3600000,
    buyerName: 'Ibu Clarissa',
    buyerCity: 'Jakarta Selatan',
    house: 'Creed',
    fragranceName: 'Aventus',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    batchCode: 'VRV-26778C',
    dealPriceIDR: 4200000,
    shippingMethod: 'J&T Express',
    isCOD: false,
    isDelivered: false,
    awbNumber: '',
    resi: '',
    trackingNumber: '',
    noResi: '',
    shippingStage: 1,
    shippingStageOverride: 'AUTO',
    status: 'PAID',
    paymentProof: largeProof,
    paymentProofUrl: largeProof,
    paymentProofUploadedAt: '14 Nov 2026 · 14.10 WIB',
    updatedAt: nowMs - 100000,
    updatedAtMs: nowMs - 100000,
  });

  // 2. Cloud snapshot pushed from Admin browser with Resi "JP 12312456" & Stage 4
  const adminCloudOrder = syncOrderDynamicResiFields({
    ...buyerLocalOrder,
    courier: 'J&T Express',
    shippingMethod: 'J&T Express',
    awbNumber: 'JP 12312456',
    resi: 'JP 12312456',
    trackingNumber: 'JP 12312456',
    noResi: 'JP 12312456',
    resiInputAt: nowMs,
    resiUpdatedAt: nowMs,
    updatedAt: nowMs,
    updatedAtMs: nowMs,
    isDelivered: true,
    trackingStage: 4,
    shippingStage: 4,
    shippingStageOverride: 4,
    status: 'PAID',
  });

  // Field-Level Smart Merge: local empty resi MUST NEVER overwrite Cloud resi,
  // and paymentProof + isDelivered + trackingStage + PAID status are all preserved
  const mergedDirect = mergeCloudAndLocalOrder(
    buyerLocalOrder,
    adminCloudOrder
  );
  assert.equal(mergedDirect.resi, 'JP 12312456');
  assert.equal(mergedDirect.trackingNumber, 'JP 12312456');
  assert.equal(mergedDirect.noResi, 'JP 12312456');
  assert.equal(mergedDirect.awbNumber, 'JP 12312456');
  assert.equal(mergedDirect.courier, 'J&T Express');
  assert.equal(mergedDirect.isDelivered, true);
  assert.equal(mergedDirect.trackingStage, 4);
  assert.equal(mergedDirect.status, 'PAID');
  assert.equal(mergedDirect.paymentProof, largeProof);

  // Reverse check: even if buyer uploaded proof with newer updatedAt while Cloud already has Resi,
  // mergeCloudAndLocalOrder keeps Cloud's non-empty Resi AND Buyer's paymentProof
  const buyerWithNewerEmptyResi = {
    ...buyerLocalOrder,
    updatedAt: nowMs + 50000,
    updatedAtMs: nowMs + 50000,
  };
  const mergedList = mergeCustomAdminOrders(
    [buyerWithNewerEmptyResi],
    [adminCloudOrder]
  );
  assert.equal(mergedList.length, 1);
  assert.equal(mergedList[0].resi, 'JP 12312456');
  assert.equal(mergedList[0].trackingNumber, 'JP 12312456');
  assert.equal(mergedList[0].noResi, 'JP 12312456');
  assert.equal(mergedList[0].isDelivered, true);
  assert.equal(mergedList[0].paymentProof, largeProof);

  // 3. Transport compaction keeps ntfy.sh JSON payload < 4KB even when order has 18KB payment proof
  const compactedPacket = prepareCloudVaultPacketForTransport({
    kind: 'VORVAN_ORDER_UPSERT',
    order: adminCloudOrder,
    ts: nowMs,
  });
  const compactedJsonSize = JSON.stringify(compactedPacket).length;
  assert.ok(
    compactedJsonSize < 4096,
    `Expected compacted ntfy packet < 4096 bytes, got ${compactedJsonSize}`
  );
  assert.equal(compactedPacket.kind, 'VORVAN_ORDER_UPSERT');
  if (compactedPacket.kind === 'VORVAN_ORDER_UPSERT') {
    assert.equal(compactedPacket.order.resi, 'JP 12312456');
    assert.equal(compactedPacket.order.isDelivered, true);
    assert.equal(compactedPacket.order.status, 'PAID');
    assert.equal(compactedPacket.order.paymentProof, undefined);
  }

  // 4. Verify App.tsx, cloudSync.ts, and OrderTrackingView.tsx implement required async push, no-store GETs, 4s polling, and non-wiping search state
  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );
  const cloudCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'utils', 'cloudSync.ts'),
    'utf8'
  );
  const trackingCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'OrderTrackingView.tsx'),
    'utf8'
  );

  assert.ok(appCode.includes("kind: 'VORVAN_ORDER_RESI_UPDATE'"));
  assert.ok(appCode.includes('resiUpdatedAt: nowTs'));
  assert.ok(appCode.includes('updatedAt: nowTs'));
  assert.ok(appCode.includes('await Promise.all(['));

  assert.ok(cloudCode.includes("cache: 'no-store'"));
  assert.ok(cloudCode.includes("packet.kind === 'VORVAN_ORDER_RESI_UPDATE'"));
  assert.ok(cloudCode.includes('mergeCloudAndLocalOrder(local, ord)'));

  assert.ok(trackingCode.includes('}, 5000);'));
  assert.ok(trackingCode.includes('const refreshed = await onRefreshFromCloud?.();'));
  assert.ok(trackingCode.includes('}, [initialQuery, smartOrder]);'));
});

test('50. Admin Tab 3 removes simulation samples & dummy emails, Invoice payment tabs switch instantaneously (0ms) with METODE 1 & METODE 2 labels, and saveToCloud/fetchFromCloud sync { invoices, leads, deletedIds } to kvdb.io with 5-second auto-polling', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { INITIAL_CONCIERGE_EMAIL_LEADS } = await import('../data/catalog.ts');
  const {
    VORVAN_KVDB_SHARED_URL,
    fetchFromCloud,
    saveToCloud,
  } = await import('./cloudSync.ts');
  const { clearDeletedInvoiceIdsForTest, syncOrderDynamicResiFields } =
    await import('./businessRules.ts');

  // 1. Dummy leads & Admin Tab 3 simulation samples are completely removed
  assert.equal(INITIAL_CONCIERGE_EMAIL_LEADS.length, 0);

  const catalogCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'data', 'catalog.ts'),
    'utf8'
  );
  assert.ok(!catalogCode.includes('raditya.pradiptha@capital.co.id'));
  assert.ok(!catalogCode.includes('clarissa.tanuwijaya@luxuryestates.id'));

  const modalCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'EmailGatewayModal.tsx'),
    'utf8'
  );
  assert.ok(!modalCode.includes('Sampel Simulasi Auto-Tracking'));
  assert.ok(!modalCode.includes('JNE-INS-88019420019'));
  assert.ok(!modalCode.includes('SCP-0049182731'));
  assert.ok(!modalCode.includes('COD-VRV-004192'));
  assert.ok(modalCode.includes("activeTab === 'database'"));

  // 2. Invoice payment tabs use METODE 1 & METODE 2 labels and 0ms conditional rendering without animate-fade-up/transition-all
  const invoiceViewCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'PrivateInvoiceView.tsx'),
    'utf8'
  );
  assert.ok(
    invoiceViewCode.includes('METODE 1 · TRANSFER BANK RESMI (INDONESIA)')
  );
  assert.ok(
    invoiceViewCode.includes(
      'METODE 2 · INTERNATIONAL PAYMENT (PAYPAL &amp; SWIFT)'
    )
  );
  assert.ok(!invoiceViewCode.includes('TAB 1 · TRANSFER BANK RESMI'));
  assert.ok(!invoiceViewCode.includes('TAB 3 · GLOBAL SETTLEMENT'));
  assert.ok(invoiceViewCode.includes('key="payment-panel-bank"'));
  assert.ok(invoiceViewCode.includes('key="payment-panel-international"'));

  const bankPanelIdx = invoiceViewCode.indexOf('key="payment-panel-bank"');
  const bankPanelSnippet = invoiceViewCode.slice(
    bankPanelIdx,
    bankPanelIdx + 160
  );
  assert.ok(!bankPanelSnippet.includes('animate-fade-up'));

  const intlPanelIdx = invoiceViewCode.indexOf(
    'key="payment-panel-international"'
  );
  const intlPanelSnippet = invoiceViewCode.slice(
    intlPanelIdx,
    intlPanelIdx + 160
  );
  assert.ok(!intlPanelSnippet.includes('animate-fade-up'));

  // 3. KVDB Bucket URL + saveToCloud PUT { invoices, leads, deletedIds } + fetchFromCloud GET cache: 'no-store'
  assert.equal(
    VORVAN_KVDB_SHARED_URL,
    'https://kvdb.io/A9x7VorvanVault2026Official/vorvan_state_v1'
  );

  clearDeletedInvoiceIdsForTest();
  const origFetch = globalThis.fetch;
  let kvBucketState: Record<string, unknown> | null = null;
  const getCacheModes: (RequestCache | undefined)[] = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method || 'GET').toUpperCase();
    if (url === VORVAN_KVDB_SHARED_URL && method === 'PUT') {
      kvBucketState = JSON.parse(String(init?.body || '{}'));
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }
    if (url === VORVAN_KVDB_SHARED_URL && method === 'GET') {
      getCacheModes.push(init?.cache);
      return new Response(JSON.stringify(kvBucketState || {}), { status: 200 });
    }
    return new Response('{}', { status: 200 });
  }) as typeof fetch;

  try {
    const sampleLead = {
      id: 'LEAD-VRV-001',
      email: 'client.real@example.com',
      registeredAt: '14 Nov 2026 · 16.00 WIB',
      triggeredByFragrance: 'Creed — Aventus (100ml)',
      syncedToVorvanMail: true,
    };
    const sampleInvoice = syncOrderDynamicResiFields({
      invoiceId: 'INV-VRV-9090',
      trackingId: 'JP 90908888',
      createdAt: '14 Nov 2026 · 16.05 WIB',
      createdAtTimestampMs: Date.now(),
      buyerName: 'Bpk. Arya',
      buyerCity: 'Bandung',
      house: 'Creed',
      fragranceName: 'Aventus',
      concentration: 'Eau de Parfum',
      volume: '100ml',
      batchCode: 'CR-9090',
      dealPriceIDR: 4500000,
      shippingMethod: 'J&T Express',
      courier: 'J&T Express',
      isCOD: false,
      isDelivered: false,
      awbNumber: 'JP 90908888',
      resi: 'JP 90908888',
      trackingNumber: 'JP 90908888',
      noResi: 'JP 90908888',
      shippingStage: 3,
      trackingStage: 3,
      shippingStageOverride: 'AUTO',
      status: 'PAID',
    });

    const savedOk = await saveToCloud([sampleLead], [sampleInvoice], [
      'INV-VRV-OLD-DELETED',
    ]);
    assert.equal(savedOk, true);
    assert.ok(kvBucketState);
    const writtenBucket = kvBucketState as {
      invoices: { invoiceId: string; resi: string }[];
      leads: { email: string }[];
      deletedIds: string[];
    };
    assert.equal(writtenBucket.invoices.length, 1);
    assert.equal(writtenBucket.invoices[0].invoiceId, 'INV-VRV-9090');
    assert.equal(writtenBucket.invoices[0].resi, 'JP 90908888');
    assert.equal(writtenBucket.leads.length, 1);
    assert.equal(writtenBucket.leads[0].email, 'client.real@example.com');
    assert.ok(writtenBucket.deletedIds.includes('INV-VRV-OLD-DELETED'));

    const pulled = await fetchFromCloud();
    assert.ok(pulled);
    assert.equal(pulled!.orders.length, 1);
    assert.equal(pulled!.orders[0].resi, 'JP 90908888');
    assert.equal(pulled!.leads.length, 1);
    assert.equal(pulled!.leads[0].email, 'client.real@example.com');
    assert.ok(pulled!.deletedInvoiceIds.has('INV-VRV-OLD-DELETED'));
    assert.ok(getCacheModes.every((m) => m === 'no-store'));

    // 4. Verify 5-second auto-sync interval exists in App.tsx & OrderTrackingView.tsx
    const appCode = fs.readFileSync(
      path.join(process.cwd(), 'src', 'App.tsx'),
      'utf8'
    );
    assert.ok(appCode.includes("if (!adminLogModalOpen && route.view !== 'invoice') return;"));
    assert.ok(appCode.includes('}, 5000);'));
  } finally {
    globalThis.fetch = origFetch;
    clearDeletedInvoiceIdsForTest();
  }
});

test('51. Invoice and CEK RESI search input states stay isolated from 5-second Cloud polling, use deep-equality checks in syncFromCloudVault, and never clear typed text outside explicit Clear buttons', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );
  const invoiceViewCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'PrivateInvoiceView.tsx'),
    'utf8'
  );
  const trackingViewCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'OrderTrackingView.tsx'),
    'utf8'
  );

  // 1. App.tsx syncFromCloudVault skips state updates if Cloud data matches local state
  assert.ok(appCode.includes('if (JSON.stringify(prev) === JSON.stringify(merged)) {'));
  assert.ok(
    appCode.includes('if (JSON.stringify(prevRoute.smartOrder) === JSON.stringify(match)) {')
  );

  // 2. PrivateInvoiceView.tsx guards customIdInput with prevInvoiceRouteCodeRef and only clears on explicit Clear click
  assert.ok(invoiceViewCode.includes('prevInvoiceRouteCodeRef'));
  assert.ok(invoiceViewCode.includes('data-testid="invoice-clear-input-btn"'));
  const invoiceEffectSection = invoiceViewCode.slice(
    invoiceViewCode.indexOf('prevInvoiceRouteCodeRef = useRef'),
    invoiceViewCode.indexOf('const matchedInvoice: PrivateInvoice | null =')
  );
  assert.ok(!invoiceEffectSection.includes("setCustomIdInput('')"));
  assert.ok(invoiceEffectSection.includes('if (routeCodeChanged) {'));

  // 3. OrderTrackingView.tsx guards searchInput with prevTrackingRouteKeyRef and only clears on explicit Clear click
  assert.ok(trackingViewCode.includes('prevTrackingRouteKeyRef'));
  assert.ok(trackingViewCode.includes('data-testid="tracking-clear-input-btn"'));
  assert.ok(trackingViewCode.includes('lastAttemptedQuery'));
  const trackingEffectSection = trackingViewCode.slice(
    trackingViewCode.indexOf('prevTrackingRouteKeyRef = useRef'),
    trackingViewCode.indexOf('const activeRecord: TrackingRecord | null =')
  );
  assert.ok(!trackingEffectSection.includes("setSearchInput('')"));
  assert.ok(trackingEffectSection.includes('if (routeKeyChanged) {'));
});

test('52. Downloadable Official A4 PDF Invoice builds accurate luxury European boutique letterhead, status stamp, client & logistics metadata, valuation ledger, digital vault seal, and renders download buttons in Invoice (top & bottom) and Admin Tab 2', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { syncOrderDynamicResiFields } = await import('./businessRules.ts');
  const { buildOfficialPdfInvoiceData, getOfficialInvoicePdfFilename } =
    await import('./officialInvoicePdf.ts');

  assert.equal(
    getOfficialInvoicePdfFilename('inv-vrv-8899'),
    'VORVAN-Official-Invoice-INV-VRV-8899.pdf'
  );

  // 1. Unpaid order -> PROFORMA INVOICE (MENUNGGU PEMBAYARAN) & pending Resi
  const unpaidOrder = syncOrderDynamicResiFields({
    invoiceId: 'INV-VRV-8899',
    trackingId: 'INV-VRV-8899',
    createdAt: '14 Nov 2026 · 14.30 WIB',
    createdAtTimestampMs: Date.now(),
    buyerName: 'Bpk. Adrian Kusuma',
    buyerPhone: '628119998887',
    buyerEmail: 'adrian.kusuma@example.com',
    buyerCity: 'Jl. Senopati Raya No. 88, Kebayoran Baru, Jakarta Selatan',
    house: 'Creed',
    fragranceName: 'Aventus',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    quantity: 1,
    batchCode: 'CR-AV100',
    retailPriceIDR: 6500000,
    discountPct: 26,
    dealPriceIDR: 4810000,
    extraDiscountIDR: 100000,
    shippingCostIDR: 0,
    shippingLabel: 'Complimentary VIP Armored Courier (Rp 0)',
    shippingMethod: 'JNE',
    courier: 'JNE',
    isCOD: false,
    isDelivered: false,
    awbNumber: '',
    status: 'PENDING_PAYMENT',
  });

  const unpaidPdf = buildOfficialPdfInvoiceData(unpaidOrder);
  assert.equal(unpaidPdf.filename, 'VORVAN-Official-Invoice-INV-VRV-8899.pdf');
  assert.equal(unpaidPdf.isPaid, false);
  assert.equal(
    unpaidPdf.statusStampLabel,
    'PROFORMA INVOICE (MENUNGGU PEMBAYARAN)'
  );
  assert.equal(unpaidPdf.buyerName, 'Bpk. Adrian Kusuma');
  assert.equal(unpaidPdf.buyerPhone, '628119998887');
  assert.equal(unpaidPdf.buyerEmail, 'adrian.kusuma@example.com');
  assert.ok(unpaidPdf.buyerAddress.includes('Senopati'));
  assert.ok(unpaidPdf.resiDisplay.includes('Menunggu Input'));
  assert.equal(unpaidPdf.retailTotalIDR, 6500000);
  assert.equal(unpaidPdf.itemsSubtotalIDR, 4810000);
  assert.equal(unpaidPdf.extraDiscountIDR, 100000);
  assert.equal(unpaidPdf.grandTotalIDR, 4710000);
  assert.ok(unpaidPdf.items[0].description.includes('Creed — Aventus (100ml)'));

  // 2. Paid order with AWB + electronic agreement timestamp -> OFFICIAL PAID RECEIPT (LUNAS)
  const paidOrder = syncOrderDynamicResiFields({
    ...unpaidOrder,
    shippingMethod: 'J&T Express',
    courier: 'J&T Express',
    awbNumber: 'JP 55667788',
    resi: 'JP 55667788',
    status: 'PAID',
    paymentProof: 'data:image/jpeg;base64,PROOF_OK',
  });
  const paidPdf = buildOfficialPdfInvoiceData(paidOrder, {
    conciergeEmail: 'vorvanlifestyle@gmail.com',
    hasProofUploaded: true,
    agreedTimestamp: '14 Nov 2026 · 14.35 WIB',
  });
  assert.equal(paidPdf.isPaid, true);
  assert.equal(paidPdf.statusStampLabel, 'OFFICIAL PAID RECEIPT (LUNAS)');
  assert.equal(paidPdf.resiDisplay, 'JP 55667788');
  assert.equal(paidPdf.electronicAgreementTimestamp, '14 Nov 2026 · 14.35 WIB');

  // 3. Verify buttons & luxury A4 preview components exist across PrivateInvoiceView, EmailGatewayModal, OfficialPdfInvoiceModal, and officialInvoicePdf
  const invoiceViewCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'PrivateInvoiceView.tsx'),
    'utf8'
  );
  const modalCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'EmailGatewayModal.tsx'),
    'utf8'
  );
  const pdfModalCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'OfficialPdfInvoiceModal.tsx'),
    'utf8'
  );
  const pdfUtilCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'utils', 'officialInvoicePdf.ts'),
    'utf8'
  );

  const { PDF_RENDER_CONFIG } = await import('./officialInvoicePdf.ts');

  assert.ok(invoiceViewCode.includes('data-testid="download-official-pdf-top-btn"'));
  assert.ok(invoiceViewCode.includes('data-testid="download-official-pdf-bottom-btn"'));
  assert.ok(invoiceViewCode.includes('disabled={!isPdfDownloadUnlocked}'));
  assert.ok(
    invoiceViewCode.includes(
      '🔒 UNDUH DOKUMEN INVOICE RESMI PDF (TERBUKA SETELAH PEMBAYARAN)'
    )
  );
  assert.ok(invoiceViewCode.includes('📥 UNDUH DOKUMEN INVOICE RESMI (PDF)'));
  assert.ok(modalCode.includes('admin-download-pdf-btn-'));
  assert.ok(modalCode.includes('📥 UNDUH DOKUMEN INVOICE RESMI (PDF)'));

  // Official circular logo asset & matched black rim
  assert.ok(pdfModalCode.includes('VORVAN_OFFICIAL_CIRCLE_LOGO_ASSET'));
  assert.ok(pdfModalCode.includes('bg-[#000000]'));
  assert.ok(pdfUtilCode.includes('VORVAN_OFFICIAL_CIRCLE_LOGO_ASSET'));

  // Symmetric 130x130 Concentric Vault Seal
  assert.ok(pdfModalCode.includes('w-[130px] h-[130px]'));
  assert.ok(pdfModalCode.includes("padding: '18px'"));
  assert.ok(pdfModalCode.includes('★ VORVAN OFFICIAL VAULT ★'));
  assert.ok(pdfModalCode.includes('VERIFIED'));
  assert.ok(pdfModalCode.includes('CURATION DOCUMENT'));
  assert.ok(pdfModalCode.includes('VORVANOFFICIAL.COM'));
  assert.ok(pdfUtilCode.includes('★ VORVAN OFFICIAL VAULT ★'));
  assert.ok(pdfUtilCode.includes('CURATION DOCUMENT'));
  assert.ok(pdfUtilCode.includes('VORVANOFFICIAL.COM'));

  // Ultra-HD scale: 4 lossless PNG config
  assert.equal(PDF_RENDER_CONFIG.scale, 4);
  assert.equal(PDF_RENDER_CONFIG.useCORS, true);
  assert.equal(PDF_RENDER_CONFIG.imageSmoothingQuality, 'high');
  assert.equal(PDF_RENDER_CONFIG.format, 'PNG');
  assert.equal(PDF_RENDER_CONFIG.quality, 1.0);

  // Refined legal heading (no OTENTISITAS)
  assert.ok(
    pdfModalCode.includes(
      'CATATAN LEGAL, STANDAR KURASI &amp; GARANSI LAYANAN VORVAN'
    )
  );
  assert.ok(!pdfModalCode.includes('OTENTISITAS KURASI'));
  assert.ok(
    pdfUtilCode.includes(
      'CATATAN LEGAL, STANDAR KURASI & GARANSI LAYANAN VORVAN'
    )
  );
  assert.ok(!pdfUtilCode.includes('OTENTISITAS KURASI'));

  assert.ok(pdfUtilCode.includes('Direct International Curation'));
  assert.ok(pdfUtilCode.includes('Garansi Unboxing 360° Tanpa Jeda'));
  assert.ok(pdfUtilCode.includes('Final Sale'));
  assert.ok(pdfUtilCode.includes('new jsPDF'));
});

test('53. Catalog expansion (Chanel Chance Eau Tendre EDP, YSL MYSLF Le Parfum, Armani Profondo & Profumo 100ml/125ml), dynamic per-volume ml pricing everywhere, and Extended Archive footer banner in 19 Houses / APEX / URBAN', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    resolveVorvanSkuPricing,
    buildWhatsAppInquiryUrl,
    buildTelegramInquiryUrl,
  } = await import('./businessRules.ts');
  const { VORVAN_81_CATALOG } = await import('../data/catalog.ts');
  const { CONCIERGE_81_GUIDE } = await import('../data/conciergeGuide81.ts');

  // 1. Total SKUs expanded to 83 without removing existing variants
  assert.equal(FRAGRANCE_CATALOG.length, 83);
  assert.equal(VORVAN_81_CATALOG.length, 83);
  assert.equal(CONCIERGE_81_GUIDE.length, 83);

  // Chanel Chance Eau Tendre EDT (#49) preserved alongside new EDP (#82)
  const tendreEdt = FRAGRANCE_CATALOG.find(
    (f) => f.id === 'chanel-chance-eau-tendre'
  );
  const tendreEdp = FRAGRANCE_CATALOG.find(
    (f) => f.id === 'chanel-chance-eau-tendre-edp'
  );
  assert.ok(tendreEdt);
  assert.ok(tendreEdp);
  assert.equal(tendreEdt.concentration, 'Eau de Toilette');
  assert.equal(tendreEdt.batchCode, 'VRV-049');
  assert.equal(tendreEdp.concentration, 'Eau de Parfum');
  assert.equal(tendreEdp.gender, 'FEMME');
  assert.deepEqual(tendreEdp.volumes, ['50ml', '100ml']);
  assert.equal(tendreEdp.batchCode, 'VRV-082');

  const edp50 = resolveVorvanSkuPricing('chanel-chance-eau-tendre-edp', undefined, '50ml');
  const edp100 = resolveVorvanSkuPricing('chanel-chance-eau-tendre-edp', undefined, '100ml');
  assert.ok(edp50 && edp100);
  assert.equal(edp50.retail, 2550000);
  assert.equal(edp50.disc, 24);
  assert.equal(edp50.price, 1940000);
  assert.equal(edp100.retail, 3400000);
  assert.equal(edp100.disc, 25);
  assert.equal(edp100.price, 2550000);

  // YSL MYSLF EDP (#28) preserved alongside new MYSLF Le Parfum (#83)
  const myslfEdp = FRAGRANCE_CATALOG.find((f) => f.id === 'ysl-myslf-edp');
  const myslfLeParfum = FRAGRANCE_CATALOG.find(
    (f) => f.id === 'ysl-myslf-le-parfum'
  );
  assert.ok(myslfEdp && myslfLeParfum);
  assert.equal(myslfEdp.batchCode, 'VRV-028');
  assert.equal(myslfLeParfum.concentration, 'Le Parfum');
  assert.equal(myslfLeParfum.gender, 'GENTLEMAN');
  assert.deepEqual(myslfLeParfum.volumes, ['100ml']);
  assert.equal(myslfLeParfum.image, '/assets/ysl_myslf_le_parfum.jpg');
  assert.equal(myslfLeParfum.batchCode, 'VRV-083');
  const myslfLeParfumPricing = resolveVorvanSkuPricing('ysl-myslf-le-parfum', undefined, '100ml');
  assert.ok(myslfLeParfumPricing);
  assert.equal(myslfLeParfumPricing.retail, 3100000);
  assert.equal(myslfLeParfumPricing.disc, 25);
  assert.equal(myslfLeParfumPricing.price, 2325000);

  assert.ok(myslfLeParfum.pyramid.top.includes('Black Pepper'));
  assert.ok(myslfLeParfum.pyramid.base.includes('Bourbon Vanilla'));

  const myslfGuide83 = CONCIERGE_81_GUIDE.find((g) => g.no === 83);
  assert.ok(myslfGuide83);
  assert.ok(myslfGuide83.simpleNotes.includes('Lada Hitam'));
  assert.ok(myslfGuide83.simpleNotes.includes('Bourbon Vanilla'));

  // Armani Acqua di Gio Profondo (#51) & Profumo (#52) both offer 100ml & 125ml
  const profondo = FRAGRANCE_CATALOG.find(
    (f) => f.id === 'armani-acqua-di-gio-profondo'
  );
  const profumo = FRAGRANCE_CATALOG.find(
    (f) => f.id === 'armani-acqua-di-gio-profumo'
  );
  assert.ok(profondo && profumo);
  assert.deepEqual(profondo.volumes, ['100ml', '125ml']);
  assert.deepEqual(profumo.volumes, ['100ml', '125ml']);
  const profondo100 = resolveVorvanSkuPricing('armani-acqua-di-gio-profondo', undefined, '100ml');
  const profondo125 = resolveVorvanSkuPricing('armani-acqua-di-gio-profondo', undefined, '125ml');
  assert.ok(profondo100 && profondo125);
  assert.notEqual(profondo100.retail, profondo125.retail);
  assert.notEqual(profondo100.price, profondo125.price);

  const profumo100 = resolveVorvanSkuPricing('armani-acqua-di-gio-profumo', undefined, '100ml');
  const profumo125 = resolveVorvanSkuPricing('armani-acqua-di-gio-profumo', undefined, '125ml');
  assert.ok(profumo100 && profumo125);
  assert.notEqual(profumo100.retail, profumo125.retail);
  assert.notEqual(profumo100.price, profumo125.price);

  // 2. Dynamic per-volume ml pricing across major multi-volume SKUs & WA/TG inquiry messages
  const br540_70 = resolveVorvanSkuPricing('mfk-br540-edp', undefined, '70ml');
  const br540_200 = resolveVorvanSkuPricing('mfk-br540-edp', undefined, '200ml');
  assert.ok(br540_70 && br540_200);
  assert.ok(br540_200.retail > br540_70.retail);
  assert.ok(br540_200.price > br540_70.price);

  const libre30 = resolveVorvanSkuPricing('ysl-libre-edp', undefined, '30ml');
  const libre50 = resolveVorvanSkuPricing('ysl-libre-edp', undefined, '50ml');
  const libre90 = resolveVorvanSkuPricing('ysl-libre-edp', undefined, '90ml');
  assert.ok(libre30 && libre50 && libre90);
  assert.ok(libre30.retail < libre50.retail && libre50.retail < libre90.retail);

  const wa50 = decodeURIComponent(
    buildWhatsAppInquiryUrl(tendreEdp, '50ml', '6281911675029')
  );
  const wa100 = decodeURIComponent(
    buildWhatsAppInquiryUrl(tendreEdp, '100ml', '6281911675029')
  );
  assert.ok(wa50.includes('• Ukuran: 50ml'));
  assert.ok(wa50.includes('Ritel Butik (50ml): Rp 2.550.000'));
  assert.ok(wa100.includes('• Ukuran: 100ml'));
  assert.ok(wa100.includes('Ritel Butik (100ml): Rp 3.400.000'));

  const tg100 = decodeURIComponent(
    buildTelegramInquiryUrl(tendreEdp, '100ml', 'vorvanofficial')
  );
  assert.ok(tg100.includes('• Ukuran: 100ml'));
  assert.ok(tg100.includes('Ritel Butik (100ml): Rp 3.400.000'));

  // 3. UI & Admin integration checks (FragranceCard, DossierModal, ExtendedArchiveBanner, EmailGatewayModal)
  const cardCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'FragranceCard.tsx'),
    'utf8'
  );
  const dossierCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'FragranceDossierModal.tsx'),
    'utf8'
  );
  const explorerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'BrandHierarchyExplorer.tsx'),
    'utf8'
  );
  const appCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'App.tsx'),
    'utf8'
  );
  const adminCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'EmailGatewayModal.tsx'),
    'utf8'
  );

  assert.ok(
    cardCode.includes('resolveVorvanSkuPricing(fragrance.id, undefined, selectedVolume)')
  );
  assert.ok(
    dossierCode.includes('resolveVorvanSkuPricing(fragrance.id, undefined, selectedVolume)')
  );
  assert.ok(explorerCode.includes('testIdPrefix="houses-extended-archive-banner"'));
  assert.ok(appCode.includes('testIdPrefix="apex-extended-archive-banner"'));
  assert.ok(appCode.includes('testIdPrefix="urban-extended-archive-banner"'));
  assert.ok(adminCode.includes('handleChangeVolumeInAdminTab1'));
  assert.ok(adminCode.includes('admin-volume-pill-'));
});

test('54. 19 Houses removes duplicate 19-brand vertical grid, unifies Search + Horizontal 19-Brand Ribbon (with origin city) in single sticky bar, defaults to Louis Vuitton, and applies smooth Auto-Center Glide & Editorial Fade', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const explorerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'BrandHierarchyExplorer.tsx'),
    'utf8'
  );
  const cssCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'index.css'),
    'utf8'
  );

  // 1. Duplicate 2-column vertical 19-brand grid & back-to-grid button removed
  assert.ok(!explorerCode.includes('data-testid="houses-brand-grid"'));
  assert.ok(!explorerCode.includes('data-testid="vorvan-back-grid-btn"'));
  assert.ok(!explorerCode.includes('brandGridRef'));
  assert.ok(!explorerCode.includes('smoothScrollToBrandGrid'));
  assert.ok(!cssCode.includes('.vorvan-back-grid-btn'));

  // 2. Single Horizontal Ribbon with Brand ShortName + Origin City and default 'louis-vuitton' + null gender
  assert.ok(explorerCode.includes("useState<BrandHouseId>('louis-vuitton')"));
  assert.ok(explorerCode.includes('>(null);'));
  assert.ok(explorerCode.includes('vorvan-ribbon-chip-name'));
  assert.ok(explorerCode.includes('{brand.shortName}'));
  assert.ok(explorerCode.includes('vorvan-ribbon-chip-origin'));
  assert.ok(explorerCode.includes('{brand.origin}'));

  // 3. Search input + Horizontal 19-Brand Ribbon + Gender Filter Ribbon live inside ONE sticky container (.vorvan-quick-brand-bar)
  const stickyStart = explorerCode.indexOf('data-testid="vorvan-quick-brand-bar"');
  const searchInputIdx = explorerCode.indexOf('data-testid="houses-search-input"');
  const ribbonTrackIdx = explorerCode.indexOf('data-testid="vorvan-quick-brand-track"');
  const genderRibbonIdx = explorerCode.indexOf('data-testid="houses-sticky-gender-ribbon"');
  const hintIdx = explorerCode.indexOf('data-testid="awaiting-gender-selection-hint"');
  assert.ok(stickyStart !== -1);
  assert.ok(searchInputIdx > stickyStart);
  assert.ok(ribbonTrackIdx > searchInputIdx);
  assert.ok(genderRibbonIdx > ribbonTrackIdx);
  assert.ok(hintIdx > genderRibbonIdx);

  // Sticky CSS styling
  assert.ok(cssCode.includes('position: sticky;'));
  assert.ok(cssCode.includes('top: 56px;'));
  assert.ok(cssCode.includes('top: 64px;'));
  assert.ok(cssCode.includes('z-index: 40;'));
  assert.ok(cssCode.includes('background: rgba(5, 5, 5, 0.96);'));
  assert.ok(cssCode.includes('backdrop-filter: blur(12px);'));
  assert.ok(cssCode.includes('border-bottom: 1px solid rgba(212, 175, 55, 0.25);'));

  // 4. Pure Horizontal Auto-Center Glide (no scrollIntoView) & Editorial Fade
  assert.ok(!explorerCode.includes('scrollIntoView'));
  assert.ok(explorerCode.includes('buttonLeft - barWidth / 2 + buttonWidth / 2'));
  assert.ok(cssCode.includes('transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);'));
  assert.ok(cssCode.includes('@keyframes vorvan-editorial-fade'));
  assert.ok(cssCode.includes('transform: translate3d(0, 8px, 0);'));
  assert.ok(cssCode.includes('animation: vorvan-editorial-fade 0.3s ease-out forwards;'));
  assert.ok(explorerCode.includes('animate-editorial-fade'));
});

test('55. 19 Houses positions brand card 16px below sticky bar without scrollIntoView, adds min-h-[65vh] wrapper, Chance Eau Tendre EDP uses clean 8069 image, ExtendedArchiveBanner removes extra input & emojis, and Global Multi-Token Search ranks Name/Concentration matches first', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { searchCatalogFragrances81 } = await import('./businessRules.ts');

  const explorerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'BrandHierarchyExplorer.tsx'),
    'utf8'
  );
  const bannerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'ExtendedArchiveBanner.tsx'),
    'utf8'
  );

  // 1. Horizontal brand click uses pure horizontal bar.scrollTo (zero vertical scrollIntoView bug) + precision targetY 16px below sticky bar + min-h-[65vh]
  assert.ok(!explorerCode.includes('scrollIntoView'));
  assert.ok(explorerCode.includes('const stickyHeaderTotalHeight = mainHeaderHeight + stickyBarHeight;'));
  assert.ok(explorerCode.includes('stickyHeaderTotalHeight -'));
  assert.ok(explorerCode.includes('window.scrollTo({ top: Math.max(0, targetY), behavior: \'smooth\' });'));
  assert.ok(explorerCode.includes('min-h-[65vh]'));
  assert.ok(explorerCode.includes('scroll-mt-[210px] sm:scroll-mt-[230px]'));

  // 2. Chanel Chance Eau Tendre EDP uses clean 8069 flacon image
  const chanceEdp = FRAGRANCE_CATALOG.find(
    (f) => f.id === 'chanel-chance-eau-tendre-edp'
  );
  assert.ok(chanceEdp);
  assert.equal(
    chanceEdp.image,
    'https://fimgs.net/mdimg/perfume-thumbs/dark-375x500.8069.jpg'
  );

  const { TRANSLATIONS } = await import('../i18n/translations.ts');
  // 3. ExtendedArchiveBanner removes second search input & double emojis (💬 and ✈️)
  assert.ok(!bannerCode.includes('<input'));
  assert.ok(!bannerCode.includes('💬'));
  assert.ok(!bannerCode.includes('✈️'));
  assert.equal(
    TRANSLATIONS.ID.extendedArchive.ctaWhatsapp,
    'TANYAKAN VIA WHATSAPP CONCIERGE'
  );
  assert.equal(
    TRANSLATIONS.ID.extendedArchive.ctaTelegram,
    'TANYAKAN VIA TELEGRAM VIP'
  );
  assert.ok(bannerCode.includes('{t.ctaWhatsapp}'));
  assert.ok(bannerCode.includes('{t.ctaTelegram}'));

  // 4. Global multi-token ranked search across all 83 SKUs (front/middle/back & concentration)
  const leParfResults = searchCatalogFragrances81('le parf');
  assert.ok(leParfResults.length > 0);
  assert.equal(leParfResults[0].id, 'ysl-myslf-le-parfum');

  const yslMyslfLe = searchCatalogFragrances81('ysl myslf le parfum');
  assert.ok(yslMyslfLe.length >= 1);
  assert.equal(yslMyslfLe[0].id, 'ysl-myslf-le-parfum');

  const yvesMyslf = searchCatalogFragrances81('yves saint laurent myslf');
  assert.ok(yvesMyslf.some((f) => f.id === 'ysl-myslf-edp'));
  assert.ok(yvesMyslf.some((f) => f.id === 'ysl-myslf-le-parfum'));

  const chanceEdpSearch = searchCatalogFragrances81('chance edp');
  assert.ok(chanceEdpSearch.length > 0);
  assert.equal(chanceEdpSearch[0].id, 'chanel-chance-eau-tendre-edp');

  const br540Search = searchCatalogFragrances81('br540 extrait');
  assert.ok(br540Search.some((f) => f.id === 'mfk-br540-extrait'));

  const profumoSearch = searchCatalogFragrances81('gio profumo');
  assert.equal(profumoSearch[0].id, 'armani-acqua-di-gio-profumo');
});

test('56. 19 HOUSES Model 3 unified 3-row sticky header & concise prompt without bulky brand showcase card', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const explorerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'BrandHierarchyExplorer.tsx'),
    'utf-8'
  );
  const cssCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'index.css'),
    'utf-8'
  );

  // Bulky brand showcase card and large 2x2 grid must be removed
  assert.ok(!explorerCode.includes('data-testid="active-brand-showcase-card"'));
  assert.ok(!explorerCode.includes('signaturePhilosophy'));

  // Unified sticky header contains all 3 slim rows in exact order
  const stickyStart = explorerCode.indexOf('data-testid="vorvan-quick-brand-bar"');
  const searchPos = explorerCode.indexOf('data-testid="houses-search-input"', stickyStart);
  const ribbonPos = explorerCode.indexOf('data-testid="vorvan-quick-brand-track"', stickyStart);
  const genderRibbonPos = explorerCode.indexOf('data-testid="houses-sticky-gender-ribbon"', stickyStart);
  assert.ok(stickyStart > -1);
  assert.ok(searchPos > stickyStart);
  assert.ok(ribbonPos > searchPos);
  assert.ok(genderRibbonPos > ribbonPos);

  // Search bar 38px & Model 3 gender ribbon has 4 buttons with NO square brackets
  assert.ok(explorerCode.includes('h-[38px]'));
  assert.ok(explorerCode.includes('SEMUA'));
  assert.ok(!explorerCode.includes('[ {t.allCollectionLabel} ]'));
  assert.ok(!explorerCode.includes('[ {g.label} ]'));

  // CSS enforces Model 3 4-column slim 34px strip + active gold border-bottom + sticky backdrop
  assert.ok(cssCode.includes('background: rgba(5, 5, 5, 0.96);'));
  assert.ok(cssCode.includes('border-bottom: 1px solid rgba(212, 175, 55, 0.25);'));
  assert.ok(cssCode.includes('grid-template-columns: repeat(4, minmax(0, 1fr));'));
  assert.ok(cssCode.includes('height: 34px;'));
  assert.ok(cssCode.includes('font-size: 10px;'));
  assert.ok(cssCode.includes('font-size: 11px;'));
  assert.ok(cssCode.includes('letter-spacing: 0.12em;'));
  assert.ok(cssCode.includes('border-bottom: 2px solid #d4af37;'));

  // Concise prompt shows selected brand & origin when waiting for gender selection
  assert.ok(explorerCode.includes('data-testid="awaiting-gender-selection-hint"'));
  assert.ok(explorerCode.includes('({activeBrand.origin})'));

  // Selecting gender clears search if needed, sets selectedGender, and scrolls to catalog top
  assert.ok(explorerCode.includes('const handleSelectGender = (gender: GenderCategory | \'ALL\') => {'));
  assert.ok(explorerCode.includes('setSelectedGender(gender);'));
  assert.ok(explorerCode.includes('scrollToCatalogContent();'));
});

test('57. Global Extended Archive update replaces all 693 references with 668 extended collections across 63 brands (+342 & +326), symmetric 2-col card, EN dictionary, WA message, and SEO metadata', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { TRANSLATIONS } = await import('../i18n/translations.ts');

  const filesToVerifyNo693 = [
    path.join(process.cwd(), 'src', 'components', 'ExtendedArchiveBanner.tsx'),
    path.join(process.cwd(), 'src', 'components', 'BrandHierarchyExplorer.tsx'),
    path.join(process.cwd(), 'src', 'App.tsx'),
    path.join(process.cwd(), 'src', 'utils', 'businessRules.ts'),
    path.join(process.cwd(), 'src', 'i18n', 'translations.ts'),
    path.join(process.cwd(), 'index.html'),
    path.join(process.cwd(), 'public', 'llms.txt'),
  ];

  for (const fp of filesToVerifyNo693) {
    const content = fs.readFileSync(fp, 'utf-8');
    assert.equal(content.includes('693'), false, `Unexpected 693 found in ${fp}`);
  }

  const bannerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'ExtendedArchiveBanner.tsx'),
    'utf-8'
  );
  const explorerCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'BrandHierarchyExplorer.tsx'),
    'utf-8'
  );
  const htmlCode = fs.readFileSync(
    path.join(process.cwd(), 'index.html'),
    'utf-8'
  );
  const llmsCode = fs.readFileSync(
    path.join(process.cwd(), 'public', 'llms.txt'),
    'utf-8'
  );

  // Symmetric 2-column centered layout on ExtendedArchiveBanner & empty gender card
  assert.ok(bannerCode.includes('grid-cols-1 sm:grid-cols-2 gap-3'));
  assert.ok(bannerCode.includes('h-full flex flex-col justify-center items-center text-center'));
  assert.ok(bannerCode.includes('text-center flex flex-col items-center justify-center'));

  // ID & EN translations exact breakdown
  assert.equal(TRANSLATIONS.ID.extendedArchive.box1Tag, '+342 SKU TAMBAHAN');
  assert.equal(TRANSLATIONS.ID.extendedArchive.box1Title, '19 Merk Etalase Web');
  assert.equal(TRANSLATIONS.ID.extendedArchive.box2Tag, '+326 SKU BARU');
  assert.equal(TRANSLATIONS.ID.extendedArchive.box2Title, '44 Merk Internasional Baru');
  assert.equal(342 + 326, 668);
  assert.equal(19 + 44, 63);

  assert.equal(
    TRANSLATIONS.EN.extendedArchive.showroomTitle,
    '83 Main Curations & 668 Extended World Collections'
  );
  assert.equal(
    TRANSLATIONS.EN.extendedArchive.highlightText,
    '668 Extended Collections (63 International Brands)'
  );
  assert.equal(TRANSLATIONS.EN.extendedArchive.box1Tag, '+342 ADDITIONAL SKUs');
  assert.equal(TRANSLATIONS.EN.extendedArchive.box2Tag, '+326 NEW SKUs');

  // Empty gender WA message & card in 19 HOUSES
  assert.ok(explorerCode.includes('668 Tipe Parfum Tambahan · Total 63 Merk'));
  assert.ok(explorerCode.includes('+342 SKU dari 19 Merk Web & +326 SKU dari 44 Merk Baru'));

  // SEO metadata in index.html & llms.txt
  assert.ok(htmlCode.includes('83 Kurasi Utama'));
  assert.ok(htmlCode.includes('668 Koleksi Tambahan'));
  assert.ok(htmlCode.includes('Total 63 Merk'));
  assert.ok(htmlCode.includes('+342 SKU'));
  assert.ok(htmlCode.includes('+326 SKU'));
  assert.ok(llmsCode.includes('83 Main Curated Fragrance SKUs'));
  assert.ok(llmsCode.includes('668 Extended Collections'));
});

test('58. Full 5-language localization (ID, EN, FR, AR, ZH), live FX currency conversion (USD, EUR, AED, CNY), dual-currency Invoice/PDF formatting, and Black-Gold header language popover', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    formatCurrency,
    formatIdrEquivalent,
    buildWhatsAppInquiryUrl,
    buildTelegramInquiryUrl,
    buildVerifiedLegalWhatsAppMessage,
    syncOrderDynamicResiFields,
  } = await import('./businessRules');
  const {
    DEFAULT_FX_RATES,
    normalizeFxRates,
    formatLiveFxRateDisplay,
  } = await import('./fxRates');
  const { buildOfficialPdfInvoiceData } = await import('./officialInvoicePdf');
  const { SUPPORTED_LOCALES, TRANSLATIONS } = await import('../i18n/translations');
  const {
    localizeGenderLabel,
    localizeLongevity,
    localizeSeasonality,
    localizeFragranceEditorial,
  } = await import('./fragranceTranslations');
  const { FRAGRANCE_CATALOG } = await import('../data/catalog');

  // 1. Default FX currency formatting across all 5 locales
  assert.equal(formatCurrency(7650000, 'ID', DEFAULT_FX_RATES), 'Rp 7.650.000');
  assert.equal(formatCurrency(7650000, 'EN', DEFAULT_FX_RATES), '$478 USD');
  assert.equal(formatCurrency(7650000, 'FR', DEFAULT_FX_RATES), '€445 EUR');
  assert.equal(formatCurrency(7650000, 'AR', DEFAULT_FX_RATES), 'AED 1,759');
  assert.equal(formatCurrency(7650000, 'ZH', DEFAULT_FX_RATES), '¥3,477 CNY');
  assert.equal(formatIdrEquivalent(7650000), '(≈ Rp 7.650.000 IDR)');

  // 2. Live FX rates override fallback properly
  const customFx = normalizeFxRates({
    USD: 1 / 15000,
    EUR: 1 / 16500,
    AED: 1 / 4100,
    CNY: 1 / 2100,
    updatedAt: 1700000000000,
    source: 'live-primary',
  });
  assert.equal(formatCurrency(3000000, 'EN', customFx), '$200 USD');
  assert.equal(formatLiveFxRateDisplay('EN', customFx), '1 USD = Rp 15.000');
  assert.equal(formatLiveFxRateDisplay('FR', customFx), '1 EUR = Rp 16.500');
  assert.equal(formatLiveFxRateDisplay('AR', customFx), '1 AED = Rp 4.100');
  assert.equal(formatLiveFxRateDisplay('ZH', customFx), '1 CNY = Rp 2.100');

  // 3. All 5 locales present in SUPPORTED_LOCALES and TRANSLATIONS with zero forbidden words
  assert.deepEqual(
    SUPPORTED_LOCALES.map((l) => l.code),
    ['ID', 'EN', 'FR', 'AR', 'ZH']
  );
  const forbiddenRegex = /(keaslian|otentikasi|100%\s*original|100%\s*authentic|hologram|ber-?qr\s*code)/i;
  for (const code of ['ID', 'EN', 'FR', 'AR', 'ZH'] as const) {
    const dict = TRANSLATIONS[code];
    assert.ok(dict.nav.liveExchangeRate.length > 0);
    assert.ok(dict.hero.headline.length > 0);
    assert.ok(dict.invoice.agreedTotalLabel.length > 0);
    assert.ok(dict.tracking.heading.length > 0);
    assert.equal(
      forbiddenRegex.test(JSON.stringify(dict)),
      false,
      `Forbidden phrasing found in locale ${code}`
    );
  }

  // 4. Fragrance editorial, gender, longevity & seasonality localization
  const sampleFrag = FRAGRANCE_CATALOG[0];
  assert.ok(localizeGenderLabel('GENTLEMAN', 'AR').length > 0);
  assert.ok(localizeGenderLabel('FEMME', 'ZH').length > 0);
  assert.ok(localizeLongevity(sampleFrag.longevity, 'EN').length > 0);
  assert.ok(localizeSeasonality(sampleFrag.seasonality, 'FR').length > 0);
  const enEditorial = localizeFragranceEditorial(sampleFrag, 'EN');
  assert.ok(typeof enEditorial === 'string' && enEditorial.length > 0);

  // 5. WhatsApp / Telegram inquiry messages & legal WA message adapt to selected language & FX
  const enWaUrl = decodeURIComponent(
    buildWhatsAppInquiryUrl(sampleFrag, sampleFrag.defaultVolume, undefined, 'vip@vorvan.com', undefined, 'EN', customFx)
  );
  const frTgUrl = decodeURIComponent(
    buildTelegramInquiryUrl(sampleFrag, sampleFrag.defaultVolume, undefined, 'vip@vorvan.com', undefined, 'FR', customFx)
  );
  assert.ok(enWaUrl.includes('USD'));
  assert.ok(frTgUrl.includes('EUR'));
  const arLegalWa = buildVerifiedLegalWhatsAppMessage({
    docNo: 'INV-VRV-9001',
    clientName: 'Tariq',
    grandTotal: 'AED 1,759 (≈ Rp 7.650.000 IDR)',
    agreedTimestamp: '2026-06-01 10:00 WIB',
    locale: 'AR',
  });
  assert.ok(arLegalWa.includes('INV-VRV-9001'));

  // 6. Official PDF invoice data records locale, localized status stamp, and fxRates
  const sampleOrderFr = syncOrderDynamicResiFields({
    invoiceId: 'INV-VRV-8801',
    trackingId: 'INV-VRV-8801',
    createdAt: '01 Jun 2026 · 12.00 WIB',
    createdAtTimestampMs: Date.now(),
    buyerName: 'Claire Moreau',
    buyerPhone: '33612345678',
    buyerEmail: 'claire@example.com',
    buyerCity: 'Paris, France',
    house: 'LOUIS VUITTON',
    fragranceName: 'Imagination',
    concentration: 'Eau de Parfum',
    volume: '100ml',
    quantity: 1,
    batchCode: 'LV-IM100',
    retailPriceIDR: 6400000,
    discountPct: 25,
    dealPriceIDR: 4800000,
    extraDiscountIDR: 0,
    shippingCostIDR: 0,
    shippingLabel: 'Complimentary VIP Armored Courier (Rp 0)',
    shippingMethod: 'JNE',
    courier: 'JNE',
    isCOD: false,
    isDelivered: false,
    awbNumber: '',
    status: 'PAID',
  });
  const pdfDataFr = buildOfficialPdfInvoiceData(sampleOrderFr, {
    locale: 'FR',
    fxRates: customFx,
  });
  assert.equal(pdfDataFr.locale, 'FR');
  assert.equal(pdfDataFr.statusStampLabel, 'REÇU OFFICIEL ACQUITTÉ (PAYÉ)');
  assert.equal(pdfDataFr.fxRates?.EUR, customFx.EUR);

  // 7. App.tsx replaces native select with Black-Gold language popover, uses live FX, and retains 2 splash guards & RTL support
  const appCode = fs.readFileSync(path.join(process.cwd(), 'src', 'App.tsx'), 'utf8');
  const invoiceViewCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'PrivateInvoiceView.tsx'),
    'utf8'
  );
  assert.equal(appCode.includes('vorvan-locale-select'), false);
  assert.ok(appCode.includes('data-testid="language-selector"'));
  assert.ok(appCode.includes('data-testid="language-popover-menu"'));
  assert.ok(appCode.includes('data-testid="language-popover-fx-footer"'));
  assert.ok(appCode.includes('useLiveFxRates()'));
  assert.ok(appCode.includes("dir={locale === 'AR' ? 'rtl' : 'ltr'}"));
  assert.ok(invoiceViewCode.includes('formatCurrency'));
  assert.ok(invoiceViewCode.includes('formatIdrEquivalent'));
});

test('59. Global Dark-Gold color-scheme lock prevents browser light/dark auto-inversion across HTML, CSS, headings, buttons, and FlaconArt perfume backgrounds', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const indexHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  const cssCode = fs.readFileSync(path.join(process.cwd(), 'src', 'index.css'), 'utf8');
  const flaconCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'FlaconArt.tsx'),
    'utf8'
  );

  // 1. HTML meta tags & forced dark lock (recognized by Samsung Internet, Chrome Android, Safari, Firefox)
  assert.ok(indexHtml.includes('<meta name="color-scheme" content="dark" />'));
  assert.ok(indexHtml.includes('<meta name="supported-color-schemes" content="dark" />'));
  assert.ok(indexHtml.includes('<meta name="theme-color" content="#050505" />'));
  assert.ok(indexHtml.includes('color-scheme: dark only !important;'));
  assert.ok(indexHtml.includes('@media (prefers-color-scheme: dark)'));
  assert.ok(indexHtml.includes('@media (prefers-color-scheme: light)'));
  assert.ok(indexHtml.includes('forced-color-adjust: none !important;'));
  assert.ok(indexHtml.includes('-webkit-forced-color-adjust: none !important;'));

  // 2. Global CSS lock rules for root, headings, buttons, solid-fill gold titles, and bottle photo stages
  assert.ok(cssCode.includes('color-scheme: dark only !important;'));
  assert.ok(cssCode.includes('@media (prefers-color-scheme: dark)'));
  assert.ok(cssCode.includes('@media (prefers-color-scheme: light)'));
  assert.ok(cssCode.includes('forced-color-adjust: none !important;'));
  assert.ok(cssCode.includes('-webkit-forced-color-adjust: none !important;'));
  assert.ok(cssCode.includes('background-color: #050505 !important;'));
  assert.ok(cssCode.includes('color: #F5F2EB !important;'));
  assert.ok(cssCode.includes('-webkit-text-fill-color: #F2D785 !important;'));
  assert.ok(!cssCode.includes('-webkit-text-fill-color: transparent'));
  assert.ok(cssCode.includes('.vorvan-flacon-stage'));
  assert.ok(cssCode.includes('isolation: isolate;'));
  assert.ok(cssCode.includes('.btn-luxury-gold'));

  // 3. FlaconArt uses locked vorvan-flacon-stage + isolate
  assert.ok(flaconCode.includes('vorvan-flacon-stage'));
  assert.ok(flaconCode.includes('isolate'));
  assert.ok(flaconCode.includes('colorScheme'));
});

test('60. Perfume bottle frames use luminous champagne spotlight, uncropped object-contain framing, 92% radial ellipse feather, and delicate obsidian vignette with zero square border', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const cssCode = fs.readFileSync(path.join(process.cwd(), 'src', 'index.css'), 'utf8');
  const flaconCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'FlaconArt.tsx'),
    'utf8'
  );
  const cardCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'FragranceCard.tsx'),
    'utf8'
  );
  const modalCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'FragranceDossierModal.tsx'),
    'utf8'
  );

  // 1. Luminous champagne spotlight & seamless radial feather in src/index.css
  assert.ok(cssCode.includes('padding: 0 !important;'));
  assert.ok(cssCode.includes('overflow: hidden !important;'));
  assert.ok(cssCode.includes('rgba(235, 223, 200, 0.94) 0%'));
  assert.ok(cssCode.includes('rgba(195, 170, 125, 0.62) 40%'));
  assert.ok(cssCode.includes('object-fit: contain !important;'));
  assert.ok(cssCode.includes('mix-blend-mode: multiply !important;'));
  assert.ok(cssCode.includes('ellipse 47% 49% at 50% 50%'));
  assert.ok(cssCode.includes('filter: contrast(1.04) brightness(1.02) !important;'));
  assert.ok(cssCode.includes('.vorvan-flacon-vignette'));
  assert.ok(cssCode.includes('rgba(13, 13, 13, 0.68) 84%'));

  // 2. FlaconArt uses object-contain uncropped bottle, 98% edge feather within half-axis bounds, and vignette overlay above photo
  assert.ok(flaconCode.includes('object-contain p-2.5'));
  assert.ok(flaconCode.includes('vorvan-flacon-vignette'));
  assert.ok(flaconCode.includes('ellipse 47% 49% at 50% 50%'));

  // 3. FragranceCard and FragranceDossierModal use p-0 overflow-hidden dark container
  assert.ok(cardCode.includes('p-0 overflow-hidden bg-[#070605]'));
  assert.ok(modalCode.includes('p-0 rounded-xl overflow-hidden bg-[#070605]'));
});

test('61. WhatsApp-First invoice delivery, 08/+62->628 auto-formatting, optional buyer email, and collapsible backup email panels work cleanly', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    autoFormatIndonesianWhatsAppInput,
    formatRegisteredWhatsAppDisplay,
    buildBuyerInvoiceWhatsAppMessage,
    buildBuyerInvoiceWhatsAppUrl,
  } = await import('./businessRules.ts');
  const { buildOfficialPdfInvoiceData } = await import('./officialInvoicePdf.ts');

  // 1. Live input auto-formatter converts 08... and +62... cleanly while keeping mid-typing ergonomic
  assert.equal(autoFormatIndonesianWhatsAppInput('0'), '0');
  assert.equal(autoFormatIndonesianWhatsAppInput('+'), '+');
  assert.equal(autoFormatIndonesianWhatsAppInput('+6'), '+6');
  assert.equal(autoFormatIndonesianWhatsAppInput('081234567890'), '6281234567890');
  assert.equal(autoFormatIndonesianWhatsAppInput('+6281234567890'), '6281234567890');
  assert.equal(autoFormatIndonesianWhatsAppInput('81234567890'), '6281234567890');
  assert.equal(formatRegisteredWhatsAppDisplay('081234567890'), '+6281234567890');
  assert.equal(formatRegisteredWhatsAppDisplay(''), '');

  // 2. WhatsApp-First message & URL format without requiring buyerEmail
  const waOnlyOrder = {
    invoiceId: 'INV-VRV-7741',
    trackingId: 'INV-VRV-7741',
    createdAt: '11 Des 2026 · 10:00 WIB',
    buyerName: 'Ibu Clara Tanuwijaya',
    buyerCity: 'Alamat Pengiriman (Dikonfirmasi via WhatsApp)',
    buyerPhone: '081234567890',
    house: 'Maison Francis Kurkdjian',
    fragranceName: 'Baccarat Rouge 540 Extrait',
    concentration: 'Extrait de Parfum',
    volume: '70ml',
    quantity: 1,
    batchCode: 'VORVAN-ARCHIVE-MFK',
    dealPriceIDR: 4950000,
    retailPriceIDR: 7200000,
    discountPct: 31,
    extraDiscountIDR: 150000,
    shippingCostIDR: 0,
    shippingLabel: 'FREE VIP Insured Shipping',
    shippingMethod: 'COD / Tatap Muka' as const,
    awbNumber: '',
    status: 'PENDING_PAYMENT' as const,
  };

  const waMessage = buildBuyerInvoiceWhatsAppMessage(waOnlyOrder);
  assert.ok(waMessage.includes('*Salam hangat dari VORVAN Private Concierge ✨*'));
  assert.ok(waMessage.includes('• *No. Invoice:* #INV-VRV-7741'));
  assert.ok(waMessage.includes('• *Klien:* Ibu Clara Tanuwijaya'));
  assert.ok(
    waMessage.includes('• *Koleksi:* Maison Francis Kurkdjian — Baccarat Rouge 540 Extrait (70ml) (Qty: 1)')
  );
  assert.ok(waMessage.includes('• *Metode Kirim:* VIP COD (Serah Terima Tatap Muka)'));
  assert.ok(waMessage.includes('• *Privilese VIP Voucher:* - Rp 150.000'));
  assert.ok(waMessage.includes('• *Total Tagihan:* Rp 4.800.000'));
  assert.ok(waMessage.includes('🔗 https://www.vorvanofficial.com/?inv=INV-VRV-7741'));

  const waHref = buildBuyerInvoiceWhatsAppUrl(waOnlyOrder);
  assert.ok(waHref.startsWith('https://wa.me/6281234567890?text='));

  // 3. Official PDF data builder omits fake fallback email when buyerEmail is empty
  const pdfDataNoEmail = buildOfficialPdfInvoiceData(waOnlyOrder);
  assert.equal(pdfDataNoEmail.buyerEmail, '');
  assert.equal(pdfDataNoEmail.buyerPhone, '081234567890');

  // 4. Component & PDF renderer source checks for WhatsApp-First UI and hidden empty email
  const adminModalCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'EmailGatewayModal.tsx'),
    'utf8'
  );
  const invoiceViewCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'PrivateInvoiceView.tsx'),
    'utf8'
  );
  const pdfModalCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'OfficialPdfInvoiceModal.tsx'),
    'utf8'
  );
  const pdfUtilCode = fs.readFileSync(
    path.join(process.cwd(), 'src', 'utils', 'officialInvoicePdf.ts'),
    'utf8'
  );

  assert.ok(adminModalCode.includes('Langsung buka WhatsApp otomatis setelah terbit'));
  assert.ok(adminModalCode.includes('[ 💬 KIRIM INVOICE KE WA PEMBELI SEKARANG ↗ ]'));
  assert.ok(adminModalCode.includes('Opsi Cadangan: Kirim via Email jika diminta klien'));
  assert.ok(adminModalCode.includes('Salin Template Email Hitam-Emas (HTML)'));
  assert.ok(!adminModalCode.includes('window.open'));

  assert.ok(invoiceViewCode.includes('WhatsApp Klien Terdaftar:'));
  assert.ok(invoiceViewCode.includes('data-testid="invoice-registered-whatsapp"'));
  assert.ok(pdfModalCode.includes('WhatsApp Klien Terdaftar:'));
  assert.ok(pdfModalCode.includes('data-testid="official-pdf-buyer-whatsapp"'));
  assert.ok(pdfUtilCode.includes('WhatsApp Klien Terdaftar'));
});






