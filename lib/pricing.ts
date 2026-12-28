export type CurrencyCode =
  | 'USD'
  | 'DOP'
  | 'MXN'
  | 'COP'
  | 'ARS'
  | 'CLP'
  | 'PEN'
  | 'BRL'
  | 'UYU'
  | 'PYG'
  | 'BOB'
  | 'CRC'
  | 'GTQ'
  | 'HNL'
  | 'NIO'
  | 'CAD'
  | 'EUR'
  | 'GBP'
  | 'CHF'
  | 'NOK'
  | 'SEK'
  | 'PLN';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  /** Increment used to round converted prices cleanly (no decimals). */
  roundStep: number;
  /** Static reference rate (units of currency per 1 USD) used if live API fails. */
  fallbackRate: number;
}

export const CURRENCY_CONFIG: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', roundStep: 1, fallbackRate: 1 },
  DOP: { code: 'DOP', symbol: 'RD$', roundStep: 10, fallbackRate: 60.5 },
  MXN: { code: 'MXN', symbol: '$', roundStep: 10, fallbackRate: 20.2 },
  COP: { code: 'COP', symbol: '$', roundStep: 1000, fallbackRate: 4200 },
  ARS: { code: 'ARS', symbol: '$', roundStep: 100, fallbackRate: 1050 },
  CLP: { code: 'CLP', symbol: '$', roundStep: 100, fallbackRate: 980 },
  PEN: { code: 'PEN', symbol: 'S/', roundStep: 1, fallbackRate: 3.75 },
  BRL: { code: 'BRL', symbol: 'R$', roundStep: 1, fallbackRate: 5.8 },
  UYU: { code: 'UYU', symbol: '$U', roundStep: 10, fallbackRate: 42.5 },
  PYG: { code: 'PYG', symbol: '₲', roundStep: 1000, fallbackRate: 7800 },
  BOB: { code: 'BOB', symbol: 'Bs.', roundStep: 1, fallbackRate: 6.91 },
  CRC: { code: 'CRC', symbol: '₡', roundStep: 100, fallbackRate: 510 },
  GTQ: { code: 'GTQ', symbol: 'Q', roundStep: 1, fallbackRate: 7.72 },
  HNL: { code: 'HNL', symbol: 'L', roundStep: 1, fallbackRate: 25.3 },
  NIO: { code: 'NIO', symbol: 'C$', roundStep: 10, fallbackRate: 36.8 },
  CAD: { code: 'CAD', symbol: 'CA$', roundStep: 1, fallbackRate: 1.4 },
  EUR: { code: 'EUR', symbol: '€', roundStep: 1, fallbackRate: 0.92 },
  GBP: { code: 'GBP', symbol: '£', roundStep: 1, fallbackRate: 0.79 },
  CHF: { code: 'CHF', symbol: 'CHF ', roundStep: 1, fallbackRate: 0.88 },
  NOK: { code: 'NOK', symbol: 'kr', roundStep: 10, fallbackRate: 11.0 },
  SEK: { code: 'SEK', symbol: 'kr', roundStep: 10, fallbackRate: 10.9 },
  PLN: { code: 'PLN', symbol: 'zł', roundStep: 1, fallbackRate: 4.05 },
};

/**
 * ISO 3166-1 alpha-2 country code → supported local currency code.
 * Unmapped countries intentionally fall back to USD.
 */
