import {
  DEFAULT_VORVAN_SETTINGS,
  FRAGRANCE_CATALOG,
  LUXURY_BRAND_HOUSES,
  PRIVATE_INVOICES_SEED,
  SHIPPING_ZONES,
  TRACKING_RECORDS_SEED,
  VORVAN_81_CATALOG,
  VORVAN_TELEGRAM_USERNAME,
  VORVAN_WHATSAPP_NUMBER,
} from '../data/catalog';
import {
  CONCIERGE_81_GUIDE,
  ConciergeGenderFilterKey,
  ConciergeGuideEntry,
  ConciergeMomentFilterKey,
} from '../data/conciergeGuide81';
import {
  BrandHouseId,
  ConciergeEmailLead,
  CustomAdminOrder,
  FragranceItem,
  GenderCategory,
  PrivateInvoice,
  PrivateTrayItem,
  ShippingMethodType,
  ShippingZoneKey,
  TrackingMilestone,
  TrackingRecord,
  VorvanSiteSettings,
  VorvanSkuPricingEntry,
} from '../types/fragrance';
import {
  FxRates,
  loadCachedFxRates,
  normalizeFxRates,
} from './fxRates';
import { SupportedLocale } from '../i18n/translations';
import { localizeGenderLabel } from './fragranceTranslations';

export const VORVAN_SETTINGS_STORAGE_KEY = 'vorvan_site_settings_v1';
export const VORVAN_CUSTOM_ORDERS_STORAGE_KEY = 'vorvan_custom_admin_orders_v1';
export const VORVAN_DELETED_LEADS_STORAGE_KEY = 'vorvan_deleted_leads_v1';

export const COD_FACE_TO_FACE_STATUS_LABEL =
  '🤝 COD / Serah Terima Tatap Muka Langsung (Tanpa Resi Ekspedisi)';
export const PENDING_AWB_STATUS_LABEL =
  '⏳ Menunggu Pembayaran / Sedang Dikemas (Resi Belum Tersedia)';

const memoryDeletedLeadEmails = new Set<string>();

export function loadDeletedLeadEmails(): Set<string> {
  const result = new Set<string>(memoryDeletedLeadEmails);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(VORVAN_DELETED_LEADS_STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw) as string[];
        if (Array.isArray(arr)) {
          for (const email of arr) {
            if (typeof email === 'string' && email.trim()) {
              result.add(email.trim().toLowerCase());
            }
          }
        }
      }
    }
  } catch {
    // ignore
  }
  return result;
}

export function markLeadEmailDeleted(email: string): void {
  const clean = (email || '').trim().toLowerCase();
  if (!clean) return;
  memoryDeletedLeadEmails.add(clean);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const current = loadDeletedLeadEmails();
      current.add(clean);
      window.localStorage.setItem(
        VORVAN_DELETED_LEADS_STORAGE_KEY,
        JSON.stringify(Array.from(current))
      );
    }
  } catch {
    // ignore
  }
}

export function unmarkLeadEmailDeleted(email: string): void {
  const clean = (email || '').trim().toLowerCase();
  if (!clean) return;
  memoryDeletedLeadEmails.delete(clean);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const current = loadDeletedLeadEmails();
      current.delete(clean);
      window.localStorage.setItem(
        VORVAN_DELETED_LEADS_STORAGE_KEY,
        JSON.stringify(Array.from(current))
      );
    }
  } catch {
    // ignore
  }
}

/**
 * Deduplicates visitor email leads and re-indexes their IDs sequentially
 * with a consistent 3-digit format: `LEAD-VRV-001`, `LEAD-VRV-002`, `LEAD-VRV-003`, etc.
 * Never produces duplicate IDs or mixed 2-digit/3-digit formats.
 */
export function reindexVisitorLeads(
  leads: ConciergeEmailLead[],
  deletedEmails: Set<string> = loadDeletedLeadEmails()
): ConciergeEmailLead[] {
  const seenEmails = new Set<string>();
  const unique: ConciergeEmailLead[] = [];

  for (const lead of leads) {
    if (!lead || !lead.email) continue;
    const emailKey = lead.email.trim().toLowerCase();
    if (!emailKey || seenEmails.has(emailKey) || deletedEmails.has(emailKey)) {
      continue;
    }
    seenEmails.add(emailKey);
    unique.push({
      ...lead,
      email: emailKey,
    });
  }

  return unique.map((lead, idx) => ({
    ...lead,
    id: `LEAD-VRV-${String(idx + 1).padStart(3, '0')}`,
  }));
}

/**
 * Checks whether the shipping method is VORVAN's Face-to-Face Hand-Delivery COD
 * (pertemuan tatap muka langsung tanpa resi ekspedisi).
 */
export function isCodShippingMethod(
  shippingMethod?: string,
  awbNumber?: string
): boolean {
  const upperMethod = (shippingMethod || '').toUpperCase();
  const upperAwb = (awbNumber || '').trim().toUpperCase();
  return (
    upperMethod.includes('COD') ||
    upperMethod.includes('TATAP MUKA') ||
    upperMethod.includes('INTERNAL') ||
    upperAwb.startsWith('COD-')
  );
}

/**
 * Dynamically extracts the clean courier AWB / Nomor Resi from any resi field
 * (`awbNumber`, `resi`, `trackingNumber`, `noResi`) while rejecting placeholder or invoice codes.
 */
export function extractOrderAwb(order: {
  invoiceId?: string;
  shippingMethod?: string;
  courier?: string;
  isCOD?: boolean;
  awbNumber?: string;
  resi?: string;
  trackingNumber?: string;
  noResi?: string;
}): string {
  const method = order.shippingMethod || order.courier || '';
  const candidateRaw =
    order.awbNumber ||
    order.resi ||
    order.trackingNumber ||
    order.noResi ||
    '';
  if (order.isCOD === true || isCodShippingMethod(method, candidateRaw)) {
    return '';
  }
  const cleanAwb = candidateRaw.trim();
  if (!cleanAwb) return '';
  const upperAwb = cleanAwb.toUpperCase();
  const cleanInv = (order.invoiceId || '').trim().toUpperCase();
  if (cleanInv && upperAwb === cleanInv) return '';
  if (
    upperAwb.startsWith('INV-VRV-') ||
    upperAwb.startsWith('PENDING-') ||
    upperAwb.startsWith('BELUM') ||
    upperAwb.includes('TANPA RESI')
  ) {
    return '';
  }
  return cleanAwb;
}

/**
 * Checks whether an expedition order has a valid AWB / Nomor Resi entered by Admin.
 * Returns false for COD (which is face-to-face), false when AWB is empty/pending,
 * and false if AWB was mistakenly set to an invoice ID (`INV-VRV-...`).
 */
export function hasValidCourierAwb(order: {
  invoiceId?: string;
  shippingMethod?: string;
  courier?: string;
  isCOD?: boolean;
  awbNumber?: string;
  resi?: string;
  trackingNumber?: string;
  noResi?: string;
}): boolean {
  return Boolean(extractOrderAwb(order));
}

export const VORVAN_COD_AGREED_STORAGE_KEY = 'vorvan_cod_agreed_v1';

export interface CodAgreedRecord {
  agreed: boolean;
  agreedAt: string;
  ts: number;
}

const memoryCodAgreedMap: Record<string, CodAgreedRecord> = {};

export function loadCodAgreedMap(): Record<string, CodAgreedRecord> {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(VORVAN_COD_AGREED_STORAGE_KEY);
      if (raw) {
        return { ...memoryCodAgreedMap, ...JSON.parse(raw) };
      }
    }
  } catch {
    // ignore
  }
  return { ...memoryCodAgreedMap };
}

export function saveCodAgreedRecord(
  invoiceId: string,
  agreedAt: string
): void {
  const cleanId = (invoiceId || '').trim().replace(/^#+/, '').toUpperCase();
  if (!cleanId) return;
  const record: CodAgreedRecord = {
    agreed: true,
    agreedAt,
    ts: Date.now(),
  };
  memoryCodAgreedMap[cleanId] = record;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const current = loadCodAgreedMap();
      current[cleanId] = record;
      window.localStorage.setItem(
        VORVAN_COD_AGREED_STORAGE_KEY,
        JSON.stringify(current)
      );
    }
  } catch {
    // ignore
  }
}

export function removeCodAgreedRecord(invoiceId: string): void {
  const cleanId = (invoiceId || '').trim().replace(/^#+/, '').toUpperCase();
  if (!cleanId) return;
  delete memoryCodAgreedMap[cleanId];
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const current = loadCodAgreedMap();
      delete current[cleanId];
      window.localStorage.setItem(
        VORVAN_COD_AGREED_STORAGE_KEY,
        JSON.stringify(current)
      );
    }
  } catch {
    // ignore
  }
}

export function isCodTermsConfirmed(order: {
  invoiceId?: string;
  isDelivered?: boolean;
  status?: string;
  codTermsAgreed?: boolean;
  paymentProof?: string | null;
  paymentProofUrl?: string | null;
}): boolean {
  if (
    order.isDelivered === true ||
    order.status === 'PAID' ||
    Boolean(order.paymentProof || order.paymentProofUrl)
  ) {
    return true;
  }
  const cleanId = (order.invoiceId || '')
    .trim()
    .replace(/^#+/, '')
    .toUpperCase();
  const codMap = loadCodAgreedMap();
  if (cleanId && codMap[cleanId]?.agreed) {
    return true;
  }
  if (order.codTermsAgreed === true) {
    return true;
  }
  if (order.codTermsAgreed === false) {
    return false;
  }
  return true;
}

export function formatWibDateTimeFromMs(
  timestampMs: number = Date.now()
): string {
  try {
    const safeMs =
      typeof timestampMs === 'number' &&
      Number.isFinite(timestampMs) &&
      timestampMs > 0
        ? timestampMs
        : Date.now();
    const d = new Date(safeMs);
    const datePart = d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    });
    const timePart = d
      .toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Jakarta',
      })
      .replace(':', '.');
    return `${datePart} · ${timePart} WIB`;
  } catch {
    return '14 Nov 2026 · 01.46 WIB';
  }
}

export function sanitizeInvoiceCreatedAt(
  rawCreatedAt?: string,
  timestampMs?: number
): string {
  const clean = (rawCreatedAt || '').trim();
  if (
    !clean ||
    clean === 'Terverifikasi · WIB' ||
    clean === 'Terverifikasi Sistem · WIB' ||
    clean === 'Hari Ini · WIB' ||
    /^terverifikasi/i.test(clean)
  ) {
    return formatWibDateTimeFromMs(timestampMs || Date.now());
  }
  return clean;
}

/**
 * Synchronizes all dynamic AWB (`awbNumber`, `resi`, `trackingNumber`, `noResi`, `trackingId`)
 * and courier (`shippingMethod`, `courier`) fields on a CustomAdminOrder.
 */
export function syncOrderDynamicResiFields(
  order: CustomAdminOrder
): CustomAdminOrder {
  const resolvedMethod = (order.shippingMethod ||
    order.courier ||
    'JNE') as ShippingMethodType;
  const isCod =
    typeof order.isCOD === 'boolean'
      ? order.isCOD
      : isCodShippingMethod(resolvedMethod, order.awbNumber || order.resi);
  const cleanAwb = isCod ? '' : extractOrderAwb(order);
  const delivered = Boolean(order.isDelivered);
  const cleanInv = (order.invoiceId || '')
    .trim()
    .replace(/^#+/, '')
    .toUpperCase();
  const storedCodAgreed = cleanInv ? loadCodAgreedMap()[cleanInv] : undefined;
  const resolvedCodAgreed = isCod
    ? delivered || order.status === 'PAID' || storedCodAgreed?.agreed
      ? true
      : order.codTermsAgreed
    : undefined;
  const codConfirmed = isCod
    ? isCodTermsConfirmed({
        ...order,
        codTermsAgreed: resolvedCodAgreed,
      })
    : false;
  const stage: 1 | 2 | 3 | 4 = delivered
    ? 4
    : isCod
    ? codConfirmed
      ? 3
      : 1
    : Boolean(cleanAwb)
    ? 3
    : 1;
  const sanitizedCreatedAt = sanitizeInvoiceCreatedAt(
    order.createdAt,
    order.createdAtTimestampMs || order.resiInputAt
  );
  return {
    ...order,
    createdAt: sanitizedCreatedAt,
    shippingMethod: resolvedMethod,
    courier: resolvedMethod,
    isCOD: isCod,
    codTermsAgreed: resolvedCodAgreed,
    codTermsAgreedAt: order.codTermsAgreedAt || storedCodAgreed?.agreedAt,
    isDelivered: delivered,
    awbNumber: cleanAwb,
    resi: cleanAwb,
    trackingNumber: cleanAwb,
    noResi: cleanAwb,
    trackingId: cleanAwb || order.invoiceId,
    trackingStage: stage,
    shippingStage: stage,
    shippingStageOverride: delivered ? 4 : 'AUTO',
  };
}

export function loadVorvanSettings(): VorvanSiteSettings {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(VORVAN_SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<VorvanSiteSettings> & {
          briNumber?: string;
        };
        const resolvedBriAccount = (
          parsed.briAccount ||
          parsed.briNumber ||
          ''
        ).trim();
        const resolvedBriHolder = (parsed.briHolder || '').trim();
        const resolvedBriSwift = (parsed.briSwift || '').trim();

        const merged: VorvanSiteSettings = {
          ...DEFAULT_VORVAN_SETTINGS,
          ...parsed,
          briAccount: resolvedBriAccount || DEFAULT_VORVAN_SETTINGS.briAccount,
          briHolder: resolvedBriHolder || DEFAULT_VORVAN_SETTINGS.briHolder,
          briSwift: resolvedBriSwift || DEFAULT_VORVAN_SETTINGS.briSwift,
        };

        if (!resolvedBriAccount || !resolvedBriHolder || !resolvedBriSwift) {
          window.localStorage.setItem(
            VORVAN_SETTINGS_STORAGE_KEY,
            JSON.stringify(merged)
          );
        }

        return merged;
      }
    }
  } catch {
    // Fallback to default settings
  }
  return { ...DEFAULT_VORVAN_SETTINGS };
}

export function saveVorvanSettings(settings: VorvanSiteSettings): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(
        VORVAN_SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
      );
    }
  } catch {
    // Ignore storage errors
  }
}

export const VORVAN_DELETED_INVOICES_STORAGE_KEY = 'vorvan_deleted_invoice_ids';

const memoryDeletedInvoiceIds = new Set<string>();

function getLocalStorageHelper(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof localStorage !== 'undefined' && localStorage) {
      return localStorage;
    }
  } catch {
    // ignore
  }
  return null;
}

export function normalizeInvoiceIdKey(invoiceId: string): string {
  return (invoiceId || '').trim().replace(/^#+/, '').toUpperCase();
}

export function loadDeletedInvoiceIds(): Set<string> {
  const result = new Set<string>(memoryDeletedInvoiceIds);
  try {
    const storage = getLocalStorageHelper();
    if (storage) {
      const raw = storage.getItem(VORVAN_DELETED_INVOICES_STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw) as string[];
        if (Array.isArray(arr)) {
          for (const id of arr) {
            if (typeof id === 'string') {
              const clean = normalizeInvoiceIdKey(id);
              if (clean) {
                result.add(clean);
                memoryDeletedInvoiceIds.add(clean);
              }
            }
          }
        }
      }
    }
  } catch {
    // ignore
  }
  return result;
}

export function saveDeletedInvoiceIds(ids: Iterable<string>): Set<string> {
  const merged = loadDeletedInvoiceIds();
  for (const id of ids) {
    if (typeof id === 'string') {
      const clean = normalizeInvoiceIdKey(id);
      if (clean) {
        merged.add(clean);
        memoryDeletedInvoiceIds.add(clean);
      }
    }
  }
  try {
    const storage = getLocalStorageHelper();
    if (storage) {
      storage.setItem(
        VORVAN_DELETED_INVOICES_STORAGE_KEY,
        JSON.stringify(Array.from(merged))
      );
    }
  } catch {
    // ignore
  }
  return merged;
}

export function markInvoiceIdDeleted(invoiceId: string): Set<string> {
  const clean = normalizeInvoiceIdKey(invoiceId);
  if (!clean) return loadDeletedInvoiceIds();
  memoryDeletedInvoiceIds.add(clean);
  return saveDeletedInvoiceIds([clean]);
}

export function unmarkInvoiceIdDeleted(invoiceId: string): Set<string> {
  const clean = normalizeInvoiceIdKey(invoiceId);
  if (!clean) return loadDeletedInvoiceIds();
  memoryDeletedInvoiceIds.delete(clean);
  const current = loadDeletedInvoiceIds();
  current.delete(clean);
  try {
    const storage = getLocalStorageHelper();
    if (storage) {
      storage.setItem(
        VORVAN_DELETED_INVOICES_STORAGE_KEY,
        JSON.stringify(Array.from(current))
      );
    }
  } catch {
    // ignore
  }
  return current;
}

export function clearDeletedInvoiceIdsForTest(): void {
  memoryDeletedInvoiceIds.clear();
  try {
    const storage = getLocalStorageHelper();
    if (storage) {
      storage.removeItem(VORVAN_DELETED_INVOICES_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

export function loadCustomAdminOrders(): CustomAdminOrder[] {
  try {
    const storage = getLocalStorageHelper();
    if (storage) {
      const raw = storage.getItem(VORVAN_CUSTOM_ORDERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const deletedIds = loadDeletedInvoiceIds();
          const proofsMap = loadPaymentProofsMap();
          const filtered = (parsed as CustomAdminOrder[]).filter((o) => {
            const invKey = normalizeInvoiceIdKey(o?.invoiceId || '');
            return Boolean(invKey) && !deletedIds.has(invKey);
          });
          return filtered.map((o) => {
            const synced = syncOrderDynamicResiFields(o);
            const invKey = normalizeInvoiceIdKey(synced.invoiceId);
            const storedProof = proofsMap[invKey];
            const proofImg =
              synced.paymentProof ||
              synced.paymentProofUrl ||
              storedProof?.proofUrl;
            if (proofImg) {
              return {
                ...synced,
                status: 'PAID' as const,
                paymentProof: proofImg,
                paymentProofUrl: proofImg,
                paymentProofUploadedAt:
                  synced.paymentProofUploadedAt || storedProof?.uploadedAt,
              };
            }
            return synced;
          });
        }
      }
    }
  } catch {
    // Ignore parse errors
  }
  return [];
}

export function saveCustomAdminOrders(orders: CustomAdminOrder[]): void {
  try {
    const storage = getLocalStorageHelper();
    if (storage) {
      const deletedIds = loadDeletedInvoiceIds();
      const cleanOrders = (orders || [])
        .filter((o) => {
          const invKey = normalizeInvoiceIdKey(o?.invoiceId || '');
          return Boolean(invKey) && !deletedIds.has(invKey);
        })
        .map((o) => syncOrderDynamicResiFields(o));
      storage.setItem(
        VORVAN_CUSTOM_ORDERS_STORAGE_KEY,
        JSON.stringify(cleanOrders)
      );
    }
  } catch {
    // Ignore storage errors
  }
}

export const VORVAN_PAYMENT_PROOFS_STORAGE_KEY = 'vorvan_payment_proofs_v1';

export interface PaymentProofRecord {
  proofUrl: string;
  uploadedAt: string;
  ts: number;
}

const memoryProofsMap: Record<string, PaymentProofRecord> = {};

export function loadPaymentProofsMap(): Record<string, PaymentProofRecord> {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(VORVAN_PAYMENT_PROOFS_STORAGE_KEY);
      if (raw) {
        return { ...memoryProofsMap, ...JSON.parse(raw) };
      }
    }
  } catch {
    // ignore
  }
  return { ...memoryProofsMap };
}

export function savePaymentProofRecord(
  invoiceId: string,
  proofUrl: string,
  uploadedAt: string
): void {
  const cleanId = invoiceId.trim().toUpperCase();
  if (!cleanId) return;
  memoryProofsMap[cleanId] = {
    proofUrl,
    uploadedAt,
    ts: Date.now(),
  };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const current = loadPaymentProofsMap();
      current[cleanId] = {
        proofUrl,
        uploadedAt,
        ts: Date.now(),
      };
      window.localStorage.setItem(
        VORVAN_PAYMENT_PROOFS_STORAGE_KEY,
        JSON.stringify(current)
      );
    }
  } catch {
    // ignore
  }
}

export function removePaymentProofRecord(invoiceId: string): void {
  const cleanId = (invoiceId || '').trim().toUpperCase();
  if (!cleanId) return;
  delete memoryProofsMap[cleanId];
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const current = loadPaymentProofsMap();
      delete current[cleanId];
      window.localStorage.setItem(
        VORVAN_PAYMENT_PROOFS_STORAGE_KEY,
        JSON.stringify(current)
      );
    }
  } catch {
    // ignore
  }
}

/**
 * Strictly finds the target invoice in `orders` by exact unique `invoiceId` (or its exact AWB/trackingId),
 * sets status to `PAID` (LUNAS), advances `shippingStage`, and attaches the compressed `paymentProof` Base64 string.
 * Never modifies or marks PAID any other customer's invoice.
 */
export function applyPaymentProofToOrders(
  orders: CustomAdminOrder[],
  invoiceId: string,
  proofBase64: string,
  uploadedAt: string
): {
  updatedOrders: CustomAdminOrder[];
  matchedInvoiceIds: string[];
} {
  const cleanId = (invoiceId || '').trim().toUpperCase();
  if (!cleanId || !proofBase64) {
    return {
      updatedOrders: orders,
      matchedInvoiceIds: [],
    };
  }

  savePaymentProofRecord(cleanId, proofBase64, uploadedAt);

  const matchedIndexes = new Set<number>();

  // Strict exact match by unique invoiceId (or exact non-empty AWB/trackingId of that order)
  orders.forEach((o, idx) => {
    const oInv = (o.invoiceId || '').trim().toUpperCase();
    const oAwb = (o.awbNumber || '').trim().toUpperCase();
    const oTrk = (o.trackingId || '').trim().toUpperCase();
    if (
      oInv === cleanId ||
      (oAwb.length > 0 && oAwb === cleanId) ||
      (oTrk.length > 0 && oTrk === cleanId)
    ) {
      matchedIndexes.add(idx);
    }
  });

  const matchedInvoiceIds: string[] = [];
  const updatedOrders = orders.map((o, idx) => {
    if (!matchedIndexes.has(idx)) return o;
    const isCod =
      typeof o.isCOD === 'boolean'
        ? o.isCOD
        : isCodShippingMethod(o.shippingMethod, o.awbNumber);
    const hasRealAwb = hasValidCourierAwb(o);
    const sanitizedAwb = hasRealAwb ? (o.awbNumber || '').trim() : '';
    const delivered = Boolean(o.isDelivered);
    // Uploading payment proof MUST NEVER advance an order to Stage 4!
    // Stage 4 is strictly reserved for `isDelivered === true` (Admin confirmation).
    // Expedition without AWB stays at Stage 1; Expedition with AWB or COD is at Stage 3.
    const nextStage: 1 | 2 | 3 | 4 = delivered
      ? 4
      : isCod || hasRealAwb
      ? 3
      : 1;
    matchedInvoiceIds.push(o.invoiceId);
    savePaymentProofRecord(o.invoiceId, proofBase64, uploadedAt);
    return {
      ...o,
      awbNumber: sanitizedAwb,
      isDelivered: delivered,
      status: 'PAID' as const,
      paymentProof: proofBase64,
      paymentProofUrl: proofBase64,
      paymentProofUploadedAt: uploadedAt,
      shippingStage: nextStage,
    };
  });

  return {
    updatedOrders,
    matchedInvoiceIds,
  };
}

/**
 * Compresses an uploaded payment transfer proof image using HTML5 Canvas (max-width: 400px, JPEG quality: 0.5)
 * to produce a compact Base64 data URL that persists cleanly across localStorage and Cloud Sync.
 */
