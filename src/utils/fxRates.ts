import type { SupportedLocale } from '../i18n/translations';

export const VORVAN_FX_RATES_STORAGE_KEY = 'vorvan_live_fx_rates_v1';

export type FxRateSource = 'live-primary' | 'live-backup' | 'cached' | 'fallback';

export interface FxRates {
  USD: number;
  EUR: number;
  AED: number;
  CNY: number;
  updatedAt: number;
  source: FxRateSource;
}

export const DEFAULT_FX_RATES: FxRates = {
  USD: 1 / 16000,
  EUR: 1 / 17200,
  AED: 1 / 4350,
  CNY: 1 / 2200,
  updatedAt: 0,
  source: 'fallback',
};

export const FX_PRIMARY_ENDPOINT = 'https://open.er-api.com/v6/latest/IDR';
export const FX_BACKUP_ENDPOINT =
  'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/idr.json';

function isValidRate(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val) && val > 0 && val < 1;
}

export function normalizeFxRates(
  partial?: Partial<FxRates> | null,
  fallbackSource: FxRateSource = 'fallback'
): FxRates {
  if (!partial) return { ...DEFAULT_FX_RATES };
  return {
    USD: isValidRate(partial.USD) ? partial.USD : DEFAULT_FX_RATES.USD,
    EUR: isValidRate(partial.EUR) ? partial.EUR : DEFAULT_FX_RATES.EUR,
    AED: isValidRate(partial.AED) ? partial.AED : DEFAULT_FX_RATES.AED,
    CNY: isValidRate(partial.CNY) ? partial.CNY : DEFAULT_FX_RATES.CNY,
    updatedAt:
      typeof partial.updatedAt === 'number' && Number.isFinite(partial.updatedAt)
        ? partial.updatedAt
        : 0,
    source: partial.source || fallbackSource,
  };
}

export function loadCachedFxRates(): FxRates {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(VORVAN_FX_RATES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FxRates>;
        const normalized = normalizeFxRates(parsed, 'cached');
        return {
          ...normalized,
          source: parsed.source || 'cached',
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return { ...DEFAULT_FX_RATES };
}

export function saveCachedFxRates(rates: FxRates): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(
        VORVAN_FX_RATES_STORAGE_KEY,
        JSON.stringify(rates)
      );
    }
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchLiveFxRates(
  fetchImpl: typeof fetch = fetch
): Promise<FxRates> {
  // 1. Primary endpoint: open.er-api.com (no API key needed)
  try {
    const controller =
      typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller
      ? setTimeout(() => controller.abort(), 5000)
      : null;
    const res = await fetchImpl(
      FX_PRIMARY_ENDPOINT,
      controller ? { signal: controller.signal } : undefined
    );
    if (timer) clearTimeout(timer);

    if (res && res.ok) {
      const json = (await res.json()) as {
        result?: string;
        rates?: Record<string, number>;
      };
      const r = json?.rates;
      if (r && isValidRate(r.USD) && isValidRate(r.EUR)) {
        const liveRates: FxRates = normalizeFxRates(
          {
            USD: r.USD,
            EUR: r.EUR,
            AED: r.AED,
            CNY: r.CNY,
            updatedAt: Date.now(),
            source: 'live-primary',
          },
          'live-primary'
        );
        saveCachedFxRates(liveRates);
        return liveRates;
      }
    }
  } catch {
    // Fall through to backup endpoint
  }

  // 2. Backup endpoint: jsDelivr currency-api (no API key needed)
  try {
    const controller =
      typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller
      ? setTimeout(() => controller.abort(), 5000)
      : null;
    const res = await fetchImpl(
      FX_BACKUP_ENDPOINT,
      controller ? { signal: controller.signal } : undefined
    );
    if (timer) clearTimeout(timer);

    if (res && res.ok) {
      const json = (await res.json()) as {
        idr?: Record<string, number>;
      };
      const idrMap = json?.idr;
      if (idrMap && isValidRate(idrMap.usd) && isValidRate(idrMap.eur)) {
        const backupRates: FxRates = normalizeFxRates(
          {
            USD: idrMap.usd,
            EUR: idrMap.eur,
            AED: idrMap.aed,
            CNY: idrMap.cny,
            updatedAt: Date.now(),
            source: 'live-backup',
          },
          'live-backup'
        );
        saveCachedFxRates(backupRates);
        return backupRates;
      }
    }
  } catch {
    // Fall through to cached or default fallback
  }

  const cached = loadCachedFxRates();
  if (cached.updatedAt > 0) {
    return {
      ...cached,
      source: 'cached',
    };
  }
  return { ...DEFAULT_FX_RATES };
}

export function getCurrencyCodeForLocale(locale: SupportedLocale): string {
  switch (locale) {
    case 'EN':
      return 'USD';
    case 'FR':
      return 'EUR';
    case 'AR':
      return 'AED';
    case 'ZH':
      return 'CNY';
    case 'ID':
    default:
      return 'IDR';
  }
}

export function formatLiveFxRateDisplay(
  locale: SupportedLocale,
  rates: FxRates = DEFAULT_FX_RATES
): string {
  const effective = normalizeFxRates(rates);
  const formatRp = (idrVal: number): string => {
    const rounded = Math.round(idrVal);
    return `Rp ${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  };

  switch (locale) {
    case 'EN':
      return `1 USD = ${formatRp(1 / effective.USD)}`;
    case 'FR':
      return `1 EUR = ${formatRp(1 / effective.EUR)}`;
    case 'AR':
      return `1 AED = ${formatRp(1 / effective.AED)}`;
    case 'ZH':
      return `1 CNY = ${formatRp(1 / effective.CNY)}`;
    case 'ID':
    default:
      return `1 USD ≈ ${formatRp(1 / effective.USD)}`;
  }
}
