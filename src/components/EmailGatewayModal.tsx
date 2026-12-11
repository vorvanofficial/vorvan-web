import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Database,
  ExternalLink,
  Eye,
  KeyRound,
  Link2,
  Lock,
  Mail,
  MessageSquare,
  PlusCircle,
  Send,
  Settings,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  FRAGRANCE_CATALOG,
  SHIPPING_ZONES,
  VORVAN_81_CATALOG,
  VORVAN_CONCIERGE_EMAIL,
} from '../data/catalog';
import {
  ConciergeEmailLead,
  CustomAdminOrder,
  FragranceItem,
  ShippingMethodType,
  ShippingZoneKey,
  VorvanSiteSettings,
} from '../types/fragrance';
import {
  autoDetectShippingZoneByCity,
  autoFormatIndonesianWhatsAppInput,
  buildAdminPackageCopyText,
  buildBuyerInvoiceWhatsAppMessage,
  buildBuyerInvoiceWhatsAppUrl,
  buildConciergeRecommendationWaText,
  buildDirectBuyerWhatsAppUrl,
  buildSmartShareUrl,
  calculateAdminTab1PricingFromDealPrice,
  calculateAdminTab1PricingFromDiscount,
  calculateAdminTab1PricingFromRetailPrice,
  COD_FACE_TO_FACE_STATUS_LABEL,
  computeAutoShippingStage,
  computeCheatSheetRowFromDiscount,
  filterConciergeGuide81,
  filterVorvanCheatSheet,
  formatIDRCurrency,
  formatRegisteredWhatsAppDisplay,
  getVorvanBaseDomain,
  getVorvanWhatsAppInvoiceDomain,
  hasValidCourierAwb,
  isCodShippingMethod,
  loadCheatSheetDiscountOverrides,
  loadPaymentProofsMap,
  normalizeIndonesianPhoneNumber,
  PENDING_AWB_STATUS_LABEL,
  reindexVisitorLeads,
  removePaymentProofRecord,
  resetCheatSheetDiscountOverrides,
  resolveArchiveRefCode,
  resolveCourierMetadata,
  resolveVorvanSkuPricing,
  saveCheatSheetDiscountOverrides,
  validateConciergeEmail,
} from '../utils/businessRules';
import {
  buildBuyerInvoiceEmailHtmlTemplate,
  sendBuyerInvoiceEmailWebhook,
} from '../utils/cloudSync';
import {
  CONCIERGE_MOMENT_BUTTONS,
  ConciergeGenderFilterKey,
  ConciergeMomentFilterKey,
} from '../data/conciergeGuide81';
import {
  OfficialPdfInvoiceData,
  buildOfficialPdfInvoiceData,
  downloadOfficialPdfInvoice,
} from '../utils/officialInvoicePdf';
import { OfficialPdfInvoiceModal } from './OfficialPdfInvoiceModal';
import { getTranslation, SupportedLocale } from '../i18n/translations';

const ADMIN_COURIER_OPTIONS: ShippingMethodType[] = [
  'JNE',
  'J&T Express',
  'SiCepat',
  'Paxel',
  'Pos Indonesia',
  'Anteraja',
  'COD / Tatap Muka',
];

const SHIPPING_ZONE_BUTTONS: {
  key: ShippingZoneKey;
  shortTitle: string;
  subText: string;
}[] = [
  { key: 'FREE_VIP', shortTitle: 'FREE VIP Ekspedisi', subText: 'Rp 0 (Gratis)' },
  { key: 'ZONA_1', shortTitle: 'Zona 1 · Jawa & Jabodetabek', subText: 'Rp 25.000' },
  { key: 'ZONA_2', shortTitle: 'Zona 2 · Bali, Sumatera, Kal', subText: 'Rp 45.000' },
  { key: 'ZONA_3', shortTitle: 'Zona 3 · Sulawesi, NTB, NTT', subText: 'Rp 65.000' },
  { key: 'ZONA_4', shortTitle: 'Zona 4 · Maluku & Papua', subText: 'Rp 95.000' },
];

const EXTRA_CLOSING_DISCOUNT_BUTTONS: {
  amount: number;
  label: string;
}[] = [
  { amount: 0, label: 'Tanpa Ekstra (Rp 0)' },
  { amount: 50000, label: '- Rp 50.000' },
  { amount: 100000, label: '- Rp 100.000' },
  { amount: 150000, label: '- Rp 150.000' },
  { amount: 200000, label: '- Rp 200.000' },
];

interface EmailGatewayModalProps {
  isOpen: boolean;
  pendingFragrance?: { fragrance: FragranceItem; volume: string } | null;
  conciergeEmail?: string;
  locale?: SupportedLocale;
  onClose: () => void;
  onSuccessRegister: (normalizedEmail: string) => void;
}