export const COUNTRY_TO_CURRENCY: Record<string, CurrencyCode> = {
  // Americas
  US: 'USD',
  PR: 'USD',
  EC: 'USD',
  SV: 'USD',
  PA: 'USD',
  VI: 'USD',
  DO: 'DOP',
  MX: 'MXN',
  CO: 'COP',
  AR: 'ARS',
  CL: 'CLP',
  PE: 'PEN',
  BR: 'BRL',
  UY: 'UYU',
  PY: 'PYG',
  BO: 'BOB',
  CR: 'CRC',
  GT: 'GTQ',
  HN: 'HNL',
  NI: 'NIO',
  CA: 'CAD',

  // Eurozone
  ES: 'EUR',
  FR: 'EUR',
  DE: 'EUR',
  IT: 'EUR',
  PT: 'EUR',
  NL: 'EUR',
  BE: 'EUR',
  AT: 'EUR',
  IE: 'EUR',
  FI: 'EUR',
  GR: 'EUR',
  LU: 'EUR',
  SK: 'EUR',
  SI: 'EUR',
  EE: 'EUR',
  LV: 'EUR',
  LT: 'EUR',
  CY: 'EUR',
  MT: 'EUR',
  HR: 'EUR',

  // Other European currencies
  GB: 'GBP',
  CH: 'CHF',
  NO: 'NOK',
  SE: 'SEK',
  PL: 'PLN',
};

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  'America/Santo_Domingo': 'DO',
  'America/Mexico_City': 'MX',
  'America/Cancun': 'MX',
  'America/Monterrey': 'MX',
  'America/Tijuana': 'MX',
  'America/Merida': 'MX',
  'America/Chihuahua': 'MX',
  'America/Hermosillo': 'MX',
  'America/Mazatlan': 'MX',
  'America/Bogota': 'CO',
  'America/Santiago': 'CL',
  'America/Punta_Arenas': 'CL',
  'Pacific/Easter': 'CL',
  'America/Lima': 'PE',
  'America/Sao_Paulo': 'BR',
  'America/Rio_Branco': 'BR',
  'America/Manaus': 'BR',
  'America/Recife': 'BR',
  'America/Fortaleza': 'BR',
  'America/Bahia': 'BR',
  'America/Belem': 'BR',
  'America/Montevideo': 'UY',
  'America/Asuncion': 'PY',
  'America/La_Paz': 'BO',
  'America/Costa_Rica': 'CR',
  'America/Guatemala': 'GT',
  'America/Tegucigalpa': 'HN',
  'America/Managua': 'NI',
  'America/Guayaquil': 'EC',
  'Pacific/Galapagos': 'EC',
  'America/El_Salvador': 'SV',
  'America/Panama': 'PA',
  'America/Puerto_Rico': 'PR',
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Phoenix': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Montreal': 'CA',
  'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA',
  'America/Halifax': 'CA',
  'Europe/Madrid': 'ES',
  'Atlantic/Canary': 'ES',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Rome': 'IT',
  'Europe/Lisbon': 'PT',
  'Europe/Amsterdam': 'NL',
  'Europe/Brussels': 'BE',
  'Europe/Vienna': 'AT',
  'Europe/Dublin': 'IE',
  'Europe/Helsinki': 'FI',
  'Europe/Athens': 'GR',
  'Europe/Luxembourg': 'LU',
  'Europe/Bratislava': 'SK',
  'Europe/Ljubljana': 'SI',
  'Europe/Tallinn': 'EE',
  'Europe/Riga': 'LV',
  'Europe/Vilnius': 'LT',
  'Europe/Nicosia': 'CY',
  'Europe/Malta': 'MT',
  'Europe/Zagreb': 'HR',
  'Europe/London': 'GB',
  'Europe/Zurich': 'CH',
  'Europe/Oslo': 'NO',
  'Europe/Stockholm': 'SE',
  'Europe/Warsaw': 'PL',
};

const IP_GEO_TIMEOUT_MS = 2000;
const EXCHANGE_RATE_TIMEOUT_MS = 2000;
const CACHE_STORAGE_KEY = 'lb_local_pricing_v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export interface ResolvedLocalPricing {
  countryCode: string | null;
  currency: CurrencyCode;
  rate: number;
  source: 'default' | 'ip' | 'timezone' | 'language';
}

export const DEFAULT_PRICING: ResolvedLocalPricing = {
  countryCode: null,
  currency: 'USD',
  rate: 1,
  source: 'default',
};

export interface FormattedPrice {
  currency: CurrencyCode;
  /** Numeric rounded amount in the active currency. */
  amount: number;
  /** Symbol + grouped integer (e.g. "$44", "RD$2,660", "€40"). */
  displayAmount: string;
  /** Suffix shown alongside the amount (e.g. "USD / mes", "DOP / mes"). */
  suffix: string;
  /** True when active currency differs from USD. */
  isConverted: boolean;
  /** Subtle USD reference text when converted (e.g. "≈ $44 USD / mes"). */
  usdReference: string | null;
}

export function getCurrencyForCountry(
  countryCode: string | null | undefined
): CurrencyCode {
  if (!countryCode || typeof countryCode !== 'string') {
    return 'USD';
  }
  const normalized = countryCode.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized)) {
    return 'USD';
  }
  return COUNTRY_TO_CURRENCY[normalized] ?? 'USD';
}

export function roundLocalPrice(
  rawAmount: number,
  currency: CurrencyCode
): number {
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    return 0;
  }
  const step = CURRENCY_CONFIG[currency].roundStep;
  if (step <= 1) {
    return Math.round(rawAmount);
  }
  return Math.round(rawAmount / step) * step;
}

export function formatPlanPrice(
  usdPrice: number,
  pricing: ResolvedLocalPricing
): FormattedPrice {
  const safeUsd = Number.isFinite(usdPrice) && usdPrice > 0 ? usdPrice : 0;
  const currency = pricing.currency in CURRENCY_CONFIG ? pricing.currency : 'USD';
  const meta = CURRENCY_CONFIG[currency];
  const validRate =
    currency === 'USD'
      ? 1
      : Number.isFinite(pricing.rate) && pricing.rate > 0
        ? pricing.rate
        : meta.fallbackRate;

  const amount =
    currency === 'USD'
      ? Math.round(safeUsd)
      : roundLocalPrice(safeUsd * validRate, currency);

  const grouped = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(amount);

  const isConverted = currency !== 'USD';

  return {
    currency,
    amount,
    displayAmount: `${meta.symbol}${grouped}`,
    suffix: `${meta.code} / mes`,
    isConverted,
    usdReference: isConverted ? `≈ $${Math.round(safeUsd)} USD / mes` : null,
  };
}

