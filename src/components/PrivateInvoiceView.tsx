import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  Lock,
  MessageCircle,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  Truck,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  CustomAdminOrder,
  PrivateInvoice,
  VorvanSiteSettings,
} from '../types/fragrance';
import {
  applyPaymentProofToOrders,
  buildVerifiedLegalWhatsAppMessage,
  buildVerifiedLegalWhatsAppUrl,
  calculateInvoiceTotals,
  compressPaymentProofImage,
  formatCurrency,
  formatIDRCurrency,
  formatIdrEquivalent,
  formatLegalTimestampWIB,
  formatRegisteredWhatsAppDisplay,
  hasValidCourierAwb,
  isCodShippingMethod,
  loadCodAgreedMap,
  loadCustomAdminOrders,
  loadPaymentProofsMap,
  loadVorvanSettings,
  lookupPrivateInvoice,
  removeCodAgreedRecord,
  resolveArchiveRefCode,
  resolvePrivateInvoice,
  saveCodAgreedRecord,
  saveCustomAdminOrders,
  savePaymentProofRecord,
} from '../utils/businessRules';
import { pushCloudVaultPacket, sendPaymentProofWebhook } from '../utils/cloudSync';
import {
  OfficialPdfInvoiceData,
  buildOfficialPdfInvoiceData,
  downloadOfficialPdfInvoice,
} from '../utils/officialInvoicePdf';
import { OfficialPdfInvoiceModal } from './OfficialPdfInvoiceModal';
import { getTranslation, SupportedLocale } from '../i18n/translations';
import { FxRates } from '../utils/fxRates';

interface AuthorizedPaymentChannel {
  id:
    | 'mandiri'
    | 'bni'
    | 'bri'
    | 'qris'
    | 'paypal'
    | 'visa'
    | 'mastercard'
    | 'cod';
  label: string;
  logoUrl?: string;
}

const AUTHORIZED_PAYMENT_CHANNELS: AuthorizedPaymentChannel[] = [
  {
    id: 'mandiri',
    label: 'Bank Mandiri',
    logoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Bank_Mandiri_logo_2016.svg/512px-Bank_Mandiri_logo_2016.svg.png',
  },
  {
    id: 'bni',
    label: 'Bank BNI',
    logoUrl:
      'https://upload.wikimedia.org/wikipedia/id/thumb/5/55/BNI_logo.svg/512px-BNI_logo.svg.png',
  },
  {
    id: 'bri',
    label: 'Bank BRI',
  },
  {
    id: 'qris',
    label: 'QRIS Instant',
  },
  {
    id: 'paypal',
    label: 'PayPal Resmi',
    logoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/512px-PayPal.svg.png',
  },
  {
    id: 'visa',
    label: 'VISA Resmi',
    logoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/512px-Visa_Inc._logo.svg.png',
  },
  {
    id: 'mastercard',
    label: 'Mastercard Resmi',
    logoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/512px-Mastercard-logo.svg.png',
  },
  {
    id: 'cod',
    label: 'COD • VIP HAND-DELIVERY',
  },
];

const MONOCHROME_CHAMPAGNE_FILTER_CLASS =
  '[filter:brightness(0)_invert(1)_sepia(0.25)_saturate(1.2)_hue-rotate(5deg)] opacity-85 group-hover:opacity-100 hover:opacity-100 transition-opacity duration-300';

const renderGraphicSvgFallback = (id: AuthorizedPaymentChannel['id']) => {
  switch (id) {
    case 'mandiri':
      return (
        <svg
          viewBox="0 0 182 46"
          className={`h-5 sm:h-6 w-auto select-none ${MONOCHROME_CHAMPAGNE_FILTER_CLASS}`}
          role="img"
          aria-label="Bank Mandiri"
        >
          <path
            d="M108 11 C122 3, 141 3, 154 10 C164 15, 172 13, 179 6 C173 18, 160 21, 147 16 C135 11, 120 11, 108 17 Z"
            fill="#E5C87E"
          />
          <text
            x="4"
            y="35"
            fill="#E5C87E"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="26"
            letterSpacing="-0.6"
          >
            mandiri
          </text>
        </svg>
      );
    case 'bni':
      return (
        <svg
          viewBox="0 0 148 46"
          className={`h-5 sm:h-6 w-auto select-none ${MONOCHROME_CHAMPAGNE_FILTER_CLASS}`}
          role="img"
          aria-label="Bank BNI"
        >
          <rect
            x="3"
            y="8"
            width="37"
            height="30"
            rx="5"
            fill="none"
            stroke="#E5C87E"
            strokeWidth="2.4"
          />
          <text
            x="9"
            y="29"
            fill="#E5C87E"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="17"
          >
            46
          </text>
          <text
            x="48"
            y="34"
            fill="#E5C87E"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="30"
            letterSpacing="1"
          >
            BNI
          </text>
          <path
            d="M113 14 C124 10, 136 14, 144 25 C134 22, 123 22, 113 26 Z"
            fill="#E5C87E"
          />
        </svg>
      );
    case 'bri':
      return (
        <svg
          viewBox="0 0 184 46"
          className={`h-5 sm:h-6 w-auto select-none ${MONOCHROME_CHAMPAGNE_FILTER_CLASS}`}
          role="img"
          aria-label="Bank BRI"
        >
          <rect
            x="4"
            y="8"
            width="30"
            height="30"
            rx="6"
            fill="none"
            stroke="#E5C87E"
            strokeWidth="2.4"
          />
          <path
            d="M12 15 H21 C24 15 25.5 16.5 25.5 19 C25.5 21 24 22.2 22 22.6 C24.5 23 26 24.5 26 27 C26 29.8 24 31 20.5 31 H12 Z"
            fill="none"
            stroke="#E5C87E"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <text
            x="42"
            y="32"
            fill="#E5C87E"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="24"
            letterSpacing="0.6"
          >
            BANK BRI
          </text>
        </svg>
      );
    case 'qris':
      return (
        <svg
          viewBox="0 0 216 46"
          className={`h-5 sm:h-6 w-auto select-none ${MONOCHROME_CHAMPAGNE_FILTER_CLASS}`}
          role="img"
          aria-label="QRIS Instant"
        >
          <rect
            x="4"
            y="9"
            width="11"
            height="11"
            rx="1.5"
            fill="none"
            stroke="#E5C87E"
            strokeWidth="2.2"
          />
          <rect x="7.7" y="12.7" width="3.6" height="3.6" fill="#E5C87E" />
          <rect
            x="20"
            y="9"
            width="11"
            height="11"
            rx="1.5"
            fill="none"
            stroke="#E5C87E"
            strokeWidth="2.2"
          />
          <rect x="23.7" y="12.7" width="3.6" height="3.6" fill="#E5C87E" />
          <rect
            x="4"
            y="25"
            width="11"
            height="11"
            rx="1.5"
            fill="none"
            stroke="#E5C87E"
            strokeWidth="2.2"
          />
          <rect x="7.7" y="28.7" width="3.6" height="3.6" fill="#E5C87E" />
          <rect x="20" y="25" width="5" height="5" fill="#E5C87E" />
          <rect x="26" y="31" width="5" height="5" fill="#E5C87E" />
          <text
            x="40"
            y="32"
            fill="#E5C87E"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="24"
            letterSpacing="0.6"
          >
            QRIS Instant
          </text>
        </svg>
      );
    case 'paypal':
      return (
        <svg
          viewBox="0 0 142 46"
          className={`h-5 sm:h-6 w-auto select-none ${MONOCHROME_CHAMPAGNE_FILTER_CLASS}`}
          role="img"
          aria-label="PayPal Resmi"
        >
          <path
            d="M9 9 H22 C28 9 31 12 30 18 C29 24 24 27 18 27 H13 L11 38 H4 L9 9 Z"
            fill="#E5C87E"
          />
          <path
            d="M17 15 H28 C33 15 36 18 35 23 C34 29 29 32 23 32 H19 L17 41 H12"
            fill="none"
            stroke="#E5C87E"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <text
            x="43"
            y="32"
            fill="#E5C87E"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="25"
          >
            PayPal
          </text>
        </svg>
      );
    case 'visa':
      return (
        <svg
          viewBox="0 0 100 46"
          className={`h-5 sm:h-6 w-auto select-none ${MONOCHROME_CHAMPAGNE_FILTER_CLASS}`}
          role="img"
          aria-label="VISA Resmi"
        >
          <path d="M6 11 L18 11 L23 22 L14 14 Z" fill="#E5C87E" />
          <text
            x="8"
            y="34"
            fill="#E5C87E"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="30"
            letterSpacing="1"
          >
            VISA
          </text>
        </svg>
      );
    case 'mastercard':
      return (
        <svg
          viewBox="0 0 158 46"
          className={`h-5 sm:h-6 w-auto select-none ${MONOCHROME_CHAMPAGNE_FILTER_CLASS}`}
          role="img"
          aria-label="Mastercard Resmi"
        >
          <circle cx="17" cy="23" r="12.5" fill="#E5C87E" />
          <circle
            cx="32"
            cy="23"
            r="12.5"
            fill="none"
            stroke="#E5C87E"
            strokeWidth="2.5"
          />
          <text
            x="52"
            y="28"
            fill="#E5C87E"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="800"
            fontSize="17"
            letterSpacing="-0.2"
          >
            mastercard
          </text>
        </svg>
      );
    default:
      return null;
  }
};

const PaymentChannelLogoBadge: React.FC<{
  channel: AuthorizedPaymentChannel;
}> = ({ channel }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (channel.id === 'cod') {
    return (
      <div
        className="group bg-[#14110C] border border-[#C5A059]/30 hover:border-[#C5A059]/60 rounded-lg px-5 py-2.5 h-11 sm:h-12 flex items-center justify-center gap-2.5 shrink-0 transition-all duration-300"
        data-testid="payment-logo-badge-cod"
      >
        <svg
          viewBox="0 0 36 36"
          className="h-5 sm:h-6 w-5 sm:w-6 shrink-0 opacity-90 group-hover:opacity-100 transition-opacity duration-300"
          role="img"
          aria-label="COD VIP Hand-Delivery Emblem"
        >
          <defs>
            <linearGradient
              id="codGoldShieldGrad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#FFF3C4" />
              <stop offset="45%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#9A7418" />
            </linearGradient>
          </defs>
          <path
            d="M18 3 L30 7.5 V17.5 C30 25.2 24.8 30.8 18 33 C11.2 30.8 6 25.2 6 17.5 V7.5 L18 3 Z"
            fill="url(#codGoldShieldGrad)"
            stroke="#FFF3C4"
            strokeWidth="1.2"
          />
          <path
            d="M18 6.2 L27 9.6 V17.2 C27 23.1 23.1 27.6 18 29.5 C12.9 27.6 9 23.1 9 17.2 V9.6 L18 6.2 Z"
            fill="#14110C"
          />
          <path
            d="M13.5 18.2 L16.7 21.4 L23 14.8"
            fill="none"
            stroke="url(#codGoldShieldGrad)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="font-brand text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] bg-gradient-to-r from-[#FFF3C4] via-[#E5C87E] to-[#D4AF37] bg-clip-text text-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
          COD • VIP HAND-DELIVERY
        </span>
      </div>
    );
  }

  return (
    <div
      className="group bg-[#14110C] border border-[#C5A059]/30 hover:border-[#C5A059]/60 rounded-lg px-5 py-2.5 h-11 sm:h-12 flex items-center justify-center shrink-0 transition-all duration-300"
      data-testid={`payment-logo-badge-${channel.id}`}
    >
      {channel.logoUrl && (
        <img
          src={channel.logoUrl}
          alt={channel.label}
          referrerPolicy="no-referrer"
          loading="eager"
          onError={() => setImgFailed(true)}
          className={
            imgFailed
              ? 'hidden'
              : `h-5 sm:h-6 w-auto max-w-[120px] object-contain select-none ${MONOCHROME_CHAMPAGNE_FILTER_CLASS}`
          }
        />
      )}
      {(imgFailed || !channel.logoUrl) && renderGraphicSvgFallback(channel.id)}
    </div>
  );
};