export const EmailGatewayModal: React.FC<EmailGatewayModalProps> = ({
  isOpen,
  pendingFragrance,
  conciergeEmail = VORVAN_CONCIERGE_EMAIL,
  locale = 'ID',
  onClose,
  onSuccessRegister,
}) => {
  const [emailInput, setEmailInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const t = getTranslation(locale).emailGateway;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateConciergeEmail(emailInput, locale);
    if (!check.valid) {
      setErrorMsg(check.error || t.invalidEmailFallback);
      return;
    }
    setErrorMsg(null);
    onSuccessRegister(check.normalizedEmail);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-gateway-title"
    >
      <div className="relative w-full max-w-md bg-[#121216] border border-[#D4AF37]/45 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white cursor-pointer"
          aria-label="Close Email Gateway"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs text-[#E5C87E] uppercase tracking-[0.22em]">
          <Lock className="w-3.5 h-3.5 text-[#E5C87E]" />
          <span>{t.kicker}</span>
        </div>

        <h2
          id="email-gateway-title"
          className="mt-2 font-serif-luxury text-2xl sm:text-3xl font-semibold text-white"
        >
          {t.title}
        </h2>

        <p className="mt-2 text-xs text-zinc-300 leading-relaxed">{t.desc}</p>

        {pendingFragrance && (
          <div className="mt-4 p-3.5 rounded-xl bg-[#0D0D0F] border border-[#D4AF37]/30 text-xs">
            <span className="text-zinc-400 block">{t.continuingFor}</span>
            <span className="text-[#F5E6B8] font-medium mt-0.5 block">
              {pendingFragrance.fragrance.house} — {pendingFragrance.fragrance.name} (
              {pendingFragrance.volume})
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="concierge-email-input"
              className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5"
            >
              {t.emailLabel}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="concierge-email-input"
                type="email"
                value={emailInput}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={t.emailPlaceholder}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0B0A0E] border border-[#D4AF37]/35 focus:border-[#E5C87E] text-sm text-white placeholder:text-zinc-600 outline-none"
                autoFocus
              />
            </div>
            {errorMsg && (
              <p className="mt-1.5 text-xs text-rose-400" role="alert">
                {errorMsg}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-xl btn-luxury-gold text-zinc-950 text-xs font-bold uppercase tracking-[0.18em] transition-colors cursor-pointer"
            data-testid="submit-concierge-email-btn"
          >
            {t.submitBtn}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-start gap-2 text-[11px] text-zinc-400">
          <Sparkles className="w-3.5 h-3.5 text-[#E5C87E] shrink-0 mt-0.5" />
          <span>
            {t.footerNoteBefore}{' '}
            <strong className="text-[#F5E6B8]">{conciergeEmail}</strong>{' '}
            {t.footerNoteAfter}
          </span>
        </div>
      </div>
    </div>
  );
};

interface AdminEmailRegistryModalProps {
  isOpen: boolean;
  leads: ConciergeEmailLead[];
  settings: VorvanSiteSettings;
  customOrders: CustomAdminOrder[];
  onClose: () => void;
  onUpdateSettings: (nextSettings: VorvanSiteSettings) => void;
  onCreateCustomOrder: (newOrder: CustomAdminOrder) => void;
  onUpdateCustomOrderStage: (
    invoiceId: string,
    stage: 'AUTO' | 1 | 2 | 3 | 4
  ) => void | Promise<void>;
  onUpdateCustomOrderStatus: (
    invoiceId: string,
    status: 'PENDING_PAYMENT' | 'PAID'
  ) => void;
  onUpdateCustomOrderResi?: (
    invoiceId: string,
    shippingMethod: ShippingMethodType,
    awbNumber: string,
    stageOverride?: 'AUTO' | 1 | 2 | 3 | 4
  ) => void | Promise<void>;
  onUpdateCustomOrderPricing?: (updatedOrder: CustomAdminOrder) => void;
  onDeleteCustomOrder: (invoiceId: string) => void;
  onDeleteLead?: (email: string) => void;
  onOpenInvoicePreview: (invoiceId: string, smartOrder?: CustomAdminOrder) => void;
  onOpenTrackingPreview: (query: string, smartOrder?: CustomAdminOrder) => void;
  onSyncCloud?: () => Promise<CustomAdminOrder[] | void> | CustomAdminOrder[] | void;
}

export const AdminEmailRegistryModal: React.FC<AdminEmailRegistryModalProps> = ({
  isOpen,
  leads,
  settings,
  customOrders,
  onClose,
  onUpdateSettings,
  onCreateCustomOrder,
  onUpdateCustomOrderStage,
  onUpdateCustomOrderStatus,
  onUpdateCustomOrderResi,
  onUpdateCustomOrderPricing,
  onDeleteCustomOrder,
  onDeleteLead,
  onOpenInvoicePreview,
  onOpenTrackingPreview,
  onSyncCloud,
}) => {
  const [isSyncingCloud, setIsSyncingCloud] = useState<boolean>(false);
  const [isPinUnlocked, setIsPinUnlocked] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    'create' | 'settings' | 'database' | 'concierge'
  >('create');

  // Tab 4: Concierge Guide (Panduan 81 Parfum — Iklim Indonesia) state
  const [guideQuery, setGuideQuery] = useState<string>('');
  const [guideMomentFilter, setGuideMomentFilter] =
    useState<ConciergeMomentFilterKey>('ALL');
  const [guideGenderFilter, setGuideGenderFilter] =
    useState<ConciergeGenderFilterKey>('All');

  // Custom Cheat Sheet discount overrides persisted in localStorage
  const [cheatSheetDiscounts, setCheatSheetDiscounts] = useState<
    Record<number, number>
  >(() => loadCheatSheetDiscountOverrides());

  // Default initial SKU #1 (LV Afternoon Swim) with any saved discount override applied
  const initialSku =
    resolveVorvanSkuPricing(0, cheatSheetDiscounts) || VORVAN_81_CATALOG[0];

  // Tab 1: Create Invoice & Resi state (WhatsApp-First)
  const [buyerName, setBuyerName] = useState<string>('');
  const [buyerCity, setBuyerCity] = useState<string>('');
  const [buyerEmail, setBuyerEmail] = useState<string>('');
  const [buyerPhone, setBuyerPhone] = useState<string>('');
  const [autoOpenWhatsAppOnIssue, setAutoOpenWhatsAppOnIssue] =
    useState<boolean>(true);
  const [showOptionalEmailInForm, setShowOptionalEmailInForm] =
    useState<boolean>(false);
  const [showBackupEmailInResult, setShowBackupEmailInResult] =
    useState<boolean>(false);
  const [backupEmailInput, setBackupEmailInput] = useState<string>('');
  const [manualBackupEmailStatus, setManualBackupEmailStatus] = useState<
    'idle' | 'sending' | 'sent' | 'failed'
  >('idle');
  const [expandedBackupEmailCards, setExpandedBackupEmailCards] = useState<
    Record<string, boolean>
  >({});
  const [cardBackupEmails, setCardBackupEmails] = useState<
    Record<string, string>
  >({});
  const [cardBackupEmailStatuses, setCardBackupEmailStatuses] = useState<
    Record<string, 'idle' | 'sending' | 'sent' | 'failed'>
  >({});
  const [autoEmailStatus, setAutoEmailStatus] = useState<
    'idle' | 'sending' | 'sent' | 'failed'
  >('idle');
  const [autoEmailRecipient, setAutoEmailRecipient] = useState<string>('');
  const [selectedFragranceId, setSelectedFragranceId] = useState<string>(
    FRAGRANCE_CATALOG[0]?.id || 'lv-afternoon-swim'
  );
  const [customFragranceText, setCustomFragranceText] = useState<string>('');
  const [volume, setVolume] = useState<string>(initialSku?.size || '100ml');
  const [quantity, setQuantity] = useState<string>('1');
  const [dealPriceIDR, setDealPriceIDR] = useState<string>(
    String(initialSku?.price || 4550000)
  );
  const [retailPriceIDR, setRetailPriceIDR] = useState<string>(
    String(initialSku?.retail || 6500000)
  );
  const [discountPct, setDiscountPct] = useState<string>(
    String(initialSku?.disc ?? 30)
  );
  const [extraDiscountIDR, setExtraDiscountIDR] = useState<string>('0');
  const [selectedShippingZone, setSelectedShippingZone] =
    useState<ShippingZoneKey>('FREE_VIP');
  const [shippingCostIDR, setShippingCostIDR] = useState<string>(
    String(SHIPPING_ZONES.FREE_VIP.cost)
  );
  const [shippingLabel, setShippingLabel] = useState<string>(
    SHIPPING_ZONES.FREE_VIP.label
  );
  const [cheatSheetQuery, setCheatSheetQuery] = useState<string>('');
  const [cheatSheetTier, setCheatSheetTier] = useState<string>('ALL');

  const [shippingMethod, setShippingMethod] = useState<ShippingMethodType>('JNE');
  const [awbNumber, setAwbNumber] = useState<string>('');
  const [paymentStatus, setPaymentStatus] = useState<'PENDING_PAYMENT' | 'PAID'>(
    'PENDING_PAYMENT'
  );
  const [createdOrderResult, setCreatedOrderResult] =
    useState<CustomAdminOrder | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [selectedProofOrder, setSelectedProofOrder] =
    useState<CustomAdminOrder | null>(null);

  // Modal state for "✏️ Input / Edit Resi & Kurir" (Follow-Up AWB after Buyer Pays)
  const [editingResiOrder, setEditingResiOrder] =
    useState<CustomAdminOrder | null>(null);
  const [editCourierMethod, setEditCourierMethod] =
    useState<ShippingMethodType>('JNE');
  const [editAwbInput, setEditAwbInput] = useState<string>('');
  const [editStageOverride, setEditStageOverride] = useState<
    'AUTO' | 1 | 2 | 3 | 4
  >('AUTO');

  // Official A4 PDF Invoice state for Admin Tab 2
  const [adminPdfPreviewData, setAdminPdfPreviewData] =
    useState<OfficialPdfInvoiceData | null>(null);
  const [adminIsGeneratingPdf, setAdminIsGeneratingPdf] =
    useState<boolean>(false);
  const [adminPdfStatusMsg, setAdminPdfStatusMsg] = useState<string | null>(
    null
  );

  // Tab 2: Settings form state
  const [formSettings, setFormSettings] = useState<VorvanSiteSettings>(settings);
  const [settingsSavedBanner, setSettingsSavedBanner] = useState<boolean>(false);

  const handleAdminDownloadOfficialPdf = async (order: CustomAdminOrder) => {
    const data = buildOfficialPdfInvoiceData(order, {
      conciergeEmail: settings.conciergeEmail || 'vorvanlifestyle@gmail.com',
      hasProofUploaded: Boolean(
        order.paymentProof || order.paymentProofUrl || order.status === 'PAID'
      ),
      agreedTimestamp: order.codTermsAgreedAt || '',
    });
    setAdminPdfPreviewData(data);
    setAdminIsGeneratingPdf(true);
    setAdminPdfStatusMsg(null);
    try {
      await downloadOfficialPdfInvoice(data);
      setAdminPdfStatusMsg(
        `✓ File PDF resmi "${data.filename}" berhasil diunduh ke perangkat Anda.`
      );
    } catch {
      setAdminPdfStatusMsg(
        'Preview dokumen terbuka — klik "Unduh PDF Lagi" jika perangkat Anda meminta konfirmasi ulang.'
      );
    } finally {
      setAdminIsGeneratingPdf(false);
    }
  };

  useEffect(() => {
    setFormSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (!isOpen) {
      setPinInput('');
      setPinError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && isPinUnlocked && activeTab === 'database') {
      void onSyncCloud?.();
    }
  }, [isOpen, isPinUnlocked, activeTab, onSyncCloud]);

  if (!isOpen) return null;

  // Resolve currently selected SKU pricing entry for the live badge (volume-aware)
  const selectedCatalogIndex = FRAGRANCE_CATALOG.findIndex(
    (f) => f.id === selectedFragranceId
  );
  const activeCatalogItem =
    selectedCatalogIndex >= 0 ? FRAGRANCE_CATALOG[selectedCatalogIndex] : null;
  const activeSkuPricing =
    selectedFragranceId === 'CUSTOM'
      ? null
      : resolveVorvanSkuPricing(
          selectedCatalogIndex >= 0 ? selectedCatalogIndex : selectedFragranceId,
          cheatSheetDiscounts,
          volume
        );
  const activeVolumeChoices =
    activeSkuPricing?.volumeVariants && activeSkuPricing.volumeVariants.length > 0
      ? activeSkuPricing.volumeVariants.map((v) => v.size)
      : activeCatalogItem?.volumes && activeCatalogItem.volumes.length > 1
      ? activeCatalogItem.volumes
      : [];

  // Live Real-Time Derived Pricing & Totals (Two-Way Sync Calculator)
  const liveRetailUnit = Math.max(
    0,
    Number(retailPriceIDR.replace(/\D/g, '')) || 0
  );
  const liveDealUnit = Math.max(
    0,
    Number(dealPriceIDR.replace(/\D/g, '')) || 0
  );
  const liveDiscPct = Math.max(
    0,
    Math.min(99, Number(discountPct.replace(/[^\d.]/g, '')) || 0)
  );
  const liveQty = Math.max(
    1,
    parseInt(quantity.replace(/\D/g, ''), 10) || 1
  );
  const liveExtraDisc = Math.max(
    0,
    Number(extraDiscountIDR.replace(/\D/g, '')) || 0
  );
  const liveShippingCost = Math.max(
    0,
    Number(shippingCostIDR.replace(/\D/g, '')) || 0
  );
  const liveUnitCut = Math.max(0, liveRetailUnit - liveDealUnit);
  const liveTotalRetail = liveRetailUnit * liveQty;
  const liveTotalCut = liveUnitCut * liveQty;
  const liveSubtotal = liveDealUnit * liveQty;
  const liveNetAfterExtra = Math.max(0, liveSubtotal - liveExtraDisc);
  const liveGrandTotal = Math.max(
    0,
    liveSubtotal - liveExtraDisc + liveShippingCost
  );

  const syncActiveOrderWithPricing = (patch: {
    dealPriceIDR?: number;
    retailPriceIDR?: number;
    discountPct?: number;
    quantity?: number;
    extraDiscountIDR?: number;
    shippingCostIDR?: number;
    shippingLabel?: string;
    shippingMethod?: ShippingMethodType;
    isCOD?: boolean;
    awbNumber?: string;
  }) => {
    setCreatedOrderResult((prev) => {
      if (!prev) return null;
      if (
        buyerName.trim() &&
        prev.buyerName.toLowerCase() !== buyerName.trim().toLowerCase()
      ) {
        return prev;
      }
      const nextMethod =
        patch.shippingMethod !== undefined
          ? patch.shippingMethod
          : prev.shippingMethod;
      const nextIsCod =
        patch.isCOD !== undefined
          ? patch.isCOD
          : patch.shippingMethod !== undefined
          ? isCodShippingMethod(patch.shippingMethod)
          : typeof prev.isCOD === 'boolean'
          ? prev.isCOD
          : isCodShippingMethod(prev.shippingMethod, prev.awbNumber);
      const updated: CustomAdminOrder = {
        ...prev,
        dealPriceIDR:
          patch.dealPriceIDR !== undefined ? patch.dealPriceIDR : prev.dealPriceIDR,
        retailPriceIDR:
          patch.retailPriceIDR !== undefined
            ? patch.retailPriceIDR
            : prev.retailPriceIDR,
        discountPct:
          patch.discountPct !== undefined ? patch.discountPct : prev.discountPct,
        quantity: patch.quantity !== undefined ? patch.quantity : prev.quantity,
        extraDiscountIDR:
          patch.extraDiscountIDR !== undefined
            ? patch.extraDiscountIDR
            : prev.extraDiscountIDR,
        shippingCostIDR:
          patch.shippingCostIDR !== undefined
            ? patch.shippingCostIDR
            : prev.shippingCostIDR,
        shippingLabel:
          patch.shippingLabel !== undefined
            ? patch.shippingLabel
            : prev.shippingLabel,
        shippingMethod: nextMethod,
        isCOD: nextIsCod,
        awbNumber:
          patch.awbNumber !== undefined
            ? patch.awbNumber
            : nextIsCod
            ? ''
            : prev.awbNumber,
      };
      onUpdateCustomOrderPricing?.(updated);
      return updated;
    });
  };

  const handleSelectPerfumeByIdOrIndex = (
    idOrIdx: string | number,
    customOverrides?: Record<number, number>,
    preferredVolume?: string
  ) => {
    if (idOrIdx === 'CUSTOM') {
      setSelectedFragranceId('CUSTOM');
      return;
    }
    const idx =
      typeof idOrIdx === 'number'
        ? idOrIdx
        : FRAGRANCE_CATALOG.findIndex((f) => f.id === idOrIdx);
    const catalogItem = idx >= 0 ? FRAGRANCE_CATALOG[idx] : undefined;
    const skuEntry = resolveVorvanSkuPricing(
      idx >= 0 ? idx : idOrIdx,
      customOverrides ?? cheatSheetDiscounts,
      preferredVolume
    );

    if (catalogItem) {
      setSelectedFragranceId(catalogItem.id);
      setVolume(skuEntry?.size || preferredVolume || catalogItem.defaultVolume);
    }
    if (skuEntry) {
      setDealPriceIDR(String(skuEntry.price));
      setRetailPriceIDR(String(skuEntry.retail));
      setDiscountPct(String(skuEntry.disc));
      setVolume(skuEntry.size);
      syncActiveOrderWithPricing({
        dealPriceIDR: skuEntry.price,
        retailPriceIDR: skuEntry.retail,
        discountPct: skuEntry.disc,
        quantity: liveQty,
        extraDiscountIDR: liveExtraDisc,
        shippingCostIDR: liveShippingCost,
      });
    }
  };

  const handleChangeVolumeInAdminTab1 = (nextVolume: string) => {
    setVolume(nextVolume);
    if (selectedFragranceId === 'CUSTOM') return;
    const skuForVol = resolveVorvanSkuPricing(
      selectedCatalogIndex >= 0 ? selectedCatalogIndex : selectedFragranceId,
      cheatSheetDiscounts,
      nextVolume
    );
    if (
      skuForVol &&
      skuForVol.volumeVariants &&
      skuForVol.volumeVariants.some(
        (v) =>
          v.size.toLowerCase().replace(/\s+/g, '') ===
          nextVolume.toLowerCase().replace(/\s+/g, '')
      )
    ) {
      setDealPriceIDR(String(skuForVol.price));
      setRetailPriceIDR(String(skuForVol.retail));
      setDiscountPct(String(skuForVol.disc));
      syncActiveOrderWithPricing({
        dealPriceIDR: skuForVol.price,
        retailPriceIDR: skuForVol.retail,
        discountPct: skuForVol.disc,
        quantity: liveQty,
        extraDiscountIDR: liveExtraDisc,
        shippingCostIDR: liveShippingCost,
      });
    }
  };

  const handleCheatSheetDiscountChange = (skuNo: number, rawVal: string) => {
    const baseSku = VORVAN_81_CATALOG.find((item) => item.no === skuNo);
    if (!baseSku) return;

    const cleanStr = rawVal.replace(/[^\d.]/g, '');
    const numericDisc = cleanStr === '' ? 0 : Number(cleanStr);
    const { disc } = computeCheatSheetRowFromDiscount(
      baseSku.retail,
      numericDisc
    );

    const nextOverrides: Record<number, number> = {
      ...cheatSheetDiscounts,
      [skuNo]: disc,
    };
    setCheatSheetDiscounts(nextOverrides);
    saveCheatSheetDiscountOverrides(nextOverrides);

    // If this SKU is currently selected in the Tab 1 Invoice form, sync it immediately (preserving selected volume)
    if (
      selectedFragranceId !== 'CUSTOM' &&
      selectedCatalogIndex === skuNo - 1
    ) {
      const resolvedActive = resolveVorvanSkuPricing(
        skuNo - 1,
        nextOverrides,
        volume
      );
      if (resolvedActive) {
        setDiscountPct(String(resolvedActive.disc));
        setDealPriceIDR(String(resolvedActive.price));
        setRetailPriceIDR(String(resolvedActive.retail));
        syncActiveOrderWithPricing({
          dealPriceIDR: resolvedActive.price,
          retailPriceIDR: resolvedActive.retail,
          discountPct: resolvedActive.disc,
          quantity: liveQty,
          extraDiscountIDR: liveExtraDisc,
          shippingCostIDR: liveShippingCost,
        });
      }
    }
  };

  const handleResetCheatSheetDiscounts = () => {
    resetCheatSheetDiscountOverrides();
    setCheatSheetDiscounts({});
    if (selectedFragranceId !== 'CUSTOM' && selectedCatalogIndex >= 0) {
      const defaultSku = resolveVorvanSkuPricing(
        selectedCatalogIndex,
        {},
        volume
      );
      if (defaultSku) {
        setDiscountPct(String(defaultSku.disc));
        setDealPriceIDR(String(defaultSku.price));
        setRetailPriceIDR(String(defaultSku.retail));
        syncActiveOrderWithPricing({
          dealPriceIDR: defaultSku.price,
          retailPriceIDR: defaultSku.retail,
          discountPct: defaultSku.disc,
          quantity: liveQty,
          extraDiscountIDR: liveExtraDisc,
          shippingCostIDR: liveShippingCost,
        });
      }
    }
  };

  const handleApplyShippingZone = (zoneKey: ShippingZoneKey) => {
    const zone = SHIPPING_ZONES[zoneKey];
    if (!zone) return;
    setSelectedShippingZone(zoneKey);
    setShippingCostIDR(String(zone.cost));
    setShippingLabel(zone.label);
    const nextExpeditionMethod: ShippingMethodType = isCodShippingMethod(
      shippingMethod
    )
      ? 'JNE'
      : shippingMethod;
    if (isCodShippingMethod(shippingMethod)) {
      setShippingMethod('JNE');
    }
    syncActiveOrderWithPricing({
      shippingCostIDR: zone.cost,
      shippingLabel: zone.label,
      shippingMethod: nextExpeditionMethod,
      isCOD: false,
    });
  };

  const handleApplyCodHandDelivery = () => {
    const codLabel = 'COD / Private Hand-Delivery (Area Terdekat — Rp 0)';
    setSelectedShippingZone('FREE_VIP');
    setShippingCostIDR('0');
    setShippingLabel(codLabel);
    setShippingMethod('COD / Tatap Muka');
    setAwbNumber('');
    syncActiveOrderWithPricing({
      shippingCostIDR: 0,
      shippingLabel: codLabel,
      shippingMethod: 'COD / Tatap Muka',
      isCOD: true,
      awbNumber: '',
    });
  };

  const handleBuyerCityChange = (nextCity: string) => {
    setBuyerCity(nextCity);
    if (nextCity.trim().length >= 3) {
      const detected = autoDetectShippingZoneByCity(nextCity);
      if (detected) {
        setSelectedShippingZone(detected.zoneKey);
        setShippingCostIDR(String(detected.cost));
        setShippingLabel(detected.label);
        syncActiveOrderWithPricing({
          shippingCostIDR: detected.cost,
          shippingLabel: detected.label,
        });
      }
    }
  };

  const filteredCheatSheetItems = filterVorvanCheatSheet(
    cheatSheetQuery,
    cheatSheetTier,
    cheatSheetDiscounts
  );

  const filteredConciergeGuideItems = filterConciergeGuide81(
    guideQuery,
    guideMomentFilter,
    guideGenderFilter
  );

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === '8888') {
      setIsPinUnlocked(true);
      setPinError(null);
    } else {
      setPinError('Kode PIN Keamanan salah. Akses ditolak.');
    }
  };

  // Uses buildSmartShareUrl from businessRules.ts (?v=...)

  const handleCopyText = (text: string, key: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2400);
  };

  const triggerExternalLinkWithoutPopup = (targetUrl: string) => {
    if (typeof document === 'undefined' || !targetUrl) return;
    try {
      const anchor = document.createElement('a');
      anchor.href = targetUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    } catch {
      // Safe fallback in non-DOM test environments
    }
  };

  const buildOrderBackupEmailHtml = (order: CustomAdminOrder): string => {
    const qty = Math.max(1, Math.round(order.quantity || 1));
    const extraDisc = Math.max(0, Math.round(order.extraDiscountIDR || 0));
    const grandTotalNum = Math.max(
      0,
      order.dealPriceIDR * qty - extraDisc + (order.shippingCostIDR || 0)
    );
    const qtySuffix = qty > 1 ? ` × ${qty} Flacon` : '';
    const fullAutoOpenInvoiceUrl = buildSmartShareUrl(
      order,
      'invoice',
      getVorvanBaseDomain()
    );
    return buildBuyerInvoiceEmailHtmlTemplate({
      buyerName: order.buyerName,
      invNo: order.invoiceId,
      itemName: `${order.house} — ${order.fragranceName} (${order.volume || '100ml'})${qtySuffix}`,
      totalPrice: formatIDRCurrency(grandTotalNum),
      invoiceUrl: fullAutoOpenInvoiceUrl,
    });
  };

  const dispatchOrderBackupEmail = async (
    order: CustomAdminOrder,
    recipientEmail: string,
    onStatus: (nextStatus: 'idle' | 'sending' | 'sent' | 'failed') => void
  ) => {
    const cleanTarget = recipientEmail.trim();
    if (!cleanTarget) return;
    onStatus('sending');
    const qty = Math.max(1, Math.round(order.quantity || 1));
    const extraDisc = Math.max(0, Math.round(order.extraDiscountIDR || 0));
    const grandTotalNum = Math.max(
      0,
      order.dealPriceIDR * qty - extraDisc + (order.shippingCostIDR || 0)
    );
    const qtySuffix = qty > 1 ? ` × ${qty} Flacon` : '';
    const fullAutoOpenInvoiceUrl = buildSmartShareUrl(
      order,
      'invoice',
      getVorvanBaseDomain()
    );
    try {
      const ok = await sendBuyerInvoiceEmailWebhook({
        buyerEmail: cleanTarget,
        buyerName: order.buyerName,
        invNo: order.invoiceId,
        itemName: `${order.house} — ${order.fragranceName} (${order.volume || '100ml'})${qtySuffix}`,
        totalPrice: formatIDRCurrency(grandTotalNum),
        invoiceUrl: fullAutoOpenInvoiceUrl,
        order,
      });
      onStatus(ok ? 'sent' : 'failed');
    } catch {
      onStatus('failed');
    }
  };

  const handleCreateOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedWaDigits = normalizeIndonesianPhoneNumber(buyerPhone);
    if (!buyerName.trim() || normalizedWaDigits.length < 8) {
      setCreateError(
        'Mohon isi Nama Pembeli dan Nomor WhatsApp Pembeli yang valid (contoh: 0812...).'
      );
      return;
    }
    const numericPrice = Number(dealPriceIDR.replace(/\D/g, ''));
    if (!numericPrice || numericPrice < 10000) {
      setCreateError('Mohon masukkan Harga Deal (Rp) yang valid.');
      return;
    }
    const rawRetail = Number(retailPriceIDR.replace(/\D/g, ''));
    const numericRetail =
      rawRetail > numericPrice
        ? rawRetail
        : activeSkuPricing?.retail || Math.round(numericPrice / 0.72);
    const rawDisc = Number(discountPct.replace(/[^\d.]/g, ''));
    const numericDisc =
      rawDisc > 0 && rawDisc < 99
        ? Math.round(rawDisc)
        : Math.max(
            0,
            Math.round(((numericRetail - numericPrice) / numericRetail) * 100)
          );
    const numericQty = Math.max(
      1,
      parseInt(quantity.replace(/\D/g, ''), 10) || 1
    );
    const numericShipCost = Math.max(
      0,
      Number(shippingCostIDR.replace(/\D/g, '')) || 0
    );
    const numericExtraDiscount = Math.max(
      0,
      Number(extraDiscountIDR.replace(/\D/g, '')) || 0
    );
    const cleanShipLabel =
      shippingLabel.trim() || SHIPPING_ZONES[selectedShippingZone].label;

    setCreateError(null);
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const invoiceId = `INV-VRV-${randomDigits}`;
    const isCodOrder = isCodShippingMethod(shippingMethod);
    const cleanAwb = isCodOrder ? '' : awbNumber.trim();

    const catalogItem = FRAGRANCE_CATALOG.find(
      (f) => f.id === selectedFragranceId
    );
    const houseName =
      selectedFragranceId === 'CUSTOM'
        ? 'VORVAN Private Selection'
        : catalogItem?.house || 'Louis Vuitton';
    const perfumeName =
      selectedFragranceId === 'CUSTOM'
        ? customFragranceText.trim() || 'Bespoke Fragrance'
        : catalogItem?.name || 'Afternoon Swim';
    const conc = catalogItem?.concentration || 'Eau de Parfum';
    const batch = resolveArchiveRefCode(perfumeName, catalogItem?.batchCode);

    const now = new Date();
    const formattedDate = now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const formattedTime = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const cleanBuyerEmail = buyerEmail.trim();
    const cleanBuyerCity =
      buyerCity.trim() || 'Alamat Pengiriman (Dikonfirmasi via WhatsApp)';

    const newOrder: CustomAdminOrder = {
      invoiceId,
      trackingId: cleanAwb || invoiceId,
      createdAt: `${formattedDate} · ${formattedTime} WIB`,
      createdAtTimestampMs: now.getTime(),
      buyerName: buyerName.trim(),
      buyerCity: cleanBuyerCity,
      buyerEmail: cleanBuyerEmail || undefined,
      buyerPhone: normalizedWaDigits,
      house: houseName,
      fragranceName: perfumeName,
      concentration: conc,
      volume: volume.trim() || '100ml',
      quantity: numericQty,
      batchCode: batch,
      dealPriceIDR: numericPrice,
      retailPriceIDR: numericRetail,
      discountPct: numericDisc,
      extraDiscountIDR: numericExtraDiscount > 0 ? numericExtraDiscount : 0,
      shippingCostIDR: numericShipCost,
      shippingLabel: cleanShipLabel,
      shippingMethod,
      isCOD: isCodOrder,
      codTermsAgreed: isCodOrder ? false : undefined,
      isDelivered: false,
      awbNumber: cleanAwb,
      resiInputAt: !isCodOrder && cleanAwb ? now.getTime() : undefined,
      shippingStage: isCodOrder ? 1 : cleanAwb ? 3 : 1,
      shippingStageOverride: 'AUTO',
      status: 'PENDING_PAYMENT',
      paymentProof: null,
      paymentProofUrl: null,
      paymentProofUploadedAt: null,
    };

    removePaymentProofRecord(invoiceId);
    setPaymentStatus('PENDING_PAYMENT');
    setAwbNumber('');
    onCreateCustomOrder(newOrder);
    setCreatedOrderResult(newOrder);
    setBackupEmailInput(cleanBuyerEmail);
    setManualBackupEmailStatus('idle');
    setShowBackupEmailInResult(false);

    // WhatsApp-First: Auto-open wa.me directly to buyer's chat when checkbox is active
    if (autoOpenWhatsAppOnIssue) {
      const buyerWaUrl = buildBuyerInvoiceWhatsAppUrl(newOrder);
      triggerExternalLinkWithoutPopup(buyerWaUrl);
    }

    // Optional email webhook if admin explicitly provided buyer email
    if (cleanBuyerEmail) {
      setAutoEmailRecipient(cleanBuyerEmail);
      void dispatchOrderBackupEmail(newOrder, cleanBuyerEmail, setAutoEmailStatus);
    } else {
      setAutoEmailStatus('idle');
      setAutoEmailRecipient('');
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(formSettings);
    setSettingsSavedBanner(true);
    setTimeout(() => setSettingsSavedBanner(false), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="secret-admin-title"
    >
      {!isPinUnlocked ? (
        /* PIN 8888 SECURITY GATE */
        <div className="w-full max-w-md bg-[#111016] border border-[#D4AF37]/50 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 my-auto">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div className="flex items-center gap-2 text-xs text-[#E5C87E] uppercase tracking-[0.22em]">
              <KeyRound className="w-4 h-4 text-[#E5C87E]" />
              <span>VORVAN VAULT SECURITY GATE</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Tutup Pintu Admin"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-2 text-center">
            <h2
              id="secret-admin-title"
              className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-white"
            >
              Otorisasi Konsol Admin
            </h2>
            <p className="text-xs text-zinc-400">
              Masukkan 4 digit PIN keamanan internal VORVAN untuk membuka manajemen
              Invoice, Resi &amp; Rekening.
            </p>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                if (pinError) setPinError(null);
              }}
              placeholder="••••"
              className="w-full py-3.5 px-4 rounded-xl bg-[#0B0A0E] border border-[#D4AF37]/40 focus:border-[#E5C87E] text-center font-mono-tabular text-2xl tracking-[0.5em] text-[#F5E6B8] outline-none"
              autoFocus
              data-testid="admin-pin-input"
            />
            {pinError && (
              <p className="text-xs text-rose-400 text-center flex items-center justify-center gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{pinError}</span>
              </p>
            )}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-xs font-bold uppercase tracking-[0.2em] cursor-pointer"
              data-testid="admin-pin-submit"
            >
              Buka Vault Admin
            </button>
          </form>
        </div>
      ) : (
        /* UNLOCKED 3-TAB ADMIN DASHBOARD */
        <div className="w-full max-w-5xl bg-[#111016] border border-[#D4AF37]/50 rounded-2xl p-5 sm:p-8 shadow-2xl my-auto space-y-6 max-h-[92vh] overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D4AF37]/25 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#E5C87E] uppercase tracking-[0.2em]">
                <Database className="w-4 h-4 text-[#E5C87E]" />
                <span>VORVAN EXECUTIVE ADMIN SUITE · VORVAN OFFICIAL CONCIERGE</span>
              </div>
              <h2
                id="secret-admin-title"
                className="mt-1 font-serif-luxury text-2xl sm:text-3xl font-semibold text-white"
              >
                Manajemen Tagihan, Resi, Rekening &amp; Smart Link
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="self-end sm:self-auto px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs text-zinc-200 flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Tutup Admin</span>
            </button>
          </div>

          {/* 4 ADMIN TABS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('create')}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                activeTab === 'create'
                  ? 'btn-luxury-gold text-zinc-950 font-bold'
                  : 'bg-[#0B0A0E] text-zinc-300 border-[#D4AF37]/30 hover:border-[#E5C87E]'
              }`}
              data-testid="admin-tab-create"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <p className="font-brand text-[10px] uppercase tracking-wider truncate">
                  TAB 1 · GENERATOR &amp; SMART LINK
                </p>
                <p className="text-xs font-semibold truncate">
                  Buat Invoice &amp; Resi Baru
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                activeTab === 'settings'
                  ? 'btn-luxury-gold text-zinc-950 font-bold'
                  : 'bg-[#0B0A0E] text-zinc-300 border-[#D4AF37]/30 hover:border-[#E5C87E]'
              }`}
              data-testid="admin-tab-settings"
            >
              <Settings className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <p className="font-brand text-[10px] uppercase tracking-wider truncate">
                  TAB 2 · KONTAK &amp; PEMBAYARAN
                </p>
                <p className="text-xs font-semibold truncate">
                  Rekening, WA, Telegram &amp; PayPal QR
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('database');
                void onSyncCloud?.();
              }}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                activeTab === 'database'
                  ? 'btn-luxury-gold text-zinc-950 font-bold'
                  : 'bg-[#0B0A0E] text-zinc-300 border-[#D4AF37]/30 hover:border-[#E5C87E]'
              }`}
              data-testid="admin-tab-database"
            >
              <Database className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <p className="font-brand text-[10px] uppercase tracking-wider truncate">
                  TAB 3 · DATABASE &amp; KODE AKTIF
                </p>
                <p className="text-xs font-semibold truncate">
                  Email Klien ({leads.length}) &amp; Semua Resi
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('concierge')}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                activeTab === 'concierge'
                  ? 'btn-luxury-gold text-zinc-950 font-bold'
                  : 'bg-[#0B0A0E] text-zinc-300 border-[#D4AF37]/30 hover:border-[#E5C87E]'
              }`}
              data-testid="admin-tab-concierge"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <p className="font-brand text-[10px] uppercase tracking-wider truncate">
                  TAB 4 · CONCIERGE GUIDE
                </p>
                <p className="text-xs font-semibold truncate">
                  Panduan 83 Parfum — Iklim Indonesia
                </p>
              </div>
            </button>
          </div>

          {/* TAB 1: BUAT INVOICE & RESI BARU + SMART SHAREABLE URL + CONTEKAN 81 SKU */}
          {activeTab === 'create' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  id="vorvan-admin-create-form"
                  onSubmit={handleCreateOrderSubmit}
                  className="lg:col-span-7 bg-[#0B0A0E] border border-[#D4AF37]/30 rounded-2xl p-5 sm:p-6 space-y-4"
                >
                  <h3 className="font-serif-luxury text-xl font-semibold text-[#F5E6B8] border-b border-zinc-800 pb-3">
                    Formulir Penerbitan Tagihan &amp; Resi Pembeli
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="admin-buyer-name"
                        className="block text-xs text-[#E5C87E] font-medium mb-1"
                      >
                        Nama Pembeli *
                      </label>
                      <input
                        id="admin-buyer-name"
                        type="text"
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        placeholder="Contoh: Bpk. Hendra Wijaya"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 focus:border-[#E5C87E] text-sm text-white outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-buyer-phone"
                        className="block text-xs text-[#E5C87E] font-medium mb-1"
                      >
                        No. WhatsApp Pembeli * (Jalur Utama)
                      </label>
                      <div className="relative">
                        <MessageSquare className="w-4 h-4 text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="admin-buyer-phone"
                          data-testid="admin-buyer-phone"
                          type="tel"
                          value={buyerPhone}
                          onChange={(e) =>
                            setBuyerPhone(
                              autoFormatIndonesianWhatsAppInput(e.target.value)
                            )
                          }
                          placeholder="0812... atau +62812..."
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#14131A] border border-[#D4AF37]/50 focus:border-[#E5C87E] text-sm font-mono-tabular text-white outline-none"
                        />
                      </div>
                      <span
                        className="text-[10px] text-emerald-400/90 mt-1 block font-mono-tabular"
                        data-testid="admin-buyer-phone-preview"
                      >
                        {normalizeIndonesianPhoneNumber(buyerPhone).length >= 8
                          ? `✓ Format wa.me siap: wa.me/${normalizeIndonesianPhoneNumber(
                              buyerPhone
                            )}`
                          : '💬 Otomatis ubah awalan 08... atau +62... menjadi 628... untuk link wa.me.'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-buyer-city"
                      className="block text-xs text-zinc-400 mb-1"
                    >
                      Kota / Alamat Lengkap (Opsional · Auto-Deteksi Zona Ongkir)
                    </label>
                    <input
                      id="admin-buyer-city"
                      type="text"
                      value={buyerCity}
                      onChange={(e) => handleBuyerCityChange(e.target.value)}
                      placeholder="Contoh: Kebayoran Baru, Jakarta Selatan (boleh kosong jika dikonfirmasi di WA)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 focus:border-[#E5C87E] text-sm text-white outline-none"
                    />
                  </div>

                  {/* OPSI CADANGAN EMAIL (COLLAPSIBLE & OPSIONAL) */}
                  <div
                    className="rounded-xl bg-[#121119] border border-zinc-800 overflow-hidden"
                    data-testid="admin-form-optional-email-panel"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setShowOptionalEmailInForm((prev) => !prev)
                      }
                      data-testid="admin-form-optional-email-toggle"
                      className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs text-zinc-300 hover:text-[#F5E6B8] cursor-pointer transition-colors"
                    >
                      <span className="inline-flex items-center gap-2 font-medium">
                        <Mail className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>
                          Opsi Cadangan: Kirim via Email jika diminta klien
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-[10px] text-zinc-400">
                          Opsional
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-zinc-400 transition-transform ${
                          showOptionalEmailInForm ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {showOptionalEmailInForm && (
                      <div className="px-3.5 pb-3.5 pt-1 border-t border-zinc-800/80 space-y-1.5">
                        <label
                          htmlFor="admin-buyer-email"
                          className="block text-[11px] text-[#E5C87E] font-medium"
                        >
                          Email Pembeli (Kosongkan jika pengiriman cukup lewat WhatsApp)
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="admin-buyer-email"
                            data-testid="admin-buyer-email"
                            type="email"
                            value={buyerEmail}
                            onChange={(e) => setBuyerEmail(e.target.value)}
                            placeholder="klien@gmail.com (opsional)"
                            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#0B0A0E] border border-[#D4AF37]/35 focus:border-[#E5C87E] text-sm text-white outline-none"
                          />
                        </div>
                        <span className="text-[10px] text-zinc-400 block">
                          ⚡ Jika diisi, sistem juga mengirim cadangan invoice HTML Hitam-Emas ke email ini saat diterbitkan.
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                    <div className="sm:col-span-7">
                      <label
                        htmlFor="admin-perfume-select"
                        className="block text-xs text-zinc-400 mb-1"
                      >
                        Pilihan Parfum (83 SKU Resmi · Auto-Fill Harga &amp; Diskon)
                      </label>
                      <select
                        id="admin-perfume-select"
                        value={selectedFragranceId}
                        onChange={(e) =>
                          handleSelectPerfumeByIdOrIndex(e.target.value)
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 focus:border-[#E5C87E] text-sm text-white outline-none"
                      >
                        {FRAGRANCE_CATALOG.map((item, idx) => {
                          const sku =
                            resolveVorvanSkuPricing(idx, cheatSheetDiscounts) ||
                            VORVAN_81_CATALOG[idx];
                          return (
                            <option key={item.id} value={item.id}>
                              #{idx + 1} {item.house} — {item.name} (
                              {sku?.size || item.defaultVolume}) · Diskon{' '}
                              {sku?.disc ?? 30}% · Rp{' '}
                              {(sku?.price || 4550000).toLocaleString('id-ID')}
                            </option>
                          );
                        })}
                        <option value="CUSTOM">
                          + Ketik Manual Parfum Lainnya (Pre-Order / Custom)
                        </option>
                      </select>
                    </div>
                    <div className="sm:col-span-3">
                      <label
                        htmlFor="admin-bottle-size"
                        className="block text-xs text-zinc-400 mb-1"
                      >
                        Ukuran Botol
                      </label>
                      <input
                        id="admin-bottle-size"
                        type="text"
                        value={volume}
                        onChange={(e) =>
                          handleChangeVolumeInAdminTab1(e.target.value)
                        }
                        placeholder="100ml"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 focus:border-[#E5C87E] text-sm text-white outline-none"
                      />
                      {activeVolumeChoices.length > 1 && (
                        <div
                          className="mt-1.5 flex flex-wrap gap-1"
                          role="group"
                          aria-label="Pilihan Cepat Ukuran Botol"
                        >
                          {activeVolumeChoices.map((volOpt) => {
                            const isSelectedVol =
                              volume.trim().toLowerCase().replace(/\s+/g, '') ===
                              volOpt.toLowerCase().replace(/\s+/g, '');
                            return (
                              <button
                                key={volOpt}
                                type="button"
                                onClick={() =>
                                  handleChangeVolumeInAdminTab1(volOpt)
                                }
                                data-testid={`admin-volume-pill-${volOpt}`}
                                className={`px-2 py-0.5 rounded text-[10px] font-mono-tabular border cursor-pointer transition-colors ${
                                  isSelectedVol
                                    ? 'bg-[#E5C87E] text-zinc-950 border-[#F5E6B8] font-bold'
                                    : 'bg-[#14131A] text-zinc-300 border-zinc-700 hover:border-[#D4AF37]/70'
                                }`}
                              >
                                {volOpt}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="admin-qty-input"
                        className="block text-xs text-[#E5C87E] font-medium mb-1"
                      >
                        Qty (Botol)
                      </label>
                      <input
                        id="admin-qty-input"
                        data-testid="admin-qty-input"
                        type="number"
                        min={1}
                        max={99}
                        value={quantity}
                        onChange={(e) => {
                          const rawQty = e.target.value.replace(/\D/g, '');
                          setQuantity(rawQty);
                          const qNum = Math.max(1, parseInt(rawQty, 10) || 1);
                          syncActiveOrderWithPricing({
                            dealPriceIDR: liveDealUnit,
                            retailPriceIDR: liveRetailUnit,
                            discountPct: liveDiscPct,
                            quantity: qNum,
                            extraDiscountIDR: liveExtraDisc,
                            shippingCostIDR: liveShippingCost,
                          });
                        }}
                        placeholder="1"
                        className="w-full px-3 py-2.5 rounded-xl bg-[#14131A] border border-[#D4AF37]/50 focus:border-[#E5C87E] text-sm font-mono-tabular font-bold text-center text-[#F5E6B8] outline-none"
                      />
                    </div>
                  </div>

                  {/* POIN 2: LIVE REAL-TIME TWO-WAY SYNC PRICE & DISCOUNT BADGE */}
                  <div
                    id="admin-auto-price-badge"
                    data-testid="admin-auto-price-badge"
                    className="p-3.5 rounded-xl bg-[#14121D] border border-[#D4AF37]/45 text-xs leading-relaxed text-zinc-200 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span>✅</span>
                      <strong className="text-[#E5C87E]">
                        {activeSkuPricing
                          ? `${activeSkuPricing.brand} — ${activeSkuPricing.name}`
                          : customFragranceText.trim() ||
                            'VORVAN Private Selection'}{' '}
                        ({volume || '100ml'}
                        {liveQty > 1 ? ` × ${liveQty} Flacon` : ''})
                      </strong>
                      <span className="text-zinc-600">|</span>
                      <span>
                        Ritel Resmi:{' '}
                        <del
                          className="text-zinc-400 font-mono-tabular"
                          data-testid="admin-live-retail-display"
                        >
                          Rp {liveTotalRetail.toLocaleString('id-ID')}
                        </del>
                      </span>
                      <span className="text-zinc-600">|</span>
                      <span>
                        Diskon VORVAN:{' '}
                        <span
                          className="text-emerald-400 font-semibold font-mono-tabular"
                          data-testid="admin-live-cut-display"
                        >
                          {liveDiscPct}% (Hemat Rp{' '}
                          {liveTotalCut.toLocaleString('id-ID')})
                        </span>
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-zinc-800/80">
                      <span>
                        Harga Jual VORVAN:{' '}
                        <strong
                          className="text-white font-mono-tabular"
                          data-testid="admin-live-deal-display"
                        >
                          Rp {liveDealUnit.toLocaleString('id-ID')}
                        </strong>
                        {liveQty > 1 && (
                          <span
                            className="text-[#F5E6B8] font-mono-tabular ml-1.5"
                            data-testid="admin-live-subtotal-display"
                          >
                            (Subtotal ×{liveQty}: Rp{' '}
                            {liveSubtotal.toLocaleString('id-ID')})
                          </span>
                        )}
                      </span>
                      <span className="text-[#F5E6B8] font-semibold">
                        Total Tagihan Akhir:{' '}
                        <strong
                          className="text-emerald-400 font-mono-tabular text-sm"
                          data-testid="admin-live-grand-total-display"
                        >
                          Rp {liveGrandTotal.toLocaleString('id-ID')}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {selectedFragranceId === 'CUSTOM' && (
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">
                        Nama Brand &amp; Parfum Custom *
                      </label>
                      <input
                        type="text"
                        value={customFragranceText}
                        onChange={(e) => setCustomFragranceText(e.target.value)}
                        placeholder="Contoh: Xerjoff — 1861 Naxos EDP"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 focus:border-[#E5C87E] text-sm text-white outline-none"
                      />
                    </div>
                  )}

                  {/* REAL-TIME TWO-WAY SYNC PRICING FIELDS (DEAL PRICE, RETAIL PRICE, DISCOUNT %, NOMINAL HEMAT) */}
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label
                          htmlFor="admin-deal-price"
                          className="block text-xs text-[#E5C87E] font-medium mb-1"
                        >
                          Harga Jual VORVAN (Rp) *
                        </label>
                        <input
                          id="admin-deal-price"
                          data-testid="admin-deal-price"
                          type="text"
                          inputMode="numeric"
                          value={dealPriceIDR}
                          onChange={(e) => {
                            const nextDeal = e.target.value.replace(/\D/g, '');
                            setDealPriceIDR(nextDeal);
                            const dNum = Number(nextDeal) || 0;
                            const rNum =
                              Number(retailPriceIDR.replace(/\D/g, '')) || 0;
                            if (nextDeal !== '' && rNum > 0) {
                              const calc =
                                calculateAdminTab1PricingFromDealPrice({
                                  retailPriceIDR: rNum,
                                  dealPriceIDR: dNum,
                                  quantity: liveQty,
                                  extraDiscountIDR: liveExtraDisc,
                                  shippingCostIDR: liveShippingCost,
                                });
                              setDiscountPct(String(calc.discountPct));
                              syncActiveOrderWithPricing({
                                dealPriceIDR: calc.dealPriceIDR,
                                retailPriceIDR: calc.retailPriceIDR,
                                discountPct: calc.discountPct,
                                quantity: calc.quantity,
                                extraDiscountIDR: calc.extraDiscountIDR,
                                shippingCostIDR: calc.shippingCostIDR,
                              });
                            }
                          }}
                          placeholder="4550000"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-[#D4AF37]/50 focus:border-[#E5C87E] text-sm font-mono-tabular font-semibold text-[#F5E6B8] outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="admin-retail-price"
                          className="block text-xs text-zinc-400 mb-1"
                        >
                          Harga Ritel Resmi (Rp)
                        </label>
                        <input
                          id="admin-retail-price"
                          data-testid="admin-retail-price"
                          type="text"
                          inputMode="numeric"
                          value={retailPriceIDR}
                          onChange={(e) => {
                            const nextRetail = e.target.value.replace(
                              /\D/g,
                              ''
                            );
                            setRetailPriceIDR(nextRetail);
                            const rNum = Number(nextRetail) || 0;
                            const discNum =
                              Number(discountPct.replace(/[^\d.]/g, '')) || 0;
                            const dNum =
                              Number(dealPriceIDR.replace(/\D/g, '')) || 0;
                            if (nextRetail !== '' && rNum > 0) {
                              const calc =
                                calculateAdminTab1PricingFromRetailPrice({
                                  retailPriceIDR: rNum,
                                  discountPct: discNum,
                                  currentDealPriceIDR: dNum,
                                  quantity: liveQty,
                                  extraDiscountIDR: liveExtraDisc,
                                  shippingCostIDR: liveShippingCost,
                                });
                              setDealPriceIDR(String(calc.dealPriceIDR));
                              setDiscountPct(String(calc.discountPct));
                              syncActiveOrderWithPricing({
                                dealPriceIDR: calc.dealPriceIDR,
                                retailPriceIDR: calc.retailPriceIDR,
                                discountPct: calc.discountPct,
                                quantity: calc.quantity,
                                extraDiscountIDR: calc.extraDiscountIDR,
                                shippingCostIDR: calc.shippingCostIDR,
                              });
                            }
                          }}
                          placeholder="6500000"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 focus:border-[#E5C87E] text-sm font-mono-tabular text-zinc-300 outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="admin-discount-pct"
                          className="block text-xs text-emerald-400 font-medium mb-1"
                        >
                          Diskon Privilege Kurasi (%)
                        </label>
                        <input
                          id="admin-discount-pct"
                          data-testid="admin-discount-pct"
                          type="text"
                          inputMode="numeric"
                          value={discountPct}
                          onChange={(e) => {
                            const rawDisc = e.target.value.replace(
                              /[^\d.]/g,
                              ''
                            );
                            setDiscountPct(rawDisc);
                            const rNum =
                              Number(retailPriceIDR.replace(/\D/g, '')) || 0;
                            const discNum = Number(rawDisc);
                            if (
                              rawDisc !== '' &&
                              !Number.isNaN(discNum) &&
                              rNum > 0
                            ) {
                              const calc =
                                calculateAdminTab1PricingFromDiscount({
                                  retailPriceIDR: rNum,
                                  discountPct: discNum,
                                  quantity: liveQty,
                                  extraDiscountIDR: liveExtraDisc,
                                  shippingCostIDR: liveShippingCost,
                                });
                              setDealPriceIDR(String(calc.dealPriceIDR));
                              syncActiveOrderWithPricing({
                                dealPriceIDR: calc.dealPriceIDR,
                                retailPriceIDR: calc.retailPriceIDR,
                                discountPct: calc.discountPct,
                                quantity: calc.quantity,
                                extraDiscountIDR: calc.extraDiscountIDR,
                                shippingCostIDR: calc.shippingCostIDR,
                              });
                            }
                          }}
                          placeholder="30"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-emerald-500/45 focus:border-emerald-400 text-sm font-mono-tabular font-bold text-emerald-400 outline-none"
                        />
                      </div>
                    </div>

                    {/* Baris Indikator Real-Time Nominal Potongan (Hemat) & Subtotal */}
                    <div
                      className="px-3.5 py-2 rounded-xl bg-[#12111A] border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs"
                      data-testid="admin-nominal-potongan-box"
                    >
                      <span className="text-zinc-300">
                        ⚡ Nominal Potongan (Hemat{' '}
                        <strong className="text-emerald-400">
                          {liveDiscPct}%
                        </strong>
                        ):{' '}
                        <strong
                          className="font-mono-tabular text-emerald-400"
                          data-testid="admin-unit-cut-value"
                        >
                          - {formatIDRCurrency(liveTotalCut)}
                        </strong>
                        {liveQty > 1 && (
                          <span className="text-zinc-400 ml-1">
                            ({formatIDRCurrency(liveUnitCut)} / botol)
                          </span>
                        )}
                      </span>
                      <span className="text-zinc-300">
                        Subtotal ({liveQty} Botol):{' '}
                        <strong
                          className="font-mono-tabular text-[#F5E6B8]"
                          data-testid="admin-subtotal-value"
                        >
                          {formatIDRCurrency(liveSubtotal)}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* FITUR BARU: EKSTRA PRIVILESE / DISKON CLOSING HARI INI (OPSIONAL) */}
                  <div
                    className="p-4 rounded-xl bg-gradient-to-b from-[#17141F] to-[#111018] border border-[#D4AF37]/45 space-y-3"
                    data-testid="admin-extra-discount-box"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <label
                        htmlFor="admin-extra-discount-input"
                        className="block text-xs text-[#F5E6B8] font-bold uppercase tracking-wider"
                      >
                        🔥 EKSTRA PRIVILESE / DISKON CLOSING HARI INI (OPSIONAL)
                      </label>
                      <span className="text-[11px] text-emerald-400 font-medium">
                        Klik nominal cepat atau ketik angka bebas di bawah:
                      </span>
                    </div>

                    <div
                      className="flex flex-wrap gap-2"
                      role="group"
                      aria-label="Pilihan Cepat Ekstra Diskon Closing"
                    >
                      {EXTRA_CLOSING_DISCOUNT_BUTTONS.map((btn) => {
                        const isSelected = liveExtraDisc === btn.amount;
                        return (
                          <button
                            key={btn.amount}
                            type="button"
                            onClick={() => {
                              setExtraDiscountIDR(String(btn.amount));
                              syncActiveOrderWithPricing({
                                extraDiscountIDR: btn.amount,
                              });
                            }}
                            data-testid={`extra-discount-btn-${btn.amount}`}
                            className={`px-3 py-2 rounded-lg text-xs font-mono-tabular transition-all cursor-pointer border text-center whitespace-nowrap ${
                              isSelected
                                ? 'bg-gradient-to-r from-[#F5E6B8] via-[#E5C87E] to-[#D4AF37] !text-zinc-950 border-[#FFF3C4] font-extrabold shadow-[0_0_12px_rgba(212,175,55,0.35)]'
                                : 'bg-[#0B0A0E] !text-[#F5E6B8] border-[#D4AF37]/40 hover:border-[#E5C87E] font-medium'
                            }`}
                          >
                            {btn.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 items-end">
                      <div>
                        <label
                          htmlFor="admin-extra-discount-input"
                          className="block text-[11px] text-zinc-300 mb-1"
                        >
                          Ekstra Potongan (Rp)
                        </label>
                        <input
                          id="admin-extra-discount-input"
                          type="text"
                          inputMode="numeric"
                          value={extraDiscountIDR}
                          onChange={(e) => {
                            const digitsOnly = e.target.value.replace(/\D/g, '');
                            const nextVal = digitsOnly || '0';
                            setExtraDiscountIDR(nextVal);
                            syncActiveOrderWithPricing({
                              extraDiscountIDR: Number(nextVal) || 0,
                            });
                          }}
                          placeholder="Contoh: 140000"
                          data-testid="admin-extra-discount-input"
                          className="w-full px-3.5 py-2 rounded-lg bg-[#0B0A0E] border border-[#D4AF37]/45 focus:border-[#E5C87E] text-xs sm:text-sm font-mono-tabular font-semibold text-emerald-400 outline-none"
                        />
                      </div>

                      <div className="p-2.5 rounded-lg bg-[#0B0A0E]/90 border border-zinc-800 flex items-center justify-between text-xs">
                        <span className="text-zinc-400">
                          Nett Setelah Ekstra Potongan:
                        </span>
                        <span
                          className="font-mono-tabular font-bold text-[#F5E6B8]"
                          data-testid="admin-net-after-extra-preview"
                        >
                          {formatIDRCurrency(liveNetAfterExtra)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* POIN 4: SISTEM ONGKIR PINTAR (ZONA FLAT 1-KLIK + AUTO-DETEKSI KOTA) */}
                  <div className="p-4 rounded-xl bg-[#121118] border border-[#D4AF37]/30 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <label className="block text-xs text-[#E5C87E] font-semibold uppercase tracking-wider">
                        Zona Ongkir Pintar &amp; Asuransi Kargo (1-Klik / Auto-Deteksi Kota)
                      </label>
                      <span className="text-[11px] text-zinc-400">
                        Ketik kota di atas atau klik tombol zona di bawah:
                      </span>
                    </div>

                    <div
                      className="grid grid-cols-2 sm:grid-cols-6 gap-2"
                      role="group"
                      aria-label="Pilih Zona Ongkir Pintar"
                    >
                      {SHIPPING_ZONE_BUTTONS.map((zBtn) => {
                        const isZoneSelected =
                          selectedShippingZone === zBtn.key &&
                          !isCodShippingMethod(shippingMethod);
                        return (
                          <button
                            key={zBtn.key}
                            type="button"
                            onClick={() => handleApplyShippingZone(zBtn.key)}
                            data-testid={`shipping-zone-${zBtn.key.toLowerCase()}`}
                            className={`p-2 rounded-lg text-left transition-all cursor-pointer border ${
                              isZoneSelected
                                ? 'btn-luxury-gold text-zinc-950 border-[#F5E6B8] font-bold'
                                : 'bg-[#0B0A0E] text-zinc-300 border-zinc-700 hover:border-[#D4AF37]/60'
                            }`}
                          >
                            <span className="block text-[10px] font-semibold truncate">
                              {zBtn.shortTitle}
                            </span>
                            <span
                              className={`block text-[11px] font-mono-tabular mt-0.5 ${
                                isZoneSelected
                                  ? 'text-zinc-950 font-bold'
                                  : 'text-[#E5C87E]'
                              }`}
                            >
                              {zBtn.subText}
                            </span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={handleApplyCodHandDelivery}
                        data-testid="shipping-zone-cod"
                        className={`p-2 rounded-lg text-left transition-all cursor-pointer border ${
                          isCodShippingMethod(shippingMethod)
                            ? 'btn-luxury-gold text-zinc-950 border-[#F5E6B8] font-bold'
                            : 'bg-[#0B0A0E] text-zinc-300 border-zinc-700 hover:border-[#D4AF37]/60'
                        }`}
                      >
                        <span className="block text-[10px] font-semibold truncate">
                          COD / Private Hand-Delivery
                        </span>
                        <span
                          className={`block text-[11px] font-mono-tabular mt-0.5 ${
                            isCodShippingMethod(shippingMethod)
                              ? 'text-zinc-950 font-bold'
                              : 'text-[#E5C87E]'
                          }`}
                        >
                          Area Terdekat (Rp 0)
                        </span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <div>
                        <label
                          htmlFor="admin-shipping-cost"
                          className="block text-[11px] text-zinc-400 mb-1"
                        >
                          Nominal Ongkir (Rp)
                        </label>
                        <input
                          id="admin-shipping-cost"
                          data-testid="admin-shipping-cost"
                          type="text"
                          inputMode="numeric"
                          value={shippingCostIDR}
                          onChange={(e) => {
                            const nextShip = e.target.value.replace(/\D/g, '');
                            setShippingCostIDR(nextShip);
                            syncActiveOrderWithPricing({
                              shippingCostIDR: Number(nextShip) || 0,
                            });
                          }}
                          placeholder="0"
                          className="w-full px-3 py-2 rounded-lg bg-[#0B0A0E] border border-zinc-700 focus:border-[#E5C87E] text-xs font-mono-tabular text-white outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="admin-shipping-label"
                          className="block text-[11px] text-zinc-400 mb-1"
                        >
                          Keterangan Ongkir &amp; Asuransi di Invoice
                        </label>
                        <input
                          id="admin-shipping-label"
                          type="text"
                          value={shippingLabel}
                          onChange={(e) => {
                            setShippingLabel(e.target.value);
                            syncActiveOrderWithPricing({
                              shippingLabel: e.target.value,
                            });
                          }}
                          placeholder="COMPLIMENTARY (Free VIP Insured Shipping)"
                          className="w-full px-3 py-2 rounded-lg bg-[#0B0A0E] border border-zinc-700 focus:border-[#E5C87E] text-xs text-white outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Status Pembayaran
                    </label>
                    <select
                      value={paymentStatus}
                      onChange={(e) =>
                        setPaymentStatus(
                          e.target.value as 'PENDING_PAYMENT' | 'PAID'
                        )
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 focus:border-[#E5C87E] text-sm text-white outline-none"
                    >
                      <option value="PENDING_PAYMENT">
                        PENDING PAYMENT (Menunggu Pembayaran)
                      </option>
                      <option value="PAID">PAID (Lunas Terverifikasi)</option>
                    </select>
                  </div>

                  <div className="p-4 rounded-xl bg-[#121118] border border-[#D4AF37]/30 space-y-3.5">
                    <div>
                      <label className="block text-xs text-[#E5C87E] font-semibold uppercase tracking-wider mb-2">
                        Pilih Kurir Ekspedisi atau COD Tatap Muka *
                      </label>
                      <div
                        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                        role="group"
                        aria-label="Pilih Kurir Ekspedisi"
                      >
                        {ADMIN_COURIER_OPTIONS.map((courierOpt) => {
                          const isSelected = shippingMethod === courierOpt;
                          const isCodOpt = isCodShippingMethod(courierOpt);
                          return (
                            <button
                              key={courierOpt}
                              type="button"
                              onClick={() => {
                                setShippingMethod(courierOpt);
                                if (isCodOpt) {
                                  setAwbNumber('');
                                }
                                syncActiveOrderWithPricing({
                                  shippingMethod: courierOpt,
                                  isCOD: isCodOpt,
                                  awbNumber: isCodOpt ? '' : awbNumber,
                                });
                              }}
                              data-testid={`courier-option-${courierOpt
                                .toLowerCase()
                                .replace(/[^a-z0-9]+/g, '-')}`}
                              className={`px-3 py-2 rounded-lg text-xs font-mono-tabular font-semibold transition-all cursor-pointer border text-center truncate ${
                                isSelected
                                  ? 'btn-luxury-gold text-zinc-950 border-[#F5E6B8] font-bold'
                                  : 'bg-[#0B0A0E] text-zinc-300 border-zinc-700 hover:border-[#D4AF37]/60'
                              }`}
                            >
                              {isCodOpt
                                ? 'COD / Private Hand-Delivery (Area Terdekat)'
                                : courierOpt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {isCodShippingMethod(shippingMethod) ? (
                      <div className="p-3.5 rounded-xl bg-amber-950/35 border border-[#D4AF37]/50 text-xs text-[#F5E6B8] space-y-1">
                        <div className="font-bold">
                          {COD_FACE_TO_FACE_STATUS_LABEL}
                        </div>
                        <p className="text-[11px] text-zinc-300 leading-relaxed">
                          Transaksi ini adalah pertemuan tatap muka langsung (Face-to-Face Hand-Delivery), bukan paket ekspedisi. Tidak memerlukan Nomor Resi ekspedisi.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs text-zinc-300 mb-1">
                          Nomor Resi Ekspedisi (Opsional — Diisi Menyusul)
                        </label>
                        <input
                          type="text"
                          value={awbNumber}
                          onChange={(e) => setAwbNumber(e.target.value)}
                          placeholder="Kosongkan dulu — Resi diisi menyusul setelah pembayaran lunas & barang dikirim"
                          data-testid="admin-awb-input"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0A0E] border border-zinc-700 focus:border-[#E5C87E] text-sm font-mono-tabular text-white outline-none"
                        />
                        <p className="mt-1.5 text-[11px] text-amber-300/90 leading-relaxed">
                          ℹ️ Resi diisi menyusul setelah pembayaran lunas &amp; barang dikirim (bisa diinput kapan saja melalui tombol <strong>&quot;✏️ Input / Edit Resi &amp; Kurir&quot;</strong> di Tabel Admin).
                        </p>
                      </div>
                    )}
                  </div>

                  {createError && (
                    <p className="text-xs text-rose-400 bg-rose-950/30 border border-rose-800 p-3 rounded-xl">
                      {createError}
                    </p>
                  )}

                  <label
                    htmlFor="admin-auto-open-wa-checkbox"
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-[#14121B] border border-[#D4AF37]/40 cursor-pointer select-none"
                  >
                    <input
                      id="admin-auto-open-wa-checkbox"
                      data-testid="admin-auto-open-wa-checkbox"
                      type="checkbox"
                      checked={autoOpenWhatsAppOnIssue}
                      onChange={(e) =>
                        setAutoOpenWhatsAppOnIssue(e.target.checked)
                      }
                      className="w-4 h-4 accent-[#D4AF37] rounded cursor-pointer shrink-0"
                    />
                    <span className="text-xs font-medium text-[#F5E6B8]">
                      Langsung buka WhatsApp otomatis setelah terbit
                    </span>
                  </label>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-xs font-bold uppercase tracking-[0.18em] cursor-pointer"
                    data-testid="admin-generate-invoice-btn"
                  >
                    Terbitkan Invoice (`INV-VRV-XXXX`)
                  </button>
                </form>

                {/* Right Column: Generated Smart Link & Result Card */}
                <div className="lg:col-span-5 bg-[#0B0A0E] border border-[#D4AF37]/35 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
                  {createdOrderResult ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Invoice Berhasil Diterbitkan!</span>
                      </div>

                      <div className="p-4 rounded-xl bg-[#14131A] border border-[#D4AF37]/40 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Kode Invoice:</span>
                          <span className="font-mono-tabular font-bold text-[#F5E6B8] text-sm">
                            {createdOrderResult.invoiceId}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-zinc-400 shrink-0">Status Resi:</span>
                          <span className="font-mono-tabular font-semibold text-white text-right">
                            {isCodShippingMethod(
                              createdOrderResult.shippingMethod,
                              createdOrderResult.awbNumber
                            )
                              ? COD_FACE_TO_FACE_STATUS_LABEL
                              : hasValidCourierAwb(createdOrderResult)
                              ? createdOrderResult.awbNumber
                              : PENDING_AWB_STATUS_LABEL}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Pembeli:</span>
                          <span className="text-white font-medium">
                            {createdOrderResult.buyerName}
                          </span>
                        </div>
                        {createdOrderResult.buyerPhone && (
                          <div className="flex items-center justify-between">
                            <span className="text-zinc-400">WhatsApp Klien Terdaftar:</span>
                            <span
                              className="font-mono-tabular text-emerald-400 font-semibold"
                              data-testid="admin-result-buyer-whatsapp"
                            >
                              {formatRegisteredWhatsAppDisplay(
                                createdOrderResult.buyerPhone
                              )}
                            </span>
                          </div>
                        )}
                        {createdOrderResult.buyerEmail && (
                          <div className="flex items-center justify-between">
                            <span className="text-zinc-400">Email Pembeli:</span>
                            <span className="font-mono-tabular text-zinc-200 font-medium">
                              {createdOrderResult.buyerEmail}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Parfum:</span>
                          <span className="text-[#E5C87E] font-medium text-right">
                            {createdOrderResult.house} —{' '}
                            {createdOrderResult.fragranceName} (
                            {createdOrderResult.volume})
                            {(createdOrderResult.quantity || 1) > 1
                              ? ` × ${createdOrderResult.quantity} Flacon`
                              : ''}
                          </span>
                        </div>
                        {createdOrderResult.retailPriceIDR &&
                          createdOrderResult.retailPriceIDR >
                            createdOrderResult.dealPriceIDR && (
                            <>
                              <div className="flex items-center justify-between">
                                <span className="text-zinc-400">
                                  Harga Ritel Resmi
                                  {(createdOrderResult.quantity || 1) > 1
                                    ? ` (×${createdOrderResult.quantity})`
                                    : ''}
                                  :
                                </span>
                                <span className="font-mono-tabular text-zinc-400 line-through">
                                  {formatIDRCurrency(
                                    createdOrderResult.retailPriceIDR *
                                      Math.max(1, createdOrderResult.quantity || 1)
                                  )}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-zinc-400">
                                  Nominal Hemat (Diskon{' '}
                                  {createdOrderResult.discountPct || 25}%):
                                </span>
                                <span className="font-mono-tabular text-emerald-400 font-semibold">
                                  -{' '}
                                  {formatIDRCurrency(
                                    Math.max(
                                      0,
                                      (createdOrderResult.retailPriceIDR -
                                        createdOrderResult.dealPriceIDR) *
                                        Math.max(1, createdOrderResult.quantity || 1)
                                    )
                                  )}
                                </span>
                              </div>
                            </>
                          )}
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">
                            Subtotal Harga VORVAN (Diskon{' '}
                            {createdOrderResult.discountPct || 25}%):
                          </span>
                          <span className="font-mono-tabular font-semibold text-emerald-400">
                            {formatIDRCurrency(
                              createdOrderResult.dealPriceIDR *
                                Math.max(1, createdOrderResult.quantity || 1)
                            )}
                          </span>
                        </div>
                        {(createdOrderResult.extraDiscountIDR || 0) > 0 && (
                          <div className="flex items-center justify-between text-[#F5E6B8] font-semibold">
                            <span>✨ Ekstra Privilese (VIP Voucher):</span>
                            <span className="font-mono-tabular text-emerald-400">
                              -{' '}
                              {formatIDRCurrency(
                                createdOrderResult.extraDiscountIDR || 0
                              )}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Ongkir &amp; Asuransi:</span>
                          <span className="font-mono-tabular text-zinc-200">
                            {(createdOrderResult.shippingCostIDR ?? 0) === 0
                              ? 'COMPLIMENTARY (Rp 0)'
                              : formatIDRCurrency(
                                  createdOrderResult.shippingCostIDR || 0
                                )}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                          <span className="text-[#F5E6B8] font-semibold">
                            Total Tagihan Pembeli:
                          </span>
                          <span className="font-mono-tabular font-bold text-[#F5E6B8] text-sm">
                            {formatIDRCurrency(
                              Math.max(
                                0,
                                createdOrderResult.dealPriceIDR *
                                  Math.max(1, createdOrderResult.quantity || 1) -
                                  (createdOrderResult.extraDiscountIDR || 0) +
                                  (createdOrderResult.shippingCostIDR || 0)
                              )
                            )}
                          </span>
                        </div>
                      </div>

                      {/* STATUS PENGIRIMAN EMAIL OTOMATIS KE PEMBELI */}
                      {autoEmailRecipient && (
                        <div
                          className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                            autoEmailStatus === 'sending'
                              ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                              : autoEmailStatus === 'sent'
                              ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-300'
                              : autoEmailStatus === 'failed'
                              ? 'bg-rose-950/40 border-rose-500/50 text-rose-300'
                              : 'bg-zinc-900 border-zinc-700 text-zinc-300'
                          }`}
                        >
                          <Mail className="w-4 h-4 shrink-0 mt-0.5 text-[#E5C87E]" />
                          <div className="min-w-0">
                            <p className="font-semibold">
                              {autoEmailStatus === 'sending' &&
                                `Mengirim invoice otomatis ke ${autoEmailRecipient}...`}
                              {autoEmailStatus === 'sent' &&
                                `✅ Email Invoice Berhasil Terkirim ke ${autoEmailRecipient}!`}
                              {autoEmailStatus === 'failed' &&
                                `⚠️ Kendala jaringan saat mengirim ke ${autoEmailRecipient}.`}
                            </p>
                            <p className="text-[10px] opacity-80 mt-0.5">
                              {autoEmailStatus === 'sent'
                                ? 'Tombol "BUKA DOKUMEN & PEMBAYARAN" di dalam email memuat URL Auto-Open lengkap sehingga langsung membuka rincian tagihan & pembayaran tanpa perlu ketik kode manual.'
                                : 'Google Apps Script Webhook VORVAN.'}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="space-y-2.5 pt-2">
                        {/* TOMBOL UTAMA: 1-KLIK KIRIM INVOICE KE WA PEMBELI SEKARANG */}
                        <a
                          href={buildBuyerInvoiceWhatsAppUrl(createdOrderResult)}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid="admin-1click-wa-btn"
                          className="w-full py-3.5 px-4 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(212,175,55,0.35)] transition-all"
                        >
                          <MessageSquare className="w-4 h-4 shrink-0" />
                          <span className="truncate">
                            [ 💬 KIRIM INVOICE KE WA PEMBELI SEKARANG ↗ ]
                          </span>
                        </a>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(
                                buildBuyerInvoiceWhatsAppMessage(
                                  createdOrderResult
                                ),
                                'wa-msg-text'
                              )
                            }
                            data-testid="admin-copy-wa-message-btn"
                            className="py-2.5 px-3 rounded-xl bg-[#15141D] hover:bg-[#1E1C29] border border-[#D4AF37]/45 text-[#F5E6B8] font-brand text-[10px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {copiedKey === 'wa-msg-text' ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Teks WA Tersalin!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-[#E5C87E]" />
                                <span>Salin Teks Pesan WA</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(
                                `${getVorvanWhatsAppInvoiceDomain()}/?inv=${encodeURIComponent(
                                  createdOrderResult.invoiceId
                                    .trim()
                                    .toUpperCase()
                                )}`,
                                'wa-direct-inv-link'
                              )
                            }
                            data-testid="admin-copy-wa-direct-link-btn"
                            className="py-2.5 px-3 rounded-xl bg-[#15141D] hover:bg-[#1E1C29] border border-[#D4AF37]/45 text-[#F5E6B8] font-brand text-[10px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {copiedKey === 'wa-direct-inv-link' ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Link ?inv Tersalin!</span>
                              </>
                            ) : (
                              <>
                                <Link2 className="w-3.5 h-3.5 text-[#E5C87E]" />
                                <span>Salin Link ?inv=...</span>
                              </>
                            )}
                          </button>
                        </div>

                        <p className="font-brand text-[10px] uppercase tracking-[0.18em] text-[#E5C87E] pt-1">
                          SMART SHAREABLE URL &amp; PREVIEW DOKUMEN:
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              buildSmartShareUrl(
                                createdOrderResult,
                                'invoice',
                                getVorvanBaseDomain()
                              ),
                              'smart-inv'
                            )
                          }
                          className="w-full py-2.5 px-4 rounded-xl bg-[#15141D] hover:bg-[#1E1C29] border border-[#D4AF37]/45 text-[#F5E6B8] font-brand text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {copiedKey === 'smart-inv' ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-400" />
                              <span>Link Tagihan Pembeli Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Link2 className="w-4 h-4 text-[#E5C87E]" />
                              <span>Salin Link Tagihan Khusus Pembeli</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              buildSmartShareUrl(
                                createdOrderResult,
                                'track',
                                getVorvanBaseDomain()
                              ),
                              'smart-trk'
                            )
                          }
                          className="w-full py-2.5 px-4 rounded-xl bg-[#15141D] hover:bg-[#1E1C29] border border-[#D4AF37]/45 text-[#F5E6B8] font-brand text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {copiedKey === 'smart-trk' ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-400" />
                              <span>Link Cek Resi Pembeli Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 text-[#E5C87E]" />
                              <span>Salin Link Cek Resi Khusus Pembeli</span>
                            </>
                          )}
                        </button>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              onOpenInvoicePreview(
                                createdOrderResult.invoiceId,
                                createdOrderResult
                              );
                              onClose();
                            }}
                            data-testid="admin-preview-created-invoice-btn"
                            className="py-2.5 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs text-zinc-200 cursor-pointer"
                          >
                            Lihat Tampilan Invoice
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onOpenTrackingPreview(
                                createdOrderResult.awbNumber,
                                createdOrderResult
                              );
                              onClose();
                            }}
                            className="py-2.5 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs text-zinc-200 cursor-pointer"
                          >
                            Lihat Tampilan Resi
                          </button>
                        </div>

                        {/* OPSI CADANGAN SEKUNDER (COLLAPSIBLE): KIRIM VIA EMAIL JIKA DIMINTA KLIEN */}
                        <div
                          className="mt-2 rounded-xl bg-[#121119] border border-zinc-800 overflow-hidden"
                          data-testid="admin-secondary-email-panel"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setShowBackupEmailInResult((prev) => !prev)
                            }
                            data-testid="admin-secondary-email-toggle"
                            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-[11px] text-zinc-300 hover:text-[#F5E6B8] cursor-pointer transition-colors"
                          >
                            <span className="inline-flex items-center gap-2 font-medium">
                              <Mail className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                              <span>
                                Opsi Cadangan: Kirim via Email jika diminta klien
                              </span>
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
                                showBackupEmailInResult ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {showBackupEmailInResult && (
                            <div className="p-3.5 border-t border-zinc-800/80 space-y-2.5 text-xs">
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="email"
                                  value={
                                    backupEmailInput ||
                                    createdOrderResult.buyerEmail ||
                                    ''
                                  }
                                  onChange={(e) =>
                                    setBackupEmailInput(e.target.value)
                                  }
                                  placeholder="klien@gmail.com"
                                  data-testid="admin-secondary-email-input"
                                  className="flex-1 px-3 py-2 rounded-lg bg-[#0B0A0E] border border-zinc-700 focus:border-[#E5C87E] text-xs text-white outline-none"
                                />
                                <button
                                  type="button"
                                  disabled={
                                    !(
                                      backupEmailInput ||
                                      createdOrderResult.buyerEmail ||
                                      ''
                                    ).trim() ||
                                    manualBackupEmailStatus === 'sending'
                                  }
                                  onClick={() =>
                                    void dispatchOrderBackupEmail(
                                      createdOrderResult,
                                      backupEmailInput ||
                                        createdOrderResult.buyerEmail ||
                                        '',
                                      setManualBackupEmailStatus
                                    )
                                  }
                                  data-testid="admin-secondary-email-send-btn"
                                  className="px-3 py-2 rounded-lg bg-[#1A1826] hover:bg-[#252236] border border-[#D4AF37]/50 text-[#F5E6B8] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                  <span>
                                    {manualBackupEmailStatus === 'sending'
                                      ? 'Mengirim...'
                                      : manualBackupEmailStatus === 'sent'
                                      ? 'Terkirim ✓'
                                      : 'Kirim Email'}
                                  </span>
                                </button>
                              </div>
                              {manualBackupEmailStatus === 'failed' && (
                                <p className="text-[11px] text-rose-400">
                                  ⚠️ Gagal mengirim via webhook, silakan salin template HTML di bawah.
                                </p>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyText(
                                    buildOrderBackupEmailHtml(
                                      createdOrderResult
                                    ),
                                    'backup-html-result'
                                  )
                                }
                                data-testid="admin-secondary-copy-html-btn"
                                className="w-full py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                {copiedKey === 'backup-html-result' ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    <span>Template HTML Hitam-Emas Tersalin!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5 text-[#E5C87E]" />
                                    <span>Salin Template Email Hitam-Emas (HTML)</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="my-auto text-center space-y-3 py-8">
                      <Link2 className="w-10 h-10 text-[#D4AF37]/60 mx-auto" />
                      <h4 className="font-serif-luxury text-xl text-white">
                        Teknologi Smart Shareable URL Ringkas (`?v=...`)
                      </h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Setiap tagihan &amp; resi yang Anda buat menghasilkan tautan
                        terkompresi Base64url super pendek (`?v=...`) yang sudah memuat
                        harga ritel resmi, persentase diskon VORVAN, serta rincian zona
                        ongkir secara otomatis. Saat dibuka oleh pembeli, alamat browser
                        otomatis dibersihkan menjadi{' '}
                        <code className="text-[#E5C87E]">/pay/INV-VRV-XXXX</code> atau{' '}
                        <code className="text-[#E5C87E]">/track/RESI</code>.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* POIN 3: CONTEKAN HARGA CEPAT (CHEAT SHEET 83 SKU DARI EXCEL VORVAN) */}
              <div className="bg-[#0B0A0E] border border-[#D4AF37]/35 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
                  <div>
                    <span className="text-[10px] font-brand uppercase tracking-[0.2em] text-[#E5C87E] block">
                      CONTEKAN HARGA CEPAT · 83 SKU RESMI EXCEL VORVAN
                    </span>
                    <h3 className="font-serif-luxury text-lg sm:text-xl font-semibold text-white">
                      Tabel Katalog Harga Ritel, Diskon %, Potongan &amp; Harga VORVAN
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs text-zinc-400 font-mono-tabular">
                      Menampilkan {filteredCheatSheetItems.length} dari 83 SKU
                    </span>
                    <button
                      type="button"
                      onClick={handleResetCheatSheetDiscounts}
                      data-testid="reset-cheatsheet-discounts-btn"
                      className="px-3 py-1.5 rounded-lg bg-[#14131A] hover:bg-[#1C1A26] border border-[#D4AF37]/45 hover:border-[#E5C87E] text-[#E5C87E] text-xs font-semibold transition-all cursor-pointer"
                    >
                      ↺ Reset Default Excel
                    </button>
                  </div>
                </div>

                {/* Search & Tier Filters */}
                <div className="flex flex-col md:flex-row gap-3">
                  <input
                    id="admin-cheatsheet-search"
                    type="text"
                    value={cheatSheetQuery}
                    onChange={(e) => setCheatSheetQuery(e.target.value)}
                    placeholder="Cari nama parfum / rumah mode (mis: Afternoon Swim, Baccarat, Aventus)..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 focus:border-[#E5C87E] text-xs sm:text-sm text-white outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'ALL', label: 'Semua (83)' },
                      { id: '1', label: 'Tier 1 (>3.5 Jt)' },
                      { id: '2', label: 'Tier 2 (3.0–3.5 Jt)' },
                      { id: '3', label: 'Tier 3 (2.5–3.0 Jt)' },
                      { id: '4', label: 'Tier 4 (2.0–2.5 Jt)' },
                      { id: '5', label: 'Tier 5 (<2.0 Jt)' },
                    ].map((tBtn) => {
                      const active = cheatSheetTier === tBtn.id;
                      return (
                        <button
                          key={tBtn.id}
                          type="button"
                          onClick={() => setCheatSheetTier(tBtn.id)}
                          data-testid={`cheatsheet-tier-${tBtn.id.toLowerCase()}`}
                          className={`px-3 py-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border ${
                            active
                              ? 'btn-luxury-gold text-zinc-950 border-[#F5E6B8] font-bold'
                              : 'bg-[#14131A] text-zinc-300 border-zinc-700 hover:border-[#D4AF37]/50'
                          }`}
                        >
                          {tBtn.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Scrollable 83 SKU Cheat Sheet Table */}
                <div className="overflow-x-auto max-h-80 overflow-y-auto rounded-xl border border-zinc-800">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-[#14131A] border-b border-zinc-700 text-[11px] uppercase tracking-wider text-zinc-400 z-10">
                      <tr>
                        <th className="py-2.5 px-3">No</th>
                        <th className="py-2.5 px-3">Brand — Nama Parfum</th>
                        <th className="py-2.5 px-2 text-center">Ukuran</th>
                        <th className="py-2.5 px-3 text-right">Harga Ritel</th>
                        <th className="py-2.5 px-2 text-center">Diskon</th>
                        <th className="py-2.5 px-3 text-right">Potongan</th>
                        <th className="py-2.5 px-3 text-right">Harga VORVAN</th>
                        <th className="py-2.5 px-3 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody
                      id="vorvan-cheatsheet-tbody"
                      className="divide-y divide-zinc-800/70 bg-[#0E0D12]"
                    >
                      {filteredCheatSheetItems.map((sku) => (
                        <tr
                          key={sku.no}
                          className="hover:bg-[#171520] transition-colors"
                        >
                          <td className="py-2 px-3 text-xs text-zinc-400 font-mono-tabular">
                            {sku.no}
                          </td>
                          <td className="py-2 px-3 text-xs text-white">
                            <strong className="text-[#E5C87E]">{sku.brand}</strong>{' '}
                            — {sku.name}{' '}
                            <span className="text-[10px] text-zinc-400">
                              ({sku.gender})
                            </span>
                          </td>
                          <td className="py-2 px-2 text-xs text-zinc-300 text-center font-mono-tabular">
                            {sku.volumeVariants && sku.volumeVariants.length > 1 ? (
                              <div className="inline-flex flex-wrap items-center justify-center gap-1">
                                {sku.volumeVariants.map((variant) => (
                                  <button
                                    key={variant.size}
                                    type="button"
                                    onClick={() => {
                                      handleSelectPerfumeByIdOrIndex(
                                        sku.no - 1,
                                        cheatSheetDiscounts,
                                        variant.size
                                      );
                                      const formEl = document.getElementById(
                                        'vorvan-admin-create-form'
                                      );
                                      formEl?.scrollIntoView({
                                        behavior: 'smooth',
                                        block: 'start',
                                      });
                                    }}
                                    title={`Pakai ${sku.name} ${variant.size} (Ritel Rp ${variant.retail.toLocaleString('id-ID')} -> VORVAN Rp ${variant.price.toLocaleString('id-ID')})`}
                                    className="px-1.5 py-0.5 rounded bg-[#181622] hover:bg-[#E5C87E] text-[#F5E6B8] hover:text-zinc-950 border border-[#D4AF37]/40 text-[10px] cursor-pointer transition-colors"
                                  >
                                    {variant.size}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              sku.size
                            )}
                          </td>
                          <td className="py-2 px-3 text-xs text-zinc-400 text-right font-mono-tabular">
                            <del>Rp {sku.retail.toLocaleString('id-ID')}</del>
                          </td>
                          <td className="py-2 px-2 text-center">
                            <div className="inline-flex items-center justify-center gap-1">
                              <input
                                type="number"
                                min={0}
                                max={90}
                                value={sku.disc}
                                onChange={(e) =>
                                  handleCheatSheetDiscountChange(
                                    sku.no,
                                    e.target.value
                                  )
                                }
                                aria-label={`Diskon persen untuk ${sku.brand} ${sku.name}`}
                                data-testid={`cheatsheet-disc-input-${sku.no}`}
                                className="w-14 px-1.5 py-1 rounded-md bg-[#14131A] border border-emerald-500/50 focus:border-emerald-400 text-xs text-emerald-400 font-bold text-center font-mono-tabular outline-none"
                              />
                              <span className="text-xs text-emerald-400 font-bold font-mono-tabular">
                                %
                              </span>
                            </div>
                          </td>
                          <td
                            className="py-2 px-3 text-xs text-emerald-400/90 text-right font-mono-tabular"
                            data-testid={`cheatsheet-cut-${sku.no}`}
                          >
                            -Rp {sku.cut.toLocaleString('id-ID')}
                          </td>
                          <td
                            className="py-2 px-3 text-xs text-[#F5E6B8] font-bold text-right font-mono-tabular"
                            data-testid={`cheatsheet-price-${sku.no}`}
                          >
                            Rp {sku.price.toLocaleString('id-ID')}
                          </td>
                          <td className="py-2 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                handleSelectPerfumeByIdOrIndex(
                                  sku.no - 1,
                                  cheatSheetDiscounts
                                );
                                const formEl = document.getElementById(
                                  'vorvan-admin-create-form'
                                );
                                formEl?.scrollIntoView({
                                  behavior: 'smooth',
                                  block: 'start',
                                });
                              }}
                              data-testid={`cheatsheet-use-${sku.no}`}
                              className="px-2.5 py-1 rounded-md btn-luxury-gold text-zinc-950 text-[11px] font-bold cursor-pointer"
                            >
                              Pakai
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PENGATURAN KONTAK, REKENING & LINK QR PAYPAL */}
          {activeTab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="bg-[#0B0A0E] border border-[#D4AF37]/35 rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h3 className="font-serif-luxury text-xl font-semibold text-[#F5E6B8]">
                  Pengaturan Kontak Resmi, Rekening Bank &amp; QR PayPal
                </h3>
                {settingsSavedBanner && (
                  <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Perubahan Disimpan!
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Nomor WhatsApp Resmi (Format 628...)
                  </label>
                  <input
                    type="text"
                    value={formSettings.whatsappNumber}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        whatsappNumber: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm font-mono-tabular text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Username Telegram VIP (Tanpa @)
                  </label>
                  <input
                    type="text"
                    value={formSettings.telegramUsername}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        telegramUsername: e.target.value.replace(/^@/, ''),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm font-mono-tabular text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Email Resmi Concierge
                  </label>
                  <input
                    type="email"
                    value={formSettings.conciergeEmail}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        conciergeEmail: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-zinc-800/80">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    No. Rekening Bank Mandiri
                  </label>
                  <input
                    type="text"
                    value={formSettings.mandiriAccount}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        mandiriAccount: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm font-mono-tabular text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Atas Nama (Mandiri)
                  </label>
                  <input
                    type="text"
                    value={formSettings.mandiriHolder}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        mandiriHolder: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    SWIFT Code Mandiri
                  </label>
                  <input
                    type="text"
                    value={formSettings.mandiriSwift}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        mandiriSwift: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm font-mono-tabular text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    No. Rekening Bank BNI
                  </label>
                  <input
                    type="text"
                    value={formSettings.bniAccount}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        bniAccount: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm font-mono-tabular text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Atas Nama (BNI)
                  </label>
                  <input
                    type="text"
                    value={formSettings.bniHolder}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        bniHolder: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    SWIFT Code BNI
                  </label>
                  <input
                    type="text"
                    value={formSettings.bniSwift}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        bniSwift: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm font-mono-tabular text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    No. Rekening Bank BRI
                  </label>
                  <input
                    type="text"
                    value={formSettings.briAccount}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        briAccount: e.target.value,
                      })
                    }
                    data-testid="admin-bri-account-input"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm font-mono-tabular text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Atas Nama (BRI)
                  </label>
                  <input
                    type="text"
                    value={formSettings.briHolder}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        briHolder: e.target.value,
                      })
                    }
                    data-testid="admin-bri-holder-input"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    SWIFT Code BRI
                  </label>
                  <input
                    type="text"
                    value={formSettings.briSwift}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        briSwift: e.target.value,
                      })
                    }
                    data-testid="admin-bri-swift-input"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm font-mono-tabular text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-800/80">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    URL Gambar QR Code PayPal Resmi
                  </label>
                  <input
                    type="url"
                    value={formSettings.paypalQrUrl}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        paypalQrUrl: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 text-sm font-mono-tabular text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#E5C87E] mb-1">
                    API Key Binderbyte (Opsional — Live API Kurir JNE/J&amp;T/SiCepat)
                  </label>
                  <input
                    type="text"
                    value={formSettings.binderbyteApiKey || ''}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        binderbyteApiKey: e.target.value.trim(),
                      })
                    }
                    placeholder="Tempel API Key gratis dari binderbyte.com (Opsional)"
                    data-testid="admin-binderbyte-key-input"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#14131A] border border-[#D4AF37]/40 focus:border-[#E5C87E] text-sm font-mono-tabular text-white outline-none"
                  />
                </div>
              </div>

              {/* Mode Otomatis Lunas (Auto-PAID) Saat Bukti Bayar Diupload */}
              <div className="p-4 rounded-xl bg-[#14131A] border border-[#D4AF37]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="font-brand text-xs font-bold uppercase tracking-wider text-[#F5E6B8] flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-[#E5C87E]" />
                    Mode Otomatis Lunas (Auto-PAID) Saat Bukti Bayar Diunggah
                  </span>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Jika aktif, status invoice di Web Admin otomatis berubah menjadi <strong className="text-emerald-400">PAID (Lunas)</strong> seketika setelah pembeli berhasil mengunggah foto/screenshot bukti transfer di halaman invoice.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={Boolean(formSettings.autoPaidOnProofUpload)}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        autoPaidOnProofUpload: e.target.checked,
                      })
                    }
                    data-testid="admin-autopaid-toggle"
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D4AF37]"></div>
                </label>
              </div>

              <button
                type="submit"
                className="px-6 py-3.5 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-xs font-bold uppercase tracking-[0.18em] cursor-pointer"
              >
                Simpan Pengaturan Kontak, Rekening &amp; API Kurir
              </button>
            </form>
          )}

          {/* TAB 3: DATABASE EMAIL KLIEN & DAFTAR KODE AKTIF */}
          {activeTab === 'database' && (
            <div className="space-y-6">
              {/* Created Custom Orders Card List (Responsive Desktop & Mobile) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#0B0A0E] border border-zinc-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif-luxury text-xl font-semibold text-white">
                      Daftar Invoice &amp; Resi Otomatis yang Dibuat Admin ({customOrders.length})
                    </h3>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Menampilkan data lengkap penerima, kontak WA/Email, alamat pengiriman utuh, detail pesanan, serta tombol salin data paket &amp; chat WA langsung.
                    </p>
                  </div>
                  {onSyncCloud && (
                    <button
                      type="button"
                      onClick={async () => {
                        setIsSyncingCloud(true);
                        try {
                          await onSyncCloud();
                        } finally {
                          setIsSyncingCloud(false);
                        }
                      }}
                      data-testid="admin-sync-cloud-btn"
                      className="px-3.5 py-2 rounded-lg bg-[#161521] hover:bg-[#1F1D2E] border border-[#D4AF37]/45 text-[11px] font-semibold text-[#F5E6B8] cursor-pointer self-start sm:self-auto shrink-0"
                    >
                      {isSyncingCloud
                        ? '⏳ Menyinkronkan Cloud...'
                        : '🔄 Sinkronkan Cloud Lintas Perangkat'}
                    </button>
                  )}
                </div>
                {customOrders.length === 0 ? (
                  <p className="text-xs text-zinc-400">
                    Belum ada invoice/resi baru yang dibuat pada sesi ini. Gunakan Tab 1
                    untuk menerbitkan resi sekali input (otomatis terlacak).
                  </p>
                ) : (
                  <div className="space-y-4">
                    {customOrders.map((ord) => {
                      const proofsMap = loadPaymentProofsMap();
                      const storedProof =
                        proofsMap[ord.invoiceId.trim().toUpperCase()];
                      const resolvedProof =
                        ord.paymentProof ||
                        ord.paymentProofUrl ||
                        storedProof?.proofUrl;
                      const resolvedUploadedAt =
                        ord.paymentProofUploadedAt ||
                        storedProof?.uploadedAt;
                      const isPaid =
                        Boolean(resolvedProof) || ord.status === 'PAID';
                      const isCod =
                        typeof ord.isCOD === 'boolean'
                          ? ord.isCOD
                          : isCodShippingMethod(
                              ord.shippingMethod,
                              ord.awbNumber
                            );
                      const hasAwb = hasValidCourierAwb(ord);
                      const sanitizedAwb = hasAwb
                        ? (ord.awbNumber || '').trim()
                        : '';
                      const isDeliveredOrder = Boolean(ord.isDelivered);
                      const effectiveOrder: CustomAdminOrder = resolvedProof
                        ? {
                            ...ord,
                            isCOD: isCod,
                            isDelivered: isDeliveredOrder,
                            awbNumber: sanitizedAwb,
                            status: 'PAID',
                            paymentProof: resolvedProof,
                            paymentProofUrl: resolvedProof,
                            paymentProofUploadedAt: resolvedUploadedAt,
                            shippingStage: isDeliveredOrder
                              ? 4
                              : isCod || hasAwb
                              ? 3
                              : 1,
                          }
                        : {
                            ...ord,
                            isCOD: isCod,
                            isDelivered: isDeliveredOrder,
                            awbNumber: sanitizedAwb,
                            shippingStage: isDeliveredOrder
                              ? 4
                              : isCod || hasAwb
                              ? 3
                              : 1,
                          };
                      const autoStage =
                        computeAutoShippingStage(effectiveOrder);
                      const courierMeta = resolveCourierMetadata(
                        effectiveOrder.shippingMethod,
                        effectiveOrder.awbNumber
                      );
                      const orderQty = Math.max(
                        1,
                        Math.round(effectiveOrder.quantity || 1)
                      );
                      const orderExtraDisc = Math.max(
                        0,
                        Math.round(effectiveOrder.extraDiscountIDR || 0)
                      );
                      const orderShipCost = Math.max(
                        0,
                        Math.round(effectiveOrder.shippingCostIDR || 0)
                      );
                      const orderGrandTotal = Math.max(
                        0,
                        effectiveOrder.dealPriceIDR * orderQty -
                          orderExtraDisc +
                          orderShipCost
                      );
                      const resolvedZoneLabel =
                        effectiveOrder.shippingLabel ||
                        (isCod
                          ? 'COD / Private Hand-Delivery (Area Terdekat)'
                          : autoDetectShippingZoneByCity(effectiveOrder.buyerCity)
                              ?.label ||
                            (orderShipCost === 0
                              ? SHIPPING_ZONES.FREE_VIP.label
                              : 'Ekspedisi Reguler Berasuransi'));
                      const packageCopyKey = `pkg-${ord.invoiceId}`;

                      return (
                        <div
                          key={ord.invoiceId}
                          data-testid={`admin-order-card-${ord.invoiceId}`}
                          className="p-4 sm:p-5 rounded-2xl bg-[#111018] border border-[#D4AF37]/40 hover:border-[#D4AF37]/75 transition-all space-y-4 shadow-lg"
                        >
                          {/* CARD HEADER: INVOICE ID, TIMESTAMP, RESI BADGE & PAYMENT STATUS */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-zinc-800/90 pb-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-tabular font-bold text-sm sm:text-base text-[#F5E6B8] bg-[#1A1826] border border-[#D4AF37]/45 px-2.5 py-1 rounded-lg">
                                #{ord.invoiceId}
                              </span>
                              {isCod ? (
                                <span className="px-2.5 py-1 rounded-lg bg-amber-950/70 border border-[#D4AF37]/60 text-[11px] font-semibold text-[#F5E6B8]">
                                  🤝 COD Tatap Muka (Tanpa Resi)
                                </span>
                              ) : hasAwb ? (
                                <span className="px-2.5 py-1 rounded-lg bg-emerald-950/75 border border-emerald-500/50 text-[11px] font-mono-tabular font-semibold text-emerald-300">
                                  📦 Resi {courierMeta.displayName}: {effectiveOrder.awbNumber}
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 rounded-lg bg-amber-950/60 border border-amber-500/50 text-[11px] font-semibold text-amber-300">
                                  ⏳ Resi Belum Diinput ({courierMeta.displayName})
                                </span>
                              )}
                              <span className="text-[11px] font-mono-tabular text-zinc-400">
                                {ord.createdAt}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 self-start sm:self-auto">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateCustomOrderStatus(
                                    ord.invoiceId,
                                    isPaid ? 'PENDING_PAYMENT' : 'PAID'
                                  )
                                }
                                data-testid={`admin-order-status-${ord.invoiceId}`}
                                className={`px-3 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider cursor-pointer border transition-colors ${
                                  isPaid
                                    ? 'bg-emerald-950/90 border-emerald-500/70 text-emerald-300'
                                    : 'bg-amber-950/70 border-amber-500/60 text-amber-300 underline'
                                }`}
                              >
                                {isPaid ? '✅ PAID / LUNAS' : '⏳ PENDING_PAYMENT'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteCustomOrder(ord.invoiceId)}
                                className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 cursor-pointer transition-colors"
                                title={`Hapus Invoice ${ord.invoiceId}`}
                                aria-label={`Hapus Invoice ${ord.invoiceId}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* CARD BODY: 2-COLUMN RESPONSIVE GRID (BUYER DATA + ORDER DETAILS) */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                            {/* LEFT BOX: DATA LENGKAP PEMBELI & ALAMAT PENGIRIMAN */}
                            <div className="p-3.5 sm:p-4 rounded-xl bg-[#0B0A0E] border border-zinc-800/90 space-y-2.5">
                              <div className="font-brand text-[10px] uppercase tracking-[0.18em] text-[#E5C87E] font-bold border-b border-zinc-800/80 pb-1.5">
                                👤 Data Lengkap Penerima &amp; Kontak Pengiriman
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2">
                                <span className="text-zinc-400">Nama Lengkap Pembeli:</span>
                                <span
                                  className="sm:col-span-2 text-white font-semibold break-words"
                                  data-testid={`admin-order-buyer-name-${ord.invoiceId}`}
                                >
                                  {effectiveOrder.buyerName}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2">
                                <span className="text-zinc-400">WhatsApp Klien Terdaftar:</span>
                                <span
                                  className="sm:col-span-2 font-mono-tabular font-semibold text-emerald-400 break-all"
                                  data-testid={`admin-order-buyer-phone-${ord.invoiceId}`}
                                >
                                  {effectiveOrder.buyerPhone
                                    ? formatRegisteredWhatsAppDisplay(
                                        effectiveOrder.buyerPhone
                                      )
                                    : 'Belum diisi'}
                                </span>
                              </div>

                              {effectiveOrder.buyerEmail?.trim() && (
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2">
                                  <span className="text-zinc-400">Alamat Email Pembeli:</span>
                                  <span
                                    className="sm:col-span-2 font-mono-tabular text-[#F5E6B8] break-all"
                                    data-testid={`admin-order-buyer-email-${ord.invoiceId}`}
                                  >
                                    {effectiveOrder.buyerEmail}
                                  </span>
                                </div>
                              )}

                              <div className="space-y-1 pt-1">
                                <span className="text-zinc-400 block">
                                  Alamat Pengiriman Lengkap (Jalan, Kel/Kec, Kota/Kab, Kode Pos):
                                </span>
                                <div
                                  className="p-2.5 rounded-lg bg-[#14131D] border border-[#D4AF37]/30 text-zinc-100 font-medium leading-relaxed whitespace-pre-wrap break-words"
                                  data-testid={`admin-order-buyer-address-${ord.invoiceId}`}
                                >
                                  {effectiveOrder.buyerCity}
                                </div>
                              </div>
                            </div>

                            {/* RIGHT BOX: DETAIL PESANAN, JENIS PENGIRIMAN, ONGKIR, TOTAL & BUKTI BAYAR */}
                            <div className="p-3.5 sm:p-4 rounded-xl bg-[#0B0A0E] border border-zinc-800/90 space-y-2.5 flex flex-col justify-between">
                              <div className="space-y-2">
                                <div className="font-brand text-[10px] uppercase tracking-[0.18em] text-[#E5C87E] font-bold border-b border-zinc-800/80 pb-1.5">
                                  📦 Detail Pesanan, Pengiriman &amp; Rincian Nominal
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2">
                                  <span className="text-zinc-400">Nama Parfum:</span>
                                  <span className="sm:col-span-2 text-[#E5C87E] font-semibold break-words">
                                    {effectiveOrder.house} — {effectiveOrder.fragranceName}
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2">
                                  <span className="text-zinc-400">Ukuran (ml) &amp; Qty:</span>
                                  <span className="sm:col-span-2 font-mono-tabular text-white font-semibold">
                                    {effectiveOrder.volume || '100ml'} · Qty: {orderQty} Botol
                                  </span>
                                </div>

                                <div
                                  className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2"
                                  data-testid={`admin-order-shipping-status-${ord.invoiceId}`}
                                >
                                  <span className="text-zinc-400">Jenis Pengiriman:</span>
                                  <div className="sm:col-span-2 space-y-1">
                                    <div className="font-semibold text-[#F5E6B8] break-words">
                                      {isCod
                                        ? 'COD / Private Hand-Delivery'
                                        : `Ekspedisi ${courierMeta.displayName}`}{' '}
                                      — <span className="text-zinc-300 font-normal">{resolvedZoneLabel}</span>
                                    </div>
                                    {autoStage === 4 ? (
                                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-950/70 border border-emerald-500/50 text-[10px] font-mono-tabular font-bold text-emerald-300 leading-snug">
                                        <span>
                                          ● 4/4 — PAKET TELAH DITERIMA OLEH PEMBELI
                                          {!isCod && hasAwb
                                            ? ` (RESI: ${effectiveOrder.awbNumber})`
                                            : ''}
                                        </span>
                                      </div>
                                    ) : isCod ? (
                                      <div className="px-2.5 py-1 rounded bg-amber-950/70 border border-[#D4AF37]/60 text-[10px] font-semibold text-[#F5E6B8] leading-snug space-y-0.5">
                                        <div>{COD_FACE_TO_FACE_STATUS_LABEL}</div>
                                        <div className="font-mono-tabular text-emerald-300 font-bold">
                                          ● 3/4 — KURIR VIP COD DALAM PERJALANAN
                                        </div>
                                      </div>
                                    ) : !hasAwb ? (
                                      <div className="px-2.5 py-1 rounded bg-amber-950/60 border border-amber-500/50 text-[10px] font-semibold text-amber-300 leading-snug space-y-0.5">
                                        <div>{PENDING_AWB_STATUS_LABEL}</div>
                                        <div className="font-mono-tabular text-amber-200/90">
                                          ● TAHAP 1/4 — MENUNGGU INPUT NOMOR RESI EKSPEDISI
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-500/40 text-[10px] font-mono-tabular font-semibold text-emerald-300 leading-snug">
                                        <span>
                                          ● 3/4 — DALAM PERJALANAN MENUJU KOTA TUJUAN (RESI: {effectiveOrder.awbNumber})
                                        </span>
                                      </div>
                                    )}
                                    {onUpdateCustomOrderStage && (
                                      <div
                                        className="pt-2"
                                        data-testid={`admin-stage-confirm-box-${ord.invoiceId}`}
                                      >
                                        {autoStage === 4 ? (
                                          <div
                                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-luxury-gold text-zinc-950 border border-[#F5E6B8] text-[10px] sm:text-[11px] font-brand font-bold uppercase tracking-wider shadow-[0_0_18px_rgba(212,175,55,0.45)]"
                                            data-testid={`badge-stage4-active-${ord.invoiceId}`}
                                          >
                                            ✅ TAHAP 4 AKTIF (SELESAI)
                                          </div>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              void onUpdateCustomOrderStage(ord.invoiceId, 4);
                                              if (
                                                createdOrderResult &&
                                                createdOrderResult.invoiceId.toUpperCase() ===
                                                  ord.invoiceId.toUpperCase()
                                              ) {
                                                const nowTs = Date.now();
                                                setCreatedOrderResult({
                                                  ...createdOrderResult,
                                                  isDelivered: true,
                                                  trackingStage: 4,
                                                  shippingStage: 4,
                                                  shippingStageOverride: 4,
                                                  updatedAt: nowTs,
                                                  updatedAtMs: nowTs,
                                                  status: 'PAID',
                                                });
                                              }
                                            }}
                                            className="w-full sm:w-auto px-3.5 py-2 rounded-xl text-[10px] sm:text-[11px] font-brand font-bold uppercase tracking-wider transition-all border cursor-pointer bg-gradient-to-r from-[#1A160B] via-[#261F0E] to-[#1A160B] hover:from-[#D4AF37] hover:to-[#F5E6B8] text-[#F5E6B8] hover:text-zinc-950 border-[#D4AF37]/80 shadow-md"
                                            data-testid={`btn-confirm-stage4-${ord.invoiceId}`}
                                          >
                                            [ ✅ KONFIRMASI PAKET TIBA / SELESAI (AKTIFKAN TAHAP 4) ]
                                          </button>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2">
                                  <span className="text-zinc-400">Ongkos Kirim:</span>
                                  <span className="sm:col-span-2 font-mono-tabular text-zinc-200 font-medium">
                                    {orderShipCost === 0
                                      ? 'GRATIS / Rp 0'
                                      : formatIDRCurrency(orderShipCost)}
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2 pt-1 border-t border-zinc-800/80">
                                  <span className="text-[#F5E6B8] font-semibold">Total Nominal:</span>
                                  <div className="sm:col-span-2 font-mono-tabular flex flex-wrap items-center gap-1.5">
                                    <span className="text-emerald-400 font-bold text-sm">
                                      {formatIDRCurrency(orderGrandTotal)}
                                    </span>
                                    {orderExtraDisc > 0 && (
                                      <span className="text-[10px] text-[#F5E6B8] bg-[#1A1826] px-1.5 py-0.5 rounded border border-[#D4AF37]/35">
                                        Voucher -{formatIDRCurrency(orderExtraDisc)}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* BUKTI TRANSFER ROW */}
                              <div
                                className="pt-2.5 border-t border-zinc-800/80 flex items-center justify-between gap-2 flex-wrap"
                                data-testid={`admin-order-proof-${ord.invoiceId}`}
                              >
                                <span className="text-zinc-400 text-[11px]">
                                  Bukti Pembayaran:
                                </span>
                                {resolvedProof ? (
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSelectedProofOrder(effectiveOrder)
                                      }
                                      className="relative w-9 h-9 rounded-lg overflow-hidden border border-[#D4AF37]/60 group shrink-0 cursor-pointer shadow-sm"
                                      title="Klik untuk melihat bukti transfer penuh"
                                    >
                                      <img
                                        src={resolvedProof}
                                        alt={`Bukti Bayar ${ord.invoiceId}`}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                      />
                                    </button>
                                    {resolvedUploadedAt && (
                                      <span className="text-[10px] text-zinc-400 font-mono-tabular">
                                        {resolvedUploadedAt}
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSelectedProofOrder(effectiveOrder)
                                      }
                                      data-testid={`admin-view-proof-btn-${ord.invoiceId}`}
                                      className="px-2.5 py-1 rounded-lg bg-[#161522] hover:bg-[#211E32] border border-[#D4AF37]/50 text-[11px] font-semibold text-[#F5E6B8] flex items-center gap-1 cursor-pointer transition-colors"
                                    >
                                      <span>👁️ Lihat Bukti</span>
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-zinc-500 italic text-[11px] inline-flex items-center gap-1">
                                    <Lock className="w-3 h-3 text-zinc-600" />
                                    <span>🔒 Belum Upload</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* CARD FOOTER: TOMBOL UTAMA KIRIM INVOICE KE WA, SALIN DATA PAKET, CHAT WA, EDIT RESI, SMART LINK & BACKUP EMAIL */}
                          <div className="pt-3 border-t border-zinc-800/90 space-y-2.5 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              {/* 1. TOMBOL UTAMA: KIRIM INVOICE KE WA PEMBELI SEKARANG */}
                              <a
                                href={buildBuyerInvoiceWhatsAppUrl(
                                  effectiveOrder
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-testid={`admin-order-send-wa-invoice-btn-${ord.invoiceId}`}
                                className="px-4 py-2 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-[11px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer shadow-md"
                              >
                                <span>
                                  [ 💬 KIRIM INVOICE KE WA PEMBELI SEKARANG ↗ ]
                                </span>
                              </a>

                              {/* 2. TOMBOL SALIN DATA PAKET (CETAK RESI / INPUT KURIR) */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyText(
                                    buildAdminPackageCopyText(effectiveOrder),
                                    packageCopyKey
                                  )
                                }
                                data-testid={`admin-copy-package-btn-${ord.invoiceId}`}
                                className="px-3.5 py-2 rounded-xl bg-[#1A1826] hover:bg-[#232033] text-[#F5E6B8] border border-[#D4AF37]/50 font-brand text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                {copiedKey === packageCopyKey ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                                    <span>✅ Data Paket Tersalin!</span>
                                  </>
                                ) : (
                                  <span>📋 Salin Data Paket</span>
                                )}
                              </button>

                              {/* 3. TOMBOL CHAT WA PEMBELI */}
                              <a
                                href={buildDirectBuyerWhatsAppUrl(effectiveOrder)}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-testid={`admin-wa-buyer-btn-${ord.invoiceId}`}
                                className="px-3.5 py-2 rounded-xl bg-emerald-950/90 hover:bg-emerald-900/90 text-emerald-300 border border-emerald-500/60 font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                              >
                                <span>💬 Chat WA</span>
                              </a>

                              {/* 4. TOMBOL INPUT / EDIT RESI & KURIR */}
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingResiOrder(effectiveOrder);
                                  setEditCourierMethod(
                                    isCod
                                      ? 'COD / Tatap Muka'
                                      : effectiveOrder.shippingMethod
                                  );
                                  setEditAwbInput(
                                    isCod ? '' : effectiveOrder.awbNumber || ''
                                  );
                                  setEditStageOverride(
                                    effectiveOrder.shippingStageOverride || 'AUTO'
                                  );
                                }}
                                data-testid={`admin-edit-resi-btn-${ord.invoiceId}`}
                                className="px-3 py-2 rounded-xl bg-[#161522] hover:bg-[#201E30] text-[#F5E6B8] border border-[#D4AF37]/50 font-semibold cursor-pointer transition-colors"
                              >
                                ✏️ Input / Edit Resi &amp; Kurir
                              </button>

                              {/* 5. COPY SMART LINK INVOICE */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyText(
                                    buildSmartShareUrl(effectiveOrder, 'invoice'),
                                    `inv-${ord.invoiceId}`
                                  )
                                }
                                className="px-3 py-2 rounded-xl bg-[#D4AF37]/15 text-[#F5E6B8] border border-[#D4AF37]/40 hover:bg-[#D4AF37]/25 cursor-pointer transition-colors"
                              >
                                {copiedKey === `inv-${ord.invoiceId}`
                                  ? '✓ Link Invoice Tersalin!'
                                  : '🔗 Copy Link Invoice'}
                              </button>

                              {/* 6. COPY SMART LINK RESI */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyText(
                                    buildSmartShareUrl(effectiveOrder, 'track'),
                                    `trk-${ord.invoiceId}`
                                  )
                                }
                                className="px-3 py-2 rounded-xl bg-zinc-900 text-zinc-200 border border-zinc-700 hover:bg-zinc-800 cursor-pointer transition-colors"
                              >
                                {copiedKey === `trk-${ord.invoiceId}`
                                  ? '✓ Link Resi Tersalin!'
                                  : '📦 Copy Link Resi'}
                              </button>

                              {/* 7. UNDUH DOKUMEN INVOICE RESMI (PDF) */}
                              <button
                                type="button"
                                onClick={() =>
                                  void handleAdminDownloadOfficialPdf(
                                    effectiveOrder
                                  )
                                }
                                data-testid={`admin-download-pdf-btn-${ord.invoiceId}`}
                                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#1A160B] via-[#28200F] to-[#1A160B] hover:from-[#D4AF37] hover:to-[#F5E6B8] border border-[#D4AF37]/80 text-[#F5E6B8] hover:text-zinc-950 font-brand text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                              >
                                <span>📥 UNDUH DOKUMEN INVOICE RESMI (PDF)</span>
                              </button>
                            </div>

                            {/* OPSI CADANGAN SEKUNDER (COLLAPSIBLE): KIRIM VIA EMAIL */}
                            <div className="rounded-xl bg-[#0B0A0E] border border-zinc-800/90 overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedBackupEmailCards((prev) => ({
                                    ...prev,
                                    [ord.invoiceId]: !prev[ord.invoiceId],
                                  }))
                                }
                                data-testid={`admin-order-backup-email-toggle-${ord.invoiceId}`}
                                className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-[11px] text-zinc-400 hover:text-[#F5E6B8] cursor-pointer transition-colors"
                              >
                                <span className="inline-flex items-center gap-1.5">
                                  <Mail className="w-3.5 h-3.5 text-[#D4AF37]" />
                                  <span>
                                    Opsi Cadangan: Kirim via Email jika diminta klien
                                  </span>
                                </span>
                                <ChevronDown
                                  className={`w-3.5 h-3.5 transition-transform ${
                                    expandedBackupEmailCards[ord.invoiceId]
                                      ? 'rotate-180'
                                      : ''
                                  }`}
                                />
                              </button>

                              {expandedBackupEmailCards[ord.invoiceId] && (
                                <div className="p-3 border-t border-zinc-800/80 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                  <input
                                    type="email"
                                    value={
                                      cardBackupEmails[ord.invoiceId] ??
                                      effectiveOrder.buyerEmail ??
                                      ''
                                    }
                                    onChange={(e) =>
                                      setCardBackupEmails((prev) => ({
                                        ...prev,
                                        [ord.invoiceId]: e.target.value,
                                      }))
                                    }
                                    placeholder="klien@gmail.com"
                                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#14131A] border border-zinc-700 focus:border-[#E5C87E] text-xs text-white outline-none"
                                  />
                                  <button
                                    type="button"
                                    disabled={
                                      !(
                                        cardBackupEmails[ord.invoiceId] ??
                                        effectiveOrder.buyerEmail ??
                                        ''
                                      ).trim() ||
                                      cardBackupEmailStatuses[ord.invoiceId] ===
                                        'sending'
                                    }
                                    onClick={() =>
                                      void dispatchOrderBackupEmail(
                                        effectiveOrder,
                                        cardBackupEmails[ord.invoiceId] ??
                                          effectiveOrder.buyerEmail ??
                                          '',
                                        (st) =>
                                          setCardBackupEmailStatuses(
                                            (prev) => ({
                                              ...prev,
                                              [ord.invoiceId]: st,
                                            })
                                          )
                                      )
                                    }
                                    className="px-3 py-1.5 rounded-lg bg-[#1A1826] hover:bg-[#252236] border border-[#D4AF37]/50 text-[#F5E6B8] font-semibold text-[11px] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                  >
                                    <Send className="w-3 h-3" />
                                    <span>
                                      {cardBackupEmailStatuses[
                                        ord.invoiceId
                                      ] === 'sending'
                                        ? 'Mengirim...'
                                        : cardBackupEmailStatuses[
                                            ord.invoiceId
                                          ] === 'sent'
                                        ? 'Terkirim ✓'
                                        : 'Kirim Email'}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyText(
                                        buildOrderBackupEmailHtml(
                                          effectiveOrder
                                        ),
                                        `html-${ord.invoiceId}`
                                      )
                                    }
                                    className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-[11px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    {copiedKey === `html-${ord.invoiceId}` ? (
                                      <>
                                        <Check className="w-3 h-3 text-emerald-400" />
                                        <span>HTML Tersalin!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3 text-[#E5C87E]" />
                                        <span>Salin HTML Hitam-Emas</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Visitor Emails Table */}
              <div className="p-5 rounded-2xl bg-[#0B0A0E] border border-zinc-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif-luxury text-xl font-semibold text-white">
                      Database Email Pengunjung Terdaftar ({reindexVisitorLeads(leads).length}) — Sinkron ke{' '}
                      <span className="text-[#E5C87E]">{settings.conciergeEmail}</span>
                    </h3>
                    <p className="text-[11px] text-emerald-400/90 mt-0.5">
                      ✓ Urutan ID 3 Digit Otomatis (`LEAD-VRV-001`, `LEAD-VRV-002`, ...) · Terhubung ke FormSubmit AJAX (`vorvanlifestyle@gmail.com`) &amp; Cloud Sync
                    </p>
                  </div>
                  {onSyncCloud && (
                    <button
                      type="button"
                      onClick={async () => {
                        setIsSyncingCloud(true);
                        try {
                          await onSyncCloud();
                        } finally {
                          setIsSyncingCloud(false);
                        }
                      }}
                      data-testid="admin-sync-leads-btn"
                      className="px-3.5 py-2 rounded-xl btn-luxury-gold text-zinc-950 text-xs font-bold cursor-pointer self-start sm:self-auto shrink-0"
                    >
                      {isSyncingCloud ? '⏳ Menyinkronkan...' : '🔄 Sinkronkan Data'}
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-400 uppercase">
                        <th className="py-2.5 px-3">ID Lead</th>
                        <th className="py-2.5 px-3">Email Klien</th>
                        <th className="py-2.5 px-3">Waktu Registrasi</th>
                        <th className="py-2.5 px-3">Parfum yang Diminati</th>
                        <th className="py-2.5 px-3">Tujuan Sinkronisasi</th>
                        <th className="py-2.5 px-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                      {reindexVisitorLeads(leads).map((lead) => (
                        <tr key={lead.email}>
                          <td className="py-2.5 px-3 font-mono-tabular font-semibold text-[#F5E6B8]">
                            {lead.id}
                          </td>
                          <td className="py-2.5 px-3 text-white font-medium">
                            {lead.email}
                          </td>
                          <td className="py-2.5 px-3 font-mono-tabular text-zinc-400">
                            {lead.registeredAt}
                          </td>
                          <td className="py-2.5 px-3 text-zinc-300">
                            {lead.triggeredByFragrance || 'Katalog Umum VORVAN'}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="inline-flex items-center gap-1 text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {settings.conciergeEmail}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => onDeleteLead?.(lead.email)}
                              data-testid={`admin-delete-lead-${lead.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/50 hover:bg-rose-900/70 border border-rose-500/40 text-[11px] font-semibold text-rose-300 cursor-pointer transition-colors"
                              title={`Hapus ${lead.email}`}
                            >
                              <span>🗑️ Hapus</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CONCIERGE GUIDE (PANDUAN 81 PARFUM — IKLIM INDONESIA) */}
          {activeTab === 'concierge' && (
            <div className="space-y-5" data-testid="admin-concierge-guide-panel">
              {/* Top Filter Bar: Moment/Weather Buttons, Gender Pills & Instant Search */}
              <div className="p-5 rounded-2xl bg-[#0B0A0E] border border-[#D4AF37]/40 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                  <div>
                    <span className="font-brand text-[10px] uppercase tracking-[0.2em] text-[#E5C87E] block">
                      CONTEKAN ADMIN SAAT DITANYA PEMBELI · 83 SKU RESMI VORVAN
                    </span>
                    <h3 className="font-serif-luxury text-xl sm:text-2xl font-semibold text-white">
                      Panduan Karakter Wangi, Momen Pakai &amp; Cuaca Indonesia
                    </h3>
                  </div>
                  <span className="text-xs font-mono-tabular text-[#F5E6B8] bg-[#16141F] border border-[#D4AF37]/35 px-3 py-1.5 rounded-lg self-start sm:self-auto">
                    Menampilkan {filteredConciergeGuideItems.length} dari 83 Parfum
                  </span>
                </div>

                {/* 1. Filter Klik Cepat Berdasarkan Momen & Cuaca Indonesia */}
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Filter Klik Cepat Momen &amp; Cuaca Indonesia:
                  </label>
                  <div
                    className="flex flex-wrap gap-2"
                    role="group"
                    aria-label="Filter Momen dan Cuaca Indonesia"
                  >
                    {CONCIERGE_MOMENT_BUTTONS.map((btn) => {
                      const isActive = guideMomentFilter === btn.key;
                      return (
                        <button
                          key={btn.key}
                          type="button"
                          onClick={() => setGuideMomentFilter(btn.key)}
                          data-testid={`concierge-moment-${btn.key.toLowerCase()}`}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                            isActive
                              ? 'btn-luxury-gold text-zinc-950 border-[#F5E6B8] font-bold shadow-md'
                              : 'bg-[#14131A] text-zinc-200 border-zinc-700 hover:border-[#D4AF37]/60'
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Gender Filter + Search Input */}
                <div className="flex flex-col md:flex-row gap-3 pt-1">
                  <div
                    className="flex items-center gap-1.5 flex-wrap"
                    role="group"
                    aria-label="Filter Gender Concierge"
                  >
                    {(['All', 'Men', 'Women', 'Unisex'] as ConciergeGenderFilterKey[]).map(
                      (gKey) => {
                        const isGenderActive = guideGenderFilter === gKey;
                        return (
                          <button
                            key={gKey}
                            type="button"
                            onClick={() => setGuideGenderFilter(gKey)}
                            data-testid={`concierge-gender-${gKey.toLowerCase()}`}
                            className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                              isGenderActive
                                ? 'bg-[#E5C87E] text-zinc-950 border-[#F5E6B8] font-bold'
                                : 'bg-[#14131A] text-zinc-300 border-zinc-700 hover:border-[#D4AF37]/50'
                            }`}
                          >
                            {gKey}
                          </button>
                        );
                      }
                    )}
                  </div>

                  <div className="flex-1 relative">
                    <input
                      id="concierge-guide-search"
                      type="text"
                      value={guideQuery}
                      onChange={(e) => setGuideQuery(e.target.value)}
                      placeholder='Cari parfum, brand, atau wangi ("vanilla", "jeruk", "kopi", "teh", "manis", "segar", "oud")...'
                      data-testid="concierge-guide-search-input"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#14131A] border border-zinc-700 focus:border-[#E5C87E] text-xs sm:text-sm text-white placeholder:text-zinc-500 outline-none"
                    />
                    {guideQuery && (
                      <button
                        type="button"
                        onClick={() => setGuideQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Kartu Panduan Iklim Indonesia untuk Seluruh 83 Parfum */}
              {filteredConciergeGuideItems.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#0B0A0E] border border-zinc-800 text-center space-y-3">
                  <p className="text-sm text-zinc-300 font-medium">
                    Tidak ditemukan parfum yang cocok dengan filter / kata kunci tersebut.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setGuideQuery('');
                      setGuideMomentFilter('ALL');
                      setGuideGenderFilter('All');
                    }}
                    className="px-4 py-2 rounded-xl btn-luxury-gold text-zinc-950 text-xs font-bold cursor-pointer"
                  >
                    Tampilkan Kembali Semua 83 Parfum
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredConciergeGuideItems.map((item) => {
                    const copyKey = `wa-rec-${item.no}`;
                    const isCopied = copiedKey === copyKey;
                    const climateBadgeStyle =
                      item.climateCategory === 'HOT_SAFE'
                        ? 'bg-emerald-950/75 border-emerald-500/50 text-emerald-300'
                        : item.climateCategory === 'NIGHT_AC'
                        ? 'bg-amber-950/70 border-[#D4AF37]/60 text-[#F5E6B8]'
                        : 'bg-purple-950/75 border-purple-400/55 text-purple-200';

                    return (
                      <div
                        key={item.no}
                        data-testid={`concierge-card-${item.no}`}
                        className="p-4 sm:p-5 rounded-2xl bg-[#0B0A0E] border border-[#D4AF37]/35 hover:border-[#E5C87E]/75 transition-all flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          {/* Top Row: Brand, Variant, Gender, Size & Pricing */}
                          <div className="flex items-start justify-between gap-3 border-b border-zinc-800/90 pb-3">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-mono-tabular px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-400">
                                  #{item.no}
                                </span>
                                <span className="font-brand text-[11px] uppercase tracking-wider text-[#E5C87E] font-bold">
                                  {item.brand}
                                </span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#181622] border border-[#D4AF37]/30 text-zinc-200 font-medium">
                                  {item.gender} · {item.size}
                                </span>
                              </div>
                              <h4 className="mt-1 font-serif-luxury text-lg sm:text-xl font-semibold text-white leading-snug">
                                {item.name}
                              </h4>
                            </div>

                            <div className="text-right shrink-0">
                              <div className="text-[11px] font-mono-tabular text-zinc-400 line-through">
                                Rp {item.retail.toLocaleString('id-ID')}
                              </div>
                              <div className="text-sm sm:text-base font-mono-tabular font-bold text-[#F5E6B8]">
                                Rp {item.price.toLocaleString('id-ID')}
                              </div>
                              <span className="inline-block text-[10px] font-mono-tabular font-semibold px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
                                Hemat {item.disc}%
                              </span>
                            </div>
                          </div>

                          {/* Simple Indonesian Notes */}
                          <div className="p-3 rounded-xl bg-[#13121A] border border-zinc-800/90 space-y-1">
                            <span className="block text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                              Profil Wangi Bahasa Simpel (Notes):
                            </span>
                            <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed font-medium">
                              “{item.simpleNotes}”
                            </p>
                          </div>

                          {/* Recommended Moments Badges */}
                          <div className="space-y-1.5">
                            <span className="block text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                              Rekomendasi Momen Pakai:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {item.momentBadges.map((badge) => (
                                <span
                                  key={badge}
                                  className="px-2.5 py-1 rounded-lg bg-[#171522] border border-[#D4AF37]/35 text-[11px] text-[#F5E6B8] font-medium"
                                >
                                  [{badge}]
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Indonesian Climate Advice Banner */}
                          <div
                            className={`p-2.5 rounded-xl border text-[11px] sm:text-xs font-bold leading-snug ${climateBadgeStyle}`}
                          >
                            {item.climateAdvice}
                          </div>
                        </div>

                        {/* 3. Tombol 1-Klik Salin Kalimat Rekomendasi WA */}
                        <div className="pt-2 border-t border-zinc-800/80 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(
                                buildConciergeRecommendationWaText(item),
                                copyKey
                              )
                            }
                            data-testid={`copy-wa-rec-${item.no}`}
                            className="flex-1 py-2.5 px-3.5 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.99]"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-4 h-4 shrink-0" />
                                <span>Teks Rekomendasi WA Tersalin!</span>
                              </>
                            ) : (
                              <>
                                <span>📋 Salin Rekomendasi WA</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              handleSelectPerfumeByIdOrIndex(item.no - 1);
                              setActiveTab('create');
                            }}
                            title="Masukkan parfum ini ke Formulir Invoice Tab 1"
                            className="py-2.5 px-3 rounded-xl bg-[#15141D] hover:bg-[#1E1C29] border border-[#D4AF37]/40 text-[11px] text-[#F5E6B8] font-semibold cursor-pointer shrink-0"
                          >
                            Buat Invoice →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* LIGHTBOX MODAL: FULL PREVIEW BUKTI PEMBAYARAN */}
      {selectedProofOrder &&
        (selectedProofOrder.paymentProof ||
          selectedProofOrder.paymentProofUrl) && (
          <div
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={() => setSelectedProofOrder(null)}
            data-testid="admin-proof-lightbox"
          >
            <div
              className="relative max-w-2xl w-full bg-[#121118] border border-[#D4AF37]/50 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-4 animate-fade-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-3">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#E5C87E]" />
                  <h4 className="font-brand text-xs font-bold uppercase tracking-wider text-white">
                    Foto Bukti Pembayaran #{selectedProofOrder.invoiceId} —{' '}
                    {selectedProofOrder.buyerName}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProofOrder(null)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="max-h-[70vh] overflow-auto flex items-center justify-center rounded-xl bg-[#09080E] p-2 border border-zinc-800">
                <img
                  src={
                    selectedProofOrder.paymentProof ||
                    selectedProofOrder.paymentProofUrl ||
                    undefined
                  }
                  alt={`Bukti Transfer ${selectedProofOrder.invoiceId}`}
                  className="max-h-[65vh] w-auto max-w-full object-contain rounded-lg shadow-lg"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-300 pt-1">
                <div className="space-y-0.5">
                  <p>
                    Total Tagihan:{' '}
                    <strong className="text-[#F5E6B8]">
                      {formatIDRCurrency(
                        selectedProofOrder.dealPriceIDR +
                          (selectedProofOrder.shippingCostIDR || 0)
                      )}
                    </strong>
                  </p>
                  {selectedProofOrder.paymentProofUploadedAt && (
                    <p className="text-zinc-400 text-[11px]">
                      Diunggah: {selectedProofOrder.paymentProofUploadedAt}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-lg bg-emerald-950/90 border border-emerald-500/70 text-emerald-300 font-brand text-[11px] font-bold uppercase tracking-wider">
                    ✅ STATUS: PAID / LUNAS
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedProofOrder(null)}
                    className="px-4 py-2 rounded-lg bg-[#1C1A27] hover:bg-[#252233] border border-[#D4AF37]/40 text-[#F5E6B8] font-brand text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* MODAL: ✏️ INPUT / EDIT RESI & KURIR SUSULAN SETELAH PEMBELI BAYAR */}
      {editingResiOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setEditingResiOrder(null)}
          data-testid="admin-edit-resi-modal"
        >
          <div
            className="relative max-w-lg w-full bg-[#121118] border border-[#D4AF37]/60 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#D4AF37]/25 pb-3">
              <div>
                <span className="font-brand text-[10px] uppercase tracking-[0.2em] text-[#E5C87E] block">
                  INPUT / EDIT RESI SUSULAN · #{editingResiOrder.invoiceId}
                </span>
                <h4 className="font-serif-luxury text-xl font-semibold text-white">
                  {editingResiOrder.buyerName} ({editingResiOrder.buyerCity})
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setEditingResiOrder(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#E5C87E] mb-2">
                  1. Pilih Kurir Ekspedisi atau COD Tatap Muka:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ADMIN_COURIER_OPTIONS.map((courierOpt) => {
                    const isSelected = editCourierMethod === courierOpt;
                    return (
                      <button
                        key={courierOpt}
                        type="button"
                        onClick={() => {
                          setEditCourierMethod(courierOpt);
                          if (isCodShippingMethod(courierOpt)) {
                            setEditAwbInput('');
                          }
                        }}
                        data-testid={`edit-resi-courier-${courierOpt
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')}`}
                        className={`px-3 py-2 rounded-lg text-xs font-mono-tabular font-semibold transition-all cursor-pointer border text-center truncate ${
                          isSelected
                            ? 'btn-luxury-gold text-zinc-950 border-[#F5E6B8] font-bold'
                            : 'bg-[#0B0A0E] text-zinc-300 border-zinc-700 hover:border-[#D4AF37]/60'
                        }`}
                      >
                        {courierOpt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isCodShippingMethod(editCourierMethod) ? (
                <div className="p-4 rounded-xl bg-amber-950/40 border border-[#D4AF37]/60 text-xs text-[#F5E6B8] space-y-1.5">
                  <div className="font-bold">
                    {COD_FACE_TO_FACE_STATUS_LABEL}
                  </div>
                  <p className="text-[11px] text-zinc-300 leading-relaxed">
                    Transaksi ini menggunakan serah terima tatap muka langsung (Face-to-Face Hand-Delivery) dan tidak dihubungkan ke pelacakan resi ekspedisi.
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                    2. Ketik Nomor Resi Asli ({editCourierMethod}):
                  </label>
                  <input
                    type="text"
                    value={editAwbInput}
                    onChange={(e) => setEditAwbInput(e.target.value)}
                    placeholder={`Ketik nomor resi ${editCourierMethod} setelah paket dikirim...`}
                    data-testid="admin-edit-awb-input"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0A0E] border border-[#D4AF37]/50 focus:border-[#F5E6B8] text-sm font-mono-tabular text-white outline-none"
                  />
                  <p className="mt-1.5 text-[11px] text-zinc-400 leading-relaxed">
                    Jika dikosongkan, status tetap tertulis:{' '}
                    <span className="text-amber-300 font-semibold">
                      &quot;{PENDING_AWB_STATUS_LABEL}&quot;
                    </span>
                    . Begitu Nomor Resi diisi dan disimpan, Tahap 1, Tahap 2, dan Tahap 3 (Dalam Perjalanan menuju Kota Tujuan) langsung menyala otomatis di halaman CEK RESI.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setEditingResiOrder(null)}
                className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  const cleanAwb = isCodShippingMethod(editCourierMethod)
                    ? ''
                    : editAwbInput.trim().toUpperCase();
                  void onUpdateCustomOrderResi?.(
                    editingResiOrder.invoiceId,
                    editCourierMethod,
                    cleanAwb
                  );
                  if (
                    createdOrderResult &&
                    createdOrderResult.invoiceId.toUpperCase() ===
                      editingResiOrder.invoiceId.toUpperCase()
                  ) {
                    const nowTs = Date.now();
                    const isDelivered = Boolean(
                      editingResiOrder.isDelivered ||
                        editingResiOrder.shippingStage === 4
                    );
                    const nextStage: 1 | 2 | 3 | 4 = isDelivered
                      ? 4
                      : isCodShippingMethod(editCourierMethod) || cleanAwb
                      ? 3
                      : 1;
                    setCreatedOrderResult({
                      ...createdOrderResult,
                      shippingMethod: editCourierMethod,
                      courier: editCourierMethod,
                      isCOD: isCodShippingMethod(editCourierMethod),
                      awbNumber: cleanAwb,
                      resi: cleanAwb,
                      trackingNumber: cleanAwb,
                      noResi: cleanAwb,
                      resiInputAt:
                        !isCodShippingMethod(editCourierMethod) && cleanAwb
                          ? editingResiOrder.resiInputAt || nowTs
                          : undefined,
                      resiUpdatedAt: nowTs,
                      updatedAt: nowTs,
                      updatedAtMs: nowTs,
                      trackingStage: nextStage,
                      shippingStage: nextStage,
                      trackingId: cleanAwb || editingResiOrder.invoiceId,
                    });
                  }
                  setEditingResiOrder(null);
                }}
                data-testid="admin-save-resi-btn"
                className="px-5 py-2.5 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                💾 Simpan Resi &amp; Kurir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official A4 Boutique PDF Invoice Preview & Download Modal */}
      <OfficialPdfInvoiceModal
        data={adminPdfPreviewData}
        isGenerating={adminIsGeneratingPdf}
        downloadSuccessMessage={adminPdfStatusMsg}
        onClose={() => setAdminPdfPreviewData(null)}
      />
    </div>
  );
};

