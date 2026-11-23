import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Crown,
  FileCheck2,
  Gem,
  Globe,
  Handshake,
  Instagram,
  Mail,
  MessageCircle,
  PackageSearch,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  CURATED_FRAGRANCE_HOUSES,
  FRAGRANCE_CATALOG,
  INITIAL_CONCIERGE_EMAIL_LEADS,
} from './data/catalog';
import {
  ConciergeEmailLead,
  CustomAdminOrder,
  FragranceItem,
  ShippingMethodType,
  VorvanSiteSettings,
} from './types/fragrance';
import {
  applyPaymentProofToOrders,
  buildTelegramInquiryUrl,
  buildWhatsAppInquiryUrl,
  decodeSmartOrderParam,
  encodeSmartOrderParam,
  isCodShippingMethod,
  loadCustomAdminOrders,
  loadDeletedInvoiceIds,
  loadVorvanSettings,
  markInvoiceIdDeleted,
  markLeadEmailDeleted,
  mergeStoredWithSmartOrder,
  normalizeInvoiceIdKey,
  parseAutoOpenInvoiceUrl,
  reindexVisitorLeads,
  removeCodAgreedRecord,
  removePaymentProofRecord,
  saveCodAgreedRecord,
  saveCustomAdminOrders,
  saveVorvanSettings,
  syncOrderDynamicResiFields,
  unmarkLeadEmailDeleted,
} from './utils/businessRules';
import {
  mergeCustomAdminOrders,
  mergeVisitorLeads,
  pullCloudVaultState,
  pushCloudVaultPacket,
  saveSharedCloudLeadsAndOrders,
  sendAdminOrderBackupToGmail,
  sendVisitorLeadToGmail,
} from './utils/cloudSync';
import { VorvanCrestImage } from './components/VorvanLogo';
import { WelcomeSplashScreen } from './components/WelcomeSplashScreen';
import { FragranceCard } from './components/FragranceCard';
import { FragranceDossierModal } from './components/FragranceDossierModal';
import { BrandHierarchyExplorer } from './components/BrandHierarchyExplorer';
import { ExtendedArchiveBanner } from './components/ExtendedArchiveBanner';
import {
  AdminEmailRegistryModal,
  EmailGatewayModal,
} from './components/EmailGatewayModal';
import { PrivateInvoiceView } from './components/PrivateInvoiceView';
import { OrderTrackingView } from './components/OrderTrackingView';
import { ReturnPolicyContent } from './components/ReturnPolicySection';
import { B2BWholesaleModal } from './components/PreOrderAndB2BSection';
import {
  LiquidLuxuryBackground,
  LuxuryScrollBubbles,
  ParallaxSectionBg,
  ScrollReveal,
} from './components/ScrollAnimations';
import {
  getTranslation,
  SUPPORTED_LOCALES,
  SupportedLocale,
} from './i18n/translations';
import { useLiveFxRates } from './hooks/useLiveFxRates';
import { formatLiveFxRateDisplay } from './utils/fxRates';

type ActiveRoute =
  | { view: 'showroom' }
  | { view: 'apex' }
  | { view: 'urban' }
  | { view: 'houses' }
  | { view: 'track'; query?: string; smartOrder?: CustomAdminOrder | null }
  | {
      view: 'invoice';
      invoiceId: string;
      smartOrder?: CustomAdminOrder | null;
      isDirectLink?: boolean;
    };

function parseCurrentLocation(): ActiveRoute {
  if (typeof window === 'undefined') return { view: 'showroom' };
  const path = window.location.pathname;
  const search = window.location.search;
  const hash = window.location.hash;
  const params = new URLSearchParams(search);
  const encodedOrder = params.get('v') || params.get('order');
  const decodedSmartOrder = encodedOrder
    ? decodeSmartOrderParam(encodedOrder)
    : null;

  if (path.startsWith('/track')) {
    const pathTrackId = path.startsWith('/track/')
      ? decodeURIComponent(path.replace('/track/', '')).trim()
      : '';
    const code =
      params.get('resi') ||
      pathTrackId ||
      (decodedSmartOrder
        ? decodedSmartOrder.trackingId || decodedSmartOrder.awbNumber
        : '');
    return {
      view: 'track',
      query: code,
      smartOrder: decodedSmartOrder,
    };
  }

  const parsedInvoice = parseAutoOpenInvoiceUrl(path, search, hash);
  if (parsedInvoice.isInvoiceRoute) {
    return {
      view: 'invoice',
      invoiceId: parsedInvoice.invoiceId,
      smartOrder: parsedInvoice.smartOrder,
      isDirectLink: parsedInvoice.isDirectLinkAutoOpen,
    };
  }

  if (path === '/apex' || hash === '#apex' || hash === '#apex-prestige') {
    return { view: 'apex' };
  }
  if (path === '/urban' || hash === '#urban' || hash === '#urban-signatures') {
    return { view: 'urban' };
  }
  if (path === '/houses' || hash === '#houses') {
    return { view: 'houses' };
  }

  return { view: 'showroom' };
}

function shouldShowSplashOnBoot(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (
    params.get('autostart') === '1' ||
    params.get('v') ||
    params.get('inv') ||
    params.get('id') ||
    params.get('order')
  ) {
    return false;
  }
  const parsedInvoice = parseAutoOpenInvoiceUrl(
    window.location.pathname,
    window.location.search,
    window.location.hash
  );
  if (parsedInvoice.isInvoiceRoute) {
    return false;
  }
  if (
    window.location.pathname.startsWith('/pay') ||
    window.location.pathname.startsWith('/track')
  ) {
    return false;
  }
  return true;
}

const STORAGE_EMAIL_KEY = 'vorvan_concierge_client_email';
const STORAGE_LEADS_KEY = 'vorvan_concierge_leads_log';
const STORAGE_LOCALE_KEY = 'vorvan_international_locale';

/**
 * Seamless Infinite Marquee for Curated Fragrance Houses.
 * Duplicates the 19 houses into 2 consecutive flex sets moving from translateX(0%) to translateX(-50%)
 * over 22s linear infinite so the row is immediately visible on load with zero empty gap.
 */