interface PrivateInvoiceViewProps {
  invoiceId: string;
  smartOrder?: CustomAdminOrder | null;
  isDirectLink?: boolean;
  customOrders?: CustomAdminOrder[];
  settings?: VorvanSiteSettings;
  locale?: SupportedLocale;
  fxRates?: FxRates;
  onBackToCatalog: () => void;
  onSelectInvoiceId: (id: string) => void;
  onOpenOrderTracking: (trackingOrInvoiceId: string) => void;
  onUploadPaymentProof?: (
    invoiceId: string,
    proofBase64: string,
    uploadedAt: string
  ) => void;
  onAgreeCodTerms?: (
    invoiceId: string,
    agreed: boolean,
    agreedAt: string
  ) => void;
}

export const PrivateInvoiceView: React.FC<PrivateInvoiceViewProps> = ({
  invoiceId,
  smartOrder,
  isDirectLink = false,
  customOrders,
  settings,
  locale = 'ID',
  fxRates,
  onBackToCatalog,
  onSelectInvoiceId,
  onOpenOrderTracking,
  onUploadPaymentProof,
  onAgreeCodTerms,
}) => {
  const activeSettings = settings || loadVorvanSettings();
  const t = getTranslation(locale).invoice;
  const isForeign = locale !== 'ID';
  const fmtPrimary = (idr: number) =>
    locale === 'ID'
      ? formatIDRCurrency(idr)
      : formatCurrency(idr, locale, fxRates);

  const [customIdInput, setCustomIdInput] = useState<string>(
    invoiceId || smartOrder?.invoiceId || ''
  );
  const [submittedInvoiceId, setSubmittedInvoiceId] = useState<string>(
    invoiceId?.trim() || smartOrder?.invoiceId || ''
  );
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    const targetCode = (invoiceId || smartOrder?.invoiceId || '').trim();
    if (!targetCode && !smartOrder) return false;
    return Boolean(
      lookupPrivateInvoice(targetCode, customOrders, smartOrder) ||
        (isDirectLink && targetCode
          ? resolvePrivateInvoice(targetCode, customOrders, smartOrder)
          : null)
    );
  });
  const [activePaymentTab, setActivePaymentTab] = useState<
    'bank_transfer' | 'cod_hand_delivery' | 'international_paypal'
  >(() => {
    const targetCode = (invoiceId || smartOrder?.invoiceId || '').trim();
    const initialInv =
      targetCode || smartOrder
        ? lookupPrivateInvoice(targetCode, customOrders, smartOrder) ||
          (isDirectLink && targetCode
            ? resolvePrivateInvoice(targetCode, customOrders, smartOrder)
            : null)
        : null;
    const initialCod =
      typeof initialInv?.isCOD === 'boolean'
        ? initialInv.isCOD
        : Boolean(
            (initialInv?.shippingMethod &&
              isCodShippingMethod(initialInv.shippingMethod)) ||
              (smartOrder &&
                (typeof smartOrder.isCOD === 'boolean'
                  ? smartOrder.isCOD
                  : isCodShippingMethod(
                      smartOrder.shippingMethod,
                      smartOrder.awbNumber
                    )))
          );
    return initialCod ? 'cod_hand_delivery' : 'bank_transfer';
  });
  const [copiedAccountKey, setCopiedAccountKey] = useState<string | null>(null);
  const [paypalImgFailed, setPaypalImgFailed] = useState<boolean>(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const [isLegalDetailOpen, setIsLegalDetailOpen] = useState<boolean>(false);
  const [isAgreed, setIsAgreed] = useState<boolean>(false);
  const [legalAgreedTimestamp, setLegalAgreedTimestamp] = useState<string>('');

  // Tahap 2 & 3: Upload Bukti Pembayaran state
  const [paymentProofUrl, setPaymentProofUrl] = useState<string>('');
  const [paymentProofUploadedAt, setPaymentProofUploadedAt] = useState<string>('');
  const [isCompressingProof, setIsCompressingProof] = useState<boolean>(false);
  const [proofError, setProofError] = useState<string | null>(null);
  const [isProofModalOpen, setIsProofModalOpen] = useState<boolean>(false);

  // Official Downloadable A4 PDF Invoice state
  const [pdfPreviewData, setPdfPreviewData] =
    useState<OfficialPdfInvoiceData | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [pdfStatusMsg, setPdfStatusMsg] = useState<string | null>(null);

  const prevInvoiceRouteCodeRef = useRef<string>(
    (invoiceId || smartOrder?.invoiceId || '').trim()
  );

  // Sync route invoice ONLY when explicit URL invoiceId / smartOrder.invoiceId changes.
  // Never clear or overwrite `customIdInput` when `customOrders` updates from Cloud 5s polling.
  useEffect(() => {
    const targetCode = (invoiceId || smartOrder?.invoiceId || '').trim();
    const routeCodeChanged = targetCode !== prevInvoiceRouteCodeRef.current;
    prevInvoiceRouteCodeRef.current = targetCode;

    if (targetCode) {
      if (routeCodeChanged) {
        setCustomIdInput(targetCode);
      }
      const matched =
        lookupPrivateInvoice(targetCode, customOrders, smartOrder) ||
        (isDirectLink
          ? resolvePrivateInvoice(targetCode, customOrders, smartOrder)
          : null);
      if (matched) {
        setSubmittedInvoiceId((prev) =>
          prev === matched.invoiceId ? prev : matched.invoiceId
        );
        setInputError((prev) => (prev === null ? prev : null));
        setIsUnlocked((prev) => (prev ? prev : true));
      } else {
        setSubmittedInvoiceId((prev) => (prev === '' ? prev : ''));
        setIsUnlocked((prev) => (!prev ? prev : false));
        setInputError(
          `${t.notFoundPrefix}${targetCode.toUpperCase()}${t.notFoundSuffix}`
        );
      }
    } else if (routeCodeChanged) {
      setSubmittedInvoiceId('');
      setInputError(null);
      setIsUnlocked(false);
    }
  }, [invoiceId, smartOrder, customOrders, isDirectLink, t.notFoundPrefix, t.notFoundSuffix]);

  useEffect(() => {
    setPaypalImgFailed(false);
  }, [activeSettings.paypalQrUrl]);

  const matchedInvoice: PrivateInvoice | null =
    (submittedInvoiceId || smartOrder) && !inputError
      ? lookupPrivateInvoice(submittedInvoiceId, customOrders, smartOrder) ||
        (isDirectLink && (submittedInvoiceId || smartOrder?.invoiceId)
          ? resolvePrivateInvoice(
              submittedInvoiceId || smartOrder?.invoiceId || '',
              customOrders,
              smartOrder
            )
          : null)
      : null;

  const baseInvoice: PrivateInvoice =
    matchedInvoice || resolvePrivateInvoice('INV-SAMPLE');

  const isCodOrder =
    typeof baseInvoice.isCOD === 'boolean'
      ? baseInvoice.isCOD
      : Boolean(
          (baseInvoice.shippingMethod &&
            isCodShippingMethod(baseInvoice.shippingMethod)) ||
            (smartOrder &&
              (typeof smartOrder.isCOD === 'boolean'
                ? smartOrder.isCOD
                : isCodShippingMethod(
                    smartOrder.shippingMethod,
                    smartOrder.awbNumber
                  )))
        );

  const effectivePaymentTab:
    | 'bank_transfer'
    | 'cod_hand_delivery'
    | 'international_paypal' =
    !isCodOrder && activePaymentTab === 'cod_hand_delivery'
      ? 'bank_transfer'
      : activePaymentTab;

  const isInvoiceVisible = isUnlocked && Boolean(matchedInvoice);

  const activeInvoiceKey = (
    matchedInvoice?.invoiceId ||
    submittedInvoiceId ||
    invoiceId ||
    smartOrder?.invoiceId ||
    ''
  )
    .trim()
    .toUpperCase();

  // Auto-select TAB 2 (COD) when isCodOrder is true, or force TAB 1 (Bank Transfer & QRIS) when isCodOrder is false
  useEffect(() => {
    if (isCodOrder) {
      setActivePaymentTab('cod_hand_delivery');
    } else {
      setActivePaymentTab((prev) =>
        prev === 'cod_hand_delivery' ? 'bank_transfer' : prev
      );
    }
  }, [activeInvoiceKey, isCodOrder]);

  // Force full reset of legal checkbox, proof preview, and modal ONLY when switching to a different invoice ID
  useEffect(() => {
    const storedCod = activeInvoiceKey
      ? loadCodAgreedMap()[activeInvoiceKey]
      : undefined;
    const initialCodAgreed = Boolean(
      isCodOrder &&
        (storedCod?.agreed || matchedInvoice?.codTermsAgreed === true)
    );
    setIsAgreed(initialCodAgreed);
    setLegalAgreedTimestamp(
      initialCodAgreed
        ? storedCod?.agreedAt || matchedInvoice?.codTermsAgreedAt || ''
        : ''
    );
    setProofError(null);
    setIsProofModalOpen(false);
    setActivePaymentTab(isCodOrder ? 'cod_hand_delivery' : 'bank_transfer');
  }, [
    activeInvoiceKey,
    isCodOrder,
    matchedInvoice?.codTermsAgreed,
    matchedInvoice?.codTermsAgreedAt,
  ]);

  // Synchronize payment proof strictly by the exact unique activeInvoiceKey (without resetting local isAgreed state)
  useEffect(() => {
    if (!activeInvoiceKey) {
      setPaymentProofUrl('');
      setPaymentProofUploadedAt('');
      return;
    }

    const proofsMap = loadPaymentProofsMap();
    const stored = proofsMap[activeInvoiceKey];
    const resolvedProof =
      matchedInvoice?.paymentProof ||
      matchedInvoice?.paymentProofUrl ||
      stored?.proofUrl ||
      '';
    const resolvedUploadedAt =
      matchedInvoice?.paymentProofUploadedAt || stored?.uploadedAt || '';

    if (resolvedProof) {
      setPaymentProofUrl(resolvedProof);
      setPaymentProofUploadedAt(resolvedUploadedAt);
    } else {
      setPaymentProofUrl('');
      setPaymentProofUploadedAt('');
    }
  }, [
    activeInvoiceKey,
    matchedInvoice?.paymentProof,
    matchedInvoice?.paymentProofUrl,
    matchedInvoice?.paymentProofUploadedAt,
  ]);

  const totals = calculateInvoiceTotals(baseInvoice);

  const handleOpenInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customIdInput.trim().toUpperCase();
    if (!cleaned) {
      setInputError(t.emptyCodeError);
      return;
    }
    const found = lookupPrivateInvoice(cleaned, customOrders, smartOrder);
    if (!found) {
      setSubmittedInvoiceId('');
      setIsUnlocked(false);
      setInputError(`${t.notFoundPrefix}${cleaned}${t.notFoundSuffix}`);
      return;
    }
    setInputError(null);
    setSubmittedInvoiceId(found.invoiceId);
    onSelectInvoiceId(found.invoiceId);
    setIsUnlocked(true);
  };

  const handleCopyAccount = (value: string, key: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedAccountKey(key);
    setTimeout(() => {
      setCopiedAccountKey((prev) => (prev === key ? null : prev));
    }, 2200);
  };

  const handleToggleLegalAgree = (checked: boolean) => {
    const nowWIB = formatLegalTimestampWIB(new Date());
    setIsAgreed(checked);
    if (checked) {
      setLegalAgreedTimestamp(nowWIB);
      if (isCodOrder && activeInvoiceKey) {
        saveCodAgreedRecord(activeInvoiceKey, nowWIB);
        const localOrders =
          customOrders && customOrders.length > 0
            ? customOrders
            : loadCustomAdminOrders();
        const updated = localOrders.map((o) => {
          if (o.invoiceId.trim().toUpperCase() !== activeInvoiceKey) return o;
          return {
            ...o,
            codTermsAgreed: true,
            codTermsAgreedAt: nowWIB,
            shippingStage: (o.isDelivered ? 4 : 3) as 1 | 2 | 3 | 4,
            updatedAtMs: Date.now(),
          };
        });
        saveCustomAdminOrders(updated);
        onAgreeCodTerms?.(activeInvoiceKey, true, nowWIB);
      }
    } else {
      setLegalAgreedTimestamp('');
      if (isCodOrder && activeInvoiceKey) {
        removeCodAgreedRecord(activeInvoiceKey);
        const localOrders =
          customOrders && customOrders.length > 0
            ? customOrders
            : loadCustomAdminOrders();
        const updated = localOrders.map((o) => {
          if (o.invoiceId.trim().toUpperCase() !== activeInvoiceKey) return o;
          return {
            ...o,
            codTermsAgreed: false,
            codTermsAgreedAt: undefined,
            shippingStage: (o.isDelivered ? 4 : 1) as 1 | 2 | 3 | 4,
            updatedAtMs: Date.now(),
          };
        });
        saveCustomAdminOrders(updated);
        onAgreeCodTerms?.(activeInvoiceKey, false, '');
      }
    }
  };

  const rawWaDigits = activeSettings.whatsappNumber.replace(/\D/g, '');
  const normalizedWa = rawWaDigits.startsWith('0')
    ? `62${rawWaDigits.slice(1)}`
    : rawWaDigits || '628133866590';
  const cleanTelegram =
    activeSettings.telegramUsername.replace(/^@/, '') || 'vorvanofficial';

  const paymentMethodLabel =
    effectivePaymentTab === 'bank_transfer'
      ? t.methodLabelBank
      : effectivePaymentTab === 'cod_hand_delivery'
      ? t.methodLabelCod
      : t.methodLabelIntl;

  const perfumeSummaryDesc = baseInvoice.items
    .map((item) => `${item.house} — ${item.fragranceName} (${item.volume})`)
    .join(', ');

  const effectiveTimestamp =
    legalAgreedTimestamp || formatLegalTimestampWIB(new Date());

  // Handle HTML5 Canvas image compression (max 400px, quality 0.5) & automatic PAID recording strictly for this invoiceId
  const handleProofFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setProofError(null);
    setIsCompressingProof(true);

    try {
      const compressed = await compressPaymentProofImage(file, 400, 0.5);
      const nowWIB = formatLegalTimestampWIB(new Date());
      const targetInvId = baseInvoice.invoiceId.trim().toUpperCase();
      setPaymentProofUrl(compressed);
      setPaymentProofUploadedAt(nowWIB);

      // 1. Save locally to payment proof records map strictly under targetInvId
      savePaymentProofRecord(targetInvId, compressed, nowWIB);

      // 2. Strictly match & update ONLY this exact invoiceId in localStorage (status -> PAID, paymentProof, shippingStage)
      const localOrders =
        customOrders && customOrders.length > 0
          ? customOrders
          : loadCustomAdminOrders();
      const { updatedOrders, matchedInvoiceIds } = applyPaymentProofToOrders(
        localOrders,
        targetInvId,
        compressed,
        nowWIB
      );
      saveCustomAdminOrders(updatedOrders);

      // 3. Inform parent App component to immediately update adminInvoices state & Cloud KV for this invoiceId
      onUploadPaymentProof?.(targetInvId, compressed, nowWIB);

      // 4. Send Cloud Vault Real-Time packet strictly for targetInvId
      const targetIds = Array.from(
        new Set([targetInvId, ...matchedInvoiceIds])
      );
      for (const invKey of targetIds) {
        void pushCloudVaultPacket({
          kind: 'VORVAN_PAYMENT_PROOF',
          invoiceId: invKey,
          paymentProofUrl: compressed,
          uploadedAt: nowWIB,
          autoMarkPaid: true,
          ts: Date.now(),
        });
      }

      // 5. Fire Google Apps Script Webhook
      void sendPaymentProofWebhook({
        invNo: matchedInvoiceIds[0] || baseInvoice.invoiceId,
        buyerName: baseInvoice.buyerName,
        itemName: perfumeSummaryDesc,
        totalPrice: formatIDRCurrency(totals.grandTotalIDR),
        uploadedAt: nowWIB,
        autoMarkPaid: true,
        hasProofImage: true,
      });
    } catch (err) {
      setProofError(
        err instanceof Error
          ? err.message
          : 'Gagal memproses file gambar bukti bayar.'
      );
    } finally {
      setIsCompressingProof(false);
      e.target.value = '';
    }
  };

  const formattedConfirmationGrandTotal = isForeign
    ? `${fmtPrimary(totals.grandTotalIDR)} ${formatIdrEquivalent(totals.grandTotalIDR)}`
    : formatIDRCurrency(totals.grandTotalIDR);

  const confirmationMessage = buildVerifiedLegalWhatsAppMessage({
    docNo: baseInvoice.invoiceId,
    clientName: baseInvoice.buyerName,
    perfumeDesc: perfumeSummaryDesc,
    grandTotal: formattedConfirmationGrandTotal,
    paymentMethodLabel,
    agreedTimestamp: effectiveTimestamp,
    paymentProofUploadedAt: paymentProofUploadedAt || undefined,
    locale,
  });

  const whatsappConfirmUrl = buildVerifiedLegalWhatsAppUrl(
    {
      docNo: baseInvoice.invoiceId,
      clientName: baseInvoice.buyerName,
      perfumeDesc: perfumeSummaryDesc,
      grandTotal: formattedConfirmationGrandTotal,
      paymentMethodLabel,
      agreedTimestamp: effectiveTimestamp,
      paymentProofUploadedAt: paymentProofUploadedAt || undefined,
      locale,
    },
    normalizedWa
  );
  const telegramConfirmUrl = `https://t.me/${cleanTelegram}?text=${encodeURIComponent(
    confirmationMessage
  )}`;

  // 3-STAGE GATE LOCK CONDITIONS:
  // Tahap 1: isPaymentUnlocked = false (Klausul belum dicentang -> Semua terkunci)
  // Tahap 2: isPaymentUnlocked = true, hasProof = false (Klausul dicentang, tapi bukti belum diupload -> Tab rekening & kotak upload terbuka, tombol konfirmasi TERKUNCI)
  // Tahap 3: isConfirmationUnlocked = true (Bukti terupload / status PAID -> Tombol konfirmasi AKTIF)
  const isPaymentUnlocked = baseInvoice.status === 'PAID' || isAgreed;
  const hasProof = Boolean(paymentProofUrl) || baseInvoice.status === 'PAID';
  const isConfirmationUnlocked = isCodOrder
    ? isPaymentUnlocked
    : isPaymentUnlocked && hasProof;
  const isPdfDownloadUnlocked = isConfirmationUnlocked;

  const handleOpenAndDownloadOfficialPdf = async () => {
    if (!isPdfDownloadUnlocked) return;
    const verifiedAgreedAt =
      legalAgreedTimestamp ||
      baseInvoice.codTermsAgreedAt ||
      formatLegalTimestampWIB(new Date());
    const data = buildOfficialPdfInvoiceData(baseInvoice, {
      conciergeEmail:
        activeSettings.conciergeEmail || 'vorvanlifestyle@gmail.com',
      hasProofUploaded: hasProof || (isCodOrder && isPdfDownloadUnlocked),
      agreedTimestamp: verifiedAgreedAt,
      locale,
      fxRates,
    });
    setPdfPreviewData(data);
    setIsGeneratingPdf(true);
    setPdfStatusMsg(null);
    try {
      await downloadOfficialPdfInvoice(data);
      setPdfStatusMsg(
        `${t.pdfDownloadingSuccessPrefix} "${data.filename}" — READY.`
      );
    } catch {
      setPdfStatusMsg(t.pdfDownloadingFallback);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <section
      className="py-12 sm:py-16 pb-[120px] sm:pb-[120px] max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"
      aria-labelledby="private-invoice-heading"
    >
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#D4AF37]/25">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-zinc-400 hover:text-[#F5E6B8] transition-colors cursor-pointer self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToCatalog}</span>
        </button>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#14131B] border border-[#D4AF37]/35 text-[11px] font-brand tracking-[0.18em] uppercase text-[#E5C87E]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#E5C87E]" />
          <span>{t.securityBadge}</span>
        </div>
      </div>

      {/* CLEAN LOCKED INITIAL STATE: Hanya tampil jika pengunjung mengklik tab menu INVOICE secara manual tanpa membuka link khusus */}
      {!isInvoiceVisible && (
        <div
          className="mt-8 p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-[#16151F] via-[#111017] to-[#0C0B10] border border-[#D4AF37]/40 shadow-[0_18px_48px_-15px_rgba(0,0,0,0.85)] space-y-5"
          data-testid="invoice-manual-code-gate"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-brand text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#E5C87E]">
                <Lock className="w-3.5 h-3.5 text-[#E5C87E]" />
                <span>{t.gateKicker}</span>
              </div>
              <h1
                id="private-invoice-heading"
                className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-white"
              >
                {t.gateHeading}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-300">
                {t.gateSubtext}
              </p>
            </div>

            <form
              onSubmit={handleOpenInvoiceSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto"
            >
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  value={customIdInput}
                  onChange={(e) => {
                    setCustomIdInput(e.target.value);
                    if (inputError) setInputError(null);
                  }}
                  placeholder={t.gatePlaceholder}
                  className="w-full px-4 pr-9 py-3 rounded-xl bg-[#0B0A0E] border border-[#D4AF37]/40 focus:border-[#F5E6B8] text-xs sm:text-sm font-mono-tabular uppercase text-white placeholder:text-zinc-600 outline-none"
                  aria-label={t.gateHeading}
                  data-testid="invoice-code-input"
                />
                {customIdInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomIdInput('');
                      setInputError(null);
                    }}
                    aria-label="Clear invoice code"
                    data-testid="invoice-clear-input-btn"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-xs font-bold uppercase tracking-[0.18em] cursor-pointer whitespace-nowrap shrink-0"
                data-testid="open-invoice-submit-btn"
              >
                {t.gateSubmitBtn}
              </button>
            </form>
          </div>

          {inputError && (
            <p className="text-xs text-rose-400 bg-rose-950/30 border border-rose-800/60 px-3.5 py-2.5 rounded-xl">
              {inputError}
            </p>
          )}
        </div>
      )}

      {/* AUTHORIZED PAYMENT & SETTLEMENT CHANNELS MARQUEE */}
      <div
        className="mt-5 py-4 px-4 rounded-2xl bg-gradient-to-r from-[#121118]/90 via-[#171520]/95 to-[#121118]/90 border border-[#D4AF37]/30 overflow-hidden"
        data-testid="invoice-payment-marquee"
      >
        <p className="font-brand text-[10px] uppercase tracking-[0.26em] text-[#D8BE82] text-center mb-3.5 font-semibold">
          {t.marqueeTitle}
        </p>
        <div className="relative w-full overflow-hidden">
          <div className="animate-marquee flex items-center gap-5 sm:gap-7 px-4">
            {[0, 1].map((loopIdx) => (
              <React.Fragment key={`marquee-loop-${loopIdx}`}>
                {AUTHORIZED_PAYMENT_CHANNELS.map((channel) => (
                  <div
                    key={`${channel.id}-${loopIdx}`}
                    className="flex items-center gap-5 sm:gap-7 shrink-0"
                  >
                    <PaymentChannelLogoBadge channel={channel} />
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]/70 shrink-0 select-none"
                      aria-hidden="true"
                    />
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* LOCKED PLACEHOLDER STATE vs UNLOCKED INVOICE DOSSIER */}
      {!isInvoiceVisible ? (
        <div
          className="mt-8 p-10 sm:p-14 rounded-2xl bg-[#0E0D14]/90 border border-[#D4AF37]/25 text-center space-y-4"
          data-testid="invoice-locked-placeholder"
        >
          <div className="w-14 h-14 rounded-full bg-[#171521] border border-[#D4AF37]/40 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6 text-[#E5C87E]" />
          </div>
          <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-white">
            {t.lockedTitle}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed">
            {t.lockedDescBefore}{' '}
            <strong className="text-[#F5E6B8]">{t.gateSubmitBtn}</strong>
            {t.lockedDescAfter}
          </p>
        </div>
      ) : (
        /* UNLOCKED INVOICE DOSSIER */
        <div
          className="mt-8 bg-[#111115] border border-[#D4AF37]/40 rounded-2xl shadow-2xl overflow-hidden animate-fade-up"
          data-testid="invoice-unlocked-dossier"
        >
          {/* Header Banner */}
          <div className="p-6 sm:p-10 bg-gradient-to-b from-[#171621] to-[#111016] border-b border-[#D4AF37]/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#E5C87E] uppercase tracking-[0.2em]">
                <FileText className="w-4 h-4 text-[#E5C87E] shrink-0" />
                <span className="whitespace-nowrap">
                  {t.dossierKicker}
                </span>
              </div>
              <h2
                id="private-invoice-heading"
                className="mt-2 font-serif-luxury text-2xl sm:text-3xl md:text-4xl font-semibold text-white leading-tight flex flex-wrap items-baseline gap-x-2 gap-y-1"
              >
                <span className="whitespace-nowrap">{t.privateInvoicePrefix}</span>
                <span className="whitespace-nowrap text-[#F5E6B8]">
                  #{baseInvoice.invoiceId}
                </span>
              </h2>
              <div className="mt-2 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2.5 gap-y-1 text-xs text-zinc-300">
                <span className="whitespace-nowrap">
                  {t.issuedAtPrefix} {baseInvoice.createdAt}
                </span>
                <span className="hidden sm:inline text-[#D4AF37]/60">·</span>
                <span className="whitespace-nowrap">
                  {t.validUntilPrefix}{' '}
                  {locale !== 'ID' &&
                  (!baseInvoice.expiresAt ||
                    baseInvoice.expiresAt === '24 Jam Sejak Diterbitkan')
                    ? locale === 'EN'
                      ? '24 Hours from Issuance'
                      : locale === 'FR'
                      ? '24 Heures après Émission'
                      : locale === 'AR'
                      ? '24 ساعة من تاريخ الإصدار'
                      : '自签发之时起 24 小时内有效'
                    : baseInvoice.expiresAt}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-start md:items-end gap-2.5 shrink-0">
              {baseInvoice.status === 'PAID' ? (
                <span
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/60 text-emerald-300 text-xs font-bold uppercase tracking-[0.16em] whitespace-nowrap"
                  data-testid="invoice-status-badge"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{t.statusPaid}</span>
                </span>
              ) : (
                <span
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-950/50 border border-amber-500/50 text-amber-300 text-xs font-bold uppercase tracking-[0.16em] whitespace-nowrap"
                  data-testid="invoice-status-badge"
                >
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>{t.statusPending}</span>
                </span>
              )}
              <div className="text-[11px] sm:text-xs text-zinc-400 flex flex-col sm:flex-row sm:items-center md:justify-end gap-x-1.5 gap-y-0.5">
                <span className="whitespace-nowrap">{t.personInChargeLabel}</span>
                <strong className="text-[#F5E6B8] whitespace-nowrap">
                  VORVAN Official Concierge
                </strong>
              </div>
              <button
                type="button"
                disabled={!isPdfDownloadUnlocked}
                onClick={handleOpenAndDownloadOfficialPdf}
                data-testid="download-official-pdf-top-btn"
                className={
                  isPdfDownloadUnlocked
                    ? 'mt-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#1A160B] via-[#28200F] to-[#1A160B] hover:from-[#D4AF37] hover:to-[#F5E6B8] border border-[#D4AF37]/80 text-[#F5E6B8] hover:text-zinc-950 font-brand text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 shadow-[0_0_18px_rgba(212,175,55,0.22)] transition-all cursor-pointer'
                    : 'mt-1 px-4 py-2.5 rounded-xl bg-zinc-900/90 border border-zinc-700 text-zinc-400 font-brand text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.1em] inline-flex items-center justify-center gap-2 cursor-not-allowed opacity-80'
                }
              >
                <span>
                  {locale === 'ID'
                    ? isPdfDownloadUnlocked
                      ? '📥 UNDUH DOKUMEN INVOICE RESMI (PDF)'
                      : '🔒 UNDUH DOKUMEN INVOICE RESMI PDF (TERBUKA SETELAH PEMBAYARAN)'
                    : isPdfDownloadUnlocked
                    ? t.downloadPdfBtnUnlocked
                    : t.downloadPdfBtnLocked}
                </span>
              </button>
            </div>
          </div>

          {/* Client & Allocation Metadata */}
          <div className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-zinc-800/90 text-xs">
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#D8BE82] block">
                {t.billedToLabel}
              </span>
              <p className="text-base font-semibold text-white">
                {baseInvoice.buyerName}
              </p>
              {(formatRegisteredWhatsAppDisplay(baseInvoice.buyerPhone) ||
                (baseInvoice.buyerPhoneMasked &&
                  baseInvoice.buyerPhoneMasked !== 'Private VIP Client')) && (
                <p
                  className="text-zinc-200 font-mono-tabular"
                  data-testid="invoice-registered-whatsapp"
                >
                  <span className="text-[#D8BE82]">
                    {locale === 'ID'
                      ? 'WhatsApp Klien Terdaftar:'
                      : locale === 'FR'
                      ? 'WhatsApp Client Enregistré :'
                      : locale === 'AR'
                      ? 'واتساب العميل المسجل:'
                      : locale === 'ZH'
                      ? '已登记客户 WhatsApp：'
                      : 'Registered Client WhatsApp:'}
                  </span>{' '}
                  {formatRegisteredWhatsAppDisplay(baseInvoice.buyerPhone) ||
                    baseInvoice.buyerPhoneMasked}
                </p>
              )}
              {Boolean(baseInvoice.buyerEmail && baseInvoice.buyerEmail.trim()) && (
                <p
                  className="text-zinc-400 font-mono-tabular break-all"
                  data-testid="invoice-registered-email"
                >
                  Email: {baseInvoice.buyerEmail?.trim()}
                </p>
              )}
              <p className="text-zinc-300">{baseInvoice.buyerCity}</p>
            </div>

            <div className="space-y-1.5 md:text-right">
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#D8BE82] block">
                {t.sealQualityLabel}
              </span>
              <p className="text-zinc-200 font-medium">
                {locale === 'ID' ? (
                  <>
                    Private Fragrance Curation · Direct International Archive ·
                    Segel &amp; Sertifikat Kurasi Resmi VORVAN
                  </>
                ) : (
                  t.sealCertificationLine
                )}
              </p>
              <p className="text-zinc-400 leading-relaxed">
                {locale === 'ID'
                  ? baseInvoice.notes
                  : baseInvoice.notes ===
                    'Tagihan privat terenkripsi VORVAN. Dilengkapi proteksi klaim video unboxing utuh & inspeksi kualitas segel Vault berlapis.'
                  ? locale === 'EN'
                    ? 'VORVAN encrypted private invoice. Protected by continuous unedited unboxing video claim warranty & multi-layer Vault seal quality inspection.'
                    : locale === 'FR'
                    ? 'Facture privée chiffrée VORVAN. Couverte par la garantie vidéo de déballage continu et le contrôle qualité multi-couches du sceau Vault.'
                    : locale === 'AR'
                    ? 'فاتورة VORVAN الخاصة المشفرة. مشمولة بضمان فيديو فتح الصندوق المتواصل وفحص جودة ختم الخزنة متعدد الطبقات.'
                    : 'VORVAN 加密私人账单。享有全程无剪辑开箱视频理赔保障及多层 Vault 封条品质检验。'
                  : !baseInvoice.notes?.startsWith('Metode Pengiriman:') &&
                    !baseInvoice.notes?.startsWith('Metode Penyerahan:')
                  ? baseInvoice.notes
                  : isCodOrder
                  ? locale === 'EN'
                    ? 'Delivery Method: VIP COD Hand-Delivery (Face-to-Face Inspection upon Arrival).'
                    : locale === 'FR'
                    ? 'Mode de Remise : COD VIP en Main Propre (Inspection à la Livraison).'
                    : locale === 'AR'
                    ? 'طريقة التسليم: الدفع عند الاستلام VIP وتسليم مباشر باليد.'
                    : '交付方式：VIP 专人当面交付（验货后结清）。'
                  : hasValidCourierAwb(baseInvoice)
                  ? locale === 'EN'
                    ? `Shipping Method: ${baseInvoice.shippingMethod || 'JNE'} (AWB: ${baseInvoice.awbNumber}). Covered by continuous unedited unboxing video claim warranty.`
                    : locale === 'FR'
                    ? `Mode d'Expédition : ${baseInvoice.shippingMethod || 'JNE'} (Suivi : ${baseInvoice.awbNumber}). Couvert par la garantie vidéo de déballage continu sans coupure.`
                    : locale === 'AR'
                    ? `طريقة الشحن: ${baseInvoice.shippingMethod || 'JNE'} (بوليصة: ${baseInvoice.awbNumber}). مشمول بضمان فيديو فتح الصندوق المتواصل دون انقطاع.`
                    : `物流方式：${baseInvoice.shippingMethod || 'JNE'}（运单号：${baseInvoice.awbNumber}）。享有全程无剪辑开箱视频保障。`
                  : locale === 'EN'
                  ? `Shipping Method: ${baseInvoice.shippingMethod || 'JNE'} (Waybill updated after settlement & dispatch). Covered by continuous unedited unboxing video claim warranty.`
                  : locale === 'FR'
                  ? `Mode d'Expédition : ${baseInvoice.shippingMethod || 'JNE'} (Numéro de suivi mis à jour après règlement et expédition). Couvert par la garantie vidéo de déballage continu sans coupure.`
                  : locale === 'AR'
                  ? `طريقة الشحن: ${baseInvoice.shippingMethod || 'JNE'} (تُضاف البوليصة بعد إتمام السداد والشحن). مشمول بضمان فيديو فتح الصندوق المتواصل دون انقطاع.`
                  : `物流方式：${baseInvoice.shippingMethod || 'JNE'}（付款结清并发货后更新运单号）。享有全程无剪辑开箱视频保障。`}
              </p>
            </div>
          </div>

          {/* Itemized Flacon Table — 100% Mobile-Friendly Without Horizontal Cutoff */}
          <div className="p-5 sm:p-10 border-b border-zinc-800/90">
            <h3 className="text-xs uppercase tracking-[0.22em] text-[#E5C87E] font-semibold mb-4">
              {t.tableSectionTitle}
            </h3>

            <div className="w-full">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-400">
                    <th className="py-3 pr-3">{t.colDescription}</th>
                    <th className="hidden sm:table-cell py-3 px-3 whitespace-nowrap">
                      {t.colSize}
                    </th>
                    <th className="hidden sm:table-cell py-3 px-3 whitespace-nowrap">
                      {t.colArchiveCode}
                    </th>
                    <th className="hidden sm:table-cell py-3 px-3 text-center whitespace-nowrap">
                      {t.colQty}
                    </th>
                    <th className="py-3 pl-3 text-right whitespace-nowrap">
                      {t.colSubtotal}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-sm">
                  {baseInvoice.items.map((item, idx) => {
                    const archiveRef = resolveArchiveRefCode(
                      item.fragranceName,
                      item.batchCode || item.sku
                    );
                    const lineTotalIDR = item.unitPriceIDR * item.quantity;
                    return (
                      <tr key={`${item.sku}-${idx}`}>
                        <td className="py-4 pr-3 align-top">
                          <p className="font-semibold text-white text-sm sm:text-base leading-snug break-words">
                            {item.house} — {item.fragranceName}
                          </p>
                          <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                            {item.concentration}
                            <span className="sm:hidden">
                              {' '}
                              · {item.volume} · Qty: {item.quantity}
                            </span>
                          </p>
                          <p className="mt-1 font-mono-tabular text-[11px] text-[#E5C87E] tracking-wider uppercase">
                            {t.archiveCodePrefix} {archiveRef}
                          </p>
                        </td>
                        <td className="hidden sm:table-cell py-4 px-3 font-mono-tabular text-zinc-300 whitespace-nowrap align-top">
                          {item.volume}
                        </td>
                        <td className="hidden sm:table-cell py-4 px-3 font-mono-tabular text-xs text-[#E5C87E] whitespace-nowrap align-top">
                          {archiveRef}
                        </td>
                        <td className="hidden sm:table-cell py-4 px-3 font-mono-tabular text-center text-zinc-300 whitespace-nowrap align-top">
                          {item.quantity}
                        </td>
                        <td className="py-4 pl-3 font-mono-tabular text-right text-white font-semibold text-sm sm:text-base whitespace-nowrap align-top">
                          <span>{fmtPrimary(lineTotalIDR)}</span>
                          {isForeign && (
                            <span className="block text-[10px] sm:text-[11px] font-normal text-zinc-400 mt-0.5">
                              {formatIdrEquivalent(lineTotalIDR)}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totals Breakdown — Retail Valuation Comparison, Curation Privilege Savings & Shipping Zone */}
            <div
              className="mt-6 pt-6 border-t border-zinc-800 flex flex-col items-end space-y-2.5 text-xs sm:text-[13px]"
              data-testid="invoice-pricing-summary"
            >
              {(baseInvoice.retailPriceTotalIDR || 0) >
                totals.itemsSubtotalIDR && (
                <>
                  <div className="w-full sm:w-[460px] flex items-start justify-between gap-4 text-zinc-400">
                    <span>{t.retailValuationLabel}</span>
                    <div className="font-mono-tabular text-right whitespace-nowrap shrink-0">
                      <span className="line-through text-zinc-500">
                        {fmtPrimary(baseInvoice.retailPriceTotalIDR || 0)}
                      </span>
                      {isForeign && (
                        <span className="block text-[10px] text-zinc-500">
                          {formatIdrEquivalent(baseInvoice.retailPriceTotalIDR || 0)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="w-full sm:w-[460px] flex items-start justify-between gap-4 text-[#E5C87E] font-semibold">
                    <span>
                      {locale === 'ID' ? (
                        <>
                          Privilege Kurasi VORVAN (Diskon{' '}
                          {baseInvoice.discountPct ||
                            Math.round(
                              (((baseInvoice.retailPriceTotalIDR || 0) -
                                totals.itemsSubtotalIDR) /
                                (baseInvoice.retailPriceTotalIDR || 1)) *
                                100
                            )}
                          %)
                        </>
                      ) : (
                        <>
                          {t.curationPrivilegePrefix}{' '}
                          {baseInvoice.discountPct ||
                            Math.round(
                              (((baseInvoice.retailPriceTotalIDR || 0) -
                                totals.itemsSubtotalIDR) /
                                (baseInvoice.retailPriceTotalIDR || 1)) *
                                100
                            )}
                          {locale === 'ZH' ? '%）' : '%)'}
                        </>
                      )}
                    </span>
                    <div className="font-mono-tabular text-right text-emerald-400 whitespace-nowrap shrink-0">
                      <span>
                        -{' '}
                        {fmtPrimary(
                          Math.max(
                            0,
                            (baseInvoice.retailPriceTotalIDR || 0) -
                              totals.itemsSubtotalIDR
                          )
                        )}
                      </span>
                      {isForeign && (
                        <span className="block text-[10px] font-normal text-emerald-400/75">
                          {formatIdrEquivalent(
                            Math.max(
                              0,
                              (baseInvoice.retailPriceTotalIDR || 0) -
                                totals.itemsSubtotalIDR
                            )
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </>
              )}

              <div className="w-full sm:w-[460px] flex items-start justify-between gap-4 text-zinc-200 font-semibold">
                <span>{t.subtotalSealedLabel}</span>
                <div className="font-mono-tabular text-right text-white whitespace-nowrap shrink-0">
                  <span>{fmtPrimary(totals.itemsSubtotalIDR)}</span>
                  {isForeign && (
                    <span className="block text-[10px] font-normal text-zinc-400">
                      {formatIdrEquivalent(totals.itemsSubtotalIDR)}
                    </span>
                  )}
                </div>
              </div>

              {totals.extraDiscountIDR > 0 && (
                <div
                  className="w-full sm:w-[460px] px-3 py-2 rounded-lg bg-gradient-to-r from-amber-950/60 via-emerald-950/55 to-amber-950/60 border border-[#D4AF37]/65 flex items-start justify-between gap-3 text-xs sm:text-[13px] shadow-[0_0_16px_rgba(212,175,55,0.2)]"
                  data-testid="invoice-extra-discount-row"
                >
                  <span className="font-semibold text-[#F5E6B8]">
                    {t.extraPrivilegeLabel}
                  </span>
                  <div
                    className="font-mono-tabular text-right font-bold text-emerald-400 whitespace-nowrap shrink-0"
                    data-testid="invoice-extra-discount-amount"
                  >
                    <span>- {fmtPrimary(totals.extraDiscountIDR)}</span>
                    {isForeign && (
                      <span className="block text-[10px] font-normal text-emerald-400/75">
                        {formatIdrEquivalent(totals.extraDiscountIDR)}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="w-full sm:w-[460px] flex items-start justify-between gap-4 text-zinc-300">
                <span>
                  {locale === 'ID'
                    ? baseInvoice.shippingLabel || t.shippingDefaultLabel
                    : t.shippingDefaultLabel}
                </span>
                <div
                  className={`font-mono-tabular text-right font-semibold whitespace-nowrap shrink-0 ${
                    totals.protectionTotalIDR === 0
                      ? 'text-emerald-400'
                      : 'text-zinc-200'
                  }`}
                >
                  {totals.protectionTotalIDR === 0 ? (
                    <span>{t.complimentaryLabel}</span>
                  ) : (
                    <>
                      <span>{fmtPrimary(totals.protectionTotalIDR)}</span>
                      {isForeign && (
                        <span className="block text-[10px] font-normal text-zinc-400">
                          {formatIdrEquivalent(totals.protectionTotalIDR)}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="w-full sm:w-[460px] mt-1 p-3.5 rounded-xl bg-[#16151F] border border-[#D4AF37]/60 flex items-center justify-between gap-4 text-white">
                <span className="font-brand text-xs font-bold uppercase tracking-[0.14em] text-[#E5C87E]">
                  {t.agreedTotalLabel}
                </span>
                <div className="text-right whitespace-nowrap shrink-0">
                  <span
                    className="font-mono-tabular text-lg sm:text-xl font-extrabold text-[#F5E6B8]"
                    data-testid="invoice-grand-total"
                  >
                    {fmtPrimary(totals.grandTotalIDR)}
                  </span>
                  {isForeign && (
                    <span className="block font-mono-tabular text-[11px] text-zinc-300 mt-0.5">
                      {formatIdrEquivalent(totals.grandTotalIDR)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 3 OFFICIAL PAYMENT METHOD TABS */}
          <div className="p-6 sm:p-10 bg-[#0D0C12] space-y-8">
            <div className="space-y-2">
              <span className="font-brand text-[10px] uppercase tracking-[0.22em] text-[#E5C87E] block">
                {t.paymentSectionKicker}
              </span>
              <h3 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-white">
                {t.paymentSectionTitle}
              </h3>
            </div>

            {/* VORVAN LEGAL SHIELD — MANDATORY CLICKWRAP AGREEMENT & ANTI-DISPUTE MODULE */}
            {baseInvoice.status !== 'PAID' && (
              <div id="vorvan-legal-shield" data-testid="vorvan-legal-shield">
                {/* Header Klausul */}
                <div className="vorvan-legal-header">
                  <span className="vorvan-legal-header-title">
                    {t.legalHeaderTitle}
                  </span>
                  <button
                    type="button"
                    id="btn-toggle-legal"
                    onClick={() => setIsLegalDetailOpen((prev) => !prev)}
                  >
                    {isLegalDetailOpen ? t.legalToggleHide : t.legalToggleShow}
                  </button>
                </div>

                {/* Isi 5 Klausul Hukum Anti-Gugat (Bisa di-scroll / dibuka penuh) */}
                <div
                  id="vorvan-legal-clauses"
                  className={isLegalDetailOpen ? 'expanded' : ''}
                >
                  <p className="vorvan-legal-clause-item">
                    {locale === 'ID' ? (
                      <>
                        <strong>
                          1. Status Kurasi Independen (Private Fragrance Curation):
                        </strong>{' '}
                        Pembeli memahami dan menyetujui bahwa VORVAN beroperasi
                        sebagai kurator independen melalui jalur Direct International
                        Curation (pengadaan langsung lintas negara non-afiliasi
                        ritel mal lokal), di mana efisiensi harga 20%–30% merupakan
                        keuntungan langsung dari pemangkasan rantai distribusi
                        konvensional tersebut.
                      </>
                    ) : (
                      <>
                        <strong>{t.legalClauses[0].title}</strong>{' '}
                        {t.legalClauses[0].body}
                      </>
                    )}
                  </p>
                  {t.legalClauses.slice(1).map((clause) => (
                    <p key={clause.title} className="vorvan-legal-clause-item">
                      <strong>{clause.title}</strong> {clause.body}
                    </p>
                  ))}
                </div>

                {/* Kotak Centang Persetujuan Wajib (Clickwrap) — Full Touch Target for iOS Safari & Android */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-pressed={isAgreed}
                  data-testid="vorvan-clickwrap-box"
                  onClick={() => handleToggleLegalAgree(!isAgreed)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleToggleLegalAgree(!isAgreed);
                    }
                  }}
                  className="vorvan-clickwrap-label relative z-50 cursor-pointer pointer-events-auto select-none"
                >
                  <input
                    type="checkbox"
                    id="vorvan-agree-checkbox"
                    data-testid="vorvan-agree-checkbox"
                    checked={isAgreed}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => handleToggleLegalAgree(e.target.checked)}
                    className="relative z-50 cursor-pointer pointer-events-auto"
                  />
                  <span className="vorvan-clickwrap-text pointer-events-none">
                    {t.clickwrapAgreementText}
                  </span>
                </div>

                {/* Log Timestamp Persetujuan */}
                {isAgreed && legalAgreedTimestamp && (
                  <div id="vorvan-legal-timestamp-log">
                    {t.legalAgreedLogPrefix} {legalAgreedTimestamp}
                  </div>
                )}
              </div>
            )}

            {/* Tabs Selector */}
            {(!isCodOrder || isPaymentUnlocked) && (
              <div
                className={
                  isCodOrder
                    ? 'grid grid-cols-1 gap-3'
                    : 'grid grid-cols-1 md:grid-cols-2 gap-3'
                }
                role="tablist"
              >
                {!isCodOrder && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={effectivePaymentTab === 'bank_transfer'}
                    onClick={() => setActivePaymentTab('bank_transfer')}
                    className={`p-4 rounded-xl border text-left flex items-start gap-3 ${
                      effectivePaymentTab === 'bank_transfer'
                        ? 'btn-luxury-gold text-zinc-950 font-bold shadow-lg cursor-pointer'
                        : 'bg-[#14131B] text-zinc-200 border-[#D4AF37]/30 hover:border-[#E5C87E] cursor-pointer'
                    }`}
                    data-testid="payment-tab-bank"
                  >
                    <Building2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-brand text-[10px] uppercase tracking-wider">
                        {locale === 'ID'
                          ? 'METODE 1 · TRANSFER BANK RESMI (INDONESIA)'
                          : t.tab1Kicker}
                      </p>
                      <p className="text-xs sm:text-sm font-semibold mt-0.5">
                        {t.tab1Subtitle}
                      </p>
                    </div>
                  </button>
                )}

                {isCodOrder && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={effectivePaymentTab === 'cod_hand_delivery'}
                    onClick={() => setActivePaymentTab('cod_hand_delivery')}
                    className="p-4 rounded-xl border text-left flex items-start gap-3 btn-luxury-gold text-zinc-950 font-bold shadow-lg cursor-pointer"
                    data-testid="payment-tab-cod"
                  >
                    <Truck className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-brand text-[10px] uppercase tracking-wider">
                        {t.tabCodKicker}
                      </p>
                      <p
                        className="text-xs sm:text-sm font-semibold mt-0.5"
                        data-testid="cod-tab-unlocked-badge"
                      >
                        {t.tabCodSubtitle}
                      </p>
                    </div>
                  </button>
                )}

                {!isCodOrder && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={
                      effectivePaymentTab === 'international_paypal'
                    }
                    onClick={() =>
                      setActivePaymentTab('international_paypal')
                    }
                    className={`p-4 rounded-xl border text-left flex items-start gap-3 ${
                      effectivePaymentTab === 'international_paypal'
                        ? 'btn-luxury-gold text-zinc-950 font-bold shadow-lg cursor-pointer'
                        : 'bg-[#14131B] text-zinc-200 border-[#D4AF37]/30 hover:border-[#E5C87E] cursor-pointer'
                    }`}
                    data-testid="payment-tab-international"
                  >
                    <Globe className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-brand text-[10px] uppercase tracking-wider">
                        {locale === 'ID' ? (
                          <>METODE 2 · INTERNATIONAL PAYMENT (PAYPAL &amp; SWIFT)</>
                        ) : (
                          t.tab2Kicker
                        )}
                      </p>
                      <p className="text-xs sm:text-sm font-semibold mt-0.5">
                        {t.tab2Subtitle}
                      </p>
                    </div>
                  </button>
                )}
              </div>
            )}

            {!isPaymentUnlocked ? (
              <div
                id="vorvan-bank-locked-overlay"
                className="px-6 py-7 sm:px-10 sm:py-9 rounded-2xl bg-[#14131B] border border-dashed border-[#D4AF37]/45 text-center space-y-3"
                data-testid="payment-tabs-locked-banner"
              >
                <div className="w-11 h-11 rounded-full bg-[#1C1A29] border border-[#D4AF37]/40 flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5 text-[#E5C87E]" />
                </div>
                <p className="font-brand text-[11px] uppercase tracking-[0.18em] text-[#E5C87E] font-semibold">
                  {t.lockedPaymentTitle}
                </p>
                <p className="text-xs sm:text-sm text-zinc-200 font-normal max-w-lg mx-auto leading-relaxed">
                  {t.lockedPaymentDescBefore}{' '}
                  <strong className="text-[#F5E6B8]">
                    {locale === 'ID' ? (
                      <>Rincian Rekening Resmi &amp; Pembayaran</>
                    ) : (
                      t.lockedPaymentDescBold
                    )}
                  </strong>{' '}
                  {t.lockedPaymentDescAfter}
                </p>
              </div>
            ) : isCodOrder ? (
              <div
                key="payment-panel-cod"
                className="p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-[#171622] to-[#100F16] border border-[#D4AF37]/45 space-y-4"
                data-testid="payment-content-cod"
              >
                <div className="flex items-center gap-2.5 text-[#E5C87E] font-brand text-xs uppercase tracking-[0.2em] font-semibold">
                  <Truck className="w-5 h-5 text-[#E5C87E]" />
                  <span>{t.codPanelKicker}</span>
                </div>
                <h4 className="font-serif-luxury text-2xl font-semibold text-white">
                  {t.codPanelTitle}
                </h4>
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  {t.codPanelDesc}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-[#F5E6B8]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#E5C87E]" />
                    {t.codBullet1}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#E5C87E]" />
                    {t.codBullet2}
                  </span>
                </div>
              </div>
            ) : effectivePaymentTab === 'bank_transfer' ? (
              <div
                key="payment-panel-bank"
                className="space-y-5"
                data-testid="payment-content-bank"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Bank Mandiri Card */}
                  <div className="p-6 rounded-2xl bg-gradient-to-b from-[#171622] to-[#100F16] border border-[#D4AF37]/45 flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-3">
                        <span className="font-brand text-xs uppercase tracking-[0.2em] text-[#E5C87E] font-bold">
                          BANK MANDIRI {t.officialLabel}
                        </span>
                        <span className="text-[11px] text-zinc-400">
                          {t.nationalTransferLabel}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-400">{t.accountNumberLabel}</p>
                        <p className="mt-1 font-mono-tabular text-xl sm:text-2xl font-bold text-white tracking-wider break-all">
                          {activeSettings.mandiriAccount}
                        </p>
                        <p className="mt-1.5 text-xs text-[#F5E6B8] font-medium">
                          {t.holderPrefix} {activeSettings.mandiriHolder}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyAccount(
                          activeSettings.mandiriAccount,
                          'mandiri'
                        )
                      }
                      className="w-full py-2.5 px-4 rounded-xl bg-[#0B0A0E] hover:bg-[#1E1C2A] border border-[#D4AF37]/45 text-[#F5E6B8] font-brand text-[11px] font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      {copiedAccountKey === 'mandiri' ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span className="text-emerald-300">
                            {t.copiedAccountPrefix}
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-[#E5C87E]" />
                          <span>{t.copyAccountBtn}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Bank BNI Card */}
                  <div className="p-6 rounded-2xl bg-gradient-to-b from-[#171622] to-[#100F16] border border-[#D4AF37]/45 flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-3">
                        <span className="font-brand text-xs uppercase tracking-[0.2em] text-[#E5C87E] font-bold">
                          BANK BNI {t.officialLabel}
                        </span>
                        <span className="text-[11px] text-zinc-400">
                          {t.nationalTransferLabel}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-400">{t.accountNumberLabel}</p>
                        <p className="mt-1 font-mono-tabular text-xl sm:text-2xl font-bold text-white tracking-wider break-all">
                          {activeSettings.bniAccount}
                        </p>
                        <p className="mt-1.5 text-xs text-[#F5E6B8] font-medium">
                          {t.holderPrefix} {activeSettings.bniHolder}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyAccount(activeSettings.bniAccount, 'bni')
                      }
                      className="w-full py-2.5 px-4 rounded-xl bg-[#0B0A0E] hover:bg-[#1E1C2A] border border-[#D4AF37]/45 text-[#F5E6B8] font-brand text-[11px] font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      {copiedAccountKey === 'bni' ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span className="text-emerald-300">
                            {t.copiedAccountPrefix}
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-[#E5C87E]" />
                          <span>{t.copyAccountBtn}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Bank BRI Card */}
                  <div
                    className="p-6 rounded-2xl bg-gradient-to-b from-[#171622] to-[#100F16] border border-[#D4AF37]/45 flex flex-col justify-between space-y-4"
                    data-testid="bank-card-bri"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-3">
                        <span className="font-brand text-xs uppercase tracking-[0.2em] text-[#E5C87E] font-bold">
                          BANK BRI {t.officialLabel}
                        </span>
                        <span className="text-[11px] text-zinc-400">
                          {t.nationalTransferLabel}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-400">{t.accountNumberLabel}</p>
                        <p className="mt-1 font-mono-tabular text-xl sm:text-2xl font-bold text-white tracking-wider break-all">
                          {activeSettings.briAccount}
                        </p>
                        <p className="mt-1.5 text-xs text-[#F5E6B8] font-medium">
                          {t.holderPrefix} {activeSettings.briHolder}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyAccount(activeSettings.briAccount, 'bri')
                      }
                      data-testid="copy-bri-account-btn"
                      className="w-full py-2.5 px-4 rounded-xl bg-[#0B0A0E] hover:bg-[#1E1C2A] border border-[#D4AF37]/45 text-[#F5E6B8] font-brand text-[11px] font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      {copiedAccountKey === 'bri' ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span className="text-emerald-300">
                            {t.copiedAccountPrefix}
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-[#E5C87E]" />
                          <span>{t.copyAccountBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Elegant QRIS Real-time Note */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#14131B] border border-[#D4AF37]/35 flex items-start gap-3">
                  <QrCode className="w-5 h-5 text-[#E5C87E] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    {t.qrisNoteBefore}{' '}
                    <strong className="text-[#F5E6B8]">{t.qrisNoteBold}</strong>
                    {t.qrisNoteAfter}
                  </p>
                </div>
              </div>
            ) : (
              <div
                key="payment-panel-international"
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                data-testid="payment-content-international"
              >
                {/* Left: PayPal QR Code */}
                <div className="lg:col-span-5 p-6 rounded-2xl bg-gradient-to-b from-[#171622] to-[#100F16] border border-[#D4AF37]/45 flex flex-col items-center text-center justify-between space-y-4">
                  <div className="space-y-1">
                    <span className="font-brand text-[10px] uppercase tracking-[0.2em] text-[#E5C87E] font-semibold">
                      {t.paypalQrKicker}
                    </span>
                    <h4 className="font-serif-luxury text-xl font-semibold text-white">
                      {t.paypalMerchantTitle}
                    </h4>
                  </div>

                  {!paypalImgFailed ? (
                    <div className="p-3 rounded-2xl bg-white border-2 border-[#D4AF37] shadow-xl max-w-[230px] w-full">
                      <img
                        src={activeSettings.paypalQrUrl}
                        alt="QR Code PayPal VORVAN"
                        referrerPolicy="no-referrer"
                        onError={() => setPaypalImgFailed(true)}
                        className="w-full h-auto object-contain rounded-lg"
                      />
                    </div>
                  ) : (
                    /* Elegant Fallback Card for vorvanlifestyle@gmail.com */
                    <div className="w-full p-5 rounded-xl bg-[#0B0A0E] border border-[#D4AF37]/45 space-y-3 text-center">
                      <QrCode className="w-10 h-10 text-[#E5C87E] mx-auto" />
                      <p className="font-brand text-xs uppercase tracking-widest text-[#F5E6B8] font-bold">
                        OFFICIAL PAYPAL ACCOUNT
                      </p>
                      <p className="font-mono-tabular text-sm text-white break-all">
                        {activeSettings.conciergeEmail}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyAccount(
                            activeSettings.conciergeEmail,
                            'paypal-mail'
                          )
                        }
                        className="px-4 py-2 rounded-lg bg-[#161521] border border-[#D4AF37]/40 text-xs text-[#F5E6B8] cursor-pointer"
                      >
                        {copiedAccountKey === 'paypal-mail'
                          ? t.paypalCopiedEmailBtn
                          : t.paypalCopyEmailBtn}
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-zinc-300">
                    {t.paypalOfficialLabel}{' '}
                    <strong className="text-[#F5E6B8]">
                      {activeSettings.conciergeEmail}
                    </strong>
                  </p>
                </div>

                {/* Right: International Bank Wire (SWIFT) */}
                <div className="lg:col-span-7 p-6 rounded-2xl bg-gradient-to-b from-[#171622] to-[#100F16] border border-[#D4AF37]/45 space-y-5 flex flex-col justify-between">
                  <div className="space-y-1 border-b border-[#D4AF37]/20 pb-3">
                    <span className="font-brand text-[10px] uppercase tracking-[0.2em] text-[#E5C87E] font-semibold">
                      {t.swiftKicker}
                    </span>
                    <h4 className="font-serif-luxury text-2xl font-semibold text-white">
                      {t.swiftTitle}
                    </h4>
                  </div>

                  <div className="space-y-4">
                    {/* Mandiri SWIFT */}
                    <div className="p-4 rounded-xl bg-[#0B0A0E] border border-[#D4AF37]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <p className="font-brand text-xs font-bold text-[#F5E6B8] uppercase tracking-wider">
                          Bank Mandiri
                        </p>
                        <p className="font-mono-tabular text-lg font-bold text-white">
                          {activeSettings.mandiriAccount}{' '}
                          <span className="text-xs font-normal text-zinc-300">
                            ({activeSettings.mandiriHolder})
                          </span>
                        </p>
                        <p className="font-mono-tabular text-xs text-[#E5C87E]">
                          SWIFT Code: <strong>{activeSettings.mandiriSwift}</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyAccount(
                            `${activeSettings.mandiriAccount} (SWIFT: ${activeSettings.mandiriSwift})`,
                            'swift-mandiri'
                          )
                        }
                        className="px-3.5 py-2 rounded-lg bg-[#161521] border border-[#D4AF37]/40 text-xs text-[#F5E6B8] cursor-pointer self-start sm:self-center shrink-0"
                      >
                        {copiedAccountKey === 'swift-mandiri'
                          ? t.copiedSwiftBtn
                          : t.copySwiftBtn}
                      </button>
                    </div>

                    {/* BNI SWIFT */}
                    <div className="p-4 rounded-xl bg-[#0B0A0E] border border-[#D4AF37]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <p className="font-brand text-xs font-bold text-[#F5E6B8] uppercase tracking-wider">
                          Bank BNI
                        </p>
                        <p className="font-mono-tabular text-lg font-bold text-white">
                          {activeSettings.bniAccount}{' '}
                          <span className="text-xs font-normal text-zinc-300">
                            ({activeSettings.bniHolder})
                          </span>
                        </p>
                        <p className="font-mono-tabular text-xs text-[#E5C87E]">
                          SWIFT Code: <strong>{activeSettings.bniSwift}</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyAccount(
                            `${activeSettings.bniAccount} (SWIFT: ${activeSettings.bniSwift})`,
                            'swift-bni'
                          )
                        }
                        className="px-3.5 py-2 rounded-lg bg-[#161521] border border-[#D4AF37]/40 text-xs text-[#F5E6B8] cursor-pointer self-start sm:self-center shrink-0"
                      >
                        {copiedAccountKey === 'swift-bni'
                          ? t.copiedSwiftBtn
                          : t.copySwiftBtn}
                      </button>
                    </div>

                    {/* BRI SWIFT */}
                    <div
                      className="p-4 rounded-xl bg-[#0B0A0E] border border-[#D4AF37]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      data-testid="swift-card-bri"
                    >
                      <div className="space-y-1">
                        <p className="font-brand text-xs font-bold text-[#F5E6B8] uppercase tracking-wider">
                          Bank BRI
                        </p>
                        <p className="font-mono-tabular text-lg font-bold text-white">
                          {activeSettings.briAccount}{' '}
                          <span className="text-xs font-normal text-zinc-300">
                            ({activeSettings.briHolder})
                          </span>
                        </p>
                        <p className="font-mono-tabular text-xs text-[#E5C87E]">
                          SWIFT Code: <strong>{activeSettings.briSwift}</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyAccount(
                            `${activeSettings.briAccount} (SWIFT: ${activeSettings.briSwift})`,
                            'swift-bri'
                          )
                        }
                        className="px-3.5 py-2 rounded-lg bg-[#161521] border border-[#D4AF37]/40 text-xs text-[#F5E6B8] cursor-pointer self-start sm:self-center shrink-0"
                      >
                        {copiedAccountKey === 'swift-bri'
                          ? t.copiedSwiftBtn
                          : t.copySwiftBtn}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAHAP 2 & 3: KOTAK UPLOAD BUKTI PEMBAYARAN (WAJIB FOTO/SCREENSHOT TRANSFER — HANYA UNTUK TRANSFER EKSPEDISI, DISEMBUNYIKAN UNTUK COD) */}
            {isPaymentUnlocked && !isCodOrder && (
              <div
                className="p-6 sm:p-7 rounded-2xl bg-gradient-to-b from-[#181622] via-[#121118] to-[#0D0C13] border border-[#D4AF37]/50 shadow-xl space-y-4"
                data-testid="payment-proof-upload-box"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#D4AF37]/20 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#221F2D] border border-[#D4AF37]/40 flex items-center justify-center text-[#E5C87E]">
                      <Camera className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-brand text-[10px] uppercase tracking-[0.2em] text-[#E5C87E] font-semibold">
                        {t.proofKicker}
                      </p>
                      <h4 className="font-serif-luxury text-lg sm:text-xl font-semibold text-white">
                        {t.proofHeading}
                      </h4>
                    </div>
                  </div>

                  {hasProof && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-[11px] font-bold uppercase tracking-wider self-start sm:self-auto">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t.proofVerifiedBadge}</span>
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {t.proofDesc}
                </p>

                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <label
                      htmlFor="proof-upload-input"
                      className={`flex-1 flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl border border-dashed transition-all cursor-pointer ${
                        isCompressingProof
                          ? 'bg-zinc-900 border-zinc-700 text-zinc-500 cursor-wait'
                          : hasProof
                          ? 'bg-[#151E18] border-emerald-500/40 hover:border-emerald-400 text-emerald-300'
                          : 'bg-[#111017] border-[#D4AF37]/50 hover:border-[#F5E6B8] hover:bg-[#1A1824] text-[#F5E6B8]'
                      }`}
                    >
                      <input
                        id="proof-upload-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={isCompressingProof}
                        onChange={handleProofFileChange}
                        data-testid="payment-proof-file-input"
                      />
                      {isCompressingProof ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-[#E5C87E]" />
                          <span className="text-xs font-semibold">{t.proofCompressing}</span>
                        </>
                      ) : hasProof ? (
                        <>
                          <UploadCloud className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs font-semibold">{t.proofReupload}</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-4 h-4 text-[#E5C87E]" />
                          <span className="text-xs font-semibold uppercase font-brand tracking-wider">
                            {t.proofSelectBtn}
                          </span>
                        </>
                      )}
                    </label>

                    {paymentProofUrl && (
                      <button
                        type="button"
                        onClick={() => setIsProofModalOpen(true)}
                        className="px-4 py-3 rounded-xl bg-[#1C1A27] hover:bg-[#252233] border border-[#D4AF37]/40 text-[#F5E6B8] font-brand text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                        data-testid="preview-proof-btn"
                      >
                        <Eye className="w-4 h-4 text-[#E5C87E]" />
                        <span>{t.proofViewBtn}</span>
                      </button>
                    )}
                  </div>

                  {proofError && (
                    <p className="text-xs text-rose-400 bg-rose-950/30 border border-rose-800/60 px-3 py-2 rounded-lg">
                      {proofError}
                    </p>
                  )}

                  {paymentProofUrl && (
                    <div className="p-3 sm:p-4 rounded-xl bg-[#0F0E15] border border-emerald-500/30 flex items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => setIsProofModalOpen(true)}
                        className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border border-[#D4AF37]/40 group shrink-0 cursor-pointer"
                        title={t.proofViewBtn}
                      >
                        <img
                          src={paymentProofUrl}
                          alt="Payment Proof Thumbnail"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <Eye className="w-4 h-4 text-white" />
                        </div>
                      </button>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{t.proofReadyTitle}</span>
                        </p>
                        {paymentProofUploadedAt && (
                          <p className="text-[11px] text-zinc-400 truncate">
                            {t.proofUploadedAtPrefix}{' '}
                            <span className="text-[#E5C87E]">{paymentProofUploadedAt}</span>
                          </p>
                        )}
                        <p className="text-[10px] text-emerald-400/90 font-medium">
                          {t.proofUnlockedHint}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* BOTTOM CONFIRMATION BUTTONS: 2 TOMBOL KONFIRMASI EMAS */}
            <div className="pt-6 border-t border-[#D4AF37]/30 space-y-4">
              <div
                className="flex flex-col items-center justify-center text-center w-full mx-auto gap-2"
                data-testid="invoice-bottom-confirmation-header"
              >
                <p
                  className="font-brand text-xs uppercase tracking-[0.18em] text-[#F5E6B8] font-semibold text-center w-full mx-auto block"
                  data-testid="invoice-bottom-confirmation-title"
                >
                  {t.bottomConfirmTitle}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenOrderTracking(baseInvoice.invoiceId)}
                  className="text-xs text-[#E5C87E] hover:text-white underline underline-offset-4 cursor-pointer text-center w-full mx-auto block"
                  data-testid="invoice-bottom-tracking-link"
                >
                  {t.bottomTrackLink}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {!isPaymentUnlocked ? (
                  <button
                    type="button"
                    disabled
                    className="py-4 px-5 rounded-xl bg-zinc-800 text-zinc-400 border border-zinc-700 font-brand text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2.5 cursor-not-allowed opacity-75"
                    data-testid="confirm-payment-wa-btn"
                  >
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>
                      {isCodOrder ? t.waLockedCod : t.waLockedRegular}
                    </span>
                  </button>
                ) : isCodOrder ? (
                  <a
                    href={whatsappConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-4 px-5 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2.5 shadow-lg cursor-pointer transition-transform hover:scale-[1.01]"
                    data-testid="confirm-payment-wa-btn"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>
                      {locale === 'ID'
                        ? 'KONFIRMASI JADWAL COD VIA WHATSAPP'
                        : t.waReadyCod}
                    </span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>
                ) : !hasProof ? (
                  <button
                    type="button"
                    disabled
                    className="py-4 px-5 rounded-xl bg-zinc-900/90 text-zinc-400 border border-amber-600/40 font-brand text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2.5 cursor-not-allowed opacity-85"
                    data-testid="confirm-payment-wa-btn"
                  >
                    <Lock className="w-4 h-4 shrink-0 text-amber-400" />
                    <span>{t.waNeedProof}</span>
                  </button>
                ) : (
                  <a
                    href={whatsappConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-4 px-5 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2.5 shadow-lg cursor-pointer transition-transform hover:scale-[1.01]"
                    data-testid="confirm-payment-wa-btn"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{t.waReadyRegular}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>
                )}

                {!isPaymentUnlocked ? (
                  <button
                    type="button"
                    disabled
                    className="py-4 px-5 rounded-xl bg-zinc-800 text-zinc-400 border border-zinc-700 font-brand text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2.5 cursor-not-allowed opacity-75"
                    data-testid="confirm-payment-tg-btn"
                  >
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>
                      {isCodOrder
                        ? `${t.tgLockedCod} (@${cleanTelegram})`
                        : `${t.tgLockedRegular} (@${cleanTelegram})`}
                    </span>
                  </button>
                ) : isCodOrder ? (
                  <a
                    href={telegramConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-4 px-5 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2.5 shadow-lg cursor-pointer transition-transform hover:scale-[1.01]"
                    data-testid="confirm-payment-tg-btn"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>
                      {locale === 'ID'
                        ? `KONFIRMASI VIA TELEGRAM (@${cleanTelegram})`
                        : `${t.tgReadyCod} (@${cleanTelegram})`}
                    </span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>
                ) : !hasProof ? (
                  <button
                    type="button"
                    disabled
                    className="py-4 px-5 rounded-xl bg-zinc-900/90 text-zinc-400 border border-amber-600/40 font-brand text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2.5 cursor-not-allowed opacity-85"
                    data-testid="confirm-payment-tg-btn"
                  >
                    <Lock className="w-4 h-4 shrink-0 text-amber-400" />
                    <span>{t.tgNeedProof}</span>
                  </button>
                ) : (
                  <a
                    href={telegramConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-4 px-5 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2.5 shadow-lg cursor-pointer transition-transform hover:scale-[1.01]"
                    data-testid="confirm-payment-tg-btn"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>
                      {t.tgReadyRegular} (@{cleanTelegram})
                    </span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>
                )}
              </div>

              {/* TOMBOL UNDUH DOKUMEN INVOICE RESMI (PDF) — BAGIAN BAWAH (DIKUNCI HINGGA PEMBAYARAN SELESAI) */}
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  disabled={!isPdfDownloadUnlocked}
                  onClick={handleOpenAndDownloadOfficialPdf}
                  data-testid="download-official-pdf-bottom-btn"
                  className={
                    isPdfDownloadUnlocked
                      ? 'w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#1A160B] via-[#28200F] to-[#1A160B] hover:from-[#D4AF37] hover:to-[#F5E6B8] border border-[#D4AF37]/80 text-[#F5E6B8] hover:text-zinc-950 font-brand text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2.5 shadow-[0_0_22px_rgba(212,175,55,0.22)] transition-all cursor-pointer'
                      : 'w-full py-3.5 px-5 rounded-xl bg-zinc-900/90 border border-zinc-700 text-zinc-400 font-brand text-xs font-bold uppercase tracking-[0.12em] flex items-center justify-center gap-2.5 cursor-not-allowed opacity-80'
                  }
                >
                  <span>
                    {locale === 'ID'
                      ? isPdfDownloadUnlocked
                        ? '📥 UNDUH DOKUMEN INVOICE RESMI (PDF)'
                        : '🔒 UNDUH DOKUMEN INVOICE RESMI PDF (TERBUKA SETELAH PEMBAYARAN)'
                      : isPdfDownloadUnlocked
                      ? t.downloadPdfBtnUnlocked
                      : t.downloadPdfBtnLocked}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Proof Lightbox Modal */}
      {isProofModalOpen && paymentProofUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setIsProofModalOpen(false)}
          data-testid="proof-lightbox-modal"
        >
          <div
            className="relative max-w-2xl w-full bg-[#121118] border border-[#D4AF37]/50 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-4 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-3">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#E5C87E]" />
                <h4 className="font-brand text-xs font-bold uppercase tracking-wider text-white">
                  {t.lightboxTitlePrefix} #{baseInvoice.invoiceId}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsProofModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-auto flex items-center justify-center rounded-xl bg-[#09080E] p-2 border border-zinc-800">
              <img
                src={paymentProofUrl}
                alt={`Payment Proof ${baseInvoice.invoiceId}`}
                className="max-h-[65vh] w-auto max-w-full object-contain rounded-lg shadow-lg"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-400 pt-1">
              <span>
                {paymentProofUploadedAt
                  ? `${t.proofUploadedAtPrefix} ${paymentProofUploadedAt}`
                  : ''}
              </span>
              <button
                type="button"
                onClick={() => setIsProofModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#1C1A27] hover:bg-[#252233] border border-[#D4AF37]/40 text-[#F5E6B8] font-brand text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                {t.lightboxCloseBtn}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Official A4 Boutique PDF Invoice Preview & Download Modal */}
      <OfficialPdfInvoiceModal
        data={pdfPreviewData}
        isGenerating={isGeneratingPdf}
        downloadSuccessMessage={pdfStatusMsg}
        onClose={() => setPdfPreviewData(null)}
      />
    </section>
  );
};