export function detectCountryFromTimeZone(): string | null {
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timeZone) return null;
    if (timeZone in TIMEZONE_TO_COUNTRY) {
      return TIMEZONE_TO_COUNTRY[timeZone];
    }
    if (timeZone.startsWith('America/Argentina/')) {
      return 'AR';
    }
    return null;
  } catch {
    return null;
  }
}

export function detectCountryFromLanguage(): string | null {
  try {
    const candidates: string[] = [];
    if (typeof navigator !== 'undefined') {
      if (Array.isArray(navigator.languages)) {
        candidates.push(...navigator.languages);
      }
      if (navigator.language) {
        candidates.push(navigator.language);
      }
    }

    for (const locale of candidates) {
      const match = locale.match(/^[a-z]{2,3}[-_]([A-Za-z]{2})(?:[-_]|$)/);
      if (match?.[1]) {
        const region = match[1].toUpperCase();
        if (region in COUNTRY_TO_CURRENCY) {
          return region;
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
  accept: string
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: accept },
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

async function detectCountryFromIp(): Promise<string | null> {
  try {
    const response = await fetchWithTimeout(
      'https://ipapi.co/country/',
      IP_GEO_TIMEOUT_MS,
      'text/plain'
    );
    if (!response.ok) return null;
    const text = (await response.text()).trim().toUpperCase();
    return /^[A-Z]{2}$/.test(text) ? text : null;
  } catch {
    return null;
  }
}

async function fetchLiveUsdRate(currency: CurrencyCode): Promise<number> {
  const fallback = CURRENCY_CONFIG[currency].fallbackRate;
  if (currency === 'USD') {
    return 1;
  }

  try {
    const response = await fetchWithTimeout(
      'https://open.er-api.com/v6/latest/USD',
      EXCHANGE_RATE_TIMEOUT_MS,
      'application/json'
    );
    if (!response.ok) return fallback;

    const data = (await response.json()) as {
      result?: unknown;
      rates?: Record<string, unknown>;
    } | null;

    if (!data || data.result !== 'success' || !data.rates) {
      return fallback;
    }

    const rawRate = data.rates[currency];
    if (
      typeof rawRate === 'number' &&
      Number.isFinite(rawRate) &&
      rawRate > 0 &&
      rawRate < 1_000_000
    ) {
      return rawRate;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

interface CachedPricingEntry {
  pricing: ResolvedLocalPricing;
  timestamp: number;
}

function readCachedPricing(): ResolvedLocalPricing | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return null;
    }
    const raw = window.sessionStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPricingEntry | null;
    if (!parsed || typeof parsed.timestamp !== 'number' || !parsed.pricing) {
      return null;
    }
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) {
      return null;
    }
    const { currency, rate, countryCode, source } = parsed.pricing;
    if (!(currency in CURRENCY_CONFIG)) return null;
    if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
      return null;
    }
    return {
      countryCode: typeof countryCode === 'string' ? countryCode : null,
      currency,
      rate,
      source:
        source === 'ip' ||
        source === 'timezone' ||
        source === 'language' ||
        source === 'default'
          ? source
          : 'default',
    };
  } catch {
    return null;
  }
}

function writeCachedPricing(pricing: ResolvedLocalPricing): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return;
    }
    const entry: CachedPricingEntry = {
      pricing,
      timestamp: Date.now(),
    };
    window.sessionStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export async function resolveLocalPricing(): Promise<ResolvedLocalPricing> {
  const cached = readCachedPricing();
  if (cached) {
    return cached;
  }

  // 1. Try fast IP geolocation (~2s timeout)
  let countryCode = await detectCountryFromIp();
  let source: ResolvedLocalPricing['source'] = countryCode ? 'ip' : 'default';

  // 2. Fall back to device timezone
  if (!countryCode) {
    countryCode = detectCountryFromTimeZone();
    if (countryCode) {
      source = 'timezone';
    }
  }

  // 3. Fall back to navigator.language region
  if (!countryCode) {
    countryCode = detectCountryFromLanguage();
    if (countryCode) {
      source = 'language';
    }
  }

  const currency = getCurrencyForCountry(countryCode);
  if (currency === 'USD') {
    const resolved: ResolvedLocalPricing = {
      countryCode,
      currency: 'USD',
      rate: 1,
      source,
    };
    if (countryCode) {
      writeCachedPricing(resolved);
    }
    return resolved;
  }

  const rate = await fetchLiveUsdRate(currency);
  const resolved: ResolvedLocalPricing = {
    countryCode,
    currency,
    rate,
    source,
  };
  writeCachedPricing(resolved);
  return resolved;
}