export function compressPaymentProofImage(
  file: File,
  maxWidth: number = 400,
  quality: number = 0.5
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file || (file.type && !file.type.startsWith('image/'))) {
      reject(new Error('File yang diunggah harus berupa file gambar (JPG/PNG).'));
      return;
    }
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error('Gagal memproses file gambar.'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        // Fill white background for transparent PNGs
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function formatInquiryMessage(
  fragrance: Pick<FragranceItem, 'house' | 'name' | 'concentration'> & {
    id?: string;
    gender?: GenderCategory;
    defaultVolume?: string;
  },
  selectedVolume?: string,
  customNote?: string,
  registeredEmail?: string,
  locale: SupportedLocale = 'ID',
  fxRates?: FxRates
): string {
  const volumeLabel = selectedVolume || fragrance.defaultVolume || '100ml';
  const skuForVolume =
    (fragrance.id
      ? resolveVorvanSkuPricing(fragrance.id, undefined, volumeLabel)
      : null) || resolveVorvanSkuPricing(fragrance.name, undefined, volumeLabel);

  if (locale === 'ID') {
    const retailRefPart = skuForVolume
      ? `\n• Ritel Butik (${volumeLabel}): ${formatIDRCurrency(skuForVolume.retail)}`
      : '';
    const genderLabel =
      fragrance.gender === 'GENTLEMAN'
        ? 'Gentleman (Men)'
        : fragrance.gender === 'FEMME'
        ? 'Femme (Women)'
        : fragrance.gender === 'UNISEX'
        ? 'Unisex'
        : 'Luxury Collection';
    const emailPart = registeredEmail?.trim()
      ? `\n• Email Klien Terdaftar: ${registeredEmail.trim()}`
      : '';
    const extraPart = customNote?.trim()
      ? `\n• Catatan Khusus: ${customNote.trim()}`
      : '';
    return (
      `Halo Concierge VORVAN, saya tertarik untuk mengecek ketersediaan & penawaran harga privat (Private Quotation) untuk koleksi berikut:\n\n` +
      `• Merk: ${fragrance.house}\n` +
      `• Tipe Parfum: ${fragrance.name} (${fragrance.concentration})\n` +
      `• Gender: ${genderLabel}\n` +
      `• Ukuran: ${volumeLabel}${retailRefPart}${emailPart}${extraPart}\n\n` +
      `Mohon informasi alokasi stok dan penawaran terbaiknya (Private Fragrance Curation — Privilege Efisiensi Valuasi 20%–30%). Terima kasih.`
    );
  }

  const localizedRetail = skuForVolume
    ? formatCurrency(skuForVolume.retail, locale, fxRates)
    : '';
  const genderLabel = fragrance.gender
    ? localizeGenderLabel(fragrance.gender, locale)
    : 'Luxury Collection';

  if (locale === 'FR') {
    const retailPart = localizedRetail
      ? `\n• Prix Boutique (${volumeLabel}) : ${localizedRetail} (${formatIDRCurrency(skuForVolume!.retail)})`
      : '';
    const emailPart = registeredEmail?.trim()
      ? `\n• E-mail Client Enregistré : ${registeredEmail.trim()}`
      : '';
    const extraPart = customNote?.trim()
      ? `\n• Note Particulière : ${customNote.trim()}`
      : '';
    return (
      `Bonjour Conciergerie VORVAN, je souhaite vérifier la disponibilité et recevoir un devis privé pour la création suivante :\n\n` +
      `• Maison : ${fragrance.house}\n` +
      `• Parfum : ${fragrance.name} (${fragrance.concentration})\n` +
      `• Catégorie : ${genderLabel}\n` +
      `• Format : ${volumeLabel}${retailPart}${emailPart}${extraPart}\n\n` +
      `Merci de me communiquer votre meilleure offre (Curation Privée Internationale — Privilège 20%–30% sous le prix boutique).`
    );
  }

  if (locale === 'AR') {
    const retailPart = localizedRetail
      ? `\n• سعر البوتيك الرسمي (${volumeLabel}): ${localizedRetail} (${formatIDRCurrency(skuForVolume!.retail)})`
      : '';
    const emailPart = registeredEmail?.trim()
      ? `\n• البريد الإلكتروني المسجل: ${registeredEmail.trim()}`
      : '';
    const extraPart = customNote?.trim()
      ? `\n• ملاحظات خاصة: ${customNote.trim()}`
      : '';
    return (
      `مرحباً كونسيرج VORVAN، أرغب في التحقق من التوفر والحصول على عرض سعر خاص (Private Quotation) للعطر التالي:\n\n` +
      `• الدار: ${fragrance.house}\n` +
      `• العطر: ${fragrance.name} (${fragrance.concentration})\n` +
      `• الفئة: ${genderLabel}\n` +
      `• الحجم: ${volumeLabel}${retailPart}${emailPart}${extraPart}\n\n` +
      `يرجى تزويدي بتوفر المخزون وأفضل عرض سعر خاص (ميزة توفير 20%–30% عن سعر البوتيك الرسمي). شكراً لكم.`
    );
  }

  if (locale === 'ZH') {
    const retailPart = localizedRetail
      ? `\n• 专柜零售参考价 (${volumeLabel}): ${localizedRetail} (${formatIDRCurrency(skuForVolume!.retail)})`
      : '';
    const emailPart = registeredEmail?.trim()
      ? `\n• 已登记客户邮箱: ${registeredEmail.trim()}`
      : '';
    const extraPart = customNote?.trim()
      ? `\n• 特别备注: ${customNote.trim()}`
      : '';
    return (
      `您好 VORVAN 私人礼宾部，我希望咨询以下典藏香氛的库存与私人专享报价：\n\n` +
      `• 品牌世家: ${fragrance.house}\n` +
      `• 香氛款式: ${fragrance.name} (${fragrance.concentration})\n` +
      `• 适用类别: ${genderLabel}\n` +
      `• 规格容量: ${volumeLabel}${retailPart}${emailPart}${extraPart}\n\n` +
      `请提供现货库存及最优惠私人报价（直采甄选礼遇 — 低于专柜 20%–30%）。谢谢。`
    );
  }

  // EN default
  const retailPart = localizedRetail
    ? `\n• Boutique Retail (${volumeLabel}): ${localizedRetail} (${formatIDRCurrency(skuForVolume!.retail)})`
    : '';
  const emailPart = registeredEmail?.trim()
    ? `\n• Registered Client Email: ${registeredEmail.trim()}`
    : '';
  const extraPart = customNote?.trim()
    ? `\n• Special Request: ${customNote.trim()}`
    : '';
  return (
    `Hello VORVAN Concierge, I would like to check allocation availability and receive a Private Quotation for the following fragrance:\n\n` +
    `• House: ${fragrance.house}\n` +
    `• Fragrance: ${fragrance.name} (${fragrance.concentration})\n` +
    `• Category: ${genderLabel}\n` +
    `• Volume: ${volumeLabel}${retailPart}${emailPart}${extraPart}\n\n` +
    `Please share stock availability and your best private offer (Direct International Curation — 20%–30% Valuation Privilege). Thank you.`
  );
}

/**
 * Generates an official WhatsApp inquiry link with an automated luxury concierge message
 * containing the selected fragrance name, house, concentration, volume, and registered client email.
 */
export function buildWhatsAppInquiryUrl(
  fragrance: Pick<FragranceItem, 'house' | 'name' | 'concentration'> & {
    id?: string;
    gender?: GenderCategory;
    defaultVolume?: string;
  },
  selectedVolume?: string,
  customNote?: string,
  registeredEmail?: string,
  overrideWaNumber?: string,
  locale: SupportedLocale = 'ID',
  fxRates?: FxRates
): string {
  const message = formatInquiryMessage(
    fragrance,
    selectedVolume,
    customNote,
    registeredEmail,
    locale,
    fxRates
  );
  const rawWa = (
    overrideWaNumber ||
    loadVorvanSettings().whatsappNumber ||
    VORVAN_WHATSAPP_NUMBER
  ).replace(/\D/g, '');
  const normalizedWa = rawWa.startsWith('0')
    ? `62${rawWa.slice(1)}`
    : rawWa || VORVAN_WHATSAPP_NUMBER;

  return `https://wa.me/${normalizedWa}?text=${encodeURIComponent(message)}`;
}

/**
 * Generates an official Telegram VIP Concierge inquiry link (@vorvanofficial) with pre-filled message text.
 */
export function buildTelegramInquiryUrl(
  fragrance: Pick<FragranceItem, 'house' | 'name' | 'concentration'> & {
    id?: string;
    gender?: GenderCategory;
    defaultVolume?: string;
  },
  selectedVolume?: string,
  customNote?: string,
  registeredEmail?: string,
  overrideTelegramUsername?: string,
  locale: SupportedLocale = 'ID',
  fxRates?: FxRates
): string {
  const message = formatInquiryMessage(
    fragrance,
    selectedVolume,
    customNote,
    registeredEmail,
    locale,
    fxRates
  );
  const cleanUser = (
    overrideTelegramUsername ||
    loadVorvanSettings().telegramUsername ||
    VORVAN_TELEGRAM_USERNAME
  )
    .trim()
    .replace(/^@/, '');

  return `https://t.me/${cleanUser}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a deterministic key for a fragrance + volume combination in the Private Selection Tray.
 */
export function buildPrivateTrayKey(
  fragranceId: string,
  volume: string
): string {
  return `${fragranceId.trim()}__${volume.trim()}`;
}

/**
 * Checks whether a specific fragrance + volume is currently in the Private Selection Tray.
 */
export function isFragranceInPrivateTray(
  items: PrivateTrayItem[],
  fragranceId: string,
  volume: string
): boolean {
  const targetKey = buildPrivateTrayKey(fragranceId, volume);
  return items.some((entry) => entry.key === targetKey);
}

/**
 * Toggles a fragrance + volume in the Private Selection Tray.
 * If already present, removes it; otherwise adds it with quantity = 1.
 */
export function togglePrivateTrayItem(
  items: PrivateTrayItem[],
  fragrance: FragranceItem,
  volume: string
): { nextItems: PrivateTrayItem[]; added: boolean } {
  const cleanVolume = volume.trim() || fragrance.defaultVolume;
  const key = buildPrivateTrayKey(fragrance.id, cleanVolume);
  const exists = items.some((entry) => entry.key === key);

  if (exists) {
    return {
      nextItems: items.filter((entry) => entry.key !== key),
      added: false,
    };
  }

  return {
    nextItems: [
      ...items,
      {
        key,
        fragrance,
        volume: cleanVolume,
        quantity: 1,
      },
    ],
    added: true,
  };
}

/**
 * Updates the quantity of an item in the Private Selection Tray by delta (+1 or -1).
 * If quantity drops to 0 or below, removes the item from the tray.
 */
export function updatePrivateTrayQuantity(
  items: PrivateTrayItem[],
  key: string,
  delta: number
): PrivateTrayItem[] {
  return items
    .map((entry) => {
      if (entry.key !== key) return entry;
      return {
        ...entry,
        quantity: entry.quantity + delta,
      };
    })
    .filter((entry) => entry.quantity > 0);
}

/**
 * Generates an official WhatsApp multi-fragrance bundle inquiry URL from the Private Selection Tray.
 */
export function buildWhatsAppTrayInquiryUrl(
  items: PrivateTrayItem[],
  clientNote?: string,
  registeredEmail?: string
): string {
  const totalFlacons = items.reduce((sum, item) => sum + item.quantity, 0);
  const itemizedLines = items
    .map(
      (entry, idx) =>
        `${idx + 1}. ${entry.fragrance.house} — ${entry.fragrance.name} (${entry.fragrance.concentration}, ${entry.volume}) × ${entry.quantity} flacon [Archive Ref · ${resolveArchiveRefCode(entry.fragrance.name, entry.fragrance.batchCode)}]`
    )
    .join('\n');

  const emailPart = registeredEmail?.trim()
    ? `\n• Email Klien Terdaftar: ${registeredEmail.trim()}`
    : '';
  const notePart = clientNote?.trim()
    ? `\n• Catatan Kurasi Klien: ${clientNote.trim()}`
    : '';

  const message =
    `Halo Concierge VORVAN, saya ingin meminta penawaran harga paket privat (Private Tray Bundle Quotation) untuk ${items.length} varian (${totalFlacons} flacon) berikut:\n\n` +
    `${itemizedLines}\n` +
    `${emailPart}${notePart}\n\n` +
    `Mohon informasi ketersediaan alokasi di Vault beserta estimasi penawaran paket terbaiknya. Terima kasih.`;

  return `https://wa.me/${VORVAN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Filters the VORVAN fragrance catalog by Brand House and optional Gender category
 * (GENTLEMAN, FEMME, UNISEX).
 */
export function filterFragrancesByBrandAndGender(
  brandId: BrandHouseId,
  gender: GenderCategory | 'ALL'
): FragranceItem[] {
  const normalizedGender =
    gender === 'ALL' ? 'ALL' : (gender.trim().toUpperCase() as GenderCategory);
  return FRAGRANCE_CATALOG.filter((item) => {
    if (item.brandId !== brandId) return false;
    if (normalizedGender === 'ALL') return true;
    return item.gender.trim().toUpperCase() === normalizedGender;
  });
}

/**
 * Validates a single-field passwordless Concierge Email input.
 */
export function validateConciergeEmail(
  email: string,
  locale: SupportedLocale = 'ID'
): {
  valid: boolean;
  normalizedEmail: string;
  error?: string;
} {
  const clean = email.trim().toLowerCase();
  if (!clean) {
    const emptyErrors: Record<SupportedLocale, string> = {
      ID: 'Mohon masukkan alamat email aktif Anda untuk membuka akses penawaran privat.',
      EN: 'Please enter your active email address to unlock private quotation access.',
      FR: 'Veuillez saisir votre adresse e-mail active pour accéder aux devis privés.',
      AR: 'يرجى إدخال بريدك الإلكتروني النشط لفتح الوصول إلى عروض الأسعار الخاصة.',
      ZH: '请输入您的常用电子邮箱以解锁私人报价访问权限。',
    };
    return {
      valid: false,
      normalizedEmail: '',
      error: emptyErrors[locale] || emptyErrors.ID,
    };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(clean)) {
    const formatErrors: Record<SupportedLocale, string> = {
      ID: 'Format alamat email belum sesuai (contoh: nama@domain.com).',
      EN: 'Invalid email address format (example: name@domain.com).',
      FR: 'Format d’adresse e-mail invalide (exemple : nom@domaine.com).',
      AR: 'تنسيق البريد الإلكتروني غير صحيح (مثال: name@domain.com).',
      ZH: '电子邮箱格式不正确（示例：name@domain.com）。',
    };
    return {
      valid: false,
      normalizedEmail: clean,
      error: formatErrors[locale] || formatErrors.ID,
    };
  }
  return {
    valid: true,
    normalizedEmail: clean,
  };
}

/**
 * Generates a WhatsApp link for Niche Pre-Order Concierge requests (e.g., Xerjoff, Amouage).
 */
export function buildPreOrderWhatsAppUrl(params: {
  clientName: string;
  house: string;
  fragranceName: string;
  volume: string;
  notes?: string;
  locale?: SupportedLocale;
}): string {
  const locale = params.locale || 'ID';
  const cleanName = params.clientName.trim();
  const cleanHouse = params.house.trim();
  const cleanFragrance = params.fragranceName.trim();
  const cleanVolume = params.volume.trim() || '100 ml';

  let message: string;
  if (locale === 'EN') {
    const noteLine = params.notes?.trim() ? `\n• Special Notes: ${params.notes.trim()}` : '';
    message =
      `Hello VORVAN Pre-Order Concierge, I would like to submit a Private Sourcing / Niche Pre-Order request:\n\n` +
      `• Client Name: ${cleanName}\n` +
      `• Fragrance House: ${cleanHouse}\n` +
      `• Fragrance: ${cleanFragrance} (${cleanVolume})${noteLine}\n\n` +
      `Please advise on cargo arrival lead time and private quotation.`;
  } else if (locale === 'FR') {
    const noteLine = params.notes?.trim() ? `\n• Notes Particulières : ${params.notes.trim()}` : '';
    message =
      `Bonjour Conciergerie Pré-Commande VORVAN, je souhaite soumettre une demande de Sourcing Privé / Pré-Commande Niche :\n\n` +
      `• Client : ${cleanName}\n` +
      `• Maison : ${cleanHouse}\n` +
      `• Parfum : ${cleanFragrance} (${cleanVolume})${noteLine}\n\n` +
      `Merci de m'indiquer le délai d'arrivée estimé et votre devis privé.`;
  } else if (locale === 'AR') {
    const noteLine = params.notes?.trim() ? `\n• ملاحظات خاصة: ${params.notes.trim()}` : '';
    message =
      `مرحباً كونسيرج الطلب المسبق VORVAN، أرغب في تقديم طلب توريد خاص (Pre-Order):\n\n` +
      `• اسم العميل: ${cleanName}\n` +
      `• الدار العطرية: ${cleanHouse}\n` +
      `• العطر: ${cleanFragrance} (${cleanVolume})${noteLine}\n\n` +
      `يرجى إفادتي بالموعد التقديري لوصول الشحنة وعرض السعر الخاص.`;
  } else if (locale === 'ZH') {
    const noteLine = params.notes?.trim() ? `\n• 特别备注: ${params.notes.trim()}` : '';
    message =
      `您好 VORVAN 预订礼宾部，我想提交小众沙龙香私人寻货 / 预订申请：\n\n` +
      `• 客户姓名: ${cleanName}\n` +
      `• 品牌世家: ${cleanHouse}\n` +
      `• 香氛款式: ${cleanFragrance} (${cleanVolume})${noteLine}\n\n` +
      `请告知预计到货周期与私人报价。`;
  } else {
    const noteLine = params.notes?.trim()
      ? `\n• Catatan Khusus: ${params.notes.trim()}`
      : '';
    message =
      `Halo Concierge Pre-Order VORVAN, saya ingin mengajukan permintaan Private Sourcing / Pre-Order Niche:\n\n` +
      `• Nama Klien: ${cleanName}\n` +
      `• Fragrance House: ${cleanHouse}\n` +
      `• Nama Parfum: ${cleanFragrance} (${cleanVolume})${noteLine}\n\n` +
      `Mohon informasi estimasi waktu kedatangan kargo dan kuotasi harganya.`;
  }

  return `https://wa.me/${VORVAN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Formats integer Rupiah values into clean Indonesian currency representation.
 */
export function formatIDRCurrency(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return rounded < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

/**
 * Converts and formats an IDR amount automatically into the active language's currency
 * using live FX rates (with cached/fallback safety).
 * - ID -> Rp 7.650.000
 * - EN -> $478 USD
 * - FR -> €445 EUR
 * - AR -> AED 1,759
 * - ZH -> ¥3,477 CNY
 */
export function formatCurrency(
  amountIDR: number,
  lang: SupportedLocale = 'ID',
  customRates?: FxRates
): string {
  if (lang === 'ID') {
    return formatIDRCurrency(amountIDR);
  }
  const effectiveRates = customRates
    ? normalizeFxRates(customRates)
    : loadCachedFxRates();

  const formatCommaInt = (val: number): string =>
    Math.abs(Math.round(val))
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  const sign = amountIDR < 0 ? '-' : '';
  const absIDR = Math.abs(amountIDR || 0);

  switch (lang) {
    case 'EN': {
      const converted = Math.round(absIDR * effectiveRates.USD);
      return `${sign}$${formatCommaInt(converted)} USD`;
    }
    case 'FR': {
      const converted = Math.round(absIDR * effectiveRates.EUR);
      return `${sign}€${formatCommaInt(converted)} EUR`;
    }
    case 'AR': {
      const converted = Math.round(absIDR * effectiveRates.AED);
      return `${sign}AED ${formatCommaInt(converted)}`;
    }
    case 'ZH': {
      const converted = Math.round(absIDR * effectiveRates.CNY);
      return `${sign}¥${formatCommaInt(converted)} CNY`;
    }
    default:
      return formatIDRCurrency(amountIDR);
  }
}

export function formatIdrEquivalent(amountIDR: number): string {
  return `(≈ ${formatIDRCurrency(amountIDR)} IDR)`;
}

export interface AdminTab1PricingResult {
  retailPriceIDR: number;
  discountPct: number;
  unitCutIDR: number;
  dealPriceIDR: number;
  quantity: number;
  totalRetailIDR: number;
  totalCutIDR: number;
  subtotalIDR: number;
  extraDiscountIDR: number;
  shippingCostIDR: number;
  grandTotalIDR: number;
}

/**
 * 1. Real-time calculation when Admin changes "Diskon (%)" in Tab 1:
 * - Nominal Potongan (Hemat) = Math.round((Harga_Resmi_Ritel * (Diskon_Persen / 100)) / 5000) * 5000
 * - Harga Jual / Harga Deal VORVAN = Harga_Resmi_Ritel - Nominal_Potongan
 * - Total Tagihan Akhir (Grand Total) = (Harga_Jual_VORVAN * Qty) - Ekstra_Diskon_Closing + Ongkir
 */
export function calculateAdminTab1PricingFromDiscount(params: {
  retailPriceIDR: number;
  discountPct: number;
  quantity?: number;
  extraDiscountIDR?: number;
  shippingCostIDR?: number;
}): AdminTab1PricingResult {
  const retailPriceIDR = Math.max(0, Math.round(params.retailPriceIDR || 0));
  const discountPct = Math.max(
    0,
    Math.min(99, Number.isFinite(params.discountPct) ? params.discountPct : 0)
  );
  const quantity = Math.max(1, Math.round(params.quantity || 1));
  const extraDiscountIDR = Math.max(
    0,
    Math.round(params.extraDiscountIDR || 0)
  );
  const shippingCostIDR = Math.max(0, Math.round(params.shippingCostIDR || 0));

  const unitCutIDR =
    Math.round((retailPriceIDR * (discountPct / 100)) / 5000) * 5000;
  const dealPriceIDR = Math.max(0, retailPriceIDR - unitCutIDR);
  const totalRetailIDR = retailPriceIDR * quantity;
  const totalCutIDR = unitCutIDR * quantity;
  const subtotalIDR = dealPriceIDR * quantity;
  const grandTotalIDR = Math.max(
    0,
    subtotalIDR - extraDiscountIDR + shippingCostIDR
  );

  return {
    retailPriceIDR,
    discountPct,
    unitCutIDR,
    dealPriceIDR,
    quantity,
    totalRetailIDR,
    totalCutIDR,
    subtotalIDR,
    extraDiscountIDR,
    shippingCostIDR,
    grandTotalIDR,
  };
}

/**
 * 2. Real-time calculation when Admin changes "Harga Jual / Harga Deal (Rp)" manually in Tab 1:
 * - Nominal Potongan = Harga_Resmi_Ritel - Harga_Deal
 * - Diskon (%) = Math.round(((Harga_Resmi_Ritel - Harga_Deal) / Harga_Resmi_Ritel) * 100)
 * - Total Tagihan Akhir (Grand Total) = (Harga_Jual_VORVAN * Qty) - Ekstra_Diskon_Closing + Ongkir
 */
export function calculateAdminTab1PricingFromDealPrice(params: {
  retailPriceIDR: number;
  dealPriceIDR: number;
  quantity?: number;
  extraDiscountIDR?: number;
  shippingCostIDR?: number;
}): AdminTab1PricingResult {
  const retailPriceIDR = Math.max(0, Math.round(params.retailPriceIDR || 0));
  const dealPriceIDR = Math.max(0, Math.round(params.dealPriceIDR || 0));
  const quantity = Math.max(1, Math.round(params.quantity || 1));
  const extraDiscountIDR = Math.max(
    0,
    Math.round(params.extraDiscountIDR || 0)
  );
  const shippingCostIDR = Math.max(0, Math.round(params.shippingCostIDR || 0));

  const unitCutIDR = Math.max(0, retailPriceIDR - dealPriceIDR);
  const discountPct =
    retailPriceIDR > 0 && retailPriceIDR > dealPriceIDR
      ? Math.round(((retailPriceIDR - dealPriceIDR) / retailPriceIDR) * 100)
      : 0;
  const totalRetailIDR = retailPriceIDR * quantity;
  const totalCutIDR = unitCutIDR * quantity;
  const subtotalIDR = dealPriceIDR * quantity;
  const grandTotalIDR = Math.max(
    0,
    subtotalIDR - extraDiscountIDR + shippingCostIDR
  );

  return {
    retailPriceIDR,
    discountPct,
    unitCutIDR,
    dealPriceIDR,
    quantity,
    totalRetailIDR,
    totalCutIDR,
    subtotalIDR,
    extraDiscountIDR,
    shippingCostIDR,
    grandTotalIDR,
  };
}

/**
 * 3. Real-time calculation when Admin changes "Harga Resmi Ritel" in Tab 1:
 * Automatically recalculates Nominal Potongan (Rp 5.000 rounding), Harga Jual VORVAN,
 * Subtotal (Harga Jual * Qty), and Total Tagihan Akhir without needing to re-select the perfume.
 */
export function calculateAdminTab1PricingFromRetailPrice(params: {
  retailPriceIDR: number;
  discountPct: number;
  currentDealPriceIDR?: number;
  quantity?: number;
  extraDiscountIDR?: number;
  shippingCostIDR?: number;
}): AdminTab1PricingResult {
  const disc = Number(params.discountPct) || 0;
  if (disc > 0 && disc < 100) {
    return calculateAdminTab1PricingFromDiscount({
      retailPriceIDR: params.retailPriceIDR,
      discountPct: disc,
      quantity: params.quantity,
      extraDiscountIDR: params.extraDiscountIDR,
      shippingCostIDR: params.shippingCostIDR,
    });
  }
  return calculateAdminTab1PricingFromDealPrice({
    retailPriceIDR: params.retailPriceIDR,
    dealPriceIDR: params.currentDealPriceIDR || 0,
    quantity: params.quantity,
    extraDiscountIDR: params.extraDiscountIDR,
    shippingCostIDR: params.shippingCostIDR,
  });
}

/**
 * Calculates itemized subtotal, extra closing discount, and grand total for a Private Invoice.
 */
export function calculateInvoiceTotals(invoice: PrivateInvoice): {
  itemsSubtotalIDR: number;
  extraDiscountIDR: number;
  protectionTotalIDR: number;
  grandTotalIDR: number;
} {
  const itemsSubtotalIDR = invoice.items.reduce(
    (sum, item) => sum + item.unitPriceIDR * item.quantity,
    0
  );
  const extraDiscountIDR = Math.max(0, Math.round(invoice.extraDiscountIDR || 0));
  const protectionTotalIDR =
    invoice.shippingInsuranceIDR + invoice.woodenCratePackagingIDR;
  const grandTotalIDR = Math.max(
    0,
    itemsSubtotalIDR - extraDiscountIDR + protectionTotalIDR
  );

  return {
    itemsSubtotalIDR,
    extraDiscountIDR,
    protectionTotalIDR,
    grandTotalIDR,
  };
}

function toBase64Url(raw: string): string {
  const bytes = new TextEncoder().encode(raw);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof window !== 'undefined' && typeof window.btoa === 'function'
      ? window.btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  if (typeof window !== 'undefined' && typeof window.atob === 'function') {
    const binary = window.atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(padded, 'base64').toString('utf-8');
}

function encodeCourierShort(method: ShippingMethodType): string {
  const upper = (method || '').toUpperCase();
  if (
    upper.includes('COD') ||
    upper.includes('TATAP MUKA') ||
    upper.includes('INTERNAL')
  ) {
    return 'COD';
  }
  if (upper.includes('J&T') || upper.includes('JNT')) return 'JNT';
  if (upper.includes('SICEPAT') || upper === 'SCP') return 'SCP';
  if (upper.includes('PAXEL') || upper === 'PXL') return 'PXL';
  if (upper.includes('POS')) return 'POS';
  if (upper.includes('ANTERAJA') || upper === 'ANT') return 'ANT';
  return 'JNE';
}

function decodeCourierShort(code: string): ShippingMethodType {
  const clean = (code || '').trim().toUpperCase();
  if (
    clean === '5' ||
    clean === 'COD' ||
    clean.includes('TATAP MUKA') ||
    clean.includes('INTERNAL')
  ) {
    return 'COD / Tatap Muka';
  }
  if (clean === '1' || clean === 'JNT' || clean.includes('J&T')) {
    return 'J&T Express';
  }
  if (clean === '2' || clean === 'SCP' || clean.includes('SICEPAT')) {
    return 'SiCepat';
  }
  if (clean === '3' || clean === 'PXL' || clean.includes('PAXEL')) {
    return 'Paxel';
  }
  if (clean === '6' || clean === 'POS' || clean.includes('POS')) {
    return 'Pos Indonesia';
  }
  if (clean === '4' || clean === 'ANT' || clean.includes('ANTERAJA')) {
    return 'Anteraja';
  }
  return 'JNE';
}

/**
 * Encodes a CustomAdminOrder into an ultra-short pipe-delimited Base64url string for `?v=...`
 * Format: `invShort|fragField|priceField|statusDigit|courierShort|awb|buyerName|buyerCity|buyerEmail|buyerPhone`
 */
export function encodeSmartOrderParam(order: CustomAdminOrder): string {
  const sanitize = (val: string) => (val || '').replace(/\|/g, '/').trim();

  const rawInv = sanitize(order.invoiceId).toUpperCase();
  const invShort = rawInv.startsWith('INV-VRV-')
    ? rawInv.slice('INV-VRV-'.length)
    : rawInv;

  const exactIdx = FRAGRANCE_CATALOG.findIndex(
    (f) =>
      f.name.toLowerCase() === (order.fragranceName || '').trim().toLowerCase() &&
      f.house.toLowerCase() === (order.house || '').trim().toLowerCase()
  );
  const catalogIdx =
    exactIdx >= 0
      ? exactIdx
      : FRAGRANCE_CATALOG.findIndex(
          (f) =>
            f.name.toLowerCase() ===
            (order.fragranceName || '').trim().toLowerCase()
        );

  let fragField = '0';
  if (catalogIdx >= 0) {
    const item = FRAGRANCE_CATALOG[catalogIdx];
    const cleanVol = sanitize(order.volume || item.defaultVolume);
    const isDefaultVol =
      cleanVol.replace(/\s+/g, '').toLowerCase() ===
      item.defaultVolume.replace(/\s+/g, '').toLowerCase();
    fragField = isDefaultVol ? String(catalogIdx) : `${catalogIdx}:${cleanVol}`;
  } else {
    fragField = `~${sanitize(order.house)}~${sanitize(
      order.fragranceName
    )}~${sanitize(order.volume || '100ml')}`;
  }

  const priceK = Math.max(1, Math.round((order.dealPriceIDR || 0) / 1000));
  const shipK =
    typeof order.shippingCostIDR === 'number'
      ? Math.max(0, Math.round(order.shippingCostIDR / 1000))
      : undefined;
  const extraDisc = Math.max(0, Math.round(order.extraDiscountIDR || 0));
  const retailK =
    order.retailPriceIDR && order.retailPriceIDR > 0
      ? Math.max(0, Math.round(order.retailPriceIDR / 1000))
      : 0;
  const discPct =
    order.discountPct && order.discountPct > 0
      ? Math.max(0, Math.round(order.discountPct))
      : 0;
  const qty = Math.max(1, Math.round(order.quantity || 1));

  const defaultSku =
    catalogIdx >= 0 ? resolveVorvanSkuPricing(catalogIdx) : null;
  const hasCustomRetailOrDiscOrQty =
    qty > 1 ||
    (retailK > 0 && (!defaultSku || retailK * 1000 !== defaultSku.retail)) ||
    (discPct > 0 && (!defaultSku || discPct !== defaultSku.disc));

  const priceField = hasCustomRetailOrDiscOrQty
    ? `${priceK}:${shipK ?? 0}:${extraDisc}:${retailK}:${discPct}:${qty}`
    : extraDisc > 0
    ? `${priceK}:${shipK ?? 0}:${extraDisc}`
    : shipK !== undefined
    ? `${priceK}:${shipK}`
    : String(priceK);
  const statusDigit = order.status === 'PAID' ? '1' : '0';
  const isCod =
    typeof order.isCOD === 'boolean'
      ? order.isCOD
      : isCodShippingMethod(order.shippingMethod, order.awbNumber);
  const rawCourierCode = encodeCourierShort(order.shippingMethod);
  const courierCode = isCod
    ? 'COD'
    : rawCourierCode === 'COD'
    ? 'JNE'
    : rawCourierCode;
  const awb = isCod ? '' : sanitize(order.awbNumber || '');
  const buyer = sanitize(order.buyerName);
  const city = sanitize(order.buyerCity);

  const pipeFields = [
    invShort,
    fragField,
    priceField,
    statusDigit,
    courierCode,
    awb,
    buyer,
    city,
    sanitize(order.buyerEmail || ''),
    sanitize(order.buyerPhone || ''),
  ];

  const hasResiTs =
    typeof order.resiInputAt === 'number' && order.resiInputAt > 0;
  const isStage4Delivered =
    order.isDelivered === true ||
    (order.isDelivered !== false && order.shippingStageOverride === 4);
  const hasCreatedTs =
    typeof order.createdAtTimestampMs === 'number' &&
    order.createdAtTimestampMs > 0;
  const codAgreedFlag = isCod
    ? order.codTermsAgreed === false
      ? '0'
      : order.codTermsAgreed === true
      ? '1'
      : ''
    : '';

  if (hasResiTs || isStage4Delivered || hasCreatedTs || codAgreedFlag) {
    const resiB36 = hasResiTs ? Math.round(order.resiInputAt!).toString(36) : '';
    const overrideCode = isStage4Delivered ? '4' : '';
    const createdB36 = hasCreatedTs
      ? Math.round(order.createdAtTimestampMs!).toString(36)
      : '';
    if (createdB36 || codAgreedFlag) {
      pipeFields.push(
        `${resiB36}:${overrideCode}:${createdB36}:${codAgreedFlag}`
      );
    } else {
      pipeFields.push(overrideCode ? `${resiB36}:${overrideCode}` : resiB36);
    }
  }

  return toBase64Url(pipeFields.join('|'));
}

export const STORAGE_CHEATSHEET_DISCOUNTS_KEY =
  'vorvan_cheatsheet_81_discounts_v1';

/**
 * Calculates the rounded discount cut (Potongan, rounded to nearest Rp 5.000)
 * and final VORVAN deal price from a retail price and discount percentage (0..90%).
 */
export function computeCheatSheetRowFromDiscount(
  retailPriceIDR: number,
  discountPct: number
): { disc: number; cut: number; price: number } {
  const cleanRetail = Math.max(0, Math.round(Number(retailPriceIDR) || 0));
  const rawDisc = Number(discountPct);
  const disc = Number.isFinite(rawDisc)
    ? Math.max(0, Math.min(90, Math.round(rawDisc)))
    : 0;
  const cut = Math.min(
    cleanRetail,
    Math.round((cleanRetail * (disc / 100)) / 5000) * 5000
  );
  const price = Math.max(0, cleanRetail - cut);
  return { disc, cut, price };
}

/**
 * Loads saved custom discount percentage overrides (keyed by SKU `no` 1..83+) from localStorage.
 */
export function loadCheatSheetDiscountOverrides(): Record<number, number> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(STORAGE_CHEATSHEET_DISCOUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const result: Record<number, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const no = Number(k);
      const disc = Number(v);
      if (
        Number.isInteger(no) &&
        no >= 1 &&
        no <= VORVAN_81_CATALOG.length &&
        Number.isFinite(disc)
      ) {
        result[no] = Math.max(0, Math.min(90, Math.round(disc)));
      }
    }
    return result;
  } catch {
    return {};
  }
}

/**
 * Persists custom discount percentage overrides (keyed by SKU `no` 1..83+) to localStorage.
 */
export function saveCheatSheetDiscountOverrides(
  overrides: Record<number, number>
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const clean: Record<number, number> = {};
    for (const [k, v] of Object.entries(overrides || {})) {
      const no = Number(k);
      const disc = Number(v);
      if (
        Number.isInteger(no) &&
        no >= 1 &&
        no <= VORVAN_81_CATALOG.length &&
        Number.isFinite(disc)
      ) {
        clean[no] = Math.max(0, Math.min(90, Math.round(disc)));
      }
    }
    window.localStorage.setItem(
      STORAGE_CHEATSHEET_DISCOUNTS_KEY,
      JSON.stringify(clean)
    );
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Clears all custom Cheat Sheet discount overrides in localStorage back to original Excel defaults.
 */
export function resetCheatSheetDiscountOverrides(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STORAGE_CHEATSHEET_DISCOUNTS_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Applies any custom discount percentage override for a given SKU entry.
 */
export function applyCheatSheetDiscountOverride(
  sku: VorvanSkuPricingEntry,
  discountOverrides?: Record<number, number>
): VorvanSkuPricingEntry {
  const map = discountOverrides ?? loadCheatSheetDiscountOverrides();
  const customDisc = map?.[sku.no];
  if (typeof customDisc === 'number' && Number.isFinite(customDisc)) {
    const { disc, cut, price } = computeCheatSheetRowFromDiscount(
      sku.retail,
      customDisc
    );
    return {
      ...sku,
      disc,
      cut,
      price,
    };
  }
  return sku;
}

function normalizeVolumeKey(vol?: string): string {
  return (vol || '').toLowerCase().replace(/\s+/g, '').trim();
}

/**
 * Resolves official VORVAN SKU pricing & discount metadata by catalog index,
 * fragrance ID, or brand/perfume name, optionally matching a specific bottle volume
 * (`volumeVariants`) and applying any active Cheat Sheet discount override.
 */
export function resolveVorvanSkuPricing(
  catalogIdxOrIdOrName: number | string,
  discountOverrides?: Record<number, number>,
  volume?: string
): VorvanSkuPricingEntry | null {
  const normVol = normalizeVolumeKey(volume);
  const wrap = (entry: VorvanSkuPricingEntry | null | undefined) => {
    if (!entry) return null;
    let effectiveEntry = entry;
    if (normVol && entry.volumeVariants && entry.volumeVariants.length > 0) {
      const matchedVariant = entry.volumeVariants.find(
        (v) => normalizeVolumeKey(v.size) === normVol
      );
      if (matchedVariant) {
        effectiveEntry = {
          ...entry,
          size: matchedVariant.size,
          retail: matchedVariant.retail,
          disc: matchedVariant.disc,
          cut: matchedVariant.cut,
          price: matchedVariant.price,
        };
      }
    }
    return applyCheatSheetDiscountOverride(effectiveEntry, discountOverrides);
  };

  if (typeof catalogIdxOrIdOrName === 'number') {
    return wrap(VORVAN_81_CATALOG[catalogIdxOrIdOrName]);
  }

  const clean = (catalogIdxOrIdOrName || '').trim();
  if (!clean) return null;

  const byCatalogIdIdx = FRAGRANCE_CATALOG.findIndex((f) => f.id === clean);
  if (byCatalogIdIdx >= 0 && VORVAN_81_CATALOG[byCatalogIdIdx]) {
    return wrap(VORVAN_81_CATALOG[byCatalogIdIdx]);
  }

  const lower = clean.toLowerCase();
  const exactMatch = VORVAN_81_CATALOG.find(
    (p) =>
      `${p.brand} - ${p.name}`.toLowerCase() === lower ||
      `${p.brand} — ${p.name}`.toLowerCase() === lower ||
      p.name.toLowerCase() === lower
  );
  if (exactMatch) return wrap(exactMatch);

  // 1. Exact match in FRAGRANCE_CATALOG first (so "Donna Born in Roma" matches #81 instead of #80 "Donna Born in Roma Extradose")
  const byCatalogExactIdx = FRAGRANCE_CATALOG.findIndex(
    (f) =>
      f.name.toLowerCase() === lower ||
      f.id.toLowerCase() === lower ||
      `${f.house} - ${f.name}`.toLowerCase() === lower ||
      `${f.house} — ${f.name}`.toLowerCase() === lower
  );
  if (byCatalogExactIdx >= 0 && VORVAN_81_CATALOG[byCatalogExactIdx]) {
    return wrap(VORVAN_81_CATALOG[byCatalogExactIdx]);
  }

  // 2. Substring match in FRAGRANCE_CATALOG (e.g. "Baccarat Rouge 540 Extrait" -> "Baccarat Rouge 540 Extrait de Parfum")
  const byCatalogContainsIdx = FRAGRANCE_CATALOG.findIndex((f) =>
    f.name.toLowerCase().includes(lower)
  );
  if (byCatalogContainsIdx >= 0 && VORVAN_81_CATALOG[byCatalogContainsIdx]) {
    return wrap(VORVAN_81_CATALOG[byCatalogContainsIdx]);
  }

  const bySkuContains = VORVAN_81_CATALOG.find((p) =>
    p.name.toLowerCase().includes(lower)
  );
  if (bySkuContains) return wrap(bySkuContains);

  // Fallback: longest SKU name that is contained inside `lower`
  const reverseMatches = VORVAN_81_CATALOG.filter((p) =>
    lower.includes(p.name.toLowerCase())
  ).sort((a, b) => b.name.length - a.name.length);
  return wrap(reverseMatches[0]);
}

/**
 * Resolves the canonical VORVAN Archive Reference code (`VRV-[NomorSKU]`, e.g. `VRV-001`..`VRV-081`)
 * so legacy batch codes (such as `YSL-41M2`) are never displayed anywhere.
 */
export function resolveArchiveRefCode(
  fragranceNameOrIdx?: string | number,
  fallbackCode?: string
): string {
  const cleanFallback = (fallbackCode || '').trim().toUpperCase();
  if (/^VRV-0[0-8]\d$/.test(cleanFallback)) {
    return cleanFallback;
  }
  if (typeof fragranceNameOrIdx !== 'undefined' && fragranceNameOrIdx !== '') {
    const sku = resolveVorvanSkuPricing(fragranceNameOrIdx);
    if (sku && typeof sku.no === 'number') {
      return `VRV-${String(sku.no).padStart(3, '0')}`;
    }
  }
  if (/^VRV-\d{2,4}$/.test(cleanFallback)) {
    return cleanFallback;
  }
  return 'VRV-001';
}

/**
 * Auto-detects the flat shipping zone & cost based on the buyer's city or address text.
 */
export function autoDetectShippingZoneByCity(addressText: string): {
  zoneKey: ShippingZoneKey;
  label: string;
  cost: number;
} | null {
  const txt = (addressText || '').toLowerCase().trim();
  if (!txt) return null;

  if (/brebes|tegal|slawi|pemalang|cod/.test(txt)) {
    return { zoneKey: 'FREE_VIP', ...SHIPPING_ZONES.FREE_VIP };
  }
  if (
    /jakarta|bogor|depok|tangerang|bekasi|bandung|semarang|solo|jogja|yogyakarta|surabaya|malang|cirebon|purwokerto|pekalongan|jawa/.test(
      txt
    )
  ) {
    return { zoneKey: 'ZONA_1', ...SHIPPING_ZONES.ZONA_1 };
  }
  if (
    /bali|denpasar|medan|palembang|lampung|pekanbaru|batam|padang|pontianak|balikpapan|samarinda|banjarmasin|sumatera|kalimantan/.test(
      txt
    )
  ) {
    return { zoneKey: 'ZONA_2', ...SHIPPING_ZONES.ZONA_2 };
  }
  if (/makassar|manado|palu|kendari|lombok|mataram|kupang|sulawesi|ntb|ntt/.test(txt)) {
    return { zoneKey: 'ZONA_3', ...SHIPPING_ZONES.ZONA_3 };
  }
  if (/ambon|ternate|jayapura|sorong|merauke|timika|maluku|papua/.test(txt)) {
    return { zoneKey: 'ZONA_4', ...SHIPPING_ZONES.ZONA_4 };
  }
  return null;
}

/**
 * Filters the 81 SKU Cheat Sheet by search query and tier (ALL, 1..5),
 * applying any custom discount overrides per SKU.
 */
export function filterVorvanCheatSheet(
  searchQuery: string = '',
  tierFilter: string = 'ALL',
  discountOverrides?: Record<number, number>
): VorvanSkuPricingEntry[] {
  const q = (searchQuery || '').toLowerCase().trim();
  const overrides = discountOverrides ?? loadCheatSheetDiscountOverrides();
  return VORVAN_81_CATALOG.filter((item) => {
    const matchText =
      !q ||
      `${item.brand} ${item.name} ${item.gender} ${item.size}`
        .toLowerCase()
        .includes(q);
    const matchTier =
      !tierFilter ||
      tierFilter === 'ALL' ||
      String(item.tier) === String(tierFilter);
    return matchText && matchTier;
  }).map((item) => applyCheatSheetDiscountOverride(item, overrides));
}

/**
 * Decodes an ultra-short Base64url `?v=...` parameter (or legacy `?order=...` JSON) back into a CustomAdminOrder.
 */
export function decodeSmartOrderParam(encoded: string): CustomAdminOrder | null {
  try {
    const clean = encoded.trim();
    if (!clean) return null;

    // 1. Try decoding compact pipe-delimited format (`invShort|fragIdx|priceK|status|courier|awb|name|city`)
    try {
      const rawPipe = fromBase64Url(clean);
      if (rawPipe.includes('|')) {
        const parts = rawPipe.split('|');
        if (parts.length >= 7) {
          const [
            rawInvShort,
            fragField,
            priceKStr,
            statusDigit,
            courierCode,
            rawAwb,
            rawBuyer,
            rawCity = 'Indonesia',
            rawEmail = '',
            rawPhone = '',
            rawResiMeta = '',
          ] = parts;

          const invTrim = (rawInvShort || '').trim().toUpperCase();
          if (!invTrim || !(rawBuyer || '').trim()) return null;

          const invoiceId = invTrim.startsWith('INV-')
            ? invTrim
            : `INV-VRV-${invTrim}`;

          let house = 'Louis Vuitton';
          let fragranceName = 'Afternoon Swim';
          let concentration = 'Eau de Parfum';
          let volume = '100ml';
          let batchCode = 'VRV-001';
          let resolvedSku: VorvanSkuPricingEntry | null = null;

          if (fragField.startsWith('~')) {
            const customParts = fragField.slice(1).split('~');
            house = customParts[0] || 'VORVAN Private Selection';
            fragranceName = customParts[1] || 'Bespoke Fragrance';
            volume = customParts[2] || '100ml';
            resolvedSku = resolveVorvanSkuPricing(fragranceName, undefined, volume);
            batchCode = resolveArchiveRefCode(fragranceName);
          } else {
            const [idxPart, customVol] = fragField.split(':');
            const idx = parseInt(idxPart, 10);
            const safeIdx =
              !Number.isNaN(idx) && FRAGRANCE_CATALOG[idx] ? idx : 0;
            const item = FRAGRANCE_CATALOG[safeIdx];
            resolvedSku = resolveVorvanSkuPricing(safeIdx, undefined, customVol);
            if (item) {
              house = item.house;
              fragranceName = item.name;
              concentration = item.concentration;
              volume = customVol || resolvedSku?.size || item.defaultVolume;
              batchCode = resolveArchiveRefCode(safeIdx, item.batchCode);
            }
          }

          const [
            dealKPart,
            shipKPart,
            extraDiscPart,
            retailKPart,
            discPctPart,
            qtyPart,
          ] = (priceKStr || '').split(':');
          const dealPriceIDR = Math.round((Number(dealKPart) || 0) * 1000);
          const extraDiscountIDR = extraDiscPart
            ? Math.max(0, Math.round(Number(extraDiscPart) || 0))
            : 0;
          const decodedRetailIDR = retailKPart
            ? Math.max(0, Math.round((Number(retailKPart) || 0) * 1000))
            : 0;
          const decodedDiscPct = discPctPart
            ? Math.max(0, Math.round(Number(discPctPart) || 0))
            : 0;
          const quantity = qtyPart
            ? Math.max(1, Math.round(Number(qtyPart) || 1))
            : 1;
          const status: 'PENDING_PAYMENT' | 'PAID' =
            statusDigit === '1' ? 'PAID' : 'PENDING_PAYMENT';
          const shippingMethod = decodeCourierShort(courierCode);
          const isCod = isCodShippingMethod(shippingMethod, rawAwb);
          const awbNumber = isCod ? '' : (rawAwb || '').trim();

          const cleanCity = (rawCity || 'Indonesia').trim();
          const detectedZone = autoDetectShippingZoneByCity(cleanCity);
          const shippingCostIDR =
            shipKPart !== undefined && shipKPart !== ''
              ? Math.max(0, Math.round((Number(shipKPart) || 0) * 1000))
              : isCod
              ? 0
              : detectedZone?.cost ?? 0;

          const matchingZoneEntry = Object.values(SHIPPING_ZONES).find(
            (z) => z.cost === shippingCostIDR
          );
          const shippingLabel =
            detectedZone && detectedZone.cost === shippingCostIDR
              ? detectedZone.label
              : matchingZoneEntry?.label ||
                (shippingCostIDR === 0
                  ? SHIPPING_ZONES.FREE_VIP.label
                  : 'Pengiriman Berasuransi & Double-Wall Thermal Box');

          const finalDealPrice =
            dealPriceIDR > 0
              ? dealPriceIDR
              : resolvedSku?.price || 3850000;
          const retailPriceIDR =
            decodedRetailIDR > finalDealPrice
              ? decodedRetailIDR
              : resolvedSku && resolvedSku.retail > finalDealPrice
              ? resolvedSku.retail
              : Math.round(finalDealPrice / 0.72);
          const discountPct =
            decodedDiscPct > 0 && decodedDiscPct < 100
              ? decodedDiscPct
              : resolvedSku &&
                resolvedSku.price === finalDealPrice &&
                resolvedSku.retail === retailPriceIDR
              ? resolvedSku.disc
              : Math.max(
                  1,
                  Math.round(
                    ((retailPriceIDR - finalDealPrice) / retailPriceIDR) * 100
                  )
                );

          let decodedResiInputAt: number | undefined;
          let decodedStageOverride: 'AUTO' | 1 | 2 | 3 | 4 | undefined;
          let decodedCreatedAtMs: number | undefined;
          let decodedCodTermsAgreed: boolean | undefined;
          if (rawResiMeta && rawResiMeta.trim()) {
            const [resiB36Part, overridePart, createdB36Part, codAgreedPart] =
              rawResiMeta.trim().split(':');
            if (resiB36Part) {
              const parsedMs = parseInt(resiB36Part, 36);
              if (Number.isFinite(parsedMs) && parsedMs > 0) {
                decodedResiInputAt = parsedMs;
              }
            }
            if (overridePart === '4') {
              decodedStageOverride = 4;
            } else if (overridePart === 'AUTO') {
              decodedStageOverride = 'AUTO';
            }
            if (createdB36Part) {
              const parsedCreatedMs = parseInt(createdB36Part, 36);
              if (Number.isFinite(parsedCreatedMs) && parsedCreatedMs > 0) {
                decodedCreatedAtMs = parsedCreatedMs;
              }
            }
            if (codAgreedPart === '1') {
              decodedCodTermsAgreed = true;
            } else if (codAgreedPart === '0') {
              decodedCodTermsAgreed = false;
            }
          }

          const isStage4Delivered = decodedStageOverride === 4;
          const cleanDecodedAwb =
            !isCod &&
            awbNumber &&
            awbNumber.toUpperCase() !== invoiceId.toUpperCase() &&
            !awbNumber.toUpperCase().startsWith('INV-VRV-')
              ? awbNumber
              : '';
          const effectiveCreatedMs =
            decodedCreatedAtMs || decodedResiInputAt || Date.now();
          const effectiveCreatedAt = formatWibDateTimeFromMs(effectiveCreatedMs);
          const effectiveCodAgreed = isCod
            ? isStage4Delivered || status === 'PAID'
              ? true
              : decodedCodTermsAgreed
            : undefined;
          const codConfirmed = isCod
            ? isCodTermsConfirmed({
                invoiceId,
                isDelivered: isStage4Delivered,
                status,
                codTermsAgreed: effectiveCodAgreed,
              })
            : false;

          return {
            invoiceId,
            trackingId: cleanDecodedAwb || invoiceId,
            createdAt: effectiveCreatedAt,
            createdAtTimestampMs: decodedCreatedAtMs,
            buyerName: rawBuyer.trim(),
            buyerCity: cleanCity,
            buyerEmail: rawEmail.trim() || undefined,
            buyerPhone: rawPhone.trim() || undefined,
            house,
            fragranceName,
            concentration,
            volume,
            quantity,
            batchCode,
            dealPriceIDR: finalDealPrice,
            retailPriceIDR,
            discountPct,
            extraDiscountIDR: extraDiscountIDR > 0 ? extraDiscountIDR : undefined,
            shippingCostIDR,
            shippingLabel,
            shippingMethod,
            isCOD: isCod,
            codTermsAgreed: effectiveCodAgreed,
            isDelivered: isStage4Delivered,
            awbNumber: cleanDecodedAwb,
            resiInputAt: decodedResiInputAt,
            shippingStage: isStage4Delivered
              ? 4
              : isCod
              ? codConfirmed
                ? 3
                : 1
              : cleanDecodedAwb
              ? 3
              : 1,
            shippingStageOverride: isStage4Delivered ? 4 : 'AUTO',
            status,
          };
        }
      }
    } catch {
      // Fallback to legacy JSON decoder below
    }

    // 2. Fallback: Legacy JSON + encodeURIComponent decoder
    let decodedUri = '';
    if (typeof window !== 'undefined' && typeof window.atob === 'function') {
      decodedUri = window.atob(clean);
    } else {
      decodedUri = Buffer.from(clean, 'base64').toString('utf-8');
    }
    const json = decodeURIComponent(decodedUri);
    const parsed = JSON.parse(json) as CustomAdminOrder;
    if (parsed && parsed.invoiceId && parsed.buyerName) {
      const parsedIsCod =
        typeof parsed.isCOD === 'boolean'
          ? parsed.isCOD
          : isCodShippingMethod(parsed.shippingMethod, parsed.awbNumber);
      return {
        ...parsed,
        isCOD: parsedIsCod,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Automatically detects the base domain for official invoice and tracking links.
 * When running in AI Studio, Google User Content, or local development, defaults to the official
 * production deployment (https://vorvan-official.vercel.app).
 * When running on custom domains (.com, .id, or custom production hosts), dynamically adopts window.location.origin.
 */
export function getVorvanBaseDomain(): string {
  if (typeof window === 'undefined') {
    return 'https://vorvan-official.vercel.app';
  }
  const hostname = window.location.hostname || '';
  return (
    hostname.includes('aistudio') ||
    hostname.includes('googleusercontent') ||
    hostname === 'localhost'
  )
    ? 'https://vorvan-official.vercel.app'
    : window.location.origin;
}

export interface ParsedInvoiceUrlResult {
  isInvoiceRoute: boolean;
  isDirectLinkAutoOpen: boolean;
  invoiceId: string;
  smartOrder: CustomAdminOrder | null;
}

/**
 * Parses URL pathname, query string (`?inv=...`, `?id=...`, `?v=...`, `?order=...`),
 * and hash (`#inv=...`, `#id=...`, `#v=...`) to determine if the page was opened via
 * an Email or WhatsApp Invoice link that should auto-bypass the manual code entry screen.
 */
export function parseAutoOpenInvoiceUrl(
  pathname: string,
  search: string,
  hash: string = ''
): ParsedInvoiceUrlResult {
  const cleanPath = (pathname || '/').trim();
  const searchParams = new URLSearchParams(search || '');

  const rawHash = (hash || '').replace(/^#/, '').trim();
  const hashQueryStr = rawHash.includes('?')
    ? rawHash.slice(rawHash.indexOf('?') + 1)
    : rawHash.includes('=')
    ? rawHash.replace(/^\/+/, '')
    : '';
  const hashParams = new URLSearchParams(hashQueryStr);

  // 1. Check encrypted order data in ?inv=, ?v=, ?order=, #inv=, #v=, #order=
  const tokenCandidates = [
    searchParams.get('inv'),
    searchParams.get('v'),
    searchParams.get('order'),
    hashParams.get('inv'),
    hashParams.get('v'),
    hashParams.get('order'),
  ].filter((val): val is string => Boolean(val && val.trim()));

  let decodedSmartOrder: CustomAdminOrder | null = null;
  for (const candidate of tokenCandidates) {
    const decoded = decodeSmartOrderParam(candidate.trim());
    if (decoded) {
      decodedSmartOrder = decoded;
      break;
    }
  }

  // 2. Check explicit invoice code in ?id=, ?invoice=, ?invId=, #id=, /pay/..., or plain ?inv= / #inv=
  const rawSearchInv = (searchParams.get('inv') || '').trim();
  const rawHashInv = (hashParams.get('inv') || '').trim();
  const plainInvFromSearch =
    rawSearchInv && !decodeSmartOrderParam(rawSearchInv) ? rawSearchInv : '';
  const plainInvFromHash =
    rawHashInv && !decodeSmartOrderParam(rawHashInv) ? rawHashInv : '';

  const pathInvoiceId = cleanPath.startsWith('/pay/')
    ? decodeURIComponent(cleanPath.slice('/pay/'.length)).trim()
    : cleanPath.startsWith('/invoice/')
    ? decodeURIComponent(cleanPath.slice('/invoice/'.length)).trim()
    : '';

  const explicitId = (
    searchParams.get('id') ||
    searchParams.get('invoice') ||
    searchParams.get('invId') ||
    hashParams.get('id') ||
    hashParams.get('invoice') ||
    pathInvoiceId ||
    plainInvFromSearch ||
    plainInvFromHash ||
    ''
  )
    .trim()
    .toUpperCase();

  if (decodedSmartOrder && explicitId && explicitId.startsWith('INV-')) {
    decodedSmartOrder = {
      ...decodedSmartOrder,
      invoiceId: explicitId,
    };
  }

  const rawCodParam = (
    searchParams.get('cod') ||
    searchParams.get('isCOD') ||
    hashParams.get('cod') ||
    hashParams.get('isCOD') ||
    ''
  )
    .trim()
    .toLowerCase();

  if (decodedSmartOrder && (rawCodParam === '1' || rawCodParam === 'true' || rawCodParam === '0' || rawCodParam === 'false')) {
    const explicitCod = rawCodParam === '1' || rawCodParam === 'true';
    decodedSmartOrder = {
      ...decodedSmartOrder,
      isCOD: explicitCod,
      shippingMethod: explicitCod
        ? 'COD / Tatap Muka'
        : isCodShippingMethod(decodedSmartOrder.shippingMethod)
        ? 'JNE'
        : decodedSmartOrder.shippingMethod,
    };
  }

  const finalInvoiceId = (
    explicitId ||
    decodedSmartOrder?.invoiceId ||
    ''
  )
    .trim()
    .toUpperCase();

  const isDirectLinkAutoOpen = Boolean(decodedSmartOrder || finalInvoiceId);
  const isInvoiceRoute =
    isDirectLinkAutoOpen ||
    cleanPath === '/pay' ||
    cleanPath.startsWith('/pay/') ||
    cleanPath === '/invoice' ||
    cleanPath.startsWith('/invoice/');

  return {
    isInvoiceRoute,
    isDirectLinkAutoOpen,
    invoiceId: finalInvoiceId,
    smartOrder: decodedSmartOrder,
  };
}

/**
 * Generates an Auto-Open Smart Shareable URL (`?v=...&inv=...&id=...&cod=...`) for Email & WhatsApp/Telegram.
 * Uses dynamic domain detection so moving to custom domains (.com / .id) works seamlessly.
 */
export function buildSmartShareUrl(
  order: CustomAdminOrder,
  mode: 'invoice' | 'track',
  originOverride?: string
): string {
  const isCod =
    typeof order.isCOD === 'boolean'
      ? order.isCOD
      : isCodShippingMethod(order.shippingMethod, order.awbNumber);
  const normalizedOrder: CustomAdminOrder = {
    ...order,
    isCOD: isCod,
  };
  const token = encodeSmartOrderParam(normalizedOrder);
  const origin = originOverride || getVorvanBaseDomain();
  if (mode === 'invoice') {
    const cleanInvId = order.invoiceId.trim().toUpperCase();
    return `${origin}/pay/${cleanInvId}?v=${token}&inv=${token}&id=${encodeURIComponent(
      cleanInvId
    )}&cod=${isCod ? '1' : '0'}`;
  }
  const trackCode = (order.awbNumber || order.trackingId || order.invoiceId).trim();
  return `${origin}/track/${encodeURIComponent(trackCode)}?v=${token}&cod=${isCod ? '1' : '0'}`;
}


/**
 * Normalizes an Indonesian phone number to E.164 without plus (e.g., '0812...' -> '62812...').
 */
export function normalizeIndonesianPhoneNumber(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  return `62${digits}`;
}

/**
 * Real-time input formatter for Admin Tab 1 WhatsApp input:
 * Automatically turns leading `08...`, `+62...`, or `8...` into `628...`
 * while keeping partial prefixes (`0`, `+`, `+6`) and backspacing smooth.
 */
export function autoFormatIndonesianWhatsAppInput(raw: string): string {
  const cleaned = (raw || '').replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  const hasLeadingPlus = cleaned.startsWith('+');
  const digits = cleaned.replace(/\D/g, '');

  if (hasLeadingPlus) {
    if (!digits) return '+';
    if (digits === '6') return '+6';
    if (digits.startsWith('620')) return `62${digits.slice(3)}`;
    if (digits.startsWith('62')) return digits;
    if (digits.startsWith('0')) return `62${digits.slice(1)}`;
    return digits;
  }

  if (digits === '0') return '0';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('620')) {
    return `62${digits.slice(3)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('8') && digits.length >= 2) {
    return `62${digits}`;
  }
  return digits;
}

/**
 * Formats a stored client phone number into "+62..." display format for Invoice & PDF.
 * Returns empty string if input has no digits (e.g., fallback text label).
 */
export function formatRegisteredWhatsAppDisplay(phone?: string): string {
  const raw = (phone || '').trim();
  const digits = raw.replace(/\D/g, '');
  if (!digits || digits.length < 6) return '';
  const normalized = normalizeIndonesianPhoneNumber(digits);
  return normalized ? `+${normalized}` : '';
}

/**
 * Resolves the canonical public domain used inside WhatsApp invoice messages (`https://www.vorvanofficial.com/?inv=...`).
 * Defaults to `https://www.vorvanofficial.com` on preview/localhost/official hosts, and respects custom production origins.
 */
export function getVorvanWhatsAppInvoiceDomain(): string {
  if (typeof window === 'undefined') {
    return 'https://www.vorvanofficial.com';
  }
  const hostname = (window.location.hostname || '').toLowerCase();
  if (
    !hostname ||
    hostname.includes('aistudio') ||
    hostname.includes('googleusercontent') ||
    hostname === 'localhost' ||
    hostname.includes('vercel.app') ||
    hostname === 'vorvanofficial.com' ||
    hostname === 'www.vorvanofficial.com'
  ) {
    return 'https://www.vorvanofficial.com';
  }
  return window.location.origin;
}

/**
 * Builds the official luxury WhatsApp invoice message text with exact formatting requested by VORVAN Concierge.
 */
export function buildBuyerInvoiceWhatsAppMessage(
  order: CustomAdminOrder,
  originOverride?: string
): string {
  const baseDomain = (originOverride || getVorvanWhatsAppInvoiceDomain()).replace(
    /\/+$/,
    ''
  );
  const cleanInvId = (order.invoiceId || '').trim().toUpperCase();
  const invoiceUrl = `${baseDomain}/?inv=${encodeURIComponent(cleanInvId)}`;
  const qty = Math.max(1, Math.round(order.quantity || 1));
  const extraDisc = Math.max(0, Math.round(order.extraDiscountIDR || 0));
  const grandTotal = Math.max(
    0,
    order.dealPriceIDR * qty - extraDisc + (order.shippingCostIDR || 0)
  );
  const formattedTotal = formatIDRCurrency(grandTotal);

  const isCod =
    typeof order.isCOD === 'boolean'
      ? order.isCOD
      : isCodShippingMethod(order.shippingMethod, order.awbNumber);
  const hasAwb = hasValidCourierAwb(order);
  const shippingSummary = isCod
    ? 'VIP COD (Serah Terima Tatap Muka)'
    : hasAwb
    ? `Ekspedisi ${order.shippingMethod} (Resi: ${order.awbNumber})`
    : `Ekspedisi ${order.shippingMethod}`;
  const extraDiscLine =
    extraDisc > 0
      ? `• *Privilese VIP Voucher:* - ${formatIDRCurrency(extraDisc)}\n`
      : '';

  return (
    `*Salam hangat dari VORVAN Private Concierge ✨*\n\n` +
    `*Berikut adalah tautan Invoice Resmi untuk pesanan kurasi Anda:*\n` +
    `• *No. Invoice:* #${cleanInvId}\n` +
    `• *Klien:* ${order.buyerName}\n` +
    `• *Koleksi:* ${order.house} — ${order.fragranceName} (${order.volume || '100ml'}) (Qty: ${qty})\n` +
    `• *Metode Kirim:* ${shippingSummary}\n` +
    extraDiscLine +
    `• *Total Tagihan:* ${formattedTotal}\n\n` +
    `*Silakan buka tautan di bawah ini untuk melihat rincian pesanan, mengunduh dokumen Invoice PDF, menyetujui ketentuan kurasi, serta melakukan konfirmasi pembayaran:*\n` +
    `🔗 ${invoiceUrl}\n\n` +
    `*Terima kasih atas kepercayaan Anda kepada VORVAN Official.*`
  );
}

/**
 * Generates an official luxury 1-Click WhatsApp link targeting the buyer's phone number directly
 * (`https://wa.me/628...?text=...`) with the pre-filled VORVAN Private Concierge invoice message.
 */
export function buildBuyerInvoiceWhatsAppUrl(
  order: CustomAdminOrder,
  originOverride?: string
): string {
  const normalizedPhone = normalizeIndonesianPhoneNumber(order.buyerPhone || '');
  const message = buildBuyerInvoiceWhatsAppMessage(order, originOverride);
  const phoneTarget = normalizedPhone || VORVAN_WHATSAPP_NUMBER;
  return `https://wa.me/${phoneTarget}?text=${encodeURIComponent(message)}`;
}

/**
 * Formats the complete buyer & package shipping data string for 1-click clipboard copying by Admin
 * when preparing courier labels / AWB input:
 * `Penerima: [Nama] | WA: [No_WA] | Email: [Email] | Alamat: [Alamat Lengkap] | Item: [Parfum] (#[No_Invoice])`
 */
export function buildAdminPackageCopyText(order: CustomAdminOrder): string {
  const buyerName = (order.buyerName || '-').trim() || '-';
  const buyerPhone = (order.buyerPhone || '-').trim() || '-';
  const buyerEmail = (order.buyerEmail || '-').trim() || '-';
  const fullAddress = (order.buyerCity || '-').trim() || '-';
  const qty = Math.max(1, Math.round(order.quantity || 1));
  const volume = (order.volume || '100ml').trim();
  const qtyPart = qty > 1 ? ` × ${qty} Botol` : ` (${qty} Botol)`;
  const itemSummary = `${order.house} — ${order.fragranceName} ${volume}${qtyPart}`;
  const invId = (order.invoiceId || '').trim().toUpperCase();

  return `Penerima: ${buyerName} | WA: ${buyerPhone} | Email: ${buyerEmail} | Alamat: ${fullAddress} | Item: ${itemSummary} (#${invId})`;
}

/**
 * Builds a direct WhatsApp chat URL to the buyer's phone number so Admin can quickly message
 * the buyer regarding shipping / AWB / order updates.
 */
export function buildDirectBuyerWhatsAppUrl(order: CustomAdminOrder): string {
  const normalizedPhone = normalizeIndonesianPhoneNumber(order.buyerPhone || '');
  const phoneTarget = normalizedPhone || VORVAN_WHATSAPP_NUMBER;
  const qty = Math.max(1, Math.round(order.quantity || 1));
  const volume = (order.volume || '100ml').trim();
  const isCod =
    typeof order.isCOD === 'boolean'
      ? order.isCOD
      : isCodShippingMethod(order.shippingMethod, order.awbNumber);
  const hasAwb = hasValidCourierAwb(order);

  const resiLine = isCod
    ? `Metode Pengiriman: COD / Serah Terima Tatap Muka Langsung`
    : hasAwb
    ? `Kurir & No. Resi: ${order.shippingMethod} — ${order.awbNumber}`
    : `Kurir Pengiriman: ${order.shippingMethod}`;

  const message =
    `Halo ${order.buyerName}, kami dari VORVAN Official Concierge menghubungi Anda terkait pesanan #${order.invoiceId}:\n\n` +
    `• Item: ${order.house} — ${order.fragranceName} (${volume}) × ${qty}\n` +
    `• Alamat Tujuan: ${order.buyerCity}\n` +
    `• ${resiLine}\n\n` +
    `Terima kasih atas kepercayaan Anda pada VORVAN.`;

  return `https://wa.me/${phoneTarget}?text=${encodeURIComponent(message)}`;
}

export function buildInvoiceFromCustomOrder(
  order: CustomAdminOrder
): PrivateInvoice {
  const skuPricing = resolveVorvanSkuPricing(
    order.fragranceName,
    undefined,
    order.volume
  );
  const qty = Math.max(1, Math.round(order.quantity || 1));
  const dealPrice = order.dealPriceIDR || skuPricing?.price || 3850000;
  const unitRetailPriceIDR =
    order.retailPriceIDR && order.retailPriceIDR > dealPrice
      ? order.retailPriceIDR
      : skuPricing && skuPricing.retail > dealPrice
      ? skuPricing.retail
      : Math.round(dealPrice / 0.72);
  const retailPriceTotalIDR = unitRetailPriceIDR * qty;
  const discountPct =
    order.discountPct && order.discountPct > 0
      ? order.discountPct
      : skuPricing &&
        skuPricing.price === dealPrice &&
        skuPricing.retail === unitRetailPriceIDR
      ? skuPricing.disc
      : Math.max(
          1,
          Math.round(((unitRetailPriceIDR - dealPrice) / unitRetailPriceIDR) * 100)
        );

  const isCod =
    typeof order.isCOD === 'boolean'
      ? order.isCOD
      : isCodShippingMethod(order.shippingMethod, order.awbNumber);
  const effectiveShippingMethod: ShippingMethodType = isCod
    ? 'COD / Tatap Muka'
    : isCodShippingMethod(order.shippingMethod)
    ? 'JNE'
    : order.shippingMethod;
  const hasAwb = !isCod && hasValidCourierAwb(order);
  const detectedZone = autoDetectShippingZoneByCity(order.buyerCity);
  const shippingInsuranceIDR =
    typeof order.shippingCostIDR === 'number'
      ? order.shippingCostIDR
      : isCod
      ? 0
      : detectedZone?.cost ?? 0;

  const shippingLabel =
    order.shippingLabel ||
    detectedZone?.label ||
    (shippingInsuranceIDR === 0
      ? SHIPPING_ZONES.FREE_VIP.label
      : 'Pengiriman Berasuransi & Double-Wall Thermal Box');

  const resolvedProof = order.paymentProof || order.paymentProofUrl;
  const resolvedStatus = resolvedProof ? 'PAID' : order.status || 'PENDING_PAYMENT';

  const shippingNoteText = isCod
    ? `Metode Penyerahan: ${COD_FACE_TO_FACE_STATUS_LABEL}.`
    : hasAwb
    ? `Metode Pengiriman: ${effectiveShippingMethod} (Resi: ${order.awbNumber}). Dilengkapi garansi klaim video unboxing utuh tanpa jeda.`
    : `Metode Pengiriman: ${effectiveShippingMethod} (Resi diisi menyusul setelah pembayaran lunas & barang dikirim). Dilengkapi garansi klaim video unboxing utuh tanpa jeda.`;

  const sanitizedCreatedAt = sanitizeInvoiceCreatedAt(
    order.createdAt,
    order.createdAtTimestampMs || order.resiInputAt
  );
  const cleanInvKey = order.invoiceId.trim().toUpperCase();
  const storedCod = loadCodAgreedMap()[cleanInvKey];
  const resolvedCodAgreed = isCod
    ? resolvedStatus === 'PAID' || order.isDelivered || storedCod?.agreed
      ? true
      : order.codTermsAgreed
    : undefined;

  return {
    invoiceId: cleanInvKey,
    createdAt: sanitizedCreatedAt,
    expiresAt: '24 Jam Sejak Diterbitkan',
    buyerName: order.buyerName,
    buyerPhoneMasked: 'Private VIP Client',
    buyerPhone: order.buyerPhone || undefined,
    buyerEmail: order.buyerEmail || undefined,
    buyerCity: order.buyerCity,
    conciergeAdvisor: 'VORVAN Official Concierge',
    status: resolvedStatus,
    paidAt:
      resolvedStatus === 'PAID'
        ? order.paymentProofUploadedAt || sanitizedCreatedAt
        : undefined,
    paymentMethodUsed:
      resolvedStatus === 'PAID' ? 'Terverifikasi Concierge VORVAN' : undefined,
    shippingInsuranceIDR,
    woodenCratePackagingIDR: 0,
    retailPriceTotalIDR,
    discountPct,
    extraDiscountIDR: Math.max(0, Math.round(order.extraDiscountIDR || 0)),
    shippingLabel,
    shippingMethod: effectiveShippingMethod,
    courier: order.courier || effectiveShippingMethod,
    awbNumber: hasAwb
      ? (order.resi || order.trackingNumber || order.noResi || order.awbNumber || '').trim()
      : '',
    isCOD: isCod,
    isDelivered: Boolean(order.isDelivered),
    codTermsAgreed: resolvedCodAgreed,
    codTermsAgreedAt: order.codTermsAgreedAt || storedCod?.agreedAt,
    paymentProof: resolvedProof,
    paymentProofUrl: resolvedProof,
    paymentProofUploadedAt: order.paymentProofUploadedAt,
    notes: shippingNoteText,
    items: [
      {
        sku: resolveArchiveRefCode(order.fragranceName, order.batchCode),
        house: order.house,
        fragranceName: order.fragranceName,
        concentration: order.concentration || 'Eau de Parfum',
        volume: order.volume || skuPricing?.size || '100ml',
        batchCode: resolveArchiveRefCode(order.fragranceName, order.batchCode),
        quantity: qty,
        unitPriceIDR: dealPrice,
      },
    ],
  };
}

export interface CourierIntegrationMetadata {
  displayName: string;
  binderbyteCode: string;
  officialTrackUrl: string;
  portalLabel: string;
  isInternalCod: boolean;
}

/**
 * Resolves official courier tracking portal link, Binderbyte courier code, and display label
 * for JNE, J&T Express, SiCepat, Paxel, Pos Indonesia, Anteraja, or COD / Tatap Muka.
 */
export function resolveCourierMetadata(
  shippingMethod: string,
  awbNumber: string = ''
): CourierIntegrationMetadata {
  const upper = (shippingMethod || '').toUpperCase();
  const cleanAwb = (awbNumber || '').trim();

  if (isCodShippingMethod(shippingMethod, awbNumber)) {
    const waMsg = `Halo VORVAN Official Concierge, saya ingin mengatur koordinasi jadwal COD / Serah Terima Tatap Muka Langsung untuk pesanan saya.`;
    return {
      displayName: 'COD / Tatap Muka Langsung',
      binderbyteCode: '',
      officialTrackUrl: `https://wa.me/${VORVAN_WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`,
      portalLabel: 'Koordinasi Jadwal Tatap Muka VORVAN (WhatsApp VIP)',
      isInternalCod: true,
    };
  }

  if (upper.includes('J&T') || upper.includes('JNT')) {
    return {
      displayName: 'J&T Express',
      binderbyteCode: 'jnt',
      officialTrackUrl: 'https://jet.co.id/track',
      portalLabel: 'Portal Pelacakan Resmi J&T Express',
      isInternalCod: false,
    };
  }

  if (upper.includes('SICEPAT')) {
    return {
      displayName: 'SiCepat',
      binderbyteCode: 'sicepat',
      officialTrackUrl: 'https://www.sicepat.com/checkAwb',
      portalLabel: 'Portal Pelacakan Resmi SiCepat Ekspres',
      isInternalCod: false,
    };
  }

  if (upper.includes('PAXEL')) {
    return {
      displayName: 'Paxel',
      binderbyteCode: 'paxel',
      officialTrackUrl: 'https://paxel.co/id/lacak-kiriman',
      portalLabel: 'Portal Pelacakan Resmi Paxel',
      isInternalCod: false,
    };
  }

  if (upper.includes('POS')) {
    return {
      displayName: 'Pos Indonesia',
      binderbyteCode: 'pos',
      officialTrackUrl: 'https://www.posindonesia.co.id/id/tracking',
      portalLabel: 'Portal Pelacakan Resmi Pos Indonesia',
      isInternalCod: false,
    };
  }

  if (upper.includes('ANTERAJA')) {
    return {
      displayName: 'Anteraja',
      binderbyteCode: 'anteraja',
      officialTrackUrl: 'https://anteraja.id/tracking',
      portalLabel: 'Portal Pelacakan Resmi Anteraja',
      isInternalCod: false,
    };
  }

  void cleanAwb;
  return {
    displayName: 'JNE',
    binderbyteCode: 'jne',
    officialTrackUrl: 'https://www.jne.co.id/id/tracking/trace',
    portalLabel: 'Portal Pelacakan Resmi JNE Express',
    isInternalCod: false,
  };
}

/**
 * Builds the Binderbyte real-time Indonesian courier tracking API endpoint URL.
 */
export function buildBinderbyteTrackUrl(
  apiKey: string,
  courierCode: string,
  awbNumber: string
): string {
  return `https://api.binderbyte.com/v1/track?api_key=${encodeURIComponent(
    apiKey.trim()
  )}&courier=${encodeURIComponent(
    courierCode.trim().toLowerCase()
  )}&awb=${encodeURIComponent(awbNumber.trim())}`;
}

/**
 * Detects whether a buyer's destination city/address is on Java island (Pulau Jawa — 48h Stage 4 threshold)
 * vs Outside Java (Luar Jawa — 72h Stage 4 threshold).
 */
export function isJavaDestinationCity(addressText: string): boolean {
  const txt = (addressText || '').toLowerCase().trim();
  if (!txt) return true;
  if (
    /bali|denpasar|badung|gianyar|tabanan|buleleng|lombok|mataram|bima|sumbawa|ntb|ntt|kupang|labuan bajo|sumatera|sumatra|medan|palembang|lampung|bandar lampung|pekanbaru|batam|padang|bukittinggi|aceh|banda aceh|jambi|bengkulu|bangka|belitung|pangkalpinang|riau|tanjungpinang|kalimantan|pontianak|singkawang|balikpapan|samarinda|bontang|banjarmasin|banjarbaru|palangkaraya|tarakan|sulawesi|makassar|manado|bitung|palu|kendari|baubau|gorontalo|mamuju|parepare|maluku|ambon|ternate|tidore|papua|jayapura|sorong|merauke|timika|biak|manokwari|luar jawa/.test(
      txt
    )
  ) {
    return false;
  }
  const zone = autoDetectShippingZoneByCity(txt);
  if (
    zone &&
    (zone.zoneKey === 'ZONA_2' ||
      zone.zoneKey === 'ZONA_3' ||
      zone.zoneKey === 'ZONA_4')
  ) {
    return false;
  }
  return true;
}

/**
 * Automatically computes the current shipping stage (1..4):
 * - Stage 4 (`4/4 — PAKET TELAH DITERIMA OLEH PEMBELI`) is ONLY active when `order.isDelivered === true`
 *   (or explicit `shippingStageOverride === 4` when `isDelivered !== false`), i.e., when Admin clicks
 *   `[ ✅ KONFIRMASI PAKET TIBA / SELESAI (AKTIFKAN TAHAP 4) ]`.
 * - Khusus Pesanan COD (`COD / VIP Hand-Delivery`):
 *   • Jika pembeli COD belum mencentang persetujuan S&K di halaman Invoice (`codTermsAgreed === false`): Hanya Tahap 1 yang menyala (`1`).
 *   • Begitu pembeli COD sudah mencentang S&K (atau dikonfirmasi Admin) dan `isDelivered === false`: Otomatis nyalakan Tahap 1, 2, dan 3 (`3`).
 * - Khusus Pesanan Ekspedisi Reguler (JNE / J&T / Paxel / SiCepat / Pos / Anteraja):
 *   • Sebelum Nomor Resi Asli diinput Admin (meskipun sudah upload bukti bayar / Lunas): Tetap berada di Tahap 1 (`1`).
 *   • Setelah Nomor Resi Asli diinput Admin (dan `isDelivered` masih `false`): Otomatis berada di Tahap 3 (`3`).
 */
export function computeAutoShippingStage(
  order: CustomAdminOrder,
  nowMs: number = Date.now()
): 1 | 2 | 3 | 4 {
  void nowMs;
  if (
    order.isDelivered === true ||
    (order.isDelivered !== false && order.shippingStageOverride === 4)
  ) {
    return 4;
  }

  const isCod =
    typeof order.isCOD === 'boolean'
      ? order.isCOD
      : isCodShippingMethod(order.shippingMethod, order.awbNumber);

  if (isCod) {
    return isCodTermsConfirmed(order) ? 3 : 1;
  }

  if (!hasValidCourierAwb(order)) {
    return 1;
  }

  return 3;
}

/**
 * Field-Level Smart Merge between a local invoice (`localInv`) and a cloud/updated invoice (`cloudInv`).
 * Strictly prevents an empty local `resi: ""` from overwriting a populated cloud `resi`
 * (e.g. `JP 12312456`), while preserving delivery confirmation (Stage 4), PAID status,
 * courier, and paymentProof across browsers.
 */
export function mergeCloudAndLocalOrder(
  localInv: CustomAdminOrder,
  cloudInv?: CustomAdminOrder | null
): CustomAdminOrder {
  if (!cloudInv) {
    return syncOrderDynamicResiFields(localInv);
  }

  const cloudAwb = extractOrderAwb(cloudInv);
  const localAwb = extractOrderAwb(localInv);
  const cloudResiRaw = (
    cloudAwb ||
    cloudInv.resi ||
    cloudInv.trackingNumber ||
    cloudInv.noResi ||
    cloudInv.awbNumber ||
    ''
  ).trim();
  const localResiRaw = (
    localAwb ||
    localInv.resi ||
    localInv.trackingNumber ||
    localInv.noResi ||
    localInv.awbNumber ||
    ''
  ).trim();

  const cloudTs = Math.max(
    cloudInv.resiUpdatedAt || 0,
    cloudInv.updatedAt || 0,
    cloudInv.updatedAtMs || 0,
    cloudInv.resiInputAt || 0
  );
  const localTs = Math.max(
    localInv.resiUpdatedAt || 0,
    localInv.updatedAt || 0,
    localInv.updatedAtMs || 0,
    localInv.resiInputAt || 0
  );

  // If localInv explicitly has a non-empty valid AWB AND a strictly newer update timestamp than cloudInv,
  // respect the newer local resi/courier; otherwise ALWAYS prioritize cloudInv first!
  const localHasNewerAwb = Boolean(localAwb) && localTs > cloudTs;

  const isCodExplicit =
    (localHasNewerAwb ? localInv.isCOD : cloudInv.isCOD) ??
    (localHasNewerAwb ? cloudInv.isCOD : localInv.isCOD);

  const mergedResi = (
    localHasNewerAwb
      ? localAwb || cloudAwb || localResiRaw || cloudResiRaw
      : cloudAwb || localAwb || cloudResiRaw || localResiRaw
  ).trim();

  const mergedCourier = (
    (localHasNewerAwb
      ? localInv.courier ||
        localInv.shippingMethod ||
        cloudInv.courier ||
        cloudInv.shippingMethod
      : cloudInv.courier ||
        cloudInv.shippingMethod ||
        localInv.courier ||
        localInv.shippingMethod) || 'J&T Express'
  ) as ShippingMethodType;

  const hasAnyCourierResi = Boolean(
    mergedResi &&
      !mergedResi.toUpperCase().startsWith('INV-VRV-') &&
      !isCodShippingMethod(mergedCourier, mergedResi)
  );

  const isCod = hasAnyCourierResi
    ? false
    : typeof isCodExplicit === 'boolean'
    ? isCodExplicit
    : isCodShippingMethod(mergedCourier, mergedResi);

  const invKey = normalizeInvoiceIdKey(cloudInv.invoiceId || localInv.invoiceId);
  const proofsMap = loadPaymentProofsMap();
  const mapProof = invKey ? proofsMap[invKey] : undefined;
  const codAgreedEntry = invKey ? loadCodAgreedMap()[invKey] : undefined;

  const mergedProof =
    cloudInv.paymentProof ||
    cloudInv.paymentProofUrl ||
    localInv.paymentProof ||
    localInv.paymentProofUrl ||
    mapProof?.proofUrl ||
    null;
  const mergedProofUploadedAt =
    cloudInv.paymentProofUploadedAt ||
    localInv.paymentProofUploadedAt ||
    mapProof?.uploadedAt ||
    null;

  const mergedIsDelivered = Boolean(
    cloudInv.isDelivered ||
      localInv.isDelivered ||
      cloudInv.trackingStage === 4 ||
      localInv.trackingStage === 4 ||
      cloudInv.shippingStage === 4 ||
      localInv.shippingStage === 4 ||
      cloudInv.shippingStageOverride === 4 ||
      localInv.shippingStageOverride === 4
  );

  const cloudStatusUpper = String(cloudInv.status || '').toUpperCase();
  const localStatusUpper = String(localInv.status || '').toUpperCase();
  const mergedStatus: 'PENDING_PAYMENT' | 'PAID' =
    cloudStatusUpper === 'PAID' ||
    localStatusUpper === 'PAID' ||
    cloudStatusUpper === 'LUNAS' ||
    localStatusUpper === 'LUNAS' ||
    Boolean(mergedProof) ||
    mergedIsDelivered
      ? 'PAID'
      : 'PENDING_PAYMENT';

  const mergedCodAgreed = isCod
    ? mergedIsDelivered ||
      mergedStatus === 'PAID' ||
      Boolean(codAgreedEntry?.agreed) ||
      cloudInv.codTermsAgreed === true ||
      localInv.codTermsAgreed === true
      ? true
      : cloudInv.codTermsAgreed === false || localInv.codTermsAgreed === false
      ? false
      : undefined
    : undefined;

  const cloudCreatedClean =
    cloudInv.createdAt &&
    !cloudInv.createdAt.includes('Terverifikasi') &&
    cloudInv.createdAt !== 'Hari Ini · WIB'
      ? cloudInv.createdAt
      : '';
  const localCreatedClean =
    localInv.createdAt &&
    !localInv.createdAt.includes('Terverifikasi') &&
    localInv.createdAt !== 'Hari Ini · WIB'
      ? localInv.createdAt
      : '';
  const mergedCreatedMs =
    cloudInv.createdAtTimestampMs || localInv.createdAtTimestampMs;

  const mergedUpdatedAt =
    Math.max(
      cloudTs,
      localTs,
      cloudInv.updatedAt || 0,
      localInv.updatedAt || 0,
      cloudInv.updatedAtMs || 0,
      localInv.updatedAtMs || 0
    ) || undefined;
  const mergedResiUpdatedAt =
    Math.max(
      cloudInv.resiUpdatedAt || 0,
      localInv.resiUpdatedAt || 0,
      cloudInv.resiInputAt || 0,
      localInv.resiInputAt || 0
    ) || undefined;

  const finalResi = isCod ? '' : hasAnyCourierResi ? mergedResi : '';
  const stripUndefined = (obj: CustomAdminOrder): Partial<CustomAdminOrder> => {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined) {
        out[k] = v;
      }
    }
    return out as Partial<CustomAdminOrder>;
  };
  const baseObj =
    cloudTs >= localTs
      ? { ...stripUndefined(localInv), ...stripUndefined(cloudInv) }
      : { ...stripUndefined(cloudInv), ...stripUndefined(localInv) };

  return syncOrderDynamicResiFields({
    ...(baseObj as CustomAdminOrder),
    invoiceId: (cloudInv.invoiceId || localInv.invoiceId).trim().toUpperCase(),
    createdAt: sanitizeInvoiceCreatedAt(
      cloudCreatedClean ||
        localCreatedClean ||
        cloudInv.createdAt ||
        localInv.createdAt,
      mergedCreatedMs || cloudInv.resiInputAt || localInv.resiInputAt
    ),
    createdAtTimestampMs: mergedCreatedMs,
    shippingMethod: mergedCourier,
    courier: mergedCourier,
    isCOD: isCod,
    codTermsAgreed: mergedCodAgreed,
    codTermsAgreedAt:
      cloudInv.codTermsAgreedAt ||
      localInv.codTermsAgreedAt ||
      codAgreedEntry?.agreedAt,
    isDelivered: mergedIsDelivered,
    awbNumber: finalResi,
    resi: finalResi,
    trackingNumber: finalResi,
    noResi: finalResi,
    trackingId: finalResi || (cloudInv.invoiceId || localInv.invoiceId),
    resiInputAt:
      (localHasNewerAwb ? localInv.resiInputAt : cloudInv.resiInputAt) ??
      cloudInv.resiInputAt ??
      localInv.resiInputAt,
    resiUpdatedAt: mergedResiUpdatedAt,
    updatedAt: mergedUpdatedAt,
    updatedAtMs: mergedUpdatedAt,
    status: mergedStatus,
    paymentProof: mergedProof,
    paymentProofUrl: mergedProof,
    paymentProofUploadedAt: mergedProofUploadedAt,
  });
}

/**
 * Merges a stored/cloud CustomAdminOrder with a URL `smartOrder` without allowing
 * an older URL snapshot to overwrite updated AWB/Resi, courier, payment status,
 * payment proof, COD S&K agreement, or Stage 4 delivery confirmation.
 */
export function mergeStoredWithSmartOrder(
  stored: CustomAdminOrder,
  smart?: CustomAdminOrder | null
): CustomAdminOrder {
  if (!smart) {
    return syncOrderDynamicResiFields(stored);
  }
  return mergeCloudAndLocalOrder(smart, stored);
}

export function buildTrackingFromCustomOrder(
  rawOrder: CustomAdminOrder,
  nowMs: number = Date.now(),
  locale: SupportedLocale = 'ID'
): TrackingRecord {
  const order = mergeStoredWithSmartOrder(rawOrder, null);
  const isCod =
    typeof order.isCOD === 'boolean'
      ? order.isCOD
      : isCodShippingMethod(order.shippingMethod, order.awbNumber);
  const cleanAwb = extractOrderAwb(order);
  const hasAwb = Boolean(cleanAwb);
  const isDelivered =
    order.isDelivered === true ||
    (order.isDelivered !== false && order.shippingStageOverride === 4);
  const isPaid =
    isDelivered ||
    order.status === 'PAID' ||
    Boolean(order.paymentProof || order.paymentProofUrl);
  const codConfirmed = isCod ? isCodTermsConfirmed(order) : false;
  const stage = computeAutoShippingStage(order, nowMs);
  const courierMeta = resolveCourierMetadata(
    order.shippingMethod || order.courier || 'JNE',
    cleanAwb
  );
  const baseMs = order.createdAtTimestampMs || order.resiInputAt || nowMs;
  const resiBaseMs = order.resiInputAt || order.createdAtTimestampMs || nowMs;
  const tStage1 = order.createdAtTimestampMs
    ? formatWibDateTimeFromMs(baseMs)
    : sanitizeInvoiceCreatedAt(order.createdAt, baseMs);

  const perfumeNameFull = `${order.house} — ${order.fragranceName} (${order.volume})`;

  const trkLoc = {
    ID: {
      stage1Detail: `Unit ${perfumeNameFull} telah melewati pemeriksaan integritas kemasan luar, verifikasi kode batch, dan inspeksi kualitas segel Vault berlapis.`,
      stage4Pending: `Menunggu proses serah terima flacon parfum dan pengecekan fisik unit bersama ${order.buyerName} di ${order.buyerCity}.`,
      waitTnc: 'Menunggu Konfirmasi S&K pada Invoice',
      waitCodSched: 'Menunggu Konfirmasi Jadwal COD',
      waitHandover: 'Menunggu Konfirmasi Serah Terima',
      waitResiInput: 'Menunggu Input Nomor Resi Ekspedisi',
      waitPaymentDone: 'Menunggu Penyelesaian Pembayaran',
      waitDispatch: 'Menunggu Pengiriman',
      waitArrival: 'Menunggu Konfirmasi Paket Tiba',
      locVault: 'VORVAN Climate-Controlled Vault',
      locVaultDesk: 'VORVAN Private Vault & Dispatch Desk',
      locVipDispatch: `VORVAN VIP Dispatch · ${order.buyerCity}`,
      locVipTransit: `Jalur Pengantaran VIP → ${order.buyerCity}`,
      locIntercity: `Transit Hub Antar-Kota → ${order.buyerCity}`,
      locSorting: `Sorting Center & Transit Hub Antar-Kota → ${order.buyerCity}`,
      codM1Title: '1. Lolos QC Vault VORVAN (Inspeksi Fisik Botol & Fungsi Sprayer)',
      codM2Title: '2. Penjadwalan & Penyerahan Unit ke Kurir VIP COD VORVAN',
      codM2Detail: `Transaksi ini menggunakan layanan COD / VIP Hand-Delivery bersama klien (${order.buyerName}) di ${order.buyerCity} tanpa menggunakan kurir paket ekspedisi.`,
      codM3Title: `3. Dalam Pengantaran Kurir VIP COD menuju ${order.buyerCity}`,
      codM3Detail: `Unit sedang dalam pengantaran oleh Kurir VIP COD VORVAN menuju lokasi penerima (${order.buyerName} — ${order.buyerCity}).`,
      codM4Title: '4. Paket Telah Diterima oleh Pembeli',
      codM4Detail: `Proses serah terima flacon parfum secara langsung (VIP Hand-Delivery) dan pengecekan fisik unit di ${order.buyerCity} telah selesai diterima dengan baik oleh ${order.buyerName}.`,
      codService: 'COD / Tatap Muka Langsung',
      codAwb: 'Tanpa Resi Ekspedisi (Tatap Muka)',
      codStatusDone: '✅ PAKET TELAH DITERIMA OLEH PEMBELI — SELESAI',
      codStatusWait: '⏳ Menunggu Konfirmasi Persetujuan S&K & Jadwal COD pada Halaman Invoice',
      codStatusGo: COD_FACE_TO_FACE_STATUS_LABEL,
      codEtaDone: 'PAKET TELAH DITERIMA OLEH PEMBELI (SELESAI)',
      codEtaWait: 'Menunggu Konfirmasi Persetujuan S&K & Jadwal COD',
      codEtaGo: `Dalam Pengantaran Kurir VIP COD menuju ${order.buyerCity}`,
      codNote:
        '🤝 PROTOKOL INSPEKSI SERAH TERIMA COD: Silakan periksa keutuhan segel kemasan dan fungsi semprotan (sprayer) secara langsung bersama Kurir VIP VORVAN saat serah terima di tempat.',
      pendM1TitlePaid: '1. Pembayaran Terverifikasi — Unit Sedang Dikemas',
      pendM1TitleWait: '1. Invoice Diterbitkan — Menunggu Penyelesaian Pembayaran',
      pendM1DetailPaid: `Pembayaran telah terverifikasi dan unit sedang dikemas di Vault menunggu nomor resi ekspedisi ${courierMeta.displayName}.`,
      pendM1DetailWait: `Tagihan #${order.invoiceId} telah diterbitkan. Silakan selesaikan pembayaran dan unggah bukti transfer pada halaman Invoice.`,
      pendM2TitlePaid: '2. Menunggu Input Nomor Resi Ekspedisi',
      pendM2TitleWait: '2. Penyerahan ke Ekspedisi & Penerbitan Nomor Resi Asli',
      pendM2Detail:
        'Nomor resi ekspedisi akan muncul otomatis di halaman ini segera setelah paket dikirim dan resi diinput oleh Admin Concierge VORVAN.',
      pendM3Title: `3. Dalam Perjalanan menuju ${order.buyerCity}`,
      pendM3Detail: `Pelacakan perjalanan paket menuju ${order.buyerCity} akan aktif begitu Nomor Resi tersedia.`,
      pendAwbPaid: 'Sedang Dikemas di Vault (Menunggu Input Resi Ekspedisi)',
      pendAwbWait: 'Belum Tersedia (Menunggu Penyelesaian Pembayaran)',
      pendStatusPaid: 'STATUS: PEMBAYARAN DITERIMA · SEDANG DIKEMAS',
      pendStatusWait: PENDING_AWB_STATUS_LABEL,
      pendEtaPaid: 'Pembayaran Terverifikasi — Menunggu Nomor Resi Ekspedisi',
      pendEtaWait: 'Menunggu Penyelesaian Pembayaran',
      expS1: 'AUTO-TRACKING AKTIF — LOLOS QC VAULT VORVAN',
      expS2: `AUTO-TRACKING AKTIF — DISERAHKAN KE MANIFEST ${courierMeta.displayName.toUpperCase()}`,
      expS3: `🚚 Paket Sedang Dalam Perjalanan Menuju ${order.buyerCity} (Resi: ${cleanAwb || order.invoiceId})`,
      expS4: '✅ PAKET TELAH DITERIMA OLEH PEMBELI — SELESAI',
      expM2Title: '2. Penyerahan ke Ekspedisi & Penerbitan Nomor Resi Asli',
      expM2Detail: `Dikemas berlapis pelindung aman, dipasang segel wajib video unboxing utuh, dan diserahkan ke ekspedisi ${courierMeta.displayName} dengan Nomor Resi Asli (AWB: ${cleanAwb || order.invoiceId}).`,
      expM3Title: `3. Dalam Perjalanan menuju ${order.buyerCity}`,
      expM3Detail: `Paket dipindai pada jaringan distribusi ${courierMeta.displayName} dan sedang dalam perjalanan menuju Kota Tujuan (${order.buyerCity}).`,
      expM4Detail: `Pengiriman flacon parfum melalui kurir ${courierMeta.displayName} ke ${order.buyerCity} telah selesai diterima dengan baik oleh ${order.buyerName}.`,
      expEtaDone: 'PAKET TELAH DITERIMA OLEH PEMBELI (SELESAI)',
      expEtaLive: `Terintegrasi Manifest Resmi ${courierMeta.displayName}`,
      boxNote:
        'WAJIB VIDEO UNBOXING UTUH TANPA JEDA sejak paket masih tersegel untuk klaim garansi botol pecah atau semprotan/atomizer macet pabrik.',
    },
    EN: {
      stage1Detail: `Unit ${perfumeNameFull} has passed outer packaging integrity inspection, archive code verification, and multi-layered Vault seal quality checks.`,
      stage4Pending: `Awaiting flacon handover and physical inspection with ${order.buyerName} in ${order.buyerCity}.`,
      waitTnc: 'Awaiting T&C Confirmation on Invoice',
      waitCodSched: 'Awaiting COD Schedule Confirmation',
      waitHandover: 'Awaiting Handover Confirmation',
      waitResiInput: 'Awaiting Courier Tracking Number Input',
      waitPaymentDone: 'Awaiting Payment Settlement',
      waitDispatch: 'Awaiting Dispatch',
      waitArrival: 'Awaiting Delivery Confirmation',
      locVault: 'VORVAN Climate-Controlled Vault',
      locVaultDesk: 'VORVAN Private Vault & Dispatch Desk',
      locVipDispatch: `VORVAN VIP Dispatch · ${order.buyerCity}`,
      locVipTransit: `VIP Hand-Delivery Route → ${order.buyerCity}`,
      locIntercity: `Intercity Transit Hub → ${order.buyerCity}`,
      locSorting: `Sorting Center & Intercity Transit Hub → ${order.buyerCity}`,
      codM1Title: '1. Passed VORVAN Vault QC (Bottle & Sprayer Inspection)',
      codM2Title: '2. Scheduling & Handover to VORVAN VIP COD Courier',
      codM2Detail: `This order uses Face-to-Face VIP Hand-Delivery (COD) for client (${order.buyerName}) in ${order.buyerCity} without third-party expedition tracking.`,
      codM3Title: `3. Out for VIP COD Hand-Delivery to ${order.buyerCity}`,
      codM3Detail: `The unit is currently on its way with VORVAN VIP COD Courier to the recipient (${order.buyerName} — ${order.buyerCity}).`,
      codM4Title: '4. Package Received by Collector',
      codM4Detail: `Direct Face-to-Face VIP Hand-Delivery and physical unit inspection in ${order.buyerCity} have been completed successfully by ${order.buyerName}.`,
      codService: 'COD / Face-to-Face Hand-Delivery',
      codAwb: 'No Expedition AWB (Hand-Delivery)',
      codStatusDone: '✅ PACKAGE DELIVERED TO COLLECTOR — COMPLETED',
      codStatusWait: '⏳ Awaiting T&C Agreement & COD Schedule Confirmation on Invoice Page',
      codStatusGo: '🤝 COD / Direct Face-to-Face Hand-Delivery (In Progress)',
      codEtaDone: 'PACKAGE DELIVERED TO COLLECTOR (COMPLETED)',
      codEtaWait: 'Awaiting T&C Agreement & COD Confirmation',
      codEtaGo: `VIP COD Courier En Route to ${order.buyerCity}`,
      codNote:
        '🤝 COD HANDOVER INSPECTION PROTOCOL: Please inspect the intact packaging seal and sprayer function directly with our VORVAN VIP Courier upon handover.',
      pendM1TitlePaid: '1. Payment Verified — Unit Packing at Vault',
      pendM1TitleWait: '1. Invoice Issued — Awaiting Payment Settlement',
      pendM1DetailPaid: `Payment is verified and your fragrance is being packed at the Vault awaiting ${courierMeta.displayName} AWB issuance.`,
      pendM1DetailWait: `Invoice #${order.invoiceId} has been issued. Please settle payment and upload your transfer receipt on the Invoice page.`,
      pendM2TitlePaid: '2. Awaiting Expedition Tracking Number Input',
      pendM2TitleWait: '2. Courier Dispatch & Official Tracking Issuance',
      pendM2Detail:
        'Your official courier tracking number will appear here automatically once dispatched and updated by the VORVAN Concierge Admin.',
      pendM3Title: `3. In Transit to ${order.buyerCity}`,
      pendM3Detail: `Live transit tracking to ${order.buyerCity} activates as soon as the official tracking number is issued.`,
      pendAwbPaid: 'Packing at Vault (Awaiting Courier Tracking Number)',
      pendAwbWait: 'Unavailable (Awaiting Payment Settlement)',
      pendStatusPaid: 'STATUS: PAYMENT VERIFIED · PACKING AT VAULT',
      pendStatusWait: '⏳ Awaiting Payment / Packing (AWB Pending)',
      pendEtaPaid: 'Payment Verified — Awaiting Official Tracking Number',
      pendEtaWait: 'Awaiting Payment Settlement',
      expS1: 'AUTO-TRACKING ACTIVE — PASSED VORVAN VAULT QC',
      expS2: `AUTO-TRACKING ACTIVE — HANDED TO ${courierMeta.displayName.toUpperCase()} MANIFEST`,
      expS3: `🚚 Package In Transit to ${order.buyerCity} (AWB: ${cleanAwb || order.invoiceId})`,
      expS4: '✅ PACKAGE DELIVERED TO COLLECTOR — COMPLETED',
      expM2Title: '2. Handed Over to Courier & Official Tracking Issued',
      expM2Detail: `Secured in protective double-wall packaging with uncut 360° unboxing warranty seal and handed to ${courierMeta.displayName} (AWB: ${cleanAwb || order.invoiceId}).`,
      expM3Title: `3. In Transit to ${order.buyerCity}`,
      expM3Detail: `Scanned within the ${courierMeta.displayName} logistics network and en route to destination (${order.buyerCity}).`,
      expM4Detail: `Fragrance delivery via ${courierMeta.displayName} to ${order.buyerCity} has been successfully received by ${order.buyerName}.`,
      expEtaDone: 'PACKAGE DELIVERED TO COLLECTOR (COMPLETED)',
      expEtaLive: `Synced with Official ${courierMeta.displayName} Manifest`,
      boxNote:
        'UNCUT 360° UNBOXING VIDEO REQUIRED from sealed courier pouch for shattered bottle or factory atomizer defect warranty claims.',
    },
    FR: {
      stage1Detail: `L'unité ${perfumeNameFull} a passé le contrôle d'intégrité de l'emballage, la vérification du code d'archive et l'inspection multi-couches du sceau du Coffre.`,
      stage4Pending: `En attente de remise en main propre et d'inspection physique avec ${order.buyerName} à ${order.buyerCity}.`,
      waitTnc: 'En attente d’acceptation des CGV sur la Facture',
      waitCodSched: 'En attente de confirmation du créneau COD',
      waitHandover: 'En attente de confirmation de remise',
      waitResiInput: 'En attente du numéro de suivi transporteur',
      waitPaymentDone: 'En attente de règlement',
      waitDispatch: 'En attente d’expédition',
      waitArrival: 'En attente de confirmation de livraison',
      locVault: 'Coffre Climatisé VORVAN',
      locVaultDesk: 'Coffre Privé & Bureau d’Expédition VORVAN',
      locVipDispatch: `Expédition VIP VORVAN · ${order.buyerCity}`,
      locVipTransit: `Itinéraire Coursier VIP → ${order.buyerCity}`,
      locIntercity: `Plateforme de Transit Interurbaine → ${order.buyerCity}`,
      locSorting: `Centre de Tri & Transit → ${order.buyerCity}`,
      codM1Title: '1. Validé par le Contrôle Qualité Coffre VORVAN',
      codM2Title: '2. Planification & Remise au Coursier VIP COD VORVAN',
      codM2Detail: `Cette commande utilise la remise en main propre VIP COD pour (${order.buyerName}) à ${order.buyerCity}.`,
      codM3Title: `3. En cours de livraison par Coursier VIP COD vers ${order.buyerCity}`,
      codM3Detail: `Le flacon est en cours d'acheminement par notre Coursier VIP vers (${order.buyerName} — ${order.buyerCity}).`,
      codM4Title: '4. Colis Reçu par le Client',
      codM4Detail: `La remise en main propre VIP et l'inspection physique à ${order.buyerCity} ont été finalisées par ${order.buyerName}.`,
      codService: 'COD / Remise en Main Propre VIP',
      codAwb: 'Sans bordereau transporteur (Main propre)',
      codStatusDone: '✅ COLIS LIVRÉ AU CLIENT — TERMINÉ',
      codStatusWait: '⏳ En attente de validation des CGV & du créneau COD sur la Facture',
      codStatusGo: '🤝 COD / Remise en Main Propre VIP en Cours',
      codEtaDone: 'COLIS LIVRÉ AU CLIENT (TERMINÉ)',
      codEtaWait: 'En attente de validation des CGV COD',
      codEtaGo: `Coursier VIP COD en route vers ${order.buyerCity}`,
      codNote:
        '🤝 PROTOCOLE D’INSPECTION COD : Veuillez vérifier l’intégrité du sceau et le bon fonctionnement du vaporisateur directement avec le Coursier VIP VORVAN.',
      pendM1TitlePaid: '1. Paiement Vérifié — Préparation en Coffre',
      pendM1TitleWait: '1. Facture Émise — En Attente de Paiement',
      pendM1DetailPaid: `Paiement confirmé ; votre flacon est en cours de préparation avant remise à ${courierMeta.displayName}.`,
      pendM1DetailWait: `La facture #${order.invoiceId} a été émise. Veuillez finaliser le paiement et téléverser votre justificatif sur la page Facture.`,
      pendM2TitlePaid: '2. En Attente du Numéro de Suivi Transporteur',
      pendM2TitleWait: '2. Remise au Transporteur & Émission du Suivi',
      pendM2Detail:
        'Votre numéro de suivi officiel apparaîtra automatiquement ici dès l’expédition enregistrée par notre Conciergerie.',
      pendM3Title: `3. En Transit vers ${order.buyerCity}`,
      pendM3Detail: `Le suivi en temps réel vers ${order.buyerCity} s’activera dès la saisie du numéro de suivi.`,
      pendAwbPaid: 'Préparation en Coffre (Numéro de suivi en attente)',
      pendAwbWait: 'Indisponible (En attente de règlement)',
      pendStatusPaid: 'STATUT : PAIEMENT REÇU · PRÉPARATION EN COURS',
      pendStatusWait: '⏳ En attente de paiement / préparation',
      pendEtaPaid: 'Paiement Vérifié — Suivi en cours d’émission',
      pendEtaWait: 'En attente de règlement',
      expS1: 'SUIVI ACTIF — CONTRÔLE QUALITÉ COFFRE VALIDÉ',
      expS2: `SUIVI ACTIF — REMIS AU MANIFESTE ${courierMeta.displayName.toUpperCase()}`,
      expS3: `🚚 Colis en Transit vers ${order.buyerCity} (Suivi : ${cleanAwb || order.invoiceId})`,
      expS4: '✅ COLIS LIVRÉ AU CLIENT — TERMINÉ',
      expM2Title: '2. Remis au Transporteur & Bordereau Émis',
      expM2Detail: `Emballé avec protection thermique double paroi et remis à ${courierMeta.displayName} (Suivi : ${cleanAwb || order.invoiceId}).`,
      expM3Title: `3. En Transit vers ${order.buyerCity}`,
      expM3Detail: `Scanné sur le réseau ${courierMeta.displayName} en direction de ${order.buyerCity}.`,
      expM4Detail: `Livraison via ${courierMeta.displayName} à ${order.buyerCity} réceptionnée avec succès par ${order.buyerName}.`,
      expEtaDone: 'COLIS LIVRÉ AU CLIENT (TERMINÉ)',
      expEtaLive: `Synchronisé avec le Manifeste Officiel ${courierMeta.displayName}`,
      boxNote:
        'VIDÉO D’UNBOXING 360° SANS COUPURE OBLIGATOIRE dès l’ouverture du colis scellé pour toute réclamation bris de verre ou défaut de vaporisateur.',
    },
    AR: {
      stage1Detail: `اجتاز عطر ${perfumeNameFull} فحص سلامة التغليف الخارجي والتحقق من رمز الأرشيف وجودة الأختام متعددة الطبقات في خزانة VORVAN.`,
      stage4Pending: `بانتظار التسليم اليدوي والفحص الفعلي مع ${order.buyerName} في ${order.buyerCity}.`,
      waitTnc: 'بانتظار الموافقة على الشروط في صفحة الفاتورة',
      waitCodSched: 'بانتظار تأكيد موعد التسليم',
      waitHandover: 'بانتظار تأكيد الاستلام',
      waitResiInput: 'بانتظار إدخال رقم بوليصة الشحن',
      waitPaymentDone: 'بانتظار إتمام السداد',
      waitDispatch: 'بانتظار الشحن',
      waitArrival: 'بانتظار تأكيد الوصول',
      locVault: 'خزانة VORVAN المبردة والمحكمة',
      locVaultDesk: 'خزانة ومكتب إرسال VORVAN الخاص',
      locVipDispatch: `إرسال VIP · ${order.buyerCity}`,
      locVipTransit: `مسار مندوب VIP → ${order.buyerCity}`,
      locIntercity: `مركز العبور بين المدن → ${order.buyerCity}`,
      locSorting: `مركز الفرز والعبور → ${order.buyerCity}`,
      codM1Title: '1. اجتياز فحص جودة خزانة VORVAN',
      codM2Title: '2. جدولة وتسليم الشحنة إلى مندوب VIP COD',
      codM2Detail: `يتم تنفيذ هذا الطلب عبر خدمة التسليم المباشر يداً بيد للعميل (${order.buyerName}) في ${order.buyerCity}.`,
      codM3Title: `3. في الطريق مع مندوب VIP COD نحو ${order.buyerCity}`,
      codM3Detail: `الشحنة في طريقها الآن مع مندوب VIP إلى العميل (${order.buyerName} — ${order.buyerCity}).`,
      codM4Title: '4. تم استلام الشحنة من قبل المشتري',
      codM4Detail: `تم التسليم المباشر وفحص الزجاجة فعلياً في ${order.buyerCity} واستلامها بنجاح من قبل ${order.buyerName}.`,
      codService: 'الدفع عند الاستلام / تسليم VIP مباشر',
      codAwb: 'بدون رقم بوليصة شحن (تسليم مباشر)',
      codStatusDone: '✅ تم تسليم الشحنة للمشتري — مكتمل',
      codStatusWait: '⏳ بانتظار الموافقة على الشروط وتأكيد موعد COD في الفاتورة',
      codStatusGo: '🤝 تسليم VIP مباشر يداً بيد (قيد التوصيل)',
      codEtaDone: 'تم تسليم الشحنة للمشتري (مكتمل)',
      codEtaWait: 'بانتظار تأكيد شروط وموعد التسليم',
      codEtaGo: `في الطريق مع مندوب VIP نحو ${order.buyerCity}`,
      codNote:
        '🤝 بروتوكول فحص التسليم المباشر: يرجى التحقق من سلامة الختم وعمل البخاخ مباشرة مع مندوب VORVAN VIP عند الاستلام.',
      pendM1TitlePaid: '1. تم التحقق من الدفع — جاري التغليف في الخزانة',
      pendM1TitleWait: '1. تم إصدار الفاتورة — بانتظار إتمام السداد',
      pendM1DetailPaid: `تم التحقق من دفعتكم وجاري تغليف الزجاجة في الخزانة بانتظار بوليصة شحن ${courierMeta.displayName}.`,
      pendM1DetailWait: `تم إصدار الفاتورة #${order.invoiceId}. يرجى إتمام السداد ورفع إيصال التحويل في صفحة الفاتورة.`,
      pendM2TitlePaid: '2. بانتظار إدخال رقم بوليصة الشحن',
      pendM2TitleWait: '2. التسليم لشركة الشحن وإصدار البوليصة',
      pendM2Detail:
        'سيظهر رقم التتبع الرسمي تلقائياً هنا فور تسليم الطرد وإدخال البوليصة من قبل فريق الكونسيرج.',
      pendM3Title: `3. في الطريق نحو ${order.buyerCity}`,
      pendM3Detail: `سيتم تفعيل تتبع الشحنة نحو ${order.buyerCity} فور توفر رقم التتبع.`,
      pendAwbPaid: 'قيد التغليف في الخزانة (بانتظار رقم الشحن)',
      pendAwbWait: 'غير متوفر (بانتظار إتمام السداد)',
      pendStatusPaid: 'الحالة: تم تأكيد الدفع · جاري التغليف',
      pendStatusWait: '⏳ بانتظار الدفع / التغليف (البوليصة قيد الإصدار)',
      pendEtaPaid: 'تم تأكيد الدفع — بانتظار رقم التتبع الرسمي',
      pendEtaWait: 'بانتظار إتمام السداد',
      expS1: 'التتبع التلقائي نشط — اجتياز فحص الخزانة',
      expS2: `التتبع التلقائي نشط — تم التسليم إلى ${courierMeta.displayName.toUpperCase()}`,
      expS3: `🚚 الشحنة في الطريق نحو ${order.buyerCity} (رقم الشحنة: ${cleanAwb || order.invoiceId})`,
      expS4: '✅ تم تسليم الشحنة للمشتري — مكتمل',
      expM2Title: '2. التسليم لشركة الشحن وإصدار رقم التتبع الرسمي',
      expM2Detail: `تم التغليف العازل وإرفاق ختم ضمان فتح الصندوق والتسليم إلى ${courierMeta.displayName} (بوليصة: ${cleanAwb || order.invoiceId}).`,
      expM3Title: `3. في الطريق نحو ${order.buyerCity}`,
      expM3Detail: `تم مسح الطرد في شبكة ${courierMeta.displayName} وهو في طريقه إلى ${order.buyerCity}.`,
      expM4Detail: `تم توصيل الشحنة عبر ${courierMeta.displayName} إلى ${order.buyerCity} واستلامها بنجاح من قبل ${order.buyerName}.`,
      expEtaDone: 'تم تسليم الشحنة للمشتري (مكتمل)',
      expEtaLive: `متصل ببيان الشحن الرسمي ${courierMeta.displayName}`,
      boxNote:
        'مطلوب فيديو فتح صندوق كامل بدون تقطيع من لحظة وجود الختم لطلبات ضمان كسر الزجاجة أو عطل البخاخ المصنعي.',
    },
    ZH: {
      stage1Detail: `${perfumeNameFull} 已通过外盒完整性查验、档案编码核验及金库多层密封品质检查。`,
      stage4Pending: `等待与 ${order.buyerName} 于 ${order.buyerCity} 进行面交及实物查验。`,
      waitTnc: '等待在账单页面勾选同意条款',
      waitCodSched: '等待确认面交配送日程',
      waitHandover: '等待确认当面签收',
      waitResiInput: '等待录入快递单号',
      waitPaymentDone: '等待完成付款',
      waitDispatch: '等待发出',
      waitArrival: '等待签收确认',
      locVault: 'VORVAN 恒温私人金库',
      locVaultDesk: 'VORVAN 金库品控与调度中心',
      locVipDispatch: `VORVAN VIP 专送调度 · ${order.buyerCity}`,
      locVipTransit: `VIP 专员派送路线 → ${order.buyerCity}`,
      locIntercity: `城际转运枢纽 → ${order.buyerCity}`,
      locSorting: `分拣中心与跨城转运枢纽 → ${order.buyerCity}`,
      codM1Title: '1. 通过 VORVAN 金库品控（瓶身及喷头检测）',
      codM2Title: '2. 安排日程并交付 VORVAN VIP 面交专员',
      codM2Detail: `此订单采用同城 VIP 当面验货交付（客户端：${order.buyerName} · ${order.buyerCity}），无需第三方快递单号。`,
      codM3Title: `3. VIP 专员正前往 ${order.buyerCity} 派送途中`,
      codM3Detail: `VIP 专员正携货前往收件人处（${order.buyerName} — ${order.buyerCity}）。`,
      codM4Title: '4. 买家已当面签收确认',
      codM4Detail: `于 ${order.buyerCity} 的 VIP 当面交接与实物检验已由 ${order.buyerName} 顺利完成。`,
      codService: 'VIP 当面交付 / 货到验货付款',
      codAwb: '无需第三方快递单号（专员面交）',
      codStatusDone: '✅ 买家已签收完成',
      codStatusWait: '⏳ 等待在账单页确认条款与 VIP 面交时间',
      codStatusGo: '🤝 VIP 当面专送派送中',
      codEtaDone: '买家已签收完成',
      codEtaWait: '等待确认面交条款与时间',
      codEtaGo: `VIP 专员正派送前往 ${order.buyerCity}`,
      codNote:
        '🤝 VIP 面交验货协议：当面交接时请与 VORVAN VIP 专员一同查验密封完整性与喷头喷雾功能。',
      pendM1TitlePaid: '1. 付款已核验 — 金库正在封装',
      pendM1TitleWait: '1. 账单已签发 — 等待完成付款',
      pendM1DetailPaid: `付款已确认，您的香水正在金库封装，等待交接 ${courierMeta.displayName} 签发运单号。`,
      pendM1DetailWait: `账单 #${order.invoiceId} 已签发，请在账单页面完成付款并上传付款凭证。`,
      pendM2TitlePaid: '2. 等待录入快递单号',
      pendM2TitleWait: '2. 交付承运商并签发官方运单',
      pendM2Detail: '货物发出且管理礼宾部录入单号后，官方物流单号将在此页面自动显示。',
      pendM3Title: `3. 正在运往 ${order.buyerCity}`,
      pendM3Detail: `运单号签发后，前往 ${order.buyerCity} 的实时路线追踪将自动开启。`,
      pendAwbPaid: '金库封装中（等待录入快递单号）',
      pendAwbWait: '暂未签发（等待完成付款）',
      pendStatusPaid: '状态：已核验付款 · 正在封装',
      pendStatusWait: '⏳ 等待付款 / 封装中（运单暂未录入）',
      pendEtaPaid: '已核验付款 — 等待官方运单号',
      pendEtaWait: '等待完成付款',
      expS1: '自动追踪已激活 — 通过 VORVAN 金库质检',
      expS2: `自动追踪已激活 — 已交付 ${courierMeta.displayName.toUpperCase()} 清单`,
      expS3: `🚚 包裹正发往 ${order.buyerCity}（运单号：${cleanAwb || order.invoiceId}）`,
      expS4: '✅ 买家已签收完成',
      expM2Title: '2. 交付快递并签发官方运单号',
      expM2Detail: `已完成双层防震保温封装并加贴开箱保障封条，交由 ${courierMeta.displayName} 承运（单号：${cleanAwb || order.invoiceId}）。`,
      expM3Title: `3. 正在运往 ${order.buyerCity}`,
      expM3Detail: `包裹已在 ${courierMeta.displayName} 网络扫描，正发往目的地 ${order.buyerCity}。`,
      expM4Detail: `由 ${courierMeta.displayName} 承运发往 ${order.buyerCity} 的香氛包裹已由 ${order.buyerName} 顺利签收。`,
      expEtaDone: '买家已签收完成',
      expEtaLive: `已同步 ${courierMeta.displayName} 官方运单系统`,
      boxNote:
        '请务必从外包装封条完好状态开始录制 360° 无剪辑开箱视频，以作为玻璃破损或喷头原厂故障质保凭证。',
    },
  };

  const L = trkLoc[locale] || trkLoc.ID;

  // Determine the 4 dynamic conditions (A, B, C, D)
  const orderCondition = isDelivered
    ? 'D_DELIVERED'
    : isCod
    ? codConfirmed
      ? 'C_IN_TRANSIT'
      : 'A_UNPAID'
    : hasAwb
    ? 'C_IN_TRANSIT'
    : isPaid
    ? 'B_PAID_PACKING'
    : 'A_UNPAID';

  // 1. Dedicated Face-to-Face COD / VIP Hand-Delivery Logic (No Expedition AWB)
  if (isCod) {
    const codMilestones: TrackingMilestone[] = [
      {
        timestamp: tStage1,
        location: L.locVault,
        title: L.codM1Title,
        detail: L.stage1Detail,
        completed: stage >= 1,
        current: stage === 1,
      },
      {
        timestamp:
          stage >= 2
            ? order.codTermsAgreedAt || formatWibDateTimeFromMs(baseMs + 2 * 60000)
            : L.waitTnc,
        location: L.locVipDispatch,
        title: L.codM2Title,
        detail: L.codM2Detail,
        completed: stage >= 2,
        current: stage === 2,
      },
      {
        timestamp:
          stage >= 3
            ? formatWibDateTimeFromMs(baseMs + 5 * 60000)
            : L.waitCodSched,
        location: L.locVipTransit,
        title: L.codM3Title,
        detail: L.codM3Detail,
        completed: stage >= 3,
        current: stage === 3,
      },
      {
        timestamp:
          stage >= 4
            ? order.paymentProofUploadedAt || formatWibDateTimeFromMs(nowMs)
            : L.waitHandover,
        location: order.buyerCity,
        title: L.codM4Title,
        detail: stage >= 4 ? L.codM4Detail : L.stage4Pending,
        completed: stage >= 4,
        current: stage === 4,
      },
    ];

    return {
      trackingId: order.invoiceId,
      invoiceId: order.invoiceId,
      recipientName: order.buyerName,
      destination: order.buyerCity,
      courierService: L.codService,
      awbNumber: L.codAwb,
      fragranceSummary: perfumeNameFull,
      statusLabel:
        stage >= 4
          ? L.codStatusDone
          : !codConfirmed
          ? L.codStatusWait
          : L.codStatusGo,
      estimatedArrival:
        stage >= 4
          ? L.codEtaDone
          : !codConfirmed
          ? L.codEtaWait
          : L.codEtaGo,
      vaultSealCode: `SEAL-${order.invoiceId.toUpperCase()}`,
      boxInspectionNote: L.codNote,
      milestones: codMilestones,
      createdAtTimestampMs: order.createdAtTimestampMs,
      courierOfficialUrl: courierMeta.officialTrackUrl,
      binderbyteCourierCode: '',
      isCodFaceToFace: true,
      isAwbPending: false,
      orderCondition,
      isPaid: stage >= 4 ? true : isPaid,
      isDelivered,
      codTermsAgreed: codConfirmed,
    };
  }

  // 2. Expedition Order BEFORE Admin Inputs Follow-Up AWB
  if (!hasAwb && stage < 4) {
    const pendingMilestones: TrackingMilestone[] = [
      {
        timestamp: tStage1,
        location: L.locVaultDesk,
        title: isPaid ? L.pendM1TitlePaid : L.pendM1TitleWait,
        detail: `${L.stage1Detail} ${isPaid ? L.pendM1DetailPaid : L.pendM1DetailWait}`,
        completed: true,
        current: true,
      },
      {
        timestamp: isPaid ? L.waitResiInput : L.waitPaymentDone,
        location: `Manifest ${courierMeta.displayName}`,
        title: isPaid ? L.pendM2TitlePaid : L.pendM2TitleWait,
        detail: L.pendM2Detail,
        completed: false,
        current: false,
      },
      {
        timestamp: L.waitDispatch,
        location: L.locIntercity,
        title: L.pendM3Title,
        detail: L.pendM3Detail,
        completed: false,
        current: false,
      },
      {
        timestamp: L.waitHandover,
        location: order.buyerCity,
        title: L.codM4Title,
        detail: L.stage4Pending,
        completed: false,
        current: false,
      },
    ];

    return {
      trackingId: order.invoiceId,
      invoiceId: order.invoiceId,
      recipientName: order.buyerName,
      destination: order.buyerCity,
      courierService: courierMeta.displayName,
      awbNumber: isPaid ? L.pendAwbPaid : L.pendAwbWait,
      fragranceSummary: perfumeNameFull,
      statusLabel: isPaid ? L.pendStatusPaid : L.pendStatusWait,
      estimatedArrival: isPaid ? L.pendEtaPaid : L.pendEtaWait,
      vaultSealCode: `SEAL-${order.invoiceId.toUpperCase()}`,
      boxInspectionNote: L.boxNote,
      milestones: pendingMilestones,
      createdAtTimestampMs: order.createdAtTimestampMs,
      courierOfficialUrl: courierMeta.officialTrackUrl,
      binderbyteCourierCode: '',
      isCodFaceToFace: false,
      isAwbPending: true,
      orderCondition,
      isPaid,
      isDelivered: false,
    };
  }

  // 3. Expedition Order WITH Valid AWB Entered by Admin
  const tStage2 = order.resiInputAt
    ? formatWibDateTimeFromMs(order.resiInputAt)
    : order.createdAtTimestampMs
    ? formatWibDateTimeFromMs(resiBaseMs + 4 * 60000)
    : tStage1;
  const tStage3 =
    stage >= 3
      ? formatWibDateTimeFromMs(resiBaseMs + 5 * 60000)
      : L.waitDispatch;
  const tStage4 =
    stage >= 4 ? formatWibDateTimeFromMs(nowMs) : L.waitArrival;

  const stageLabels: Record<1 | 2 | 3 | 4, string> = {
    1: L.expS1,
    2: L.expS2,
    3: L.expS3,
    4: L.expS4,
  };

  const milestones: TrackingMilestone[] = [
    {
      timestamp: tStage1,
      location: L.locVault,
      title: L.codM1Title,
      detail: L.stage1Detail,
      completed: stage >= 1,
      current: stage === 1,
    },
    {
      timestamp: tStage2,
      location: `Manifest ${courierMeta.displayName} · VORVAN Dispatch Hub`,
      title: L.expM2Title,
      detail: L.expM2Detail,
      completed: stage >= 2,
      current: stage === 2,
    },
    {
      timestamp: tStage3,
      location: L.locSorting,
      title: L.expM3Title,
      detail: L.expM3Detail,
      completed: stage >= 3,
      current: stage === 3,
    },
    {
      timestamp: tStage4,
      location: order.buyerCity,
      title: L.codM4Title,
      detail: stage >= 4 ? L.expM4Detail : L.stage4Pending,
      completed: stage >= 4,
      current: stage === 4,
    },
  ];

  return {
    trackingId: cleanAwb || order.trackingId || order.invoiceId,
    invoiceId: order.invoiceId,
    recipientName: order.buyerName,
    destination: order.buyerCity,
    courierService: courierMeta.displayName,
    awbNumber: cleanAwb || order.invoiceId,
    fragranceSummary: perfumeNameFull,
    statusLabel: stageLabels[stage],
    estimatedArrival: stage >= 4 ? L.expEtaDone : L.expEtaLive,
    vaultSealCode: `SEAL-${order.invoiceId.toUpperCase()}`,
    boxInspectionNote: L.boxNote,
    milestones,
    createdAtTimestampMs: order.createdAtTimestampMs,
    courierOfficialUrl: courierMeta.officialTrackUrl,
    binderbyteCourierCode: courierMeta.binderbyteCode,
    isCodFaceToFace: false,
    isAwbPending: false,
    orderCondition,
    isPaid: stage >= 4 ? true : isPaid,
    isDelivered,
  };
}

/**
 * Resolves a reactive merged list of custom orders from both the passed `customOrders` prop
 * and `localStorage` (`loadCustomAdminOrders()`), so any follow-up Resi, Courier, Proof, or Stage 4
 * saved to `localStorage` or React state is immediately reflected without stale snapshots.
 */
function resolveReactiveOrdersList(
  customOrders?: CustomAdminOrder[]
): CustomAdminOrder[] {
  const storedOrders = loadCustomAdminOrders();
  if (!customOrders) return storedOrders;
  if (storedOrders.length === 0) {
    return customOrders.map((o) => syncOrderDynamicResiFields(o));
  }
  const byInv = new Map<string, CustomAdminOrder>();
  for (const ord of storedOrders) {
    const key = normalizeInvoiceIdKey(ord.invoiceId);
    if (key) byInv.set(key, syncOrderDynamicResiFields(ord));
  }
  for (const ord of customOrders) {
    const key = normalizeInvoiceIdKey(ord.invoiceId);
    if (!key) continue;
    const existing = byInv.get(key);
    if (existing) {
      byInv.set(key, mergeCloudAndLocalOrder(existing, ord));
    } else {
      byInv.set(key, syncOrderDynamicResiFields(ord));
    }
  }
  return Array.from(byInv.values());
}

function matchesOrderByQuery(order: CustomAdminOrder, cleanUpper: string): boolean {
  if (!cleanUpper) return false;
  const oInv = (order.invoiceId || '').trim().toUpperCase();
  const oAwb = extractOrderAwb(order).toUpperCase();
  const oTrk = (order.trackingId || '').trim().toUpperCase();
  const oResi = (order.resi || '').trim().toUpperCase();
  const oTrackNum = (order.trackingNumber || '').trim().toUpperCase();
  const oNoResi = (order.noResi || '').trim().toUpperCase();
  return (
    oInv === cleanUpper ||
    (oAwb.length > 0 && oAwb === cleanUpper) ||
    (oTrk.length > 0 && oTrk === cleanUpper) ||
    (oResi.length > 0 && oResi === cleanUpper) ||
    (oTrackNum.length > 0 && oTrackNum === cleanUpper) ||
    (oNoResi.length > 0 && oNoResi === cleanUpper)
  );
}

/**
 * Resolves a Private Invoice by ID. Supports custom admin orders, smart URL orders,
 * seeded invoices (including INV-SAMPLE), and deterministic synthesis for any custom invoice ID.
 */
export function resolvePrivateInvoice(
  rawInvoiceId: string,
  customOrders?: CustomAdminOrder[],
  smartOrder?: CustomAdminOrder | null
): PrivateInvoice {
  const normalized = rawInvoiceId.trim().toUpperCase();

  const attachProof = (inv: PrivateInvoice): PrivateInvoice => {
    const invKey = inv.invoiceId.trim().toUpperCase();
    const proofs = loadPaymentProofsMap();
    const stored = proofs[invKey];
    const existingProof = inv.paymentProof || inv.paymentProofUrl;
    const finalProof = existingProof || stored?.proofUrl || undefined;
    if (finalProof) {
      return {
        ...inv,
        status: 'PAID',
        paidAt: inv.paidAt || stored?.uploadedAt || inv.createdAt,
        paymentMethodUsed:
          inv.paymentMethodUsed || 'Terverifikasi Concierge VORVAN',
        paymentProof: finalProof,
        paymentProofUrl: finalProof,
        paymentProofUploadedAt:
          inv.paymentProofUploadedAt || stored?.uploadedAt,
      };
    }
    return {
      ...inv,
      paymentProof: undefined,
      paymentProofUrl: undefined,
      paymentProofUploadedAt: undefined,
    };
  };

  const ordersList = resolveReactiveOrdersList(customOrders);
  const matchedCustom = normalized
    ? ordersList.find((o) => matchesOrderByQuery(o, normalized))
    : undefined;
  if (matchedCustom) {
    const merged =
      smartOrder &&
      normalizeInvoiceIdKey(smartOrder.invoiceId) ===
        normalizeInvoiceIdKey(matchedCustom.invoiceId)
        ? mergeStoredWithSmartOrder(matchedCustom, smartOrder)
        : matchedCustom;
    return attachProof(buildInvoiceFromCustomOrder(merged));
  }

  if (
    smartOrder &&
    (!normalized || smartOrder.invoiceId.toUpperCase() === normalized)
  ) {
    const updatedMatch = ordersList.find(
      (o) =>
        normalizeInvoiceIdKey(o.invoiceId) ===
        normalizeInvoiceIdKey(smartOrder.invoiceId)
    );
    const merged = updatedMatch
      ? mergeStoredWithSmartOrder(updatedMatch, smartOrder)
      : syncOrderDynamicResiFields(smartOrder);
    return attachProof(buildInvoiceFromCustomOrder(merged));
  }

  if (!normalized || PRIVATE_INVOICES_SEED[normalized]) {
    const seed = !normalized
      ? PRIVATE_INVOICES_SEED['INV-SAMPLE']
      : PRIVATE_INVOICES_SEED[normalized];
    const subtotal = seed.items.reduce(
      (sum, item) => sum + item.unitPriceIDR * item.quantity,
      0
    );
    const retailSum = seed.items.reduce((sum, item) => {
      const sku = resolveVorvanSkuPricing(item.fragranceName);
      const itemRetail =
        sku && sku.retail > item.unitPriceIDR
          ? sku.retail
          : Math.round(item.unitPriceIDR / 0.72);
      return sum + itemRetail * item.quantity;
    }, 0);
    const discPct =
      retailSum > subtotal
        ? Math.round(((retailSum - subtotal) / retailSum) * 100)
        : 28;
    const detectedZone = autoDetectShippingZoneByCity(seed.buyerCity);
    return attachProof({
      ...seed,
      retailPriceTotalIDR: seed.retailPriceTotalIDR ?? retailSum,
      discountPct: seed.discountPct ?? discPct,
      shippingLabel:
        seed.shippingLabel ||
        detectedZone?.label ||
        'Pengiriman Berasuransi & Double-Wall Thermal Box',
    });
  }

  const hash = Array.from(normalized).reduce(
    (acc, ch) => acc + ch.charCodeAt(0),
    0
  );
  const sampleIdx = hash % FRAGRANCE_CATALOG.length;
  const sampleFragrance = FRAGRANCE_CATALOG[sampleIdx];
  const sampleSku = resolveVorvanSkuPricing(sampleIdx);
  const basePrice =
    sampleSku?.price ||
    (sampleFragrance.tier === 'apex_prestige' ? 4650000 : 2550000);
  const retailPrice = sampleSku?.retail || Math.round(basePrice / 0.72);
  const discPct =
    sampleSku?.disc ||
    Math.round(((retailPrice - basePrice) / retailPrice) * 100);

  return attachProof({
    invoiceId: normalized,
    createdAt: '26 Okt 2026 · 15:00 WIB',
    expiresAt: '27 Okt 2026 · 15:00 WIB',
    buyerName: `Private Client (${normalized})`,
    buyerPhoneMasked: '+62 813-••••-6590',
    buyerCity: 'Jakarta, Indonesia',
    conciergeAdvisor: 'VORVAN Official Concierge',
    status: 'PENDING_PAYMENT',
    shippingInsuranceIDR: 25000,
    woodenCratePackagingIDR: 0,
    retailPriceTotalIDR: retailPrice,
    discountPct: discPct,
    shippingLabel: SHIPPING_ZONES.ZONA_1.label,
    notes:
      'Tagihan privat terenkripsi VORVAN. Dilengkapi proteksi klaim video unboxing utuh & inspeksi kualitas segel Vault berlapis.',
    items: [
      {
        sku: resolveArchiveRefCode(sampleFragrance.name, sampleFragrance.batchCode),
        house: sampleFragrance.house,
        fragranceName: sampleFragrance.name,
        concentration: sampleFragrance.concentration,
        volume: sampleSku?.size || sampleFragrance.defaultVolume,
        batchCode: resolveArchiveRefCode(
          sampleFragrance.name,
          sampleFragrance.batchCode
        ),
        quantity: 1,
        unitPriceIDR: basePrice,
      },
    ],
  });
}

/**
 * Strictly looks up a single Private Invoice by exact Invoice ID, AWB Number, Tracking ID,
 * or active URL smartOrder parameter for the public Invoice view.
 * Returns `null` if no matching invoice exists — never falls back to `INV-SAMPLE` on empty input,
 * never synthesizes fake invoices for unknown codes, and never exposes other customers' invoices.
 */
export function lookupPrivateInvoice(
  rawInvoiceId: string,
  customOrders?: CustomAdminOrder[],
  smartOrder?: CustomAdminOrder | null
): PrivateInvoice | null {
  const normalized = (rawInvoiceId || '').trim().toUpperCase();

  const attachProof = (inv: PrivateInvoice): PrivateInvoice => {
    const invKey = inv.invoiceId.trim().toUpperCase();
    const proofs = loadPaymentProofsMap();
    const stored = proofs[invKey];
    const existingProof = inv.paymentProof || inv.paymentProofUrl;
    const finalProof = existingProof || stored?.proofUrl || undefined;
    if (finalProof) {
      return {
        ...inv,
        status: 'PAID',
        paidAt: inv.paidAt || stored?.uploadedAt || inv.createdAt,
        paymentMethodUsed:
          inv.paymentMethodUsed || 'Terverifikasi Concierge VORVAN',
        paymentProof: finalProof,
        paymentProofUrl: finalProof,
        paymentProofUploadedAt:
          inv.paymentProofUploadedAt || stored?.uploadedAt,
      };
    }
    return {
      ...inv,
      paymentProof: undefined,
      paymentProofUrl: undefined,
      paymentProofUploadedAt: undefined,
    };
  };

  const ordersList = resolveReactiveOrdersList(customOrders);

  if (normalized) {
    const matchedCustom = ordersList.find((o) =>
      matchesOrderByQuery(o, normalized)
    );
    if (matchedCustom) {
      if (
        smartOrder &&
        normalizeInvoiceIdKey(smartOrder.invoiceId) ===
          normalizeInvoiceIdKey(matchedCustom.invoiceId)
      ) {
        const mergedOrder = mergeStoredWithSmartOrder(matchedCustom, smartOrder);
        return attachProof(buildInvoiceFromCustomOrder(mergedOrder));
      }
      return attachProof(buildInvoiceFromCustomOrder(matchedCustom));
    }
  }

  if (
    smartOrder &&
    (!normalized || matchesOrderByQuery(smartOrder, normalized))
  ) {
    const updatedMatch = ordersList.find(
      (o) =>
        normalizeInvoiceIdKey(o.invoiceId) ===
        normalizeInvoiceIdKey(smartOrder.invoiceId)
    );
    const mergedOrder = updatedMatch
      ? mergeStoredWithSmartOrder(updatedMatch, smartOrder)
      : syncOrderDynamicResiFields(smartOrder);
    return attachProof(buildInvoiceFromCustomOrder(mergedOrder));
  }

  if (!normalized || normalized === 'INV-SAMPLE') {
    return null;
  }

  if (PRIVATE_INVOICES_SEED[normalized]) {
    const seed = PRIVATE_INVOICES_SEED[normalized];
    const subtotal = seed.items.reduce(
      (sum, item) => sum + item.unitPriceIDR * item.quantity,
      0
    );
    const retailSum = seed.items.reduce((sum, item) => {
      const sku = resolveVorvanSkuPricing(item.fragranceName);
      const itemRetail =
        sku && sku.retail > item.unitPriceIDR
          ? sku.retail
          : Math.round(item.unitPriceIDR / 0.72);
      return sum + itemRetail * item.quantity;
    }, 0);
    const discPct =
      retailSum > subtotal
        ? Math.round(((retailSum - subtotal) / retailSum) * 100)
        : 28;
    const detectedZone = autoDetectShippingZoneByCity(seed.buyerCity);
    return attachProof({
      ...seed,
      isCOD: Boolean(seed.isCOD),
      retailPriceTotalIDR: seed.retailPriceTotalIDR ?? retailSum,
      discountPct: seed.discountPct ?? discPct,
      shippingLabel:
        seed.shippingLabel ||
        detectedZone?.label ||
        'Pengiriman Berasuransi & Double-Wall Thermal Box',
    });
  }

  return null;
}

/**
 * Looks up a shipment tracking record by Tracking ID, AWB Number, or Invoice ID.
 * Prioritizes customOrders & localStorage (including follow-up AWB updates by Admin)
 * and never lets an older URL smartOrder overwrite updated Resi, Courier, Proof, or Stage 4.
 */
export function lookupTrackingOrder(
  query: string,
  customOrders?: CustomAdminOrder[],
  smartOrder?: CustomAdminOrder | null,
  locale: SupportedLocale = 'ID'
): TrackingRecord | null {
  const clean = (query || '').trim().toUpperCase();

  const ordersList = resolveReactiveOrdersList(customOrders);
  if (clean) {
    const matchedCustom = ordersList.find((o) => matchesOrderByQuery(o, clean));
    if (matchedCustom) {
      const merged =
        smartOrder &&
        normalizeInvoiceIdKey(smartOrder.invoiceId) ===
          normalizeInvoiceIdKey(matchedCustom.invoiceId)
          ? mergeStoredWithSmartOrder(matchedCustom, smartOrder)
          : matchedCustom;
      return buildTrackingFromCustomOrder(merged, Date.now(), locale);
    }
  }

  if (smartOrder && (!clean || matchesOrderByQuery(smartOrder, clean))) {
    const updatedMatch = ordersList.find(
      (o) =>
        normalizeInvoiceIdKey(o.invoiceId) ===
        normalizeInvoiceIdKey(smartOrder.invoiceId)
    );
    const merged = updatedMatch
      ? mergeStoredWithSmartOrder(updatedMatch, smartOrder)
      : syncOrderDynamicResiFields(smartOrder);
    return buildTrackingFromCustomOrder(merged, Date.now(), locale);
  }

  if (!clean) return null;

  if (TRACKING_RECORDS_SEED[clean]) {
    return TRACKING_RECORDS_SEED[clean];
  }

  const byInvoiceOrAwb = Object.values(TRACKING_RECORDS_SEED).find(
    (record) =>
      record.invoiceId.toUpperCase() === clean ||
      record.awbNumber.toUpperCase() === clean
  );

  return byInvoiceOrAwb || null;
}

/**
 * Validates Pre-Order Concierge input fields.
 */
export function validatePreOrderInput(
  input: {
    clientName: string;
    whatsappNumber: string;
    house: string;
    fragranceName: string;
  },
  locale: SupportedLocale = 'ID'
): { valid: boolean; error?: string } {
  const msgs: Record<SupportedLocale, [string, string, string, string]> = {
    ID: [
      'Mohon masukkan nama lengkap Anda (minimal 2 karakter).',
      'Mohon masukkan nomor WhatsApp aktif yang valid (minimal 9 digit).',
      'Mohon pilih atau ketik nama Fragrance House.',
      'Mohon cantumkan nama varian parfum yang ingin dipesan.',
    ],
    EN: [
      'Please enter your full name (minimum 2 characters).',
      'Please enter a valid active WhatsApp number (minimum 9 digits).',
      'Please select or type the Fragrance House name.',
      'Please specify the fragrance variant you wish to request.',
    ],
    FR: [
      'Veuillez saisir votre nom complet (minimum 2 caractères).',
      'Veuillez saisir un numéro WhatsApp valide (minimum 9 chiffres).',
      'Veuillez sélectionner ou saisir le nom de la Maison.',
      'Veuillez indiquer le nom du parfum souhaité.',
    ],
    AR: [
      'يرجى إدخال اسمك الكامل (حرفين على الأقل).',
      'يرجى إدخال رقم واتساب نشط وصحيح (9 أرقام على الأقل).',
      'يرجى اختيار أو كتابة اسم الدار العطرية.',
      'يرجى تحديد اسم العطر المطلوب.',
    ],
    ZH: [
      '请输入您的全名（至少 2 个字符）。',
      '请输入有效的常用 WhatsApp 号码（至少 9 位数字）。',
      '请选择或输入品牌世家名称。',
      '请填写您想预订的香氛款式名称。',
    ],
  };
  const m = msgs[locale] || msgs.ID;
  if (!input.clientName.trim() || input.clientName.trim().length < 2) {
    return { valid: false, error: m[0] };
  }
  const digits = input.whatsappNumber.replace(/\D/g, '');
  if (digits.length < 9) {
    return { valid: false, error: m[1] };
  }
  if (!input.house.trim()) {
    return { valid: false, error: m[2] };
  }
  if (!input.fragranceName.trim() || input.fragranceName.trim().length < 2) {
    return { valid: false, error: m[3] };
  }
  return { valid: true };
}

/**
 * Validates B2B Wholesale / Private Sourcing registration form.
 */
export function validateB2BInput(
  input: {
    companyName: string;
    contactPerson: string;
    whatsappOrEmail: string;
    city: string;
  },
  locale: SupportedLocale = 'ID'
): { valid: boolean; error?: string } {
  const msgs: Record<SupportedLocale, [string, string, string, string]> = {
    ID: [
      'Nama perusahaan / entitas bisnis wajib diisi.',
      'Nama penanggung jawab (PIC) wajib diisi.',
      'Nomor WhatsApp bisnis atau alamat email resmi wajib diisi.',
      'Kota domisili operasional wajib diisi.',
    ],
    EN: [
      'Boutique / company entity name is required.',
      'Person in Charge (PIC) full name is required.',
      'Business WhatsApp number or official corporate email is required.',
      'Operational city is required.',
    ],
    FR: [
      'Le nom de la boutique ou société est requis.',
      'Le nom du responsable (PIC) est requis.',
      'Un WhatsApp professionnel ou e-mail officiel est requis.',
      'La ville opérationnelle est requise.',
    ],
    AR: [
      'اسم البوتيك أو الشركة مطلوب.',
      'اسم الشخص المسؤول مطلوب.',
      'رقم واتساب الأعمال أو البريد المؤسسي مطلوب.',
      'المدينة مطلوبة.',
    ],
    ZH: [
      '请填写精品店或公司实体名称。',
      '请填写负责人（PIC）全名。',
      '请填写商务 WhatsApp 或企业官方邮箱。',
      '请填写运营所在城市。',
    ],
  };
  const m = msgs[locale] || msgs.ID;
  if (!input.companyName.trim() || input.companyName.trim().length < 2) {
    return { valid: false, error: m[0] };
  }
  if (!input.contactPerson.trim() || input.contactPerson.trim().length < 2) {
    return { valid: false, error: m[1] };
  }
  if (!input.whatsappOrEmail.trim() || input.whatsappOrEmail.trim().length < 5) {
    return { valid: false, error: m[2] };
  }
  if (!input.city.trim()) {
    return { valid: false, error: m[3] };
  }
  return { valid: true };
}

/**
 * Computes a clamped vertical parallax offset (in pixels) for editorial background layers
 * based on a section's bounding box relative to the viewport center.
 */
export function computeParallaxOffset(
  viewportHeight: number,
  elementTop: number,
  elementHeight: number,
  speed: number = 0.16,
  maxShiftPx: number = 88
): number {
  if (viewportHeight <= 0 || elementHeight <= 0 || speed === 0) {
    return 0;
  }
  const viewportCenter = viewportHeight / 2;
  const elementCenter = elementTop + elementHeight / 2;
  const deltaFromCenter = viewportHeight / 2 - elementCenter;
  const rawShift = deltaFromCenter * speed;
  const clamped = Math.max(-maxShiftPx, Math.min(maxShiftPx, rawShift));
  return Math.round(clamped * 100) / 100;
}

/**
 * Formats a Date into an Indonesian WIB electronic legal timestamp string.
 */
export function formatLegalTimestampWIB(date: Date = new Date()): string {
  return (
    date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }) + ' WIB'
  );
}

/**
 * Builds the verified electronic clickwrap WhatsApp confirmation message & URL
 * for the VORVAN Legal Shield module using the official VORVAN WhatsApp number.
 */
export function buildVerifiedLegalWhatsAppMessage(params: {
  docNo: string;
  clientName: string;
  perfumeDesc?: string;
  grandTotal: string;
  paymentMethodLabel?: string;
  agreedTimestamp: string;
  paymentProofUploadedAt?: string;
  locale?: SupportedLocale;
}): string {
  const locale = params.locale || 'ID';
  const docNo = params.docNo.trim() || '-';
  const clientName = params.clientName.trim() || '-';
  const grandTotal = params.grandTotal.trim() || '-';
  const paymentMethodLabel =
    params.paymentMethodLabel?.trim() ||
    'Transfer Bank Resmi (Mandiri / BNI / BRI)';
  const agreedTimestamp = params.agreedTimestamp.trim() || '-';

  if (locale === 'EN') {
    const unitLine = params.perfumeDesc?.trim() ? `• Curated Unit: ${params.perfumeDesc.trim()}\n` : '';
    const proofLine = params.paymentProofUploadedAt?.trim()
      ? `• Payment Proof: [UPLOADED & RECORDED IN ADMIN VAULT (${params.paymentProofUploadedAt.trim()})]\n`
      : '';
    return (
      `Hello VORVAN Official Concierge, I would like to confirm payment for the following Private Invoice:\n\n` +
      `• Invoice Code: ${docNo}\n` +
      `• Client Name: ${clientName}\n` +
      unitLine +
      `• Total Amount: ${grandTotal}\n` +
      `• Payment Method: ${paymentMethodLabel}\n` +
      proofLine +
      `\n` +
      `✅ [Electronic Service Agreement Recorded at ${agreedTimestamp}: I have read and agreed to VORVAN's Terms of Service, Unboxing & Sprayer Warranty, Final Sale Policy, and Subjective Olfactory Waiver].\n\n` +
      `Payment proof has been uploaded on the official invoice portal. Please verify & dispatch my fragrance flacon. Thank you.`
    );
  }

  if (locale === 'FR') {
    const unitLine = params.perfumeDesc?.trim() ? `• Unité Sélectionnée : ${params.perfumeDesc.trim()}\n` : '';
    const proofLine = params.paymentProofUploadedAt?.trim()
      ? `• Justificatif : [TÉLÉVERSÉ & ENREGISTRÉ AU COFFRE (${params.paymentProofUploadedAt.trim()})]\n`
      : '';
    return (
      `Bonjour Conciergerie Officielle VORVAN, je souhaite confirmer le règlement de la Facture Privée suivante :\n\n` +
      `• Code Facture : ${docNo}\n` +
      `• Nom du Client : ${clientName}\n` +
      unitLine +
      `• Montant Total : ${grandTotal}\n` +
      `• Mode de Paiement : ${paymentMethodLabel}\n` +
      proofLine +
      `\n` +
      `✅ [Consentement Électronique Enregistré le ${agreedTimestamp} : J'ai lu et accepté les Conditions de Service, la Garantie Unboxing & Vaporisateur, la Politique de Vente Finale et la Clause Olfactive Subjective VORVAN].\n\n` +
      `Le justificatif est enregistré sur le portail officiel. Merci de vérifier et d'expédier mon flacon.`
    );
  }

  if (locale === 'AR') {
    const unitLine = params.perfumeDesc?.trim() ? `• العطر المختار: ${params.perfumeDesc.trim()}\n` : '';
    const proofLine = params.paymentProofUploadedAt?.trim()
      ? `• إيصال التحويل: [تم الرفع والتوثيق في خزانة الإدارة (${params.paymentProofUploadedAt.trim()})]\n`
      : '';
    return (
      `مرحباً كونسيرج VORVAN الرسمي، أود تأكيد سداد الفاتورة الخاصة التالية:\n\n` +
      `• رمز الفاتورة: ${docNo}\n` +
      `• اسم العميل: ${clientName}\n` +
      unitLine +
      `• المبلغ الإجمالي: ${grandTotal}\n` +
      `• طريقة الدفع: ${paymentMethodLabel}\n` +
      proofLine +
      `\n` +
      `✅ [تم توثيق الموافقة الإلكترونية في ${agreedTimestamp}: لقد قرأت ووافقت على شروط الخدمة وضمان فتح الصندوق وسياسة البيع النهائي وإخلاء المسؤولية عن التفضيل الشخصي للرائحة لدى VORVAN].\n\n` +
      `تم رفع صورة إيصال التحويل في بوابة الفواتير الرسمية. يرجى التحقق وتجهيز شحن العطر. شكراً لكم.`
    );
  }

  if (locale === 'ZH') {
    const unitLine = params.perfumeDesc?.trim() ? `• 甄选款式: ${params.perfumeDesc.trim()}\n` : '';
    const proofLine = params.paymentProofUploadedAt?.trim()
      ? `• 付款凭证: [已上传并同步至管理金库 (${params.paymentProofUploadedAt.trim()})]\n`
      : '';
    return (
      `您好 VORVAN 官方礼宾部，我想确认以下私人账单的付款信息：\n\n` +
      `• 账单编号: ${docNo}\n` +
      `• 客户姓名: ${clientName}\n` +
      unitLine +
      `• 订单总额: ${grandTotal}\n` +
      `• 付款方式: ${paymentMethodLabel}\n` +
      proofLine +
      `\n` +
      `✅ [电子服务签署已记录于 ${agreedTimestamp}：本人已阅读并同意 VORVAN 服务条款、开箱及喷头质保条款、最终销售政策及主观气味免责声明]。\n\n` +
      `付款凭证图片已上传至官方账单系统，请核验并安排发货。谢谢。`
    );
  }

  const unitLine = params.perfumeDesc?.trim()
    ? `• Unit Kurasi: ${params.perfumeDesc.trim()}\n`
    : '';
  const proofLine = params.paymentProofUploadedAt?.trim()
    ? `• Bukti Transfer: [TERUPLOAD & TEREKAM DI VAULT ADMIN (${params.paymentProofUploadedAt.trim()})]\n`
    : '';

  return (
    `Halo VORVAN Official Concierge, saya ingin mengonfirmasi pembayaran untuk Private Invoice berikut:\n\n` +
    `• Kode Tagihan: ${docNo}\n` +
    `• Nama Klien: ${clientName}\n` +
    unitLine +
    `• Total Tagihan: ${grandTotal}\n` +
    `• Metode Pembayaran: ${paymentMethodLabel}\n` +
    proofLine +
    `\n` +
    `✅ [Persetujuan Layanan Elektronik Tercatat pada ${agreedTimestamp}: Saya telah membaca dan menyetujui Ketentuan Layanan, Garansi Unboxing & Sprayer, Kebijakan Final Sale, serta Karakteristik Subjektif Aroma VORVAN].\n\n` +
    `Foto bukti transfer telah terunggah pada sistem invoice resmi. Mohon verifikasi & proses pengiriman flacon parfum saya. Terima kasih.`
  );
}

export function buildVerifiedLegalWhatsAppUrl(
  params: {
    docNo: string;
    clientName: string;
    perfumeDesc?: string;
    grandTotal: string;
    paymentMethodLabel?: string;
    agreedTimestamp: string;
    paymentProofUploadedAt?: string;
    locale?: SupportedLocale;
  },
  waNumber: string = VORVAN_WHATSAPP_NUMBER
): string {
  const rawDigits = (waNumber || VORVAN_WHATSAPP_NUMBER).replace(/\D/g, '');
  const normalizedWa = rawDigits.startsWith('0')
    ? `62${rawDigits.slice(1)}`
    : rawDigits || VORVAN_WHATSAPP_NUMBER;
  const msg = buildVerifiedLegalWhatsAppMessage(params);
  return `https://wa.me/${normalizedWa}?text=${encodeURIComponent(msg)}`;
}

/**
 * Filters the 81 Indonesian Climate & Moment Concierge Guide entries
 * by moment/weather button, gender, and instant search query (brand, perfume name, scent notes, keywords).
 */
export function filterConciergeGuide81(
  query: string = '',
  momentFilter: ConciergeMomentFilterKey = 'ALL',
  genderFilter: ConciergeGenderFilterKey = 'All'
): ConciergeGuideEntry[] {
  const cleanQuery = query.trim().toLowerCase();
  const terms = cleanQuery ? cleanQuery.split(/\s+/).filter(Boolean) : [];

  return CONCIERGE_81_GUIDE.filter((item) => {
    if (momentFilter !== 'ALL' && !item.momentKeys.includes(momentFilter)) {
      return false;
    }
    if (genderFilter !== 'All' && item.gender !== genderFilter) {
      return false;
    }
    if (terms.length > 0) {
      const haystack = [
        item.brand,
        item.name,
        item.gender,
        item.size,
        item.simpleNotes,
        item.searchKeywords,
        item.momentBadges.join(' '),
        item.climateAdvice,
      ]
        .join(' ')
        .toLowerCase();

      return terms.every((t) => haystack.includes(t));
    }
    return true;
  });
}

/**
 * Formats the 1-Click WhatsApp Concierge Recommendation text for a buyer.
 */
export function buildConciergeRecommendationWaText(
  entry: ConciergeGuideEntry
): string {
  const formattedBadges = entry.momentBadges.map((b) => `[${b}]`).join(' ');
  const momentAndClimate = `${formattedBadges} — ${entry.climateAdvice}`;
  const formattedRetail = entry.retail.toLocaleString('id-ID');
  const formattedPrice = entry.price.toLocaleString('id-ID');

  return (
    `✨ *Rekomendasi Concierge VORVAN:*\n` +
    `• *Koleksi:* ${entry.brand} — ${entry.name} (${entry.size})\n` +
    `• *Karakter Aroma:* ${entry.simpleNotes}\n` +
    `• *Kecocokan Iklim & Momen:* ${momentAndClimate}\n` +
    `• *Valuasi Resmi Butik:* ~Rp ${formattedRetail}~\n` +
    `• *Harga Kurasi VORVAN (Hemat ${entry.disc}%):* *Rp ${formattedPrice}* (Full-Size Sealed · Private Fragrance Curation + Digital Certificate)`
  );
}

/**
 * Builds the official WhatsApp message for THE EXTENDED PRIVATE ARCHIVE (668 EXTENDED PARFUMS · 63 MAISONS)
 * Bespoke Vault Inquiry.
 */
export function buildExtendedArchiveWhatsAppMessage(
  requestedPerfumeInput?: string,
  locale: SupportedLocale = 'ID'
): string {
  const cleanInput = (requestedPerfumeInput || '').trim();
  if (locale === 'ID') {
    const targetPerfume = cleanInput || '[Tulis Merk / Nama Parfum di Sini]';
    return `Halo Concierge VORVAN ✨ Saya melihat informasi Extended Vault Archive (668 tipe parfum tambahan · Total 63 Merk: +342 SKU dari 19 Merk Web & +326 SKU dari 44 Merk Baru, di luar 83 Kurasi Utama) di vorvanofficial.com. Saya ingin menanyakan ketersediaan dan harga efisiensi VORVAN (20%-30% off) untuk parfum: ${targetPerfume}. Terima kasih.`;
  }
  if (locale === 'EN') {
    const targetPerfume = cleanInput || '[Write Brand / Fragrance Name Here]';
    return `Hello VORVAN Concierge ✨ I noticed the Extended Vault Archive (668 extended perfumes · 63 International Brands total: +342 SKUs from 19 Web Houses & +326 SKUs from 44 Additional Brands, beyond the 83 Main Curations) on vorvanofficial.com. I would like to inquire about availability and VORVAN valuation privilege (20%–30% off) for: ${targetPerfume}. Thank you.`;
  }
  if (locale === 'FR') {
    const targetPerfume = cleanInput || '[Indiquez la Maison / Parfum Ici]';
    return `Bonjour Conciergerie VORVAN ✨ J’ai consulté L’Archive Privée Étendue (668 références supplémentaires · 63 Maisons au total : +342 SKUs des 19 Maisons du site & +326 SKUs de 44 autres Maisons internationales, hors 83 Sélections Principales) sur vorvanofficial.com. Je souhaite connaître la disponibilité et votre privilège tarifaire (20%–30%) pour : ${targetPerfume}. Merci.`;
  }
  if (locale === 'AR') {
    const targetPerfume = cleanInput || '[اكتب اسم الدار / العطر هنا]';
    return `مرحباً كونسيرج VORVAN ✨ اطلعت على أرشيف الخزانة الموسع (668 عطراً إضافياً من إجمالي 63 داراً عالمية: +342 إصداراً من 19 داراً بالموقع و +326 إصداراً من 44 داراً دولية أخرى بخلاف 83 عطر رئيسي) في vorvanofficial.com. أود الاستفسار عن التوفر وعرض السعر الخاص (بخصم 20%–30%) لعطر: ${targetPerfume}. شكراً لكم.`;
  }
  const targetPerfume = cleanInput || '[在此填写品牌 / 香水名称]';
  return `您好 VORVAN 礼宾部 ✨ 我在 vorvanofficial.com 看到扩展私藏档案库信息（668 款追加香氛 · 共 63 个国际品牌：涵盖网页 19 大世家额外 +342 款及 44 个新品牌 +326 款，不含 83 款主甄选）。我想咨询以下香水的库存与 VORVAN 礼遇报价（低于专柜 20%–30%）：${targetPerfume}。谢谢。`;
}

/**
 * Builds the official WhatsApp URL for THE EXTENDED PRIVATE ARCHIVE (668 EXTENDED PARFUMS · 63 MAISONS)
 * Bespoke Vault Inquiry.
 */
export function buildExtendedArchiveWhatsAppUrl(
  requestedPerfumeInput?: string,
  waNumber: string = VORVAN_WHATSAPP_NUMBER,
  locale: SupportedLocale = 'ID'
): string {
  const rawDigits = (waNumber || VORVAN_WHATSAPP_NUMBER).replace(/\D/g, '');
  const normalizedWa = rawDigits.startsWith('0')
    ? `62${rawDigits.slice(1)}`
    : rawDigits || VORVAN_WHATSAPP_NUMBER;
  const message = buildExtendedArchiveWhatsAppMessage(
    requestedPerfumeInput,
    locale
  );
  return `https://wa.me/${normalizedWa}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds the official Telegram VIP URL for THE EXTENDED PRIVATE ARCHIVE (668 EXTENDED PARFUMS · 63 MAISONS)
 * Bespoke Vault Inquiry.
 */
export function buildExtendedArchiveTelegramUrl(
  requestedPerfumeInput?: string,
  telegramUsername: string = VORVAN_TELEGRAM_USERNAME,
  locale: SupportedLocale = 'ID'
): string {
  const cleanUser =
    (telegramUsername || VORVAN_TELEGRAM_USERNAME)
      .replace(/^@/, '')
      .trim() || VORVAN_TELEGRAM_USERNAME;
  const message = buildExtendedArchiveWhatsAppMessage(
    requestedPerfumeInput,
    locale
  );
  return `https://t.me/${cleanUser}?text=${encodeURIComponent(message)}`;
}

const BRAND_SEARCH_ALIASES: Record<string, string> = {
  'louis-vuitton': 'lv louis vuitton',
  mfk: 'mfk maison francis kurkdjian baccarat br540',
  ysl: 'ysl yves saint laurent ysl beaute',
  armani: 'armani giorgio armani adg acqua di gio',
  jpg: 'jpg jean paul gaultier le male',
  'jo-malone': 'jo malone london jml',
  'maison-margiela': 'maison margiela replica',
  'tom-ford': 'tom ford tf',
  'le-labo': 'le labo',
  dior: 'dior christian dior',
  chanel: 'chanel coco mademoiselle bleu chance',
  creed: 'creed aventus',
};

/**
 * Searches across all 83 main curated fragrances in FRAGRANCE_CATALOG using multi-token
 * matching (front/middle/back across brand, aliases, name, concentration, subtitle & notes)
 * and ranks exact name/concentration matches at the top.
 */
export function searchCatalogFragrances81(query: string): FragranceItem[] {
  const clean = (query || '').trim().toLowerCase();
  if (!clean) {
    return FRAGRANCE_CATALOG;
  }
  const tokens = clean.split(/\s+/).filter(Boolean);
  const scored: { item: FragranceItem; score: number; originalIdx: number }[] = [];

  FRAGRANCE_CATALOG.forEach((item, originalIdx) => {
    const brandMeta = LUXURY_BRAND_HOUSES.find((b) => b.id === item.brandId);
    const aliases = BRAND_SEARCH_ALIASES[item.brandId] || '';

    const nameLower = item.name.toLowerCase();
    const concLower = item.concentration.toLowerCase();
    const nameAndConc = `${nameLower} ${concLower}`;
    const brandNameAndConc = [
      brandMeta?.shortName || '',
      brandMeta?.name || '',
      item.house,
      aliases,
      item.name,
      item.concentration,
      item.characterSummary,
    ]
      .join(' ')
      .toLowerCase();

    const fullHaystack = [
      brandNameAndConc,
      item.brandId,
      item.editorialDescription,
      item.seasonality,
      item.pyramid.top.join(' '),
      item.pyramid.heart.join(' '),
      item.pyramid.base.join(' '),
    ]
      .join(' ')
      .toLowerCase();

    if (!tokens.every((token) => fullHaystack.includes(token))) {
      return;
    }

    let score = 0;
    // Highest priority: exact phrase match inside Name or Concentration (e.g. "le parf" -> MYSLF Le Parfum)
    if (nameLower === clean) {
      score += 2000;
    } else if (nameLower.includes(clean)) {
      score += 1200;
    } else if (concLower.includes(clean)) {
      score += 1000;
    } else if (nameAndConc.includes(clean)) {
      score += 900;
    }

    // Next: full phrase match in Brand + Name + Concentration
    if (brandNameAndConc.includes(clean)) {
      score += 500;
    }

    // Next: all tokens present inside Name + Concentration (unordered multi-token like "chance edp")
    if (tokens.every((t) => nameAndConc.includes(t))) {
      score += 400;
    } else if (tokens.every((t) => `${brandMeta?.shortName || ''} ${brandMeta?.name || ''} ${item.house} ${aliases} ${nameAndConc}`.toLowerCase().includes(t))) {
      score += 220;
    }

    // Bonus for each token matching in Name directly vs Concentration vs Notes
    for (const token of tokens) {
      if (nameLower.startsWith(token)) score += 60;
      else if (nameLower.includes(token)) score += 45;
      if (concLower.includes(token)) score += 35;
      if (
        (brandMeta?.shortName || '').toLowerCase().includes(token) ||
        item.house.toLowerCase().includes(token)
      ) {
        score += 25;
      }
    }

    scored.push({ item, score, originalIdx });
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.originalIdx - b.originalIdx;
  });

  return scored.map((entry) => entry.item);
}
