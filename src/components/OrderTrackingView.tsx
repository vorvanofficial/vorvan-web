import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  PackageCheck,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  Video,
  X,
} from 'lucide-react';
import {
  CustomAdminOrder,
  TrackingRecord,
  VorvanSiteSettings,
} from '../types/fragrance';
import {
  buildBinderbyteTrackUrl,
  loadVorvanSettings,
  lookupTrackingOrder,
  resolveCourierMetadata,
} from '../utils/businessRules';
import { getTranslation, SupportedLocale } from '../i18n/translations';

interface BinderbyteHistoryItem {
  date: string;
  desc: string;
  location?: string;
}

interface BinderbyteLiveResponse {
  status: number;
  message: string;
  data?: {
    summary?: {
      awb?: string;
      courier?: string;
      service?: string;
      status?: string;
      date?: string;
      desc?: string;
    };
    detail?: {
      origin?: string;
      destination?: string;
      shipper?: string;
      receiver?: string;
    };
    history?: BinderbyteHistoryItem[];
  };
}

interface OrderTrackingViewProps {
  initialQuery?: string;
  smartOrder?: CustomAdminOrder | null;
  customOrders?: CustomAdminOrder[];
  settings?: VorvanSiteSettings;
  locale?: SupportedLocale;
  onBackToCatalog: () => void;
  onOpenInvoice: (invoiceId: string) => void;
  onRefreshFromCloud?: () =>
    | Promise<CustomAdminOrder[] | void>
    | CustomAdminOrder[]
    | void;
}

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  initialQuery = '',
  smartOrder,
  customOrders,
  settings,
  locale = 'ID',
  onBackToCatalog,
  onOpenInvoice,
  onRefreshFromCloud,
}) => {
  const t = getTranslation(locale).tracking;
  const [searchInput, setSearchInput] = useState<string>(
    initialQuery || smartOrder?.awbNumber || smartOrder?.invoiceId || ''
  );
  const [submittedQuery, setSubmittedQuery] = useState<string>(
    initialQuery?.trim() ||
      (smartOrder ? smartOrder.awbNumber || smartOrder.invoiceId : '')
  );
  const [lastAttemptedQuery, setLastAttemptedQuery] = useState<string>('');
  const [notFoundError, setNotFoundError] = useState<string | null>(null);
  const [, setAutoTick] = useState<number>(0);
  const [copiedAwb, setCopiedAwb] = useState<boolean>(false);

  // Live Binderbyte Courier API State
  const [liveCourierData, setLiveCourierData] =
    useState<BinderbyteLiveResponse['data'] | null>(null);
  const [liveLoading, setLiveLoading] = useState<boolean>(false);

  const effectiveSettings = settings || loadVorvanSettings();
  const activeBinderbyteKey = (effectiveSettings.binderbyteApiKey || '').trim();

  // Pull latest Resi & Order Status from Cloud when opening CEK RESI and every 5 seconds
  useEffect(() => {
    void onRefreshFromCloud?.();
    const cloudTimer = window.setInterval(() => {
      void onRefreshFromCloud?.();
    }, 5000);
    return () => window.clearInterval(cloudTimer);
  }, [onRefreshFromCloud]);

  // Periodic tick so tracking view stays reactive to localStorage & cloud updates
  useEffect(() => {
    const timer = window.setInterval(() => {
      setAutoTick((t) => t + 1);
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const prevTrackingRouteKeyRef = useRef<string>(
    `${(initialQuery || '').trim().toUpperCase()}::${(
      smartOrder?.invoiceId || ''
    )
      .trim()
      .toUpperCase()}`
  );

  // Sync only when URL route query or smartOrder invoiceId changes (never wipe active searchInput while typing or during 5s Cloud polling)
  useEffect(() => {
    const cleanInitial = (initialQuery || '').trim();
    const nextRouteKey = `${cleanInitial.toUpperCase()}::${(
      smartOrder?.invoiceId || ''
    )
      .trim()
      .toUpperCase()}`;
    const routeKeyChanged = nextRouteKey !== prevTrackingRouteKeyRef.current;
    prevTrackingRouteKeyRef.current = nextRouteKey;

    if (cleanInitial) {
      if (routeKeyChanged) {
        setSearchInput(cleanInitial);
      }
      const found = lookupTrackingOrder(
        cleanInitial,
        customOrders,
        smartOrder,
        locale
      );
      if (found) {
        setSubmittedQuery((prev) =>
          prev === cleanInitial ? prev : cleanInitial
        );
        setNotFoundError((prev) => (prev === null ? prev : null));
      } else {
        setSubmittedQuery((prev) => (prev === '' ? prev : ''));
        setNotFoundError(
          `${t.notFoundPrefix}${cleanInitial.toUpperCase()}${t.notFoundSuffix}`
        );
      }
    } else if (smartOrder) {
      const code = (
        smartOrder.resi ||
        smartOrder.awbNumber ||
        smartOrder.invoiceId ||
        ''
      ).trim();
      if (routeKeyChanged) {
        setSearchInput(code);
        setSubmittedQuery(code);
      } else {
        setSubmittedQuery((prev) => prev || code);
      }
      setNotFoundError((prev) => (prev === null ? prev : null));
    } else if (routeKeyChanged) {
      setSubmittedQuery('');
      setNotFoundError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery, smartOrder]);

  // If a previously submitted/URL order arrives from background Cloud fetch while showing notFoundError, automatically resolve it
  useEffect(() => {
    if (!notFoundError) return;
    const candidate = (lastAttemptedQuery || initialQuery || '')
      .trim()
      .toUpperCase();
    if (!candidate) return;
    const found = lookupTrackingOrder(
      candidate,
      customOrders,
      smartOrder,
      locale
    );
    if (found) {
      setSubmittedQuery(candidate);
      setNotFoundError(null);
    }
  }, [customOrders, smartOrder, initialQuery, lastAttemptedQuery, notFoundError, locale]);

  const activeRecord: TrackingRecord | null =
    (submittedQuery || smartOrder) && !notFoundError
      ? lookupTrackingOrder(submittedQuery, customOrders, smartOrder, locale)
      : null;

  const courierMeta = activeRecord
    ? resolveCourierMetadata(activeRecord.courierService, activeRecord.awbNumber)
    : null;

  const resolvedCondition = activeRecord
    ? activeRecord.orderCondition ||
      (activeRecord.isDelivered ||
      activeRecord.milestones[3]?.completed
        ? 'D_DELIVERED'
        : activeRecord.isCodFaceToFace || !activeRecord.isAwbPending
        ? 'C_IN_TRANSIT'
        : activeRecord.isPaid
        ? 'B_PAID_PACKING'
        : 'A_UNPAID')
    : null;

  const dynamicCourierName = activeRecord
    ? courierMeta?.displayName || activeRecord.courierService
    : 'JNE';

  const topBadgeText = !activeRecord
    ? ''
    : resolvedCondition === 'A_UNPAID'
    ? activeRecord.isCodFaceToFace
      ? locale === 'ID'
        ? 'STATUS: MENUNGGU KONFIRMASI JADWAL COD'
        : t.topBadgeA_Cod
      : locale === 'ID'
      ? 'STATUS: MENUNGGU PEMBAYARAN'
      : t.topBadgeA_Exp
    : resolvedCondition === 'B_PAID_PACKING'
    ? locale === 'ID'
      ? 'STATUS: PEMBAYARAN DITERIMA · SEDANG DIKEMAS'
      : t.topBadgeB
    : resolvedCondition === 'D_DELIVERED'
    ? activeRecord.isCodFaceToFace
      ? t.topBadgeD_Cod
      : `${t.topBadgeD_ExpPrefix} (${dynamicCourierName}): ${activeRecord.awbNumber} · DELIVERED`
    : activeRecord.isCodFaceToFace
    ? t.topBadgeC_Cod
    : `${t.topBadgeC_ExpPrefix} (${dynamicCourierName}): ${activeRecord.awbNumber}`;

  const mainStatusBoxTitle = !activeRecord
    ? ''
    : resolvedCondition === 'A_UNPAID'
    ? activeRecord.isCodFaceToFace
      ? t.mainBoxA_CodTitle
      : locale === 'ID'
      ? '⏳ Silakan Selesaikan Pembayaran & Unggah Bukti Transfer pada Halaman Invoice'
      : t.mainBoxA_ExpTitle
    : resolvedCondition === 'B_PAID_PACKING'
    ? t.mainBoxB_Title
    : resolvedCondition === 'D_DELIVERED'
    ? locale === 'ID'
      ? '✅ PAKET TELAH DITERIMA OLEH PEMBELI — SELESAI'
      : t.mainBoxD_Title
    : activeRecord.isCodFaceToFace
    ? `${t.mainBoxC_CodPrefix} ${activeRecord.destination}`
    : `${t.mainBoxC_ExpPrefix} ${activeRecord.destination} (${t.awbLabelPrefix} ${activeRecord.awbNumber})`;

  // Automatic Live API Fetch to Binderbyte ONLY when API Key + Expedition Courier + Valid AWB are available
  useEffect(() => {
    let cancelled = false;
    if (
      !activeRecord ||
      activeRecord.isCodFaceToFace ||
      activeRecord.isAwbPending ||
      !courierMeta ||
      !courierMeta.binderbyteCode ||
      !activeBinderbyteKey
    ) {
      setLiveCourierData(null);
      setLiveLoading(false);
      return;
    }

    const endpoint = buildBinderbyteTrackUrl(
      activeBinderbyteKey,
      courierMeta.binderbyteCode,
      activeRecord.awbNumber
    );

    setLiveLoading(true);
    fetch(endpoint)
      .then((res) => res.json())
      .then((json: BinderbyteLiveResponse) => {
        if (cancelled) return;
        if (json && json.status === 200 && json.data?.history?.length) {
          setLiveCourierData(json.data);
        } else {
          setLiveCourierData(null);
        }
      })
      .catch(() => {
        if (!cancelled) setLiveCourierData(null);
      })
      .finally(() => {
        if (!cancelled) setLiveLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    activeRecord?.awbNumber,
    activeRecord?.courierService,
    activeRecord?.isCodFaceToFace,
    activeRecord?.isAwbPending,
    activeBinderbyteKey,
    courierMeta?.binderbyteCode,
  ]);

  const handleCopyAwb = (awb: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(awb).catch(() => {});
    }
    setCopiedAwb(true);
    window.setTimeout(() => setCopiedAwb(false), 2600);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim().toUpperCase();
    setLastAttemptedQuery(cleaned);
    if (!cleaned) {
      setNotFoundError(t.emptyInputError);
      return;
    }
    let latestOrders = customOrders;
    try {
      const refreshed = await onRefreshFromCloud?.();
      if (Array.isArray(refreshed) && refreshed.length > 0) {
        latestOrders = refreshed;
      }
    } catch {
      // Fallback to existing orders
    }
    const found = lookupTrackingOrder(cleaned, latestOrders, smartOrder, locale);
    if (!found) {
      setSubmittedQuery('');
      setNotFoundError(`${t.notFoundPrefix}${cleaned}${t.notFoundSuffix}`);
      return;
    }
    setNotFoundError(null);
    setSubmittedQuery(cleaned);
  };

  return (
    <section
      className="py-12 sm:py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"
      aria-labelledby="order-tracking-heading"
    >
      {/* Top Navigation */}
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
          <span>{t.vaultLogisticsBadge}</span>
        </div>
      </div>

      {/* CLEAN INITIAL SEARCH BOX */}
      <div className="mt-8 bg-gradient-to-b from-[#16151F] via-[#111017] to-[#0C0B10] border border-[#D4AF37]/40 rounded-2xl p-6 sm:p-10 space-y-6 shadow-[0_18px_48px_-15px_rgba(0,0,0,0.85)]">
        <div className="max-w-2xl space-y-2">
          <span className="font-brand text-xs uppercase tracking-[0.24em] text-[#E5C87E] block">
            {t.kicker}
          </span>
          <h1
            id="order-tracking-heading"
            className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-white"
          >
            {t.heading}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            {t.subtext}
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (notFoundError) setNotFoundError(null);
              }}
              placeholder={t.searchPlaceholder}
              className="w-full pl-11 pr-10 py-3.5 rounded-xl bg-[#0B0A0E] border border-[#D4AF37]/40 focus:border-[#F5E6B8] text-sm font-mono-tabular uppercase text-white placeholder:text-zinc-600 outline-none"
              aria-label={t.searchPlaceholder}
              data-testid="tracking-search-input"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setNotFoundError(null);
                }}
                aria-label={t.searchPlaceholder}
                data-testid="tracking-clear-input-btn"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="py-3.5 px-7 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-xs font-bold uppercase tracking-[0.18em] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            data-testid="tracking-search-btn"
          >
            {t.searchBtn}
          </button>
        </form>

        {notFoundError && (
          <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-800/70 flex items-center gap-3 text-xs text-rose-300">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{notFoundError}</span>
          </div>
        )}
      </div>

      {/* CLEAN LOCKED PLACEHOLDER vs UNLOCKED TRACKING DETAILS */}
      {!activeRecord ? (
        <div
          className="mt-8 p-10 sm:p-14 rounded-2xl bg-[#0E0D14]/90 border border-[#D4AF37]/25 text-center space-y-4"
          data-testid="tracking-locked-placeholder"
        >
          <div className="w-14 h-14 rounded-full bg-[#171521] border border-[#D4AF37]/40 flex items-center justify-center mx-auto">
            <Truck className="w-6 h-6 text-[#E5C87E]" />
          </div>
          <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-white">
            {t.lockedTitle}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed">
            {t.lockedDescBefore}{' '}
            <strong className="text-[#F5E6B8]">{t.lockedDescBtn}</strong>.
          </p>
        </div>
      ) : (
        <div
          className="mt-8 bg-[#111115] border border-[#D4AF37]/40 rounded-2xl overflow-hidden shadow-2xl animate-fade-up"
          data-testid="tracking-result-card"
        >
          {/* Header Summary */}
          <div className="p-6 sm:p-8 bg-gradient-to-b from-[#171621] to-[#111016] border-b border-[#D4AF37]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span
                  className={`font-mono-tabular font-bold px-3 py-1 rounded-lg border ${
                    resolvedCondition === 'A_UNPAID'
                      ? 'bg-rose-950/70 border-amber-500/60 text-amber-200'
                      : resolvedCondition === 'B_PAID_PACKING'
                      ? 'bg-[#1D180C] border-[#D4AF37]/75 text-[#F5E6B8]'
                      : resolvedCondition === 'D_DELIVERED'
                      ? 'bg-emerald-950/80 border-emerald-500/70 text-emerald-300'
                      : 'bg-[#0B0A0E] border-[#D4AF37]/45 text-[#F5E6B8]'
                  }`}
                  data-testid="tracking-top-badge"
                >
                  {topBadgeText}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenInvoice(activeRecord.invoiceId)}
                  className="font-mono-tabular text-[#E5C87E] hover:text-white underline cursor-pointer"
                >
                  Invoice: {activeRecord.invoiceId}
                </button>
              </div>
              <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-white">
                {activeRecord.fragranceSummary}
              </h2>
              <p className="text-xs text-zinc-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#E5C87E] shrink-0" />
                <span>
                  {t.buyerLabel}{' '}
                  <strong className="text-white">
                    {activeRecord.recipientName}
                  </strong>{' '}
                  — {t.destinationLabel}{' '}
                  <strong className="text-[#F5E6B8]">
                    {activeRecord.destination}
                  </strong>
                </span>
              </p>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-1.5">
              <span
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold tracking-[0.06em] ${
                  resolvedCondition === 'A_UNPAID'
                    ? 'bg-rose-950/75 border border-amber-500/65 text-amber-300'
                    : resolvedCondition === 'B_PAID_PACKING'
                    ? 'bg-[#211B0D] border border-[#D4AF37]/75 text-[#F5E6B8]'
                    : resolvedCondition === 'D_DELIVERED'
                    ? 'bg-emerald-950/80 border border-emerald-500/75 text-emerald-300 uppercase tracking-[0.12em]'
                    : 'bg-emerald-950/60 border border-[#D4AF37]/70 text-[#F5E6B8]'
                }`}
                data-testid="tracking-status-badge"
              >
                <Truck className="w-4 h-4 shrink-0" />
                <span>
                  {!activeRecord.isCodFaceToFace &&
                  !activeRecord.isAwbPending &&
                  liveCourierData?.summary?.status
                    ? `LIVE SERVER ${dynamicCourierName.toUpperCase()} — ${liveCourierData.summary.status}`
                    : mainStatusBoxTitle}
                </span>
              </span>
            </div>
          </div>

          {/* Real Order Information Cards */}
          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#0E0D14] border-b border-zinc-800 text-xs">
            <div className="p-4 rounded-xl bg-[#14131B] border border-[#D4AF37]/30 space-y-1">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D8BE82] block">
                {t.cardRecipientTitle}
              </span>
              <p className="text-white font-semibold text-sm">
                {activeRecord.recipientName}
              </p>
              <p className="text-zinc-300">{activeRecord.destination}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#14131B] border border-[#D4AF37]/30 space-y-1">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D8BE82] block">
                {t.cardMethodTitle}
              </span>
              <p className="text-[#F5E6B8] font-semibold text-sm">
                {activeRecord.isCodFaceToFace
                  ? t.codMethodValue
                  : dynamicCourierName}
              </p>
              <p className="font-mono-tabular text-zinc-200">
                {activeRecord.isCodFaceToFace ? (
                  <strong className="text-[#E5C87E]">
                    {t.codAreaPrefix} {activeRecord.destination}
                  </strong>
                ) : resolvedCondition === 'A_UNPAID' ? (
                  <strong className="text-amber-300">
                    {t.unpaidWaitingLabel}
                  </strong>
                ) : resolvedCondition === 'B_PAID_PACKING' ? (
                  <strong className="text-[#F5E6B8]">
                    {t.paidPackingLabel}
                  </strong>
                ) : (
                  <>
                    {t.awbLabelPrefix} <strong>{activeRecord.awbNumber}</strong>
                  </>
                )}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#14131B] border border-[#D4AF37]/30 space-y-1">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D8BE82] block">
                {t.cardItemTitle}
              </span>
              <p className="text-white font-semibold text-sm">
                {activeRecord.fragranceSummary}
              </p>
              <p className="font-mono-tabular text-[#E5C87E]">
                {t.vaultSealPrefix} {activeRecord.vaultSealCode}
              </p>
            </div>
          </div>

          {/* 4 DYNAMIC CONDITION STATUS BOXES (A, B, C, D) */}
          <div className="px-6 sm:px-8 pt-6 sm:pt-8">
            {resolvedCondition === 'A_UNPAID' && (
              <div
                className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-rose-950/60 via-amber-950/50 to-rose-950/60 border border-amber-500/65 space-y-3 shadow-lg"
                data-testid="tracking-main-status-box"
              >
                <div className="text-xs sm:text-sm font-bold text-amber-200">
                  {activeRecord.isCodFaceToFace
                    ? t.mainBoxA_CodTitle
                    : locale === 'ID'
                    ? '⏳ Silakan Selesaikan Pembayaran & Unggah Bukti Transfer pada Halaman Invoice'
                    : t.mainBoxA_ExpTitle}
                </div>
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                  {activeRecord.isCodFaceToFace ? (
                    <>
                      {t.mainBoxA_CodDescPrefix}{' '}
                      <strong className="text-[#F5E6B8]">
                        {activeRecord.destination}
                      </strong>{' '}
                      {t.mainBoxA_CodDescMid}
                    </>
                  ) : (
                    <>
                      {t.mainBoxA_ExpDescPrefix}{' '}
                      <strong className="text-[#F5E6B8]">{dynamicCourierName}</strong>
                      {t.mainBoxA_ExpDescSuffix}
                    </>
                  )}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenInvoice(activeRecord.invoiceId)}
                    className="px-4 py-2.5 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-[11px] font-bold uppercase tracking-[0.14em] inline-flex items-center gap-2 cursor-pointer shadow-md"
                    data-testid="tracking-open-invoice-btn"
                  >
                    <span>
                      {activeRecord.isCodFaceToFace
                        ? t.openInvoiceCodBtn
                        : locale === 'ID'
                        ? '[ BUKA HALAMAN INVOICE UNTUK PEMBAYARAN -> ]'
                        : t.openInvoicePayBtn}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {resolvedCondition === 'B_PAID_PACKING' && (
              <div
                className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#1F190B] via-[#29200E] to-[#1F190B] border border-[#D4AF37]/75 space-y-2 shadow-lg"
                data-testid="tracking-main-status-box"
              >
                <div className="text-xs sm:text-sm font-bold text-[#F5E6B8]">
                  {locale === 'ID' ? (
                    <>
                      📦 Pembayaran Terverifikasi — Pesanan Sedang Dikemas di Vault &amp; Menunggu Nomor Resi Ekspedisi
                    </>
                  ) : (
                    t.mainBoxB_Title
                  )}
                </div>
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                  {t.mainBoxB_Desc1}{' '}
                  <strong className="text-[#F5E6B8]">{dynamicCourierName}</strong>
                  {t.mainBoxB_Desc2}{' '}
                  <strong className="text-white">{activeRecord.destination}</strong>
                  {t.mainBoxB_Desc3}
                </p>
              </div>
            )}

            {resolvedCondition === 'C_IN_TRANSIT' && (
              <div
                className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#141D15] via-[#1B2214] to-[#1A160B] border border-[#D4AF37]/75 space-y-2 shadow-lg"
                data-testid="tracking-main-status-box"
              >
                <div className="text-xs sm:text-sm font-bold text-[#F5E6B8]">
                  {activeRecord.isCodFaceToFace
                    ? locale === 'ID'
                      ? `🚚 Dalam Pengantaran Kurir VIP COD menuju ${activeRecord.destination}`
                      : `${t.mainBoxC_CodPrefix} ${activeRecord.destination}`
                    : `${t.mainBoxC_ExpPrefix} ${activeRecord.destination} (${t.awbLabelPrefix} ${activeRecord.awbNumber})`}
                </div>
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                  {activeRecord.isCodFaceToFace ? (
                    <>
                      {t.mainBoxC_CodDesc1}{' '}
                      <strong className="text-[#F5E6B8]">
                        {activeRecord.recipientName}
                      </strong>{' '}
                      {t.mainBoxD_DescIn}{' '}
                      <strong className="text-white">{activeRecord.destination}</strong>.{' '}
                      {t.mainBoxC_CodDesc2}
                    </>
                  ) : (
                    <>
                      {t.mainBoxC_ExpDesc1}{' '}
                      <strong className="text-[#F5E6B8]">{dynamicCourierName}</strong>{' '}
                      {t.mainBoxC_ExpDesc2}{' '}
                      <strong className="font-mono-tabular text-emerald-300">
                        {activeRecord.awbNumber}
                      </strong>{' '}
                      {t.mainBoxC_ExpDesc3}{' '}
                      <strong className="text-white">{activeRecord.destination}</strong>.
                    </>
                  )}
                </p>
              </div>
            )}

            {resolvedCondition === 'D_DELIVERED' && (
              <div
                className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#0F2419] to-emerald-950/80 border-2 border-emerald-500/80 space-y-2 shadow-[0_0_28px_rgba(16,185,129,0.22)]"
                data-testid="tracking-main-status-box"
              >
                <div className="text-xs sm:text-sm font-bold text-emerald-300 uppercase tracking-wider">
                  {locale === 'ID'
                    ? '✅ PAKET TELAH DITERIMA OLEH PEMBELI — SELESAI'
                    : t.mainBoxD_Title}
                </div>
                <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed">
                  {t.mainBoxD_DescPrefix}{' '}
                  <strong className="text-[#F5E6B8]">
                    {activeRecord.recipientName}
                  </strong>{' '}
                  {t.mainBoxD_DescIn}{' '}
                  <strong className="text-white">{activeRecord.destination}</strong>{' '}
                  {activeRecord.isCodFaceToFace
                    ? t.mainBoxD_CodSuffix
                    : `${t.mainBoxD_ExpSuffix1} ${dynamicCourierName} (${t.awbLabelPrefix} ${activeRecord.awbNumber}) ${t.mainBoxD_ExpSuffix2}`}
                </p>
              </div>
            )}
          </div>

          {/* LIVE COURIER SATELLITE LINK PANEL (ONLY ACTIVE AFTER AWB IS INPUT FOR EXPEDITION ORDERS) */}
          {!activeRecord.isCodFaceToFace &&
            !activeRecord.isAwbPending &&
            courierMeta && (
              <div className="px-6 sm:px-8 pt-6 sm:pt-8">
                <div
                  className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#14110C] via-[#1C170F] to-[#14110C] border border-[#D4AF37]/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg"
                  data-testid="live-courier-satellite-panel"
                >
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 text-[11px] font-brand uppercase tracking-[0.2em] text-[#E5C87E] font-bold">
                      <Radio className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
                      <span>
                        {t.liveSatellitePrefix} · {courierMeta.displayName}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                      {t.liveSatelliteDesc1}{' '}
                      <strong className="text-[#F5E6B8]">
                        {courierMeta.displayName}
                      </strong>
                      {t.liveSatelliteDesc2}
                      <span className="font-mono-tabular text-[#E5C87E] font-semibold">
                        {activeRecord.awbNumber}
                      </span>
                      {t.liveSatelliteDesc3}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
                    <button
                      type="button"
                      onClick={() => handleCopyAwb(activeRecord.awbNumber)}
                      className="w-full sm:w-auto px-4 py-3 rounded-xl bg-[#0B0A0E] hover:bg-[#171520] border border-[#D4AF37]/45 text-xs font-mono-tabular text-[#F5E6B8] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      data-testid="copy-awb-satellite-btn"
                    >
                      {copiedAwb ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{t.copiedResiBtn}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-[#E5C87E] shrink-0" />
                          <span>{t.copyResiBtn}</span>
                        </>
                      )}
                    </button>

                    <a
                      href={
                        activeRecord.courierOfficialUrl ||
                        courierMeta.officialTrackUrl
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleCopyAwb(activeRecord.awbNumber)}
                      className="w-full sm:w-auto px-4 py-3.5 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.13em] leading-snug text-center flex items-center justify-center gap-2 cursor-pointer whitespace-normal break-words"
                      data-testid="open-courier-satellite-link"
                    >
                      <span className="leading-snug">
                        {courierMeta.portalLabel}
                      </span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>
            )}

          {/* LIVE BINDERBYTE API REAL-TIME MANIFEST TABLE (IF API KEY IS CONFIGURED & DATA RETURNED) */}
          {liveLoading && (
            <div className="px-6 sm:px-8 pt-6">
              <div className="p-4 rounded-xl bg-[#14131B] border border-[#D4AF37]/30 flex items-center gap-3 text-xs text-[#E5C87E]">
                <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                <span>
                  {t.liveFetchingPrefix}{' '}
                  {courierMeta?.displayName || activeRecord.courierService}...
                </span>
              </div>
            </div>
          )}

          {liveCourierData &&
            liveCourierData.history &&
            liveCourierData.history.length > 0 && (
              <div
                className="px-6 sm:px-8 pt-6 sm:pt-8 space-y-3"
                data-testid="live-binderbyte-history-table"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-xs uppercase tracking-[0.22em] text-emerald-400 font-semibold flex items-center gap-2">
                    <Radio className="w-4 h-4" />
                    <span>
                      {t.liveHistoryTitlePrefix} {courierMeta?.displayName}
                    </span>
                  </h3>
                  {liveCourierData.summary?.service && (
                    <span className="text-xs font-mono-tabular text-[#E5C87E]">
                      {t.liveServicePrefix} {liveCourierData.summary.service}
                    </span>
                  )}
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#D4AF37]/35 bg-[#0B0A0E]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-[#E5C87E] uppercase">
                        <th className="py-3 px-4">{t.tableDateHeader}</th>
                        <th className="py-3 px-4">{t.tableLocationHeader}</th>
                        <th className="py-3 px-4">{t.tableStatusHeader}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/80">
                      {liveCourierData.history.map((item, idx) => (
                        <tr key={idx} className="hover:bg-[#14131B]/60">
                          <td className="py-3 px-4 font-mono-tabular text-[#F5E6B8] whitespace-nowrap">
                            {item.date}
                          </td>
                          <td className="py-3 px-4 text-zinc-300">
                            {item.location || courierMeta?.displayName || '-'}
                          </td>
                          <td className="py-3 px-4 text-white font-medium">
                            {item.desc}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          {/* MANDATORY UNBOXING VIDEO WARNING BOX (EXPEDITION) OR COD INSPECTION PROTOCOL BOX */}
          <div className="px-6 sm:px-8 pt-6 sm:pt-8">
            {activeRecord.isCodFaceToFace ? (
              <div
                className="p-5 rounded-2xl bg-gradient-to-r from-[#161D15] via-[#1C180D] to-[#161D15] border-2 border-[#D4AF37] flex items-start gap-3.5 shadow-lg"
                data-testid="cod-inspection-protocol-box"
              >
                <ShieldCheck className="w-6 h-6 text-[#F5E6B8] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-brand text-xs uppercase tracking-[0.2em] text-[#F5E6B8] font-bold">
                    {t.codProtocolHeading}
                  </p>
                  <p className="text-xs sm:text-sm text-amber-100 font-medium leading-relaxed">
                    {locale === 'ID'
                      ? '🤝 PROTOKOL INSPEKSI SERAH TERIMA COD: Silakan periksa keutuhan segel kemasan dan fungsi semprotan (sprayer) secara langsung bersama Kurir VIP VORVAN saat serah terima di tempat.'
                      : activeRecord.boxInspectionNote}
                  </p>
                </div>
              </div>
            ) : (
              <div
                className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/50 via-[#1D160B] to-amber-950/40 border-2 border-[#D4AF37] flex items-start gap-3.5 shadow-lg"
                data-testid="unboxing-warning-box"
              >
                <Video className="w-6 h-6 text-[#F5E6B8] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-brand text-xs uppercase tracking-[0.2em] text-[#F5E6B8] font-bold">
                    {t.unboxingWarningHeading}
                  </p>
                  <p className="text-xs sm:text-sm text-amber-100 font-medium leading-relaxed">
                    {activeRecord.boxInspectionNote}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 4 SMART AUTO-TRACKING SHIPPING STAGES */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-xs uppercase tracking-[0.22em] text-[#E5C87E] font-semibold">
                {t.stagesSectionTitle}
              </h3>
              <span className="text-[11px] font-mono-tabular text-emerald-400">
                {t.realtimeSyncBadge}
              </span>
            </div>

            <div className="relative pl-6 border-l-2 border-[#D4AF37]/40 space-y-7">
              {activeRecord.milestones.map((m, idx) => {
                const isStage4Completed = idx === 3 && m.completed;
                return (
                  <div
                    key={idx}
                    className={`relative ${
                      isStage4Completed
                        ? 'p-4 rounded-xl bg-gradient-to-r from-[#1E190C] via-[#27200F] to-[#17130A] border border-[#D4AF37]/80 shadow-[0_0_24px_rgba(212,175,55,0.22)]'
                        : ''
                    }`}
                    data-testid={`tracking-milestone-${idx + 1}`}
                  >
                    <span
                      className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        isStage4Completed || m.current
                          ? 'bg-[#F5E6B8] border-[#D4AF37] ring-4 ring-[#D4AF37]/30'
                          : m.completed
                          ? 'bg-[#D4AF37] border-[#F5E6B8]'
                          : 'bg-zinc-900 border-zinc-600'
                      }`}
                    />

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4
                        className={`text-sm sm:text-base font-semibold ${
                          isStage4Completed
                            ? 'text-[#F5E6B8] font-bold'
                            : m.completed
                            ? 'text-white'
                            : 'text-zinc-500'
                        }`}
                      >
                        {m.title}
                      </h4>
                      <span className="font-mono-tabular text-xs text-[#E5C87E]">
                        {m.timestamp}
                      </span>
                    </div>

                    <p className="text-xs text-[#D8BE82] mt-0.5">{m.location}</p>
                    <p
                      className={`text-xs mt-1.5 leading-relaxed ${
                        isStage4Completed
                          ? 'text-[#F5E6B8] font-medium'
                          : 'text-zinc-300'
                      }`}
                    >
                      {m.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5 text-[#E5C87E]">
                <PackageCheck className="w-4 h-4" />
                <span>{t.verifiedLogisticsFooter}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.archiveFooterBadge}</span>
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