const CuratedHousesTicker: React.FC = React.memo(() => {
  const seamlessHouses = [
    ...CURATED_FRAGRANCE_HOUSES,
    ...CURATED_FRAGRANCE_HOUSES,
  ];

  return (
    <div
      data-testid="curated-houses-marquee"
      className="relative z-10 w-full overflow-hidden py-2 select-none"
    >
      <div
        data-testid="curated-houses-marquee-track"
        className="animate-marquee items-center"
      >
        {seamlessHouses.map((brand, idx) => (
          <div
            key={`${brand.name}-${idx}`}
            className="flex items-center gap-10 sm:gap-14 pr-10 sm:pr-14 shrink-0 group"
          >
            <div className="flex flex-col items-center justify-center text-center opacity-90 hover:opacity-100 transition-opacity">
              <span className="font-brand text-base sm:text-xl tracking-[0.26em] text-[#F5E6B8] whitespace-nowrap">
                {brand.name}
              </span>
              <span className="font-latin-italic text-xs tracking-widest text-[#D8BE82] mt-1 whitespace-nowrap">
                {brand.origin} · {brand.est}
              </span>
            </div>
            <span
              className="w-1.5 h-1.5 rotate-45 bg-[#D4AF37]/70 inline-block shrink-0"
              aria-hidden="true"
            />
          </div>
        ))}
      </div>
    </div>
  );
});

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>(() => parseCurrentLocation());
  const [activeBuyerSession, setActiveBuyerSession] = useState<{
    invoiceId: string;
    trackingQuery: string;
    smartOrder: CustomAdminOrder | null;
  } | null>(() => {
    const initial = parseCurrentLocation();
    if (
      initial.view === 'invoice' &&
      (initial.invoiceId.trim() || initial.smartOrder)
    ) {
      const invId = (
        initial.invoiceId ||
        initial.smartOrder?.invoiceId ||
        ''
      )
        .trim()
        .toUpperCase();
      const trk = (
        initial.smartOrder?.awbNumber ||
        initial.smartOrder?.trackingId ||
        invId
      ).trim();
      return {
        invoiceId: invId,
        trackingQuery: trk,
        smartOrder: initial.smartOrder || null,
      };
    }
    if (
      initial.view === 'track' &&
      ((initial.query || '').trim() || initial.smartOrder)
    ) {
      const trk = (
        initial.query ||
        initial.smartOrder?.awbNumber ||
        initial.smartOrder?.trackingId ||
        initial.smartOrder?.invoiceId ||
        ''
      ).trim();
      const invId = (initial.smartOrder?.invoiceId || trk)
        .trim()
        .toUpperCase();
      return {
        invoiceId: invId,
        trackingQuery: trk,
        smartOrder: initial.smartOrder || null,
      };
    }
    return null;
  });
  const [showSplash, setShowSplash] = useState<boolean>(() =>
    shouldShowSplashOnBoot()
  );
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  // International Language State
  const [locale, setLocale] = useState<SupportedLocale>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LOCALE_KEY) as SupportedLocale;
      if (saved && SUPPORTED_LOCALES.some((l) => l.code === saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'ID';
  });

  const t = getTranslation(locale);
  const fxRates = useLiveFxRates();
  const [langMenuOpen, setLangMenuOpen] = useState<boolean>(false);
  const [langMenuShiftX, setLangMenuShiftX] = useState<number>(0);
  const langDropdownRef = useRef<HTMLDivElement | null>(null);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (!langMenuOpen) {
      setLangMenuShiftX(0);
      return;
    }
    const menuEl = langMenuRef.current;
    if (!menuEl || typeof window === 'undefined') return;
    menuEl.style.transform = '';
    const rect = menuEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const pad = 12;
    let dx = 0;
    if (rect.right > vw - pad) {
      dx = vw - pad - rect.right;
    } else if (rect.left < pad) {
      dx = pad - rect.left;
    }
    setLangMenuShiftX(Math.round(dx));
  }, [langMenuOpen, locale]);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (
        langDropdownRef.current &&
        target &&
        !langDropdownRef.current.contains(target)
      ) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  // Concierge Passwordless Email Gateway State
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_EMAIL_KEY) || null;
    } catch {
      return null;
    }
  });
  const [emailLeads, setEmailLeads] = useState<ConciergeEmailLead[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LEADS_KEY);
      if (saved) return reindexVisitorLeads(JSON.parse(saved));
    } catch {
      // ignore
    }
    return reindexVisitorLeads(INITIAL_CONCIERGE_EMAIL_LEADS);
  });
  const [emailGatewayOpen, setEmailGatewayOpen] = useState<boolean>(false);
  const [pendingInquiry, setPendingInquiry] = useState<{
    fragrance: FragranceItem;
    volume: string;
  } | null>(null);
  const [emailToastMessage, setEmailToastMessage] = useState<string | null>(
    null
  );
  const [adminLogModalOpen, setAdminLogModalOpen] = useState<boolean>(false);

  // Dynamic Site Settings & Custom Admin Orders
  const [siteSettings, setSiteSettings] = useState<VorvanSiteSettings>(() =>
    loadVorvanSettings()
  );
  const [customOrders, setCustomOrders] = useState<CustomAdminOrder[]>(() =>
    loadCustomAdminOrders()
  );

  // Secret 5x Logo Tap Detector for Admin Console
  const logoTapCountRef = useRef<number>(0);
  const logoTapTimerRef = useRef<number | null>(null);

  const handleLogoSecretTap = (e: React.MouseEvent) => {
    e.preventDefault();
    logoTapCountRef.current += 1;
    if (logoTapTimerRef.current) {
      window.clearTimeout(logoTapTimerRef.current);
    }
    if (logoTapCountRef.current >= 5) {
      logoTapCountRef.current = 0;
      setAdminLogModalOpen(true);
      return;
    }
    logoTapTimerRef.current = window.setTimeout(() => {
      logoTapCountRef.current = 0;
    }, 2200);
    navigateToShowroom();
  };

  // Modals state
  const [selectedDossier, setSelectedDossier] = useState<{
    fragrance: FragranceItem;
    volume: string;
  } | null>(null);
  const [returnPolicyModalOpen, setReturnPolicyModalOpen] =
    useState<boolean>(false);
  const [b2bModalOpen, setB2BModalOpen] = useState<boolean>(false);

  const handleEnterVaultFromSplash = React.useCallback(() => {
    if (typeof window !== 'undefined') {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      if (window.scrollY !== 0) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    }
    setShowSplash(false);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (!showSplash && window.scrollY !== 0) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [showSplash]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    const handlePopState = () => {
      const next = parseCurrentLocation();
      setRoute(next);
      if (
        next.view === 'invoice' &&
        (next.invoiceId.trim() || next.smartOrder)
      ) {
        const invId = (next.invoiceId || next.smartOrder?.invoiceId || '')
          .trim()
          .toUpperCase();
        const trk = (
          next.smartOrder?.awbNumber ||
          next.smartOrder?.trackingId ||
          invId
        ).trim();
        setActiveBuyerSession({
          invoiceId: invId,
          trackingQuery: trk,
          smartOrder: next.smartOrder || null,
        });
      } else if (
        next.view === 'track' &&
        ((next.query || '').trim() || next.smartOrder)
      ) {
        const trk = (
          next.query ||
          next.smartOrder?.awbNumber ||
          next.smartOrder?.trackingId ||
          next.smartOrder?.invoiceId ||
          ''
        ).trim();
        const invId = (next.smartOrder?.invoiceId || trk)
          .trim()
          .toUpperCase();
        setActiveBuyerSession({
          invoiceId: invId,
          trackingQuery: trk,
          smartOrder: next.smartOrder || null,
        });
      }
    };
    let rafId: number | null = null;
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const nextScrolled = window.scrollY > 24;
        setIsScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));
      });
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Cross-device & Incognito Cloud Sync function (pulls leads & orders from shared Cloud Vault)
  // NEVER touches or resets search input states; only updates state if Cloud data genuinely differs.
  const syncFromCloudVault = React.useCallback(async (): Promise<
    CustomAdminOrder[]
  > => {
    const cloudData = await pullCloudVaultState();
    const deletedIds = new Set<string>([
      ...loadDeletedInvoiceIds(),
      ...(cloudData?.deletedInvoiceIds || []),
    ]);

    if (!cloudData) {
      return mergeCustomAdminOrders(loadCustomAdminOrders(), [], deletedIds);
    }

    if (cloudData.leads.length > 0 || cloudData.deletedLeadEmails.size > 0) {
      setEmailLeads((prev) => {
        const merged = reindexVisitorLeads(
          mergeVisitorLeads(prev, cloudData.leads)
        );
        if (JSON.stringify(prev) === JSON.stringify(merged)) {
          return prev;
        }
        try {
          localStorage.setItem(STORAGE_LEADS_KEY, JSON.stringify(merged));
        } catch {
          // ignore
        }
        return merged;
      });
    }

    const syncMerged = mergeCustomAdminOrders(
      loadCustomAdminOrders(),
      cloudData.orders,
      deletedIds
    );

    if (cloudData.orders.length > 0 || deletedIds.size > 0) {
      setCustomOrders((prev) => {
        const latestLocal = mergeCustomAdminOrders(
          prev,
          loadCustomAdminOrders(),
          deletedIds
        );
        const merged = mergeCustomAdminOrders(
          latestLocal,
          cloudData.orders,
          deletedIds
        );
        if (JSON.stringify(prev) === JSON.stringify(merged)) {
          return prev;
        }
        saveCustomAdminOrders(merged);
        return merged;
      });

      setActiveBuyerSession((prevSession) => {
        if (!prevSession) return prevSession;
        const targetKey = normalizeInvoiceIdKey(prevSession.invoiceId);
        const match = syncMerged.find(
          (o) => normalizeInvoiceIdKey(o.invoiceId) === targetKey
        );
        if (!match) return prevSession;
        const nextTrackingQuery = (
          match.resi ||
          match.awbNumber ||
          match.trackingId ||
          match.invoiceId
        ).trim();
        if (
          prevSession.trackingQuery === nextTrackingQuery &&
          prevSession.smartOrder &&
          JSON.stringify(prevSession.smartOrder) === JSON.stringify(match)
        ) {
          return prevSession;
        }
        return {
          invoiceId: match.invoiceId.trim().toUpperCase(),
          trackingQuery: nextTrackingQuery,
          smartOrder: match,
        };
      });

      setRoute((prevRoute) => {
        if (
          (prevRoute.view === 'invoice' || prevRoute.view === 'track') &&
          prevRoute.smartOrder
        ) {
          const targetKey = normalizeInvoiceIdKey(
            prevRoute.smartOrder.invoiceId
          );
          const match = syncMerged.find(
            (o) => normalizeInvoiceIdKey(o.invoiceId) === targetKey
          );
          if (match) {
            if (JSON.stringify(prevRoute.smartOrder) === JSON.stringify(match)) {
              return prevRoute;
            }
            return {
              ...prevRoute,
              smartOrder: match,
            };
          }
        }
        return prevRoute;
      });
    }

    return syncMerged;
  }, []);

  // Sync on boot, when opening Admin Console, or when visiting Invoice/Tracking views
  useEffect(() => {
    if (adminLogModalOpen) {
      setCustomOrders((prev) => {
        const stored = loadCustomAdminOrders();
        const merged = mergeCustomAdminOrders(
          prev,
          stored,
          loadDeletedInvoiceIds()
        );
        if (JSON.stringify(prev) === JSON.stringify(merged)) {
          return prev;
        }
        saveCustomAdminOrders(merged);
        return merged;
      });
    }
    void syncFromCloudVault();
  }, [syncFromCloudVault, adminLogModalOpen, route.view]);

  // Auto-sync Cloud state every 5 seconds when viewing Invoice or Admin Console (CEK RESI polls every 5s in OrderTrackingView)
  useEffect(() => {
    if (!adminLogModalOpen && route.view !== 'invoice') return;
    const cloudPollTimer = window.setInterval(() => {
      void syncFromCloudVault();
    }, 5000);
    return () => window.clearInterval(cloudPollTimer);
  }, [syncFromCloudVault, adminLogModalOpen, route.view]);

  // Cache order locally when opened via `?v=...` Smart URL while NEVER letting an old URL parameter overwrite updated Resi/Courier/Proof/Stage4 in localStorage or Cloud
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (route.view === 'invoice' || route.view === 'track') {
      const smartOrd = route.smartOrder;
      if (
        smartOrd &&
        !loadDeletedInvoiceIds().has(normalizeInvoiceIdKey(smartOrd.invoiceId))
      ) {
        let latestMergedOrder = syncOrderDynamicResiFields(smartOrd);
        setCustomOrders((prev) => {
          const exists = prev.some(
            (o) =>
              o.invoiceId.toUpperCase() === smartOrd.invoiceId.toUpperCase()
          );
          const next = exists
            ? prev.map((o) => {
                if (
                  o.invoiceId.toUpperCase() !== smartOrd.invoiceId.toUpperCase()
                ) {
                  return o;
                }
                const merged = mergeStoredWithSmartOrder(o, smartOrd);
                latestMergedOrder = merged;
                return merged;
              })
            : [latestMergedOrder, ...prev];
          if (JSON.stringify(prev) === JSON.stringify(next)) {
            return prev;
          }
          saveCustomAdminOrders(next);
          return next;
        });

        const token = encodeSmartOrderParam(latestMergedOrder);
        if (route.view === 'invoice') {
          const cleanInvId = (
            route.invoiceId ||
            latestMergedOrder.invoiceId ||
            ''
          ).toUpperCase();
          if (cleanInvId && token) {
            window.history.replaceState(
              null,
              '',
              `/pay/${cleanInvId}?v=${encodeURIComponent(
                token
              )}&inv=${encodeURIComponent(token)}&id=${encodeURIComponent(
                cleanInvId
              )}`
            );
          }
        } else if (route.view === 'track') {
          const cleanTrackId = (
            route.query ||
            latestMergedOrder.awbNumber ||
            latestMergedOrder.trackingId ||
            latestMergedOrder.invoiceId ||
            ''
          ).trim();
          if (cleanTrackId && token) {
            window.history.replaceState(
              null,
              '',
              `/track/${encodeURIComponent(cleanTrackId)}?v=${encodeURIComponent(
                token
              )}`
            );
          }
        }
      }
    }
  }, [route]);

  const handleChangeLocale = (nextLocale: SupportedLocale) => {
    setLocale(nextLocale);
    try {
      localStorage.setItem(STORAGE_LOCALE_KEY, nextLocale);
    } catch {
      // ignore
    }
  };

  const navigateToTab = (tabView: 'showroom' | 'apex' | 'urban' | 'houses') => {
    const nextPath =
      tabView === 'showroom'
        ? '/'
        : tabView === 'apex'
        ? '/#apex'
        : tabView === 'urban'
        ? '/#urban'
        : '/#houses';
    window.history.pushState({}, '', nextPath);
    setRoute({ view: tabView });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const navigateToShowroom = (sectionHash?: string) => {
    if (sectionHash === 'apex-prestige') {
      navigateToTab('apex');
      return;
    }
    if (sectionHash === 'urban-signatures') {
      navigateToTab('urban');
      return;
    }
    window.history.pushState({}, '', sectionHash ? `/#${sectionHash}` : '/');
    setRoute({ view: 'showroom' });
    if (sectionHash) {
      setTimeout(() => {
        const el = document.getElementById(sectionHash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const navigateToInvoice = (
    invoiceId: string = '',
    smartOrder?: CustomAdminOrder | null
  ) => {
    const explicitId = invoiceId.trim().toUpperCase();
    const effectiveId =
      explicitId ||
      (smartOrder ? smartOrder.invoiceId.trim().toUpperCase() : '');
    const effectiveSmart =
      smartOrder !== undefined
        ? smartOrder
        : explicitId &&
          activeBuyerSession &&
          activeBuyerSession.invoiceId.trim().toUpperCase() === explicitId
        ? activeBuyerSession.smartOrder
        : null;

    const storedMatch = effectiveId
      ? customOrders.find((o) => {
          const oInv = (o.invoiceId || '').trim().toUpperCase();
          const oAwb = (o.awbNumber || '').trim().toUpperCase();
          const oTrk = (o.trackingId || '').trim().toUpperCase();
          return (
            oInv === effectiveId ||
            (oAwb.length > 0 && oAwb === effectiveId) ||
            (oTrk.length > 0 && oTrk === effectiveId)
          );
        }) || null
      : null;

    const matchedOrder = storedMatch
      ? mergeStoredWithSmartOrder(storedMatch, effectiveSmart)
      : effectiveSmart
      ? syncOrderDynamicResiFields(effectiveSmart)
      : null;

    if (effectiveId && matchedOrder) {
      setActiveBuyerSession({
        invoiceId: matchedOrder.invoiceId.trim().toUpperCase(),
        trackingQuery: (
          matchedOrder.awbNumber ||
          matchedOrder.trackingId ||
          matchedOrder.invoiceId
        ).trim(),
        smartOrder: matchedOrder,
      });
    }

    const token = matchedOrder ? encodeSmartOrderParam(matchedOrder) : '';
    const nextUrl = effectiveId
      ? `/pay/${effectiveId}${
          token
            ? `?v=${encodeURIComponent(token)}&inv=${encodeURIComponent(
                token
              )}&id=${encodeURIComponent(effectiveId)}`
            : ''
        }`
      : '/pay';
    window.history.pushState({}, '', nextUrl);
    setRoute({
      view: 'invoice',
      invoiceId: effectiveId,
      smartOrder: matchedOrder,
      isDirectLink: Boolean(effectiveId || matchedOrder),
    });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const navigateToTrack = (
    trackingQuery: string = '',
    smartOrder?: CustomAdminOrder | null
  ) => {
    const explicitQuery = trackingQuery.trim().toUpperCase();
    const effectiveQuery =
      explicitQuery ||
      (smartOrder
        ? (
            smartOrder.awbNumber ||
            smartOrder.trackingId ||
            smartOrder.invoiceId
          )
            .trim()
            .toUpperCase()
        : '') ||
      (activeBuyerSession ? activeBuyerSession.trackingQuery.toUpperCase() : '');
    const effectiveSmart =
      smartOrder !== undefined
        ? smartOrder
        : !explicitQuery && activeBuyerSession
        ? activeBuyerSession.smartOrder
        : null;

    const storedMatch = effectiveQuery
      ? customOrders.find((o) => {
          const oAwb = (o.awbNumber || '').trim().toUpperCase();
          const oInv = (o.invoiceId || '').trim().toUpperCase();
          const oTrk = (o.trackingId || '').trim().toUpperCase();
          return (
            (oAwb.length > 0 && oAwb === effectiveQuery) ||
            oInv === effectiveQuery ||
            (oTrk.length > 0 && oTrk === effectiveQuery)
          );
        }) || null
      : null;

    const matchedOrder = storedMatch
      ? mergeStoredWithSmartOrder(storedMatch, effectiveSmart)
      : effectiveSmart
      ? syncOrderDynamicResiFields(effectiveSmart)
      : null;

    const token = matchedOrder ? encodeSmartOrderParam(matchedOrder) : '';
    const nextUrl = effectiveQuery
      ? `/track/${encodeURIComponent(effectiveQuery)}${
          token ? `?v=${encodeURIComponent(token)}` : ''
        }`
      : '/track';
    window.history.pushState({}, '', nextUrl);
    setRoute({
      view: 'track',
      query: effectiveQuery,
      smartOrder: matchedOrder,
    });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const handleTriggerInquiry = (
    fragrance: FragranceItem,
    selectedVolume: string
  ) => {
    if (!registeredEmail) {
      setPendingInquiry({ fragrance, volume: selectedVolume });
      setEmailGatewayOpen(true);
      return;
    }
    const waUrl = buildWhatsAppInquiryUrl(
      fragrance,
      selectedVolume,
      undefined,
      registeredEmail,
      undefined,
      locale,
      fxRates
    );
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleEmailRegistered = (normalizedEmail: string) => {
    unmarkLeadEmailDeleted(normalizedEmail);
    setRegisteredEmail(normalizedEmail);
    try {
      localStorage.setItem(STORAGE_EMAIL_KEY, normalizedEmail);
    } catch {
      // ignore
    }

    const waktuDaftar = new Date().toLocaleString('id-ID');
    const fragranceContext = pendingInquiry
      ? `${pendingInquiry.fragrance.house} — ${pendingInquiry.fragrance.name} (${pendingInquiry.volume})`
      : 'Akses Concierge Katalog';

    const tempLead: ConciergeEmailLead = {
      id: `LEAD-VRV-${String(emailLeads.length + 1).padStart(3, '0')}`,
      email: normalizedEmail,
      registeredAt: `${waktuDaftar} WIB`,
      triggeredByFragrance: fragranceContext,
      syncedToVorvanMail: true,
    };

    const updatedLeads = reindexVisitorLeads(
      mergeVisitorLeads(emailLeads, [tempLead])
    );
    const assignedLead =
      updatedLeads.find(
        (l) => l.email.toLowerCase() === normalizedEmail.toLowerCase()
      ) || tempLead;

    setEmailLeads(updatedLeads);
    try {
      localStorage.setItem(STORAGE_LEADS_KEY, JSON.stringify(updatedLeads));
    } catch {
      // ignore
    }

    // 1. Real HTTP POST to vorvanlifestyle@gmail.com via FormSubmit AJAX (clean domain without query string)
    void sendVisitorLeadToGmail({
      leadId: assignedLead.id,
      visitorEmail: normalizedEmail,
      triggeredByFragrance: fragranceContext,
      waktuDaftar,
      sumberWeb: 'https://vorvanofficial.com',
    });

    // 2. Sync to Fixed Shared Cloud Key-Value Endpoints & Cloud Stream so Admin Tab 3 sees it across devices & Incognito tabs
    void saveSharedCloudLeadsAndOrders(updatedLeads, customOrders);
    void pushCloudVaultPacket({
      kind: 'VORVAN_LEAD',
      lead: assignedLead,
      ts: Date.now(),
    });

    setEmailGatewayOpen(false);
    setEmailToastMessage(t.nav.emailRegisteredSuccess);
  };

  const handleDeleteEmailLead = (emailToDelete: string) => {
    const cleanEmail = emailToDelete.trim().toLowerCase();
    markLeadEmailDeleted(cleanEmail);
    const updatedLeads = reindexVisitorLeads(
      emailLeads.filter((l) => l.email.trim().toLowerCase() !== cleanEmail)
    );
    setEmailLeads(updatedLeads);
    try {
      localStorage.setItem(STORAGE_LEADS_KEY, JSON.stringify(updatedLeads));
    } catch {
      // ignore
    }
    void saveSharedCloudLeadsAndOrders(
      updatedLeads,
      customOrders,
      undefined,
      [cleanEmail]
    );
    void pushCloudVaultPacket({
      kind: 'VORVAN_LEAD_DELETE',
      email: cleanEmail,
      ts: Date.now(),
    });
  };

  const handleUpdateSiteSettings = (nextSettings: VorvanSiteSettings) => {
    setSiteSettings(nextSettings);
    saveVorvanSettings(nextSettings);
  };

  const handleCreateCustomOrder = (newOrder: CustomAdminOrder) => {
    removePaymentProofRecord(newOrder.invoiceId);
    removeCodAgreedRecord(newOrder.invoiceId);
    const isCod = Boolean(
      newOrder.isCOD ||
        isCodShippingMethod(newOrder.shippingMethod, newOrder.awbNumber)
    );
    const cleanAwb = isCod
      ? ''
      : (newOrder.awbNumber || '').trim().toUpperCase();
    const nowTs = Date.now();
    const cleanNewOrder: CustomAdminOrder = syncOrderDynamicResiFields({
      ...newOrder,
      courier: newOrder.shippingMethod,
      isCOD: isCod,
      codTermsAgreed: isCod ? false : undefined,
      isDelivered: false,
      awbNumber: cleanAwb,
      resi: cleanAwb,
      trackingNumber: cleanAwb,
      noResi: cleanAwb,
      resiInputAt:
        !isCod && cleanAwb ? newOrder.resiInputAt || nowTs : undefined,
      resiUpdatedAt: !isCod && cleanAwb ? nowTs : undefined,
      updatedAt: nowTs,
      updatedAtMs: nowTs,
      trackingStage: isCod ? 1 : cleanAwb ? 3 : 1,
      shippingStage: isCod ? 1 : cleanAwb ? 3 : 1,
      shippingStageOverride: 'AUTO',
      status: 'PENDING_PAYMENT',
      paymentProof: null,
      paymentProofUrl: null,
      paymentProofUploadedAt: null,
    });
    const baseOrders = mergeCustomAdminOrders(
      customOrders,
      loadCustomAdminOrders(),
      loadDeletedInvoiceIds()
    );
    const updated = [
      cleanNewOrder,
      ...baseOrders.filter(
        (o) =>
          o.invoiceId.trim().toUpperCase() !==
          cleanNewOrder.invoiceId.trim().toUpperCase()
      ),
    ];
    setCustomOrders(updated);
    saveCustomAdminOrders(updated);

    // Sync to Fixed Shared Cloud Key-Value Endpoints & Cloud Vault for cross-device / Incognito lookup
    void saveSharedCloudLeadsAndOrders(emailLeads, updated);
    void pushCloudVaultPacket({
      kind: 'VORVAN_ORDER_UPSERT',
      order: cleanNewOrder,
      ts: nowTs,
    });

    // Send real backup notification to vorvanlifestyle@gmail.com (clean domain https://vorvanofficial.com, no encrypted query strings)
    void sendAdminOrderBackupToGmail(cleanNewOrder);
  };

  const handleUpdateCustomOrderStage = async (
    invoiceId: string,
    stageOrOverride: 'AUTO' | 1 | 2 | 3 | 4
  ) => {
    const cleanTargetId = invoiceId.trim().toUpperCase();
    const nowTs = Date.now();
    let updatedOrderRef: CustomAdminOrder | null = null;
    const baseOrders = mergeCustomAdminOrders(
      customOrders,
      loadCustomAdminOrders(),
      loadDeletedInvoiceIds()
    );
    const updated = baseOrders.map((o) => {
      if (o.invoiceId.trim().toUpperCase() !== cleanTargetId) return o;
      const isStage4Confirm = stageOrOverride === 4;
      const nextStage: 1 | 2 | 3 | 4 = isStage4Confirm
        ? 4
        : o.awbNumber || o.resi || o.isCOD
        ? 3
        : 1;
      const nextOrder: CustomAdminOrder = syncOrderDynamicResiFields({
        ...o,
        isDelivered: isStage4Confirm,
        resiUpdatedAt: isStage4Confirm
          ? o.resiUpdatedAt || nowTs
          : o.resiUpdatedAt,
        updatedAt: nowTs,
        updatedAtMs: nowTs,
        trackingStage: nextStage,
        shippingStageOverride: isStage4Confirm ? 4 : 'AUTO',
        shippingStage: nextStage,
        status: isStage4Confirm ? 'PAID' : o.status,
      });
      updatedOrderRef = nextOrder;
      return nextOrder;
    });
    setCustomOrders(updated);
    saveCustomAdminOrders(updated);

    if (updatedOrderRef) {
      const finalRef = updatedOrderRef as CustomAdminOrder;
      if (
        activeBuyerSession &&
        activeBuyerSession.invoiceId.trim().toUpperCase() === cleanTargetId
      ) {
        setActiveBuyerSession({
          ...activeBuyerSession,
          smartOrder: finalRef,
        });
      }
      if (
        (route.view === 'invoice' || route.view === 'track') &&
        route.smartOrder &&
        route.smartOrder.invoiceId.trim().toUpperCase() === cleanTargetId
      ) {
        setRoute({
          ...route,
          smartOrder: finalRef,
        });
      }
      await Promise.all([
        saveSharedCloudLeadsAndOrders(emailLeads, updated),
        pushCloudVaultPacket({
          kind: 'VORVAN_ORDER_RESI_UPDATE',
          invoiceId: finalRef.invoiceId,
          resi: (finalRef.resi || finalRef.awbNumber || '').trim(),
          trackingNumber: (
            finalRef.trackingNumber ||
            finalRef.awbNumber ||
            ''
          ).trim(),
          noResi: (finalRef.noResi || finalRef.awbNumber || '').trim(),
          awbNumber: (finalRef.awbNumber || '').trim(),
          courier: String(finalRef.courier || finalRef.shippingMethod),
          shippingMethod: String(finalRef.shippingMethod),
          isCOD: finalRef.isCOD,
          isDelivered: finalRef.isDelivered,
          trackingStage: finalRef.trackingStage,
          shippingStage: finalRef.shippingStage,
          status: finalRef.status,
          resiInputAt: finalRef.resiInputAt,
          resiUpdatedAt: finalRef.resiUpdatedAt || nowTs,
          updatedAt: nowTs,
          updatedAtMs: nowTs,
          ts: nowTs,
        }),
        pushCloudVaultPacket({
          kind: 'VORVAN_ORDER_UPSERT',
          order: finalRef,
          ts: nowTs,
        }),
      ]);
    } else {
      await saveSharedCloudLeadsAndOrders(emailLeads, updated);
    }
  };

  const handleUpdateCustomOrderStatus = (
    invoiceId: string,
    status: 'PENDING_PAYMENT' | 'PAID'
  ) => {
    const nowTs = Date.now();
    const updated = customOrders.map((o) =>
      o.invoiceId === invoiceId
        ? { ...o, status, updatedAt: nowTs, updatedAtMs: nowTs }
        : o
    );
    setCustomOrders(updated);
    saveCustomAdminOrders(updated);

    void saveSharedCloudLeadsAndOrders(emailLeads, updated);
    void pushCloudVaultPacket({
      kind: 'VORVAN_ORDER_STATUS',
      invoiceId,
      status,
      ts: nowTs,
    });
  };

  const handleUpdateCustomOrderResi = async (
    invoiceId: string,
    shippingMethod: ShippingMethodType,
    awbNumber: string,
    stageOverride?: 'AUTO' | 1 | 2 | 3 | 4
  ) => {
    const cleanTargetId = invoiceId.trim().toUpperCase();
    const isCod = isCodShippingMethod(shippingMethod);
    const cleanAwb = isCod ? '' : awbNumber.trim().toUpperCase();
    const nowTs = Date.now();
    let updatedOrderRef: CustomAdminOrder | null = null;

    const baseOrders = mergeCustomAdminOrders(
      customOrders,
      loadCustomAdminOrders(),
      loadDeletedInvoiceIds()
    );
    const updated = baseOrders.map((o) => {
      if (o.invoiceId.trim().toUpperCase() !== cleanTargetId) return o;
      const prevAwb = (o.awbNumber || o.resi || '').trim().toUpperCase();
      const nextResiInputAt =
        !isCod && cleanAwb
          ? prevAwb === cleanAwb && o.resiInputAt
            ? o.resiInputAt
            : nowTs
          : undefined;
      const delivered = Boolean(o.isDelivered || stageOverride === 4);
      const nextStage: 1 | 2 | 3 | 4 = delivered
        ? 4
        : isCod || cleanAwb
        ? 3
        : 1;
      const nextOrder: CustomAdminOrder = syncOrderDynamicResiFields({
        ...o,
        shippingMethod,
        courier: shippingMethod,
        isCOD: isCod,
        isDelivered: delivered,
        awbNumber: cleanAwb,
        resi: cleanAwb,
        trackingNumber: cleanAwb,
        noResi: cleanAwb,
        resiInputAt: nextResiInputAt,
        resiUpdatedAt: nowTs,
        updatedAt: nowTs,
        updatedAtMs: nowTs,
        trackingId: cleanAwb || o.invoiceId,
        trackingStage: nextStage,
        shippingStage: nextStage,
        shippingStageOverride: delivered ? 4 : 'AUTO',
      });
      updatedOrderRef = nextOrder;
      return nextOrder;
    });

    setCustomOrders(updated);
    saveCustomAdminOrders(updated);

    if (updatedOrderRef) {
      const finalRef = updatedOrderRef as CustomAdminOrder;
      if (
        activeBuyerSession &&
        activeBuyerSession.invoiceId.trim().toUpperCase() === cleanTargetId
      ) {
        setActiveBuyerSession({
          invoiceId: cleanTargetId,
          trackingQuery: (
            finalRef.resi ||
            finalRef.awbNumber ||
            finalRef.trackingId ||
            finalRef.invoiceId
          ).trim(),
          smartOrder: finalRef,
        });
      }
      if (
        (route.view === 'invoice' || route.view === 'track') &&
        route.smartOrder &&
        route.smartOrder.invoiceId.trim().toUpperCase() === cleanTargetId
      ) {
        setRoute({
          ...route,
          smartOrder: finalRef,
        });
      }
      await Promise.all([
        saveSharedCloudLeadsAndOrders(emailLeads, updated),
        pushCloudVaultPacket({
          kind: 'VORVAN_ORDER_RESI_UPDATE',
          invoiceId: finalRef.invoiceId,
          resi: cleanAwb,
          trackingNumber: cleanAwb,
          noResi: cleanAwb,
          awbNumber: cleanAwb,
          courier: shippingMethod,
          shippingMethod,
          isCOD: isCod,
          isDelivered: finalRef.isDelivered,
          trackingStage: finalRef.trackingStage,
          shippingStage: finalRef.shippingStage,
          status: finalRef.status,
          resiInputAt: finalRef.resiInputAt,
          resiUpdatedAt: nowTs,
          updatedAt: nowTs,
          updatedAtMs: nowTs,
          ts: nowTs,
        }),
        pushCloudVaultPacket({
          kind: 'VORVAN_ORDER_UPSERT',
          order: finalRef,
          ts: nowTs,
        }),
      ]);
    } else {
      await saveSharedCloudLeadsAndOrders(emailLeads, updated);
    }
  };

  const handleUpdateCustomOrderPricing = (updatedOrder: CustomAdminOrder) => {
    const cleanTargetId = updatedOrder.invoiceId.trim().toUpperCase();
    setCustomOrders((prev) => {
      const next = prev.map((o) =>
        o.invoiceId.trim().toUpperCase() === cleanTargetId
          ? {
              ...o,
              dealPriceIDR: updatedOrder.dealPriceIDR,
              retailPriceIDR: updatedOrder.retailPriceIDR,
              discountPct: updatedOrder.discountPct,
              quantity: updatedOrder.quantity,
              extraDiscountIDR: updatedOrder.extraDiscountIDR,
              shippingCostIDR: updatedOrder.shippingCostIDR,
              shippingLabel: updatedOrder.shippingLabel,
              shippingMethod: updatedOrder.shippingMethod,
              isCOD: updatedOrder.isCOD,
              awbNumber: updatedOrder.awbNumber,
            }
          : o
      );
      saveCustomAdminOrders(next);
      return next;
    });
  };

  const handleUploadPaymentProof = (
    invoiceId: string,
    proofBase64: string,
    uploadedAt: string
  ) => {
    const cleanTargetId = invoiceId.trim().toUpperCase();
    const nowTs = Date.now();
    setCustomOrders((prev) => {
      const stored = loadCustomAdminOrders();
      const baseList = mergeCustomAdminOrders(prev, stored);
      const { updatedOrders } = applyPaymentProofToOrders(
        baseList,
        cleanTargetId,
        proofBase64,
        uploadedAt
      );
      const stampedOrders = updatedOrders.map((o) =>
        o.invoiceId.trim().toUpperCase() === cleanTargetId
          ? { ...o, updatedAt: nowTs, updatedAtMs: nowTs }
          : o
      );
      saveCustomAdminOrders(stampedOrders);
      void saveSharedCloudLeadsAndOrders(emailLeads, stampedOrders);
      return stampedOrders;
    });

    if (
      route.view === 'invoice' &&
      route.smartOrder &&
      route.smartOrder.invoiceId.trim().toUpperCase() === cleanTargetId
    ) {
      const isCod = Boolean(
        route.smartOrder.isCOD ||
          isCodShippingMethod(
            route.smartOrder.shippingMethod,
            route.smartOrder.awbNumber
          )
      );
      const cleanAwb = isCod
        ? ''
        : (route.smartOrder.awbNumber || route.smartOrder.resi || '').trim();
      const hasRealAwb =
        !isCod &&
        Boolean(cleanAwb) &&
        cleanAwb.toUpperCase() !== cleanTargetId &&
        !cleanAwb.toUpperCase().startsWith('INV-VRV-');
      const delivered = Boolean(route.smartOrder.isDelivered);
      const nextStage: 1 | 2 | 3 | 4 = delivered
        ? 4
        : isCod || hasRealAwb
        ? 3
        : 1;
      const updatedSmart: CustomAdminOrder = syncOrderDynamicResiFields({
        ...route.smartOrder,
        awbNumber: hasRealAwb ? cleanAwb : '',
        resi: hasRealAwb ? cleanAwb : '',
        trackingNumber: hasRealAwb ? cleanAwb : '',
        noResi: hasRealAwb ? cleanAwb : '',
        isDelivered: delivered,
        status: 'PAID',
        paymentProof: proofBase64,
        paymentProofUrl: proofBase64,
        paymentProofUploadedAt: uploadedAt,
        updatedAt: nowTs,
        updatedAtMs: nowTs,
        trackingStage: nextStage,
        shippingStage: nextStage,
        shippingStageOverride: delivered ? 4 : 'AUTO',
      });
      setRoute({
        ...route,
        smartOrder: updatedSmart,
      });
    }
  };

  const handleAgreeCodTerms = (
    invoiceId: string,
    agreed: boolean,
    agreedAt: string
  ) => {
    const cleanTargetId = invoiceId.trim().toUpperCase();
    if (!cleanTargetId) return;
    if (agreed) {
      saveCodAgreedRecord(cleanTargetId, agreedAt);
    } else {
      removeCodAgreedRecord(cleanTargetId);
    }
    const nowTs = Date.now();
    let updatedOrderRef: CustomAdminOrder | null = null;

    setCustomOrders((prev) => {
      const stored = loadCustomAdminOrders();
      const baseList = mergeCustomAdminOrders(prev, stored);
      const next = baseList.map((o) => {
        if (o.invoiceId.trim().toUpperCase() !== cleanTargetId) return o;
        const delivered = Boolean(o.isDelivered);
        const nextStage: 1 | 2 | 3 | 4 = delivered ? 4 : agreed ? 3 : 1;
        const nextOrder: CustomAdminOrder = syncOrderDynamicResiFields({
          ...o,
          isCOD: true,
          codTermsAgreed: agreed,
          codTermsAgreedAt: agreed ? agreedAt : undefined,
          updatedAtMs: nowTs,
          shippingStage: nextStage,
          shippingStageOverride: delivered ? 4 : 'AUTO',
        });
        updatedOrderRef = nextOrder;
        return nextOrder;
      });
      saveCustomAdminOrders(next);
      void saveSharedCloudLeadsAndOrders(emailLeads, next);
      return next;
    });

    if (
      route.view === 'invoice' &&
      route.smartOrder &&
      route.smartOrder.invoiceId.trim().toUpperCase() === cleanTargetId
    ) {
      const delivered = Boolean(route.smartOrder.isDelivered);
      const nextStage: 1 | 2 | 3 | 4 = delivered ? 4 : agreed ? 3 : 1;
      const updatedSmart: CustomAdminOrder = syncOrderDynamicResiFields({
        ...route.smartOrder,
        isCOD: true,
        codTermsAgreed: agreed,
        codTermsAgreedAt: agreed ? agreedAt : undefined,
        updatedAtMs: nowTs,
        shippingStage: nextStage,
        shippingStageOverride: delivered ? 4 : 'AUTO',
      });
      updatedOrderRef = updatedSmart;
      setRoute({
        ...route,
        smartOrder: updatedSmart,
      });
    }

    if (updatedOrderRef) {
      const finalRef = updatedOrderRef as CustomAdminOrder;
      if (
        activeBuyerSession &&
        activeBuyerSession.invoiceId.trim().toUpperCase() === cleanTargetId
      ) {
        setActiveBuyerSession({
          ...activeBuyerSession,
          smartOrder: finalRef,
        });
      }
      void pushCloudVaultPacket({
        kind: 'VORVAN_ORDER_UPSERT',
        order: finalRef,
        ts: nowTs,
      });
    }
  };

  const handleDeleteCustomOrder = (invoiceId: string) => {
    const cleanId = normalizeInvoiceIdKey(invoiceId);
    if (!cleanId) return;
    markInvoiceIdDeleted(cleanId);
    removePaymentProofRecord(cleanId);
    removeCodAgreedRecord(cleanId);
    const updated = customOrders.filter(
      (o) => normalizeInvoiceIdKey(o.invoiceId) !== cleanId
    );
    setCustomOrders(updated);
    saveCustomAdminOrders(updated);

    // Immediately overwrite Cloud KV & broadcast delete packet so deleted invoices never return on refresh/sync
    void saveSharedCloudLeadsAndOrders(emailLeads, updated, [cleanId]);
    void pushCloudVaultPacket({
      kind: 'VORVAN_ORDER_DELETE',
      invoiceId: cleanId,
      ts: Date.now(),
    });
  };

  const apexShowcaseIds = [
    'mfk-br540-extrait',
    'lv-ombre-nomade',
    'creed-aventus',
    'le-labo-santal-33',
  ];
  const urbanShowcaseIds = [
    'dior-sauvage-edp',
    'chanel-bleu-parfum',
    'ysl-libre-edp',
    'jpg-le-male-elixir',
  ];

  const apexFragrances = apexShowcaseIds
    .map((id) => FRAGRANCE_CATALOG.find((item) => item.id === id))
    .filter((item): item is FragranceItem => Boolean(item));

  const urbanFragrances = urbanShowcaseIds
    .map((id) => FRAGRANCE_CATALOG.find((item) => item.id === id))
    .filter((item): item is FragranceItem => Boolean(item));

  const rawWaDigits = siteSettings.whatsappNumber.replace(/\D/g, '');
  const normalizedWa = rawWaDigits.startsWith('0')
    ? `62${rawWaDigits.slice(1)}`
    : rawWaDigits || '628133866590';
  const cleanTelegram =
    siteSettings.telegramUsername.replace(/^@/, '') || 'vorvanofficial';

  const generalConciergeMessages: Record<SupportedLocale, string> = {
    ID: 'Halo Concierge VORVAN, saya ingin berkonsultasi mengenai koleksi parfum Private Fragrance Curation (Direct International Curation — Privilege Efisiensi Valuasi 20%–30%) dan mengecek ketersediaan unit di Vault.',
    EN: 'Hello VORVAN Concierge, I would like a private consultation regarding your Private Fragrance Curation collection (Direct International Curation — 20%–30% Valuation Efficiency Privilege) and to verify Vault availability.',
    FR: 'Bonjour Concierge VORVAN, je souhaite consulter la collection Private Fragrance Curation (Curation Internationale Directe — Privilège de Valorisation 20%–30%) et vérifier la disponibilité au Coffre.',
    AR: 'مرحباً بكونسيرج VORVAN، أرغب في استشارة خاصة حول مجموعة العطور المنتقاة Private Fragrance Curation (الانتقاء الدولي المباشر — امتياز كفاءة التسعير 20%–30%) والتحقق من التوفر في الخزنة.',
    ZH: '您好 VORVAN 私人礼宾，我想咨询 Private Fragrance Curation 典藏香水系列（国际直采私享策展 — 20%–30% 尊享估值礼遇），并查询私人金库库存状态。',
  };
  const generalConciergeMessage = generalConciergeMessages[locale];

  const generalConciergeWaUrl = `https://wa.me/${normalizedWa}?text=${encodeURIComponent(
    generalConciergeMessage
  )}`;
  const generalConciergeTgUrl = `https://t.me/${cleanTelegram}?text=${encodeURIComponent(
    generalConciergeMessage
  )}`;
  const officialInstagramUrl = 'https://www.instagram.com/vorvanofficial/';

  return (
    <div
      dir={locale === 'AR' ? 'rtl' : 'ltr'}
      className="min-h-screen w-full max-w-[100vw] overflow-x-clip bg-[#0B0A0E] text-[#FAF8F5] flex flex-col relative"
    >
      {/* 1. CINEMATIC WELCOME SPLASH SCREEN (EXTENDED 5.4s DURATION) */}
      <WelcomeSplashScreen
        isOpen={showSplash}
        onEnterVault={handleEnterVaultFromSplash}
        locale={locale}
      />

      {/* 2. LIQUID LUXURY DRIFTING MESH GRADIENT & EFFERVESCENT PERFUME BUBBLES */}
      <LiquidLuxuryBackground />
      <LuxuryScrollBubbles />

      {/* STRICT 3-ZONE TOP BAR CONTRACT WITH INTERNATIONAL LANGUAGE SELECTOR & DUAL-CONCIERGE (HIDDEN WHILE SPLASH SCREEN IS OPEN) */}
      {!showSplash && (
        <header
          className={`sticky top-0 z-40 w-full max-w-[100vw] transition-colors duration-200 ${
            isScrolled
              ? 'bg-[#0B0A0E]/92 backdrop-blur-md border-b border-[#D4AF37]/35'
              : 'bg-[#0B0A0E]/85 backdrop-blur-xs border-b border-[#D4AF37]/20'
          }`}
        >
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-1.5 sm:gap-4 lg:gap-6 px-[12px] sm:px-6 lg:px-8 h-14 sm:h-16">
          {/* Zone 1: Single brand element with semi-gold wordmark — 5x Tap Opens Secret Admin Gate */}
          <div className="flex items-center justify-start shrink-0">
            <a
              href="/"
              onClick={handleLogoSecretTap}
              className="inline-flex items-center font-brand text-[12.5px] sm:text-lg lg:text-xl font-semibold tracking-[0.14em] sm:tracking-[0.28em] text-gold-shimmer whitespace-nowrap shrink-0 bg-transparent border-none select-none cursor-pointer"
              data-testid="vorvan-header-logo"
            >
              <span>VORVAN</span>
            </a>
          </div>

          {/* Zone 2: 5 concise single-line navigation links centered on Desktop */}
          <nav
            className="hidden lg:flex items-center justify-center gap-4 xl:gap-6 font-brand text-[11px] font-medium uppercase tracking-[0.15em] text-zinc-300 shrink-0"
            aria-label="Primary Navigation"
          >
            <button
              type="button"
              onClick={() => navigateToShowroom()}
              className={`font-brand text-[11px] font-medium uppercase tracking-[0.15em] hover:text-[#F5E6B8] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.view === 'showroom' ? 'text-[#E5C87E]' : ''
              }`}
            >
              {t.nav.showroom}
            </button>
            <button
              type="button"
              onClick={() => navigateToShowroom('showroom-extended-archive')}
              className="font-brand text-[11px] font-medium uppercase tracking-[0.15em] hover:text-[#F5E6B8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.preOrder}
            </button>
            <button
              type="button"
              onClick={() => navigateToTrack('')}
              className={`font-brand text-[11px] font-medium uppercase tracking-[0.15em] hover:text-[#F5E6B8] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.view === 'track'
                  ? 'text-[#E5C87E] underline underline-offset-8'
                  : ''
              }`}
            >
              {t.nav.trackOrder}
            </button>
            <button
              type="button"
              onClick={() => navigateToInvoice('')}
              className={`font-brand text-[11px] font-medium uppercase tracking-[0.15em] hover:text-[#F5E6B8] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.view === 'invoice'
                  ? 'text-[#E5C87E] underline underline-offset-8'
                  : ''
              }`}
            >
              {t.nav.privateInvoice}
            </button>
            <button
              type="button"
              onClick={() => setReturnPolicyModalOpen(true)}
              className="font-brand text-[11px] font-medium uppercase tracking-[0.15em] hover:text-[#F5E6B8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.returnPolicy}
            </button>
          </nav>

          {/* Zone 3: International Language Selector + Dual-Concierge (WhatsApp + Telegram VIP + Instagram) */}
          <div
            className="flex items-center justify-end gap-[5px] sm:gap-2 shrink-0"
            data-testid="header-actions-group"
          >
            {/* Custom Black-Gold International Language & Live FX Popover (Displays 🌐 ID) */}
            <div
              ref={langDropdownRef}
              className="relative shrink-0"
              data-testid="header-language-box"
            >
              <button
                type="button"
                data-testid="language-selector"
                aria-expanded={langMenuOpen}
                aria-haspopup="menu"
                aria-label={t.nav.languageMenuTitle}
                onClick={() => setLangMenuOpen((prev) => !prev)}
                className="vorvan-header-btn vorvan-header-social-btn gap-1 bg-[#14131B] hover:bg-[#1E1C2A] border border-[#D4AF37]/45 text-[#F5E6B8] font-brand text-[10px] sm:text-xs font-bold leading-none uppercase tracking-[0.04em] transition-all cursor-pointer"
              >
                <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#E5C87E] shrink-0" />
                <span>{locale}</span>
              </button>

              {langMenuOpen && (
                <div
                  ref={langMenuRef}
                  role="menu"
                  aria-label={t.nav.languageMenuTitle}
                  data-testid="language-popover-menu"
                  style={
                    langMenuShiftX !== 0
                      ? { transform: `translateX(${langMenuShiftX}px)` }
                      : undefined
                  }
                  className={`absolute top-full mt-2 z-50 w-[265px] sm:w-[295px] max-w-[calc(100vw-24px)] rounded-2xl bg-[#0A0A0A] border border-[#D4AF37]/50 shadow-[0_22px_55px_-12px_rgba(0,0,0,0.96),0_0_24px_-8px_rgba(212,175,55,0.28)] overflow-hidden ${
                    locale === 'AR' ? 'left-0' : 'right-0'
                  }`}
                >
                  <div className="px-4 py-2.5 border-b border-[#D4AF37]/25 bg-[#111016]">
                    <p className="font-brand text-[10px] uppercase tracking-[0.2em] text-[#E5C87E] font-semibold">
                      {t.nav.languageMenuTitle}
                    </p>
                  </div>

                  <div className="p-1.5 space-y-1">
                    {SUPPORTED_LOCALES.map((loc) => {
                      const isActive = locale === loc.code;
                      return (
                        <button
                          key={loc.code}
                          type="button"
                          role="menuitem"
                          data-testid={`locale-option-${loc.code}`}
                          aria-current={isActive ? 'true' : undefined}
                          onClick={() => {
                            handleChangeLocale(loc.code);
                            setLangMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#D4AF37]/15 border border-[#E5C87E]/55 text-[#F5E6B8]'
                              : 'border border-transparent text-zinc-300 hover:bg-white/[0.04] hover:text-[#F5E6B8]'
                          }`}
                        >
                          <span className="text-xs font-medium tracking-wide">
                            {loc.menuLabel}
                          </span>
                          {isActive && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#E5C87E] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    data-testid="language-popover-fx-footer"
                    className="px-4 py-2.5 border-t border-[#D4AF37]/25 bg-[#0F0E14] flex flex-col gap-0.5"
                  >
                    <span className="font-brand text-[9px] uppercase tracking-[0.18em] text-[#D8BE82]">
                      {t.nav.liveExchangeRate}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#F5E6B8]">
                      {t.nav.rateUpdatedPrefix} {formatLiveFxRateDisplay(locale, fxRates)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <a
              href={generalConciergeWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!registeredEmail) {
                  e.preventDefault();
                  setPendingInquiry(null);
                  setEmailGatewayOpen(true);
                }
              }}
              className="vorvan-header-btn px-2 sm:px-3.5 btn-luxury-gold font-brand text-[9.5px] sm:text-xs font-bold uppercase tracking-[0.02em] sm:tracking-[0.1em] transition-all gap-1 sm:gap-1.5 cursor-pointer"
              data-testid="header-concierge-cta"
            >
              <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 text-zinc-950" />
              <span>{t.nav.conciergeWaShort}</span>
            </a>

            <a
              href={generalConciergeTgUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!registeredEmail) {
                  e.preventDefault();
                  setPendingInquiry(null);
                  setEmailGatewayOpen(true);
                }
              }}
              className="vorvan-header-btn vorvan-header-social-btn bg-[#14131B] hover:bg-[#1E1C2A] border border-[#D4AF37]/45 text-[#F5E6B8] font-brand text-[10px] sm:text-xs font-semibold uppercase tracking-[0.04em] sm:tracking-[0.08em] transition-all gap-1 cursor-pointer"
              data-testid="header-telegram-cta"
              title="Telegram VIP @vorvanofficial"
            >
              <Send className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 text-[#E5C87E]" />
              <span>TG</span>
            </a>

            <a
              href={officialInstagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="vorvan-header-btn vorvan-header-social-btn bg-[#14131B] hover:bg-[#1E1C2A] border border-[#D4AF37]/45 text-[#F5E6B8] font-brand text-[10px] sm:text-xs font-semibold uppercase tracking-[0.04em] sm:tracking-[0.08em] transition-all gap-1 cursor-pointer"
              data-testid="header-instagram-cta"
              title="Instagram Resmi @vorvanofficial"
            >
              <Instagram className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 text-[#E5C87E]" />
              <span>IG</span>
            </a>
          </div>
        </div>
      </header>
      )}
      {showSplash && (
        <div
          aria-hidden="true"
          className="w-full shrink-0 pointer-events-none border-b border-transparent"
        >
          <div className="h-14 sm:h-16" />
        </div>
      )}

      {/* Email Registration Confirmation Notification Bar (No Public Admin Button) */}
      {emailToastMessage && (
        <div
          className="bg-[#14131B] border-b border-[#D4AF37]/40 px-4 py-3 text-xs animate-fade-up relative z-30"
          role="status"
          data-testid="email-registered-notification"
        >
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-emerald-400 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{emailToastMessage}</span>
              {registeredEmail && (
                <span className="font-mono-tabular text-[#E5C87E]">
                  ({registeredEmail})
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              {pendingInquiry && (
                <>
                  <a
                    href={buildWhatsAppInquiryUrl(
                      pendingInquiry.fragrance,
                      pendingInquiry.volume,
                      undefined,
                      registeredEmail || undefined,
                      undefined,
                      locale,
                      fxRates
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#F5E6B8] underline underline-offset-4 font-semibold uppercase tracking-widest inline-flex items-center gap-1"
                  >
                    <span>
                      WhatsApp ({pendingInquiry.fragrance.name})
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={buildTelegramInquiryUrl(
                      pendingInquiry.fragrance,
                      pendingInquiry.volume,
                      undefined,
                      registeredEmail || undefined,
                      undefined,
                      locale,
                      fxRates
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#E5C87E] underline underline-offset-4 font-semibold uppercase tracking-widest inline-flex items-center gap-1"
                  >
                    <span>
                      Telegram VIP (@{cleanTelegram})
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </>
              )}
              <button
                type="button"
                onClick={() => setEmailToastMessage(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                {t.nav.emailToastClose}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN VIEW ROUTER */}
      <main className="flex-1 relative z-10 w-full max-w-[100vw] overflow-x-clip">
        {route.view === 'invoice' && (
          <PrivateInvoiceView
            invoiceId={route.invoiceId}
            smartOrder={route.smartOrder}
            isDirectLink={Boolean(
              route.isDirectLink || route.smartOrder || route.invoiceId
            )}
            customOrders={customOrders}
            settings={siteSettings}
            locale={locale}
            fxRates={fxRates}
            onSelectInvoiceId={(newId) => navigateToInvoice(newId)}
            onBackToCatalog={() => navigateToShowroom()}
            onOpenOrderTracking={(resi) =>
              navigateToTrack(resi, route.smartOrder)
            }
            onUploadPaymentProof={handleUploadPaymentProof}
            onAgreeCodTerms={handleAgreeCodTerms}
          />
        )}

        {route.view === 'track' && (
          <OrderTrackingView
            initialQuery={route.query}
            smartOrder={route.smartOrder}
            customOrders={customOrders}
            settings={siteSettings}
            locale={locale}
            onBackToCatalog={() => navigateToShowroom()}
            onOpenInvoice={(invId) => navigateToInvoice(invId, route.smartOrder)}
            onRefreshFromCloud={syncFromCloudVault}
          />
        )}

        {route.view === 'showroom' && (
          <>
            {/* 1. HERO SECTION — RICH SEMI-GOLD PARALLAX FILIGREE, CENTERED PRECISION & CALLIGRAPHIC LATIN */}
            <section className="relative overflow-hidden border-b border-[#D4AF37]/25 py-16 sm:py-24 lg:py-28">
              <ParallaxSectionBg
                speed={0.22}
                tone="champagne"
                watermarkText="I · HAUTE PARFUMERIE"
                align="center"
                testId="parallax-bg-hero"
              />

              <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <ScrollReveal variant="scale" className="space-y-6">
                  {/* Calligraphic Latin Script Crown in Champagne Semi-Gold */}
                  <p className="font-latin-script text-3xl sm:text-4xl text-gold-champagne tracking-wide">
                    {t.hero.scriptCrown}
                  </p>

                  {/* Unboxed Editorial Kicker: PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE */}
                  <div
                    className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-brand text-[10px] sm:text-xs text-[#E5C87E] uppercase tracking-[0.22em] font-semibold text-center"
                    data-testid="hero-kicker-subtitle"
                  >
                    <span>{t.hero.kickerLeft}</span>
                    <span
                      aria-hidden="true"
                      className="hidden sm:inline text-[#D4AF37]"
                    >
                      •
                    </span>
                    <span className="text-[#FAF8F5]/90">
                      {t.hero.kickerRight}
                    </span>
                  </div>

                  {/* Main Editorial Headline with Semi-Gold Shimmer */}
                  <h1
                    className="font-serif-luxury text-3xl sm:text-5xl lg:text-6xl font-semibold text-gold-shimmer leading-[1.15] tracking-wide mx-auto"
                    style={{ textWrap: 'balance' }}
                    data-testid="hero-headline"
                  >
                    {t.hero.headline}
                  </h1>

                  {/* Flowing Classical Italic Narrative */}
                  <p className="font-latin-italic text-lg sm:text-xl text-zinc-200 max-w-2xl mx-auto leading-[1.75]">
                    {t.hero.narrativePrefix}
                    <strong className="font-brand text-[#E5C87E] font-semibold not-italic tracking-widest">
                      VORVAN
                    </strong>
                    {t.hero.narrativeMiddle}
                    <span className="text-[#F5E6B8] underline decoration-[#D4AF37]/70 underline-offset-4">
                      {t.hero.narrativePriceOnRequest}
                    </span>
                    {t.hero.narrativeSuffix}
                  </p>

                  {/* Symmetrical Mobile-First Action Buttons */}
                  <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md sm:max-w-none mx-auto">
                    <button
                      type="button"
                      onClick={() => navigateToTab('houses')}
                      className="w-full sm:w-auto min-h-[50px] px-7 py-3.5 rounded-xl btn-luxury-gold font-brand text-xs font-bold uppercase tracking-[0.2em] transition-all active:scale-[0.99] flex items-center justify-center gap-3 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{t.hero.ctaExploreHouses}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateToInvoice('')}
                      className="w-full sm:w-auto min-h-[50px] px-6 py-3.5 rounded-xl bg-[#14131B] hover:bg-[#1C1A26] text-[#F5E6B8] border border-[#D4AF37]/45 font-brand text-xs font-semibold uppercase tracking-[0.18em] transition-all active:scale-[0.99] flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <FileCheck2 className="w-4 h-4 text-[#E5C87E] shrink-0" />
                      <span>{t.hero.ctaPrivateInvoice}</span>
                    </button>
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* 2. SECTION EDUKASI: THE DIRECT CURATION PRIVILEGE */}
            <section
              id="direct-curation-privilege"
              className="relative overflow-hidden py-16 sm:py-20 bg-[#100F15]/65 border-b border-[#D4AF37]/25"
              data-testid="direct-curation-section"
            >
              <ParallaxSectionBg
                speed={0.16}
                tone="champagne"
                watermarkText="II · L’ALLOCATION DIRECTE"
                align="left"
                testId="parallax-bg-direct-curation"
              />
              <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
                <ScrollReveal variant="up">
                  <div className="flex flex-col md:flex-row items-center md:items-end justify-between text-center md:text-left gap-5 pb-8 border-b border-[#D4AF37]/25">
                    <div className="space-y-1.5">
                      <p className="font-latin-script text-2xl sm:text-3xl text-gold-champagne">
                        {t.directCuration.scriptCrown}
                      </p>
                      <p className="font-brand text-[10px] sm:text-xs uppercase tracking-[0.24em] text-[#D8BE82]">
                        {t.directCuration.kicker}
                      </p>
                      <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-white tracking-wide">
                        {t.directCuration.title}
                      </h2>
                    </div>
                    <p className="font-latin-italic text-base sm:text-lg text-zinc-200 max-w-md leading-relaxed">
                      {t.directCuration.subtitle}
                    </p>
                  </div>
                </ScrollReveal>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                  {t.directCuration.pillars.map((pillar, idx) => {
                    const isValuationBox = idx === 2;
                    return (
                      <ScrollReveal
                        key={pillar.subtitle}
                        variant={
                          idx === 0 ? 'left' : idx === 1 ? 'up' : 'right'
                        }
                        delayMs={idx * 90}
                        className="h-full"
                      >
                        <div
                          className={`h-full p-6 sm:p-7 rounded-2xl border flex flex-col justify-between space-y-4 text-center sm:text-left animate-platinum-card ${
                            isValuationBox
                              ? 'border-[#C5A059]/40 bg-gradient-to-b from-[#17130C] to-[#0D0D0D]'
                              : 'bg-gradient-to-b from-[#16151E]/90 to-[#111017]/90 border-[#D4AF37]/30'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-center sm:justify-start font-brand text-[10px] uppercase tracking-[0.2em] text-[#D8BE82] border-b border-[#D4AF37]/20 pb-2.5">
                              <span>{pillar.subtitle}</span>
                            </div>
                            {isValuationBox && (
                              <div
                                className="pt-0.5 flex flex-col gap-1 items-center sm:items-start"
                                data-testid="direct-curation-valuation-highlight"
                              >
                                <span className="font-serif italic text-3xl md:text-4xl text-[#D4AF37] tracking-tight whitespace-nowrap">
                                  20% — 30%
                                </span>
                                <span className="text-[9px] tracking-[0.22em] text-[#C5A059]/80 uppercase">
                                  {t.directCuration.belowRetailBadge}
                                </span>
                              </div>
                            )}
                            <h3 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#F5E6B8] tracking-wide">
                              {pillar.title}
                            </h3>
                            <p className="font-latin-italic text-base text-zinc-200/95 leading-[1.75]">
                              {pillar.description}
                            </p>
                          </div>
                        </div>
                      </ScrollReveal>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 3. BRAND SHOWCASE TICKER — CURATED FRAGRANCE HOUSES */}
            <section
              aria-label="Curated Fragrance Houses"
              className="relative py-10 bg-[#0A090E] border-b border-[#D4AF37]/25 overflow-hidden isolate"
            >
              <div
                aria-hidden="true"
                data-testid="parallax-bg-ticker"
                className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0"
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(212, 175, 55, 0.11) 0%, rgba(63, 63, 70, 0.06) 45%, rgba(11, 10, 14, 0) 75%)',
                  }}
                />
                <div
                  className="absolute inset-0 opacity-[0.075]"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(229, 200, 126, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(229, 200, 126, 0.38) 1px, transparent 1px)',
                    backgroundSize: '96px 96px',
                  }}
                />
              </div>

              <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
                <p className="font-brand text-[11px] uppercase tracking-[0.28em] text-[#E5C87E] font-semibold">
                  {t.ticker.title}
                </p>
                <span className="font-latin-italic text-sm tracking-widest text-[#D8BE82]">
                  {t.ticker.cities}
                </span>
              </div>

              <CuratedHousesTicker />
            </section>

            {/* 3B. THE EXTENDED PRIVATE ARCHIVE (668 EXTENDED PARFUMS · 63 MAISONS) ANNOUNCEMENT IN SHOWROOM */}
            <section
              id="showroom-extended-archive"
              data-testid="showroom-extended-archive-section"
              className="relative py-14 sm:py-20 bg-[#0A090F] border-b border-[#D4AF37]/25 overflow-hidden"
            >
              <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <ScrollReveal variant="scale" delayMs={50}>
                  <ExtendedArchiveBanner
                    mode="showroom"
                    locale={locale}
                    whatsappNumber={siteSettings.whatsappNumber}
                    telegramUsername={siteSettings.telegramUsername}
                    onExploreHouses={() => navigateToTab('houses')}
                    testIdPrefix="showroom-extended-archive"
                  />
                </ScrollReveal>
              </div>
            </section>

            {/* 4. PRIVATE INVOICE & SECURE WEB CHECKOUT BANNER */}
            <section className="relative overflow-hidden py-14 sm:py-20 bg-[#0B0A0E]/65">
              <ParallaxSectionBg
                speed={0.15}
                tone="champagne"
                watermarkText="IV · TRANSACTION PRIVÉE"
                align="center"
                testId="parallax-bg-invoice-banner"
              />
              <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <ScrollReveal variant="scale">
                  <div className="p-6 sm:p-10 rounded-2xl bg-gradient-to-b from-[#16151E]/95 to-[#100F16]/95 border border-[#D4AF37]/40 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-center lg:text-left">
                    <div className="lg:col-span-8 space-y-3">
                      <p className="font-latin-script text-2xl sm:text-3xl text-gold-champagne">
                        {t.invoiceBanner.scriptCrown}
                      </p>
                      <div className="flex items-center justify-center lg:justify-start gap-2 font-brand text-[10px] sm:text-xs text-[#E5C87E] uppercase tracking-[0.24em]">
                        <span>{t.invoiceBanner.kicker}</span>
                      </div>
                      <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-white">
                        {t.invoiceBanner.title}
                      </h2>
                      <p className="font-latin-italic text-base text-zinc-200 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                        {t.invoiceBanner.description}
                      </p>
                    </div>
                    <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
                      <button
                        type="button"
                        onClick={() => navigateToInvoice('')}
                        className="w-full min-h-[48px] py-3.5 px-5 rounded-xl btn-luxury-gold font-brand text-xs font-bold uppercase tracking-[0.18em] transition-all cursor-pointer"
                      >
                        {t.invoiceBanner.openInvoiceBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateToTrack('')}
                        className="w-full min-h-[48px] py-3 px-5 rounded-xl border border-[#D4AF37]/45 hover:border-[#F5E6B8] text-[#F5E6B8] hover:text-white font-brand text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                      >
                        {t.invoiceBanner.trackOrderBtn}
                      </button>
                    </div>
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* 5. RETURN POLICY & PHYSICAL INTEGRITY GUARANTEE SECTION */}
            <ReturnPolicyContent isModal={false} locale={locale} />
          </>
        )}

        {/* DEDICATED TAB 2: APEX PRESTIGE (TIER 1) */}
        {route.view === 'apex' && (
          <section
            id="apex-prestige"
            data-testid="apex-tab-view"
            className="relative overflow-hidden py-14 sm:py-20 border-b border-[#D4AF37]/20"
          >
            <ParallaxSectionBg
              speed={0.2}
              tone="champagne"
              watermarkText="IV · APEX PRESTIGE"
              align="left"
              testId="parallax-bg-apex"
            />
            <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
              <ScrollReveal variant="up">
                <div className="flex flex-col md:flex-row items-center md:items-end justify-between text-center md:text-left gap-5 pb-10 border-b border-[#D4AF37]/25">
                  <div className="space-y-1.5">
                    <p className="font-latin-script text-2xl sm:text-3xl text-gold-champagne">
                      {t.tiers.apexScript}
                    </p>
                    <div className="flex items-center justify-center md:justify-start gap-2 font-brand text-[10px] sm:text-xs text-[#D8BE82] uppercase tracking-[0.24em]">
                      <span>{t.tiers.apexKicker}</span>
                    </div>
                    <h2 className="font-serif-luxury text-3xl sm:text-5xl font-semibold text-gold-shimmer tracking-wide">
                      {t.tiers.apexTitle}
                    </h2>
                  </div>
                  <p className="font-latin-italic text-base sm:text-lg text-zinc-200 max-w-md leading-relaxed">
                    {t.tiers.apexSubtitle}
                  </p>
                </div>
              </ScrollReveal>

              <div
                data-testid="apex-fragrance-grid"
                className="mt-8 sm:mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 items-stretch"
              >
                {apexFragrances.map((fragrance) => (
                  <motion.div
                    key={fragrance.id}
                    initial={{ opacity: 0, y: 32, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: false, amount: 0.12, margin: "0px 0px -20px 0px" }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full will-change-transform transform-gpu"
                  >
                    <FragranceCard
                      fragrance={fragrance}
                      registeredEmail={registeredEmail}
                      locale={locale}
                      fxRates={fxRates}
                      onOpenDossier={(item, vol) =>
                        setSelectedDossier({ fragrance: item, volume: vol })
                      }
                      onInquireFragrance={(item, vol) =>
                        handleTriggerInquiry(item, vol)
                      }
                    />
                  </motion.div>
                ))}
              </div>

              <ScrollReveal variant="up" delayMs={240}>
                <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => navigateToTab('urban')}
                    className="min-h-[50px] px-7 py-3.5 rounded-xl btn-luxury-gold font-brand text-xs font-bold uppercase tracking-[0.18em] transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer"
                    data-testid="open-urban-from-apex-btn"
                  >
                    <span>{t.tiers.exploreUrbanBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToTab('houses')}
                    className="min-h-[50px] px-7 py-3.5 rounded-xl bg-[#14131B]/95 hover:bg-[#E5C87E] text-[#F5E6B8] hover:text-zinc-950 border border-[#D4AF37]/65 hover:border-[#F5E6B8] font-brand text-xs font-bold uppercase tracking-[0.18em] transition-all duration-300 shadow-[0_10px_28px_-10px_rgba(212,175,55,0.3)] flex items-center justify-center gap-2.5 cursor-pointer"
                    data-testid="explore-all-houses-apex-btn"
                  >
                    <span>{t.tiers.exploreAll83Btn}</span>
                  </button>
                </div>
              </ScrollReveal>

              <div className="mt-8">
                <ExtendedArchiveBanner
                  mode="catalog-footer"
                  locale={locale}
                  whatsappNumber={siteSettings.whatsappNumber}
                  telegramUsername={siteSettings.telegramUsername}
                  testIdPrefix="apex-extended-archive-banner"
                />
              </div>
            </div>
          </section>
        )}

        {/* DEDICATED TAB 3: URBAN SIGNATURES (TIER 2) */}
        {route.view === 'urban' && (
          <section
            id="urban-signatures"
            data-testid="urban-tab-view"
            className="relative overflow-hidden py-14 sm:py-20 bg-[#100F16]/65 border-b border-[#D4AF37]/25"
          >
            <ParallaxSectionBg
              speed={0.18}
              tone="silver"
              watermarkText="V · URBAN SIGNATURES"
              align="right"
              testId="parallax-bg-urban"
            />
            <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
              <ScrollReveal variant="up">
                <div className="flex flex-col md:flex-row items-center md:items-end justify-between text-center md:text-left gap-5 pb-10 border-b border-[#D4AF37]/25">
                  <div className="space-y-1.5">
                    <p className="font-latin-script text-2xl sm:text-3xl text-gold-champagne">
                      {t.tiers.urbanScript}
                    </p>
                    <div className="flex items-center justify-center md:justify-start gap-2 font-brand text-[10px] sm:text-xs text-[#D8BE82] uppercase tracking-[0.24em]">
                      <span>{t.tiers.urbanKicker}</span>
                    </div>
                    <h2 className="font-serif-luxury text-3xl sm:text-5xl font-semibold text-gold-shimmer tracking-wide">
                      {t.tiers.urbanTitle}
                    </h2>
                  </div>
                  <p className="font-latin-italic text-base sm:text-lg text-zinc-200 max-w-md leading-relaxed">
                    {t.tiers.urbanSubtitle}
                  </p>
                </div>
              </ScrollReveal>

              <div
                data-testid="urban-fragrance-grid"
                className="mt-8 sm:mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 items-stretch"
              >
                {urbanFragrances.map((fragrance) => (
                  <motion.div
                    key={fragrance.id}
                    initial={{ opacity: 0, y: 32, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: false, amount: 0.12, margin: "0px 0px -20px 0px" }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full will-change-transform transform-gpu"
                  >
                    <FragranceCard
                      fragrance={fragrance}
                      registeredEmail={registeredEmail}
                      locale={locale}
                      fxRates={fxRates}
                      onOpenDossier={(item, vol) =>
                        setSelectedDossier({ fragrance: item, volume: vol })
                      }
                      onInquireFragrance={(item, vol) =>
                        handleTriggerInquiry(item, vol)
                      }
                    />
                  </motion.div>
                ))}
              </div>

              <ScrollReveal variant="up" delayMs={240}>
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => navigateToTab('houses')}
                    className="min-h-[50px] px-7 py-3.5 rounded-xl bg-[#14131B]/95 hover:bg-[#E5C87E] text-[#F5E6B8] hover:text-zinc-950 border border-[#D4AF37]/65 hover:border-[#F5E6B8] font-brand text-xs font-bold uppercase tracking-[0.18em] transition-all duration-300 shadow-[0_10px_28px_-10px_rgba(212,175,55,0.3)] flex items-center justify-center gap-2.5 cursor-pointer"
                    data-testid="explore-all-houses-urban-btn"
                  >
                    <span>{t.tiers.exploreAll83Btn}</span>
                  </button>
                </div>
              </ScrollReveal>

              <div className="mt-8">
                <ExtendedArchiveBanner
                  mode="catalog-footer"
                  locale={locale}
                  whatsappNumber={siteSettings.whatsappNumber}
                  telegramUsername={siteSettings.telegramUsername}
                  testIdPrefix="urban-extended-archive-banner"
                />
              </div>
            </div>
          </section>
        )}

        {/* DEDICATED TAB 4: 19 HOUSES CATALOG */}
        {route.view === 'houses' && (
          <BrandHierarchyExplorer
            registeredEmail={registeredEmail}
            locale={locale}
            fxRates={fxRates}
            whatsappNumber={siteSettings.whatsappNumber}
            telegramUsername={siteSettings.telegramUsername}
            onOpenDossier={(item, vol) =>
              setSelectedDossier({ fragrance: item, volume: vol })
            }
            onInquireFragrance={(item, vol) =>
              handleTriggerInquiry(item, vol)
            }
          />
        )}
      </main>

      {/* 9. FOOTER WITH STAGGERED SCROLL REVEAL, PARALLAX DEPTH & ARCHITECTURAL LUXURY CARDS */}
      <footer className="relative overflow-hidden bg-[#0B0A0E] border-t border-[#D4AF37]/35 pt-14 sm:pt-18 pb-24 text-sm z-10">
        <ParallaxSectionBg
          speed={0.12}
          tone="champagne"
          watermarkText="VORVAN · MAISON DE CONCIERGE"
          align="center"
          testId="parallax-bg-footer"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 text-center items-stretch">
            {/* Column 1: Brand Identity with Official VORVAN Transparent Logo */}
            <ScrollReveal
              variant="left"
              delayMs={0}
              className="lg:col-span-5 h-full"
            >
              <div className="h-full p-6 sm:p-7 rounded-2xl bg-gradient-to-b from-[#14131C]/85 to-[#0D0C12]/85 border border-[#D4AF37]/25 flex flex-col items-center justify-center space-y-3">
                <div className="flex items-center justify-center bg-transparent border-none">
                  <VorvanCrestImage size="md" showTagline={true} />
                </div>
                <p className="font-latin-italic text-sm sm:text-[15px] text-zinc-300 leading-[1.75] max-w-sm mx-auto">
                  {t.footer.brandDescription}
                </p>
              </div>
            </ScrollReveal>

            {/* Column 2: Private Services (Layanan Klien) & Concierge/B2B — Centered Symmetrically */}
            <ScrollReveal
              variant="right"
              delayMs={120}
              className="lg:col-span-7 h-full"
            >
              <div className="h-full p-6 sm:p-7 rounded-2xl bg-gradient-to-b from-[#14131C]/85 to-[#0D0C12]/85 border border-[#D4AF37]/25 grid grid-cols-1 sm:grid-cols-2 gap-7 sm:gap-5 text-xs text-center justify-items-center items-center sm:items-start w-full">
                <div className="space-y-3.5 flex flex-col items-center w-full pb-5 sm:pb-0 border-b sm:border-b-0 border-[#D4AF37]/15">
                  <p className="font-brand text-xs uppercase tracking-[0.22em] text-[#E5C87E] font-semibold">
                    {t.footer.clientServicesTitle}
                  </p>
                  <ul className="space-y-2.5 font-latin-italic text-sm sm:text-[15px] text-zinc-300 flex flex-col items-center">
                    <li>
                      <button
                        type="button"
                        onClick={() => navigateToTab('houses')}
                        className="hover:text-[#F5E6B8] transition-colors cursor-pointer text-center py-0.5"
                      >
                        {t.footer.explore11Houses}
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => navigateToTab('apex')}
                        className="hover:text-[#F5E6B8] transition-colors cursor-pointer text-center py-0.5"
                      >
                        {t.footer.apexShowcase}
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => navigateToInvoice('')}
                        className="hover:text-[#F5E6B8] transition-colors cursor-pointer text-center py-0.5"
                      >
                        {t.footer.privateInvoiceLink}
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => setReturnPolicyModalOpen(true)}
                        className="hover:text-[#F5E6B8] transition-colors cursor-pointer text-center py-0.5"
                      >
                        {t.footer.returnPolicyLink}
                      </button>
                    </li>
                  </ul>
                </div>

                <div className="space-y-3.5 flex flex-col items-center w-full">
                  <p className="font-brand text-xs uppercase tracking-[0.22em] text-[#E5C87E] font-semibold">
                    {t.footer.conciergeB2bTitle}
                  </p>
                  <ul
                    className="flex flex-col items-center gap-[12px] w-full not-italic text-[13px] text-zinc-200"
                    data-testid="footer-concierge-b2b-list"
                  >
                    <li className="w-full flex justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          setPendingInquiry(null);
                          setEmailGatewayOpen(true);
                        }}
                        title={t.footer.emailConciergeAccess}
                        className="inline-flex items-center justify-center gap-2 h-8 px-3.5 rounded-full bg-white/[0.025] hover:bg-[#D4AF37]/12 border border-[#D4AF37]/25 hover:border-[#E5C87E]/65 text-[13px] font-sans font-normal not-italic text-zinc-200 hover:text-[#F5E6B8] no-underline whitespace-nowrap transition-all cursor-pointer"
                        data-testid="footer-email-concierge-link"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#E5C87E] shrink-0" />
                        <span>{siteSettings.conciergeEmail}</span>
                      </button>
                    </li>
                    <li className="w-full flex justify-center">
                      <button
                        type="button"
                        onClick={() => setB2BModalOpen(true)}
                        className="inline-flex items-center justify-center gap-2 h-8 px-3.5 rounded-full bg-white/[0.025] hover:bg-[#D4AF37]/12 border border-[#D4AF37]/25 hover:border-[#E5C87E]/65 text-[13px] font-sans font-normal not-italic text-zinc-200 hover:text-[#F5E6B8] no-underline whitespace-nowrap transition-all cursor-pointer"
                        data-testid="footer-b2b-link"
                      >
                        <Handshake className="w-3.5 h-3.5 text-[#E5C87E] shrink-0" />
                        <span>{t.footer.b2bWholesaleLink}</span>
                      </button>
                    </li>
                    <li className="w-full flex justify-center">
                      <a
                        href={officialInstagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 h-8 px-3.5 rounded-full bg-white/[0.025] hover:bg-[#D4AF37]/12 border border-[#D4AF37]/25 hover:border-[#E5C87E]/65 text-[13px] font-sans font-normal not-italic text-zinc-200 hover:text-[#F5E6B8] no-underline whitespace-nowrap transition-all cursor-pointer"
                        data-testid="footer-instagram-link"
                      >
                        <Instagram className="w-3.5 h-3.5 text-[#E5C87E] shrink-0" />
                        <span>{t.footer.instagramLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#E5C87E] shrink-0" />
                      </a>
                    </li>
                    <li className="w-full flex justify-center">
                      <a
                        href={generalConciergeWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 h-8 px-3.5 rounded-full bg-white/[0.025] hover:bg-[#D4AF37]/12 border border-[#D4AF37]/25 hover:border-[#E5C87E]/65 text-[13px] font-sans font-normal not-italic text-zinc-200 hover:text-[#F5E6B8] no-underline whitespace-nowrap transition-all cursor-pointer"
                        data-testid="footer-whatsapp-link"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#E5C87E] shrink-0" />
                        <span>{t.footer.whatsappLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#E5C87E] shrink-0" />
                      </a>
                    </li>
                    <li className="w-full flex justify-center">
                      <a
                        href={generalConciergeTgUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 h-8 px-3.5 rounded-full bg-white/[0.025] hover:bg-[#D4AF37]/12 border border-[#D4AF37]/25 hover:border-[#E5C87E]/65 text-[13px] font-sans font-normal not-italic text-zinc-200 hover:text-[#F5E6B8] no-underline whitespace-nowrap transition-all cursor-pointer"
                        data-testid="footer-telegram-link"
                      >
                        <Send className="w-3.5 h-3.5 text-[#E5C87E] shrink-0" />
                        <span>{t.footer.telegramLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#E5C87E] shrink-0" />
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal variant="up" delayMs={140}>
            <div className="mt-10 sm:mt-12 pt-7 border-t border-[#D4AF37]/20 flex flex-col items-center justify-center gap-2 text-center">
              <p className="font-editorial text-xs sm:text-sm text-zinc-400">
                © 2026 VORVAN — LIFESTYLE FOR EVERYONE. {t.footer.rightsReserved}
              </p>
              <p
                className="font-brand text-[9px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#B8AA8E] whitespace-nowrap"
                data-testid="footer-copyright-subline"
              >
                PRIVATE FRAGRANCE CURATION · VORVANOFFICIAL.COM
              </p>
            </div>
          </ScrollReveal>
        </div>
      </footer>

      {/* 6-TAB UNIFORM BOTTOM NAVIGATION BAR (HIDDEN WHILE SPLASH SCREEN IS OPEN) */}
      {!showSplash && (
        <nav
          aria-label="Mobile Bottom Navigation"
          data-testid="bottom-navigation-bar"
          className="vorvan-bottom-nav-bar fixed bottom-0 left-0 right-0 z-50 h-16 bg-[#0B0A0E] border-t border-[#D4AF37]/35 grid grid-cols-6 items-center px-1 sm:px-4"
        >
        <button
          type="button"
          onClick={() => navigateToTab('showroom')}
          data-testid="bottom-nav-showroom"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 px-0.5 min-w-0 cursor-pointer transition-colors ${
            route.view === 'showroom'
              ? 'text-[#E5C87E]'
              : 'text-zinc-400 hover:text-[#E5C87E]'
          }`}
        >
          <Sparkles className="w-[18px] h-[18px] shrink-0" />
          <span className="font-brand text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap leading-none">
            {t.nav.mobileShowroom}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigateToTab('apex')}
          data-testid="bottom-nav-apex"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 px-0.5 min-w-0 cursor-pointer transition-colors ${
            route.view === 'apex'
              ? 'text-[#E5C87E]'
              : 'text-zinc-400 hover:text-[#E5C87E]'
          }`}
        >
          <Crown className="w-[18px] h-[18px] shrink-0" />
          <span className="font-brand text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap leading-none">
            {t.nav.mobileApex}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigateToTab('urban')}
          data-testid="bottom-nav-urban"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 px-0.5 min-w-0 cursor-pointer transition-colors ${
            route.view === 'urban'
              ? 'text-[#E5C87E]'
              : 'text-zinc-400 hover:text-[#E5C87E]'
          }`}
        >
          <Gem className="w-[18px] h-[18px] shrink-0" />
          <span className="font-brand text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap leading-none">
            {t.nav.mobileUrban}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigateToTab('houses')}
          data-testid="bottom-nav-houses"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 px-0.5 min-w-0 cursor-pointer transition-colors ${
            route.view === 'houses'
              ? 'text-[#E5C87E]'
              : 'text-zinc-400 hover:text-[#E5C87E]'
          }`}
        >
          <Compass className="w-[18px] h-[18px] shrink-0" />
          <span className="font-brand text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap leading-none">
            {t.nav.mobileHouses}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigateToTrack('')}
          data-testid="bottom-nav-track"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 px-0.5 min-w-0 cursor-pointer transition-colors ${
            route.view === 'track'
              ? 'text-[#E5C87E]'
              : 'text-zinc-400 hover:text-[#E5C87E]'
          }`}
        >
          <PackageSearch className="w-[18px] h-[18px] shrink-0" />
          <span className="font-brand text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap leading-none">
            {t.nav.mobileTrack}
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigateToInvoice('')}
          data-testid="bottom-nav-invoice"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 px-0.5 min-w-0 cursor-pointer transition-colors ${
            route.view === 'invoice'
              ? 'text-[#E5C87E]'
              : 'text-zinc-400 hover:text-[#E5C87E]'
          }`}
        >
          <FileCheck2 className="w-[18px] h-[18px] shrink-0" />
          <span className="font-brand text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap leading-none">
            {t.nav.mobileInvoice}
          </span>
        </button>
      </nav>
      )}

      {/* MODALS */}
      <FragranceDossierModal
        fragrance={selectedDossier?.fragrance || null}
        initialVolume={selectedDossier?.volume}
        registeredEmail={registeredEmail}
        locale={locale}
        fxRates={fxRates}
        onClose={() => setSelectedDossier(null)}
        onRequireEmailGateway={(frag, vol) => {
          setSelectedDossier(null);
          setPendingInquiry({ fragrance: frag, volume: vol });
          setEmailGatewayOpen(true);
        }}
      />

      <EmailGatewayModal
        isOpen={emailGatewayOpen}
        pendingFragrance={pendingInquiry}
        conciergeEmail={siteSettings.conciergeEmail}
        locale={locale}
        onClose={() => setEmailGatewayOpen(false)}
        onSuccessRegister={handleEmailRegistered}
      />

      <AdminEmailRegistryModal
        isOpen={adminLogModalOpen}
        leads={emailLeads}
        settings={siteSettings}
        customOrders={customOrders}
        onClose={() => setAdminLogModalOpen(false)}
        onUpdateSettings={handleUpdateSiteSettings}
        onCreateCustomOrder={handleCreateCustomOrder}
        onUpdateCustomOrderStage={handleUpdateCustomOrderStage}
        onUpdateCustomOrderStatus={handleUpdateCustomOrderStatus}
        onUpdateCustomOrderResi={handleUpdateCustomOrderResi}
        onUpdateCustomOrderPricing={handleUpdateCustomOrderPricing}
        onDeleteCustomOrder={handleDeleteCustomOrder}
        onDeleteLead={handleDeleteEmailLead}
        onOpenInvoicePreview={(invId, smartOrd) =>
          navigateToInvoice(invId, smartOrd)
        }
        onOpenTrackingPreview={(q, smartOrd) => navigateToTrack(q, smartOrd)}
        onSyncCloud={syncFromCloudVault}
      />

      {returnPolicyModalOpen && (
        <ReturnPolicyContent
          isModal={true}
          onClose={() => setReturnPolicyModalOpen(false)}
          locale={locale}
        />
      )}

      <B2BWholesaleModal
        isOpen={b2bModalOpen}
        locale={locale}
        onClose={() => setB2BModalOpen(false)}
      />
    </div>
  );
}
