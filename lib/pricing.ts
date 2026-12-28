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
  | 'AUD'
  | 'JPY'
  | 'EUR'
  | 'GBP'
  | 'CHF'
  | 'NOK'
  | 'SEK'
  | 'PLN';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  /** Locale passed to Intl.NumberFormat for idiomatic grouping & symbol placement. */
  locale: string;
  /** Human-friendly label shown in the manual currency selector. */
  label: string;
  /** Decimal digits displayed in UI (0 for clean subscription pricing). */
  decimals: 0 | 2;
  /** Increment used to round converted prices cleanly (no ugly decimals). */
  roundStep: number;
  /** Static reference rate (units of currency per 1 USD). */
  fallbackRate: number;
}

export const CURRENCY_CONFIG: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD · Dólar (US)', decimals: 0, roundStep: 1, fallbackRate: 1 },
  DOP: { code: 'DOP', symbol: 'RD$', locale: 'es-DO', label: 'DOP · Peso dominicano (DO)', decimals: 0, roundStep: 10, fallbackRate: 60.5 },
  MXN: { code: 'MXN', symbol: '$', locale: 'es-MX', label: 'MXN · Peso mexicano (MX)', decimals: 0, roundStep: 10, fallbackRate: 20.2 },
  COP: { code: 'COP', symbol: '$', locale: 'es-CO', label: 'COP · Peso colombiano (CO)', decimals: 0, roundStep: 1000, fallbackRate: 4200 },
  ARS: { code: 'ARS', symbol: '$', locale: 'es-AR', label: 'ARS · Peso argentino (AR)', decimals: 0, roundStep: 100, fallbackRate: 1050 },
  CLP: { code: 'CLP', symbol: '$', locale: 'es-CL', label: 'CLP · Peso chileno (CL)', decimals: 0, roundStep: 100, fallbackRate: 980 },
  PEN: { code: 'PEN', symbol: 'S/', locale: 'es-PE', label: 'PEN · Sol peruano (PE)', decimals: 0, roundStep: 1, fallbackRate: 3.75 },
  BRL: { code: 'BRL', symbol: 'R$', locale: 'pt-BR', label: 'BRL · Real brasileño (BR)', decimals: 0, roundStep: 1, fallbackRate: 5.8 },
  UYU: { code: 'UYU', symbol: '$U', locale: 'es-UY', label: 'UYU · Peso uruguayo (UY)', decimals: 0, roundStep: 10, fallbackRate: 42.5 },
  PYG: { code: 'PYG', symbol: '₲', locale: 'es-PY', label: 'PYG · Guaraní (PY)', decimals: 0, roundStep: 1000, fallbackRate: 7800 },
  BOB: { code: 'BOB', symbol: 'Bs.', locale: 'es-BO', label: 'BOB · Boliviano (BO)', decimals: 0, roundStep: 1, fallbackRate: 6.91 },
  CRC: { code: 'CRC', symbol: '₡', locale: 'es-CR', label: 'CRC · Colón costarricense (CR)', decimals: 0, roundStep: 100, fallbackRate: 510 },
  GTQ: { code: 'GTQ', symbol: 'Q', locale: 'es-GT', label: 'GTQ · Quetzal (GT)', decimals: 0, roundStep: 1, fallbackRate: 7.72 },
  HNL: { code: 'HNL', symbol: 'L', locale: 'es-HN', label: 'HNL · Lempira (HN)', decimals: 0, roundStep: 1, fallbackRate: 25.3 },
  NIO: { code: 'NIO', symbol: 'C$', locale: 'es-NI', label: 'NIO · Córdoba (NI)', decimals: 0, roundStep: 10, fallbackRate: 36.8 },
  CAD: { code: 'CAD', symbol: 'CA$', locale: 'en-CA', label: 'CAD · Dólar canadiense (CA)', decimals: 0, roundStep: 1, fallbackRate: 1.4 },
  AUD: { code: 'AUD', symbol: 'A$', locale: 'en-AU', label: 'AUD · Dólar australiano (AU)', decimals: 0, roundStep: 1, fallbackRate: 1.55 },
  JPY: { code: 'JPY', symbol: '¥', locale: 'ja-JP', label: 'JPY · Yen japonés (JP)', decimals: 0, roundStep: 100, fallbackRate: 155 },
  EUR: { code: 'EUR', symbol: '€', locale: 'es-ES', label: 'EUR · Euro (EU)', decimals: 0, roundStep: 1, fallbackRate: 0.92 },
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'GBP · Libra esterlina (GB)', decimals: 0, roundStep: 1, fallbackRate: 0.79 },
  CHF: { code: 'CHF', symbol: 'CHF', locale: 'de-CH', label: 'CHF · Franco suizo (CH)', decimals: 0, roundStep: 1, fallbackRate: 0.88 },
  NOK: { code: 'NOK', symbol: 'kr', locale: 'nb-NO', label: 'NOK · Corona noruega (NO)', decimals: 0, roundStep: 10, fallbackRate: 11.0 },
  SEK: { code: 'SEK', symbol: 'kr', locale: 'sv-SE', label: 'SEK · Corona sueca (SE)', decimals: 0, roundStep: 10, fallbackRate: 10.9 },
  PLN: { code: 'PLN', symbol: 'zł', locale: 'pl-PL', label: 'PLN · Zloty polaco (PL)', decimals: 0, roundStep: 1, fallbackRate: 4.05 },
};

/**
 * Curated currency options displayed in the manual selector pill.
 */
export const CURRENCY_SELECTOR_OPTIONS: readonly CurrencyCode[] = [
  'USD',
  'DOP',
  'MXN',
  'COP',
  'ARS',
  'CLP',
  'PEN',
  'BRL',
  'EUR',
  'GBP',
  'CAD',
  'AUD',
  'JPY',
  'CHF',
  'UYU',
  'CRC',
  'GTQ',
] as const;

export interface PlanOption {
  id: string;
  name: string;
  frequency: string;
  /** Single source of truth: monthly base price in USD. */
  baseUsd: number;
  summary: string;
  features: string[];
  highlighted?: boolean;
}

/**
 * Single Source of Truth for LingoBridge monthly plans and USD base prices.
 */
export const PLAN_CATALOG: readonly PlanOption[] = [
  {
    id: 'basico',
    name: 'Plan Básico',
    frequency: '2 clases por semana',
    baseUsd: 44,
    summary: 'Ideal para mantener constancia y ganar seguridad al hablar.',
    features: [
      '8 clases en vivo 1 a 1 al mes',
      'Profesor fijo asignado a tu nivel',
      'Notas y seguimiento de cada sesión',
      'Sin permanencia mínima',
    ],
  },
  {
    id: 'intensivo',
    name: 'Plan Intensivo',
    frequency: '3 clases por semana',
    baseUsd: 69,
    summary: 'Equilibrio entre ritmo de práctica y avance visible mes a mes.',
    features: [
      '12 clases en vivo 1 a 1 al mes',
      'Profesor fijo asignado a tu objetivo',
      'Material enfocado en conversación real',
      'Prioridad en reprogramación horaria',
    ],
    highlighted: true,
  },
  {
    id: 'conversacional-pro',
    name: 'Plan Conversacional Pro',
    frequency: '4 clases por semana',
    baseUsd: 94,
    summary: 'Pensado para entrevistas, trabajo remoto o metas a corto plazo.',
    features: [
      '16 clases en vivo 1 a 1 al mes',
      'Enfoque intensivo en fluidez y pronunciación',
      'Simulacros laborales y presentaciones',
      'Seguimiento mensual personalizado',
    ],
  },
] as const;

export function getPlanByNameOrId(
  identifier: string | null | undefined
): PlanOption | null {
  if (!identifier) return null;
  const normalized = identifier.trim().toLowerCase();
  if (!normalized) return null;
  return (
    PLAN_CATALOG.find(
      (plan) =>
        plan.id.toLowerCase() === normalized ||
        plan.name.toLowerCase() === normalized
    ) ?? null
  );
}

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

  // Asia-Pacific
  AU: 'AUD',
  JP: 'JPY',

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

const CURRENCY_DEFAULT_COUNTRY: Record<CurrencyCode, string> = {
  USD: 'US',
  DOP: 'DO',
  MXN: 'MX',
  COP: 'CO',
  ARS: 'AR',
  CLP: 'CL',
  PEN: 'PE',
  BRL: 'BR',
  UYU: 'UY',
  PYG: 'PY',
  BOB: 'BO',
  CRC: 'CR',
  GTQ: 'GT',
  HNL: 'HN',
  NIO: 'NI',
  CAD: 'CA',
  AUD: 'AU',
  JPY: 'JP',
  EUR: 'ES',
  GBP: 'GB',
  CHF: 'CH',
  NOK: 'NO',
  SEK: 'SE',
  PLN: 'PL',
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
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Adelaide': 'AU',
  'Asia/Tokyo': 'JP',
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
const FX_RATES_CACHE_KEY = 'lb_fx_rates_v2';
const COUNTRY_CACHE_KEY = 'lb_country_v2';
export const CURRENCY_OVERRIDE_KEY = 'lb_currency_override_v1';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_SANE_FX_RATE = 1_000_000;

export type PricingDetectionSource =
  | 'default'
  | 'manual'
  | 'ip'
  | 'timezone'
  | 'language';

export type ExchangeRateSource = 'default' | 'live' | 'cache' | 'fallback';

export interface ResolvedLocalPricing {
  countryCode: string | null;
  currency: CurrencyCode;
  rate: number;
  source: PricingDetectionSource;
  rateSource: ExchangeRateSource;
}

export const DEFAULT_PRICING: ResolvedLocalPricing = {
  countryCode: 'US',
  currency: 'USD',
  rate: 1,
  source: 'default',
  rateSource: 'default',
};

export interface PriceQuote {
  currency: CurrencyCode;
  symbol: string;
  countryCode: string | null;
  rate: number;
  baseUsd: number;
  localAmount: number;
  /** Locale-formatted local currency string (e.g. "$44", "RD$2,660", "£35"). */
  formattedLocal: string;
  /** Locale-formatted base USD string (e.g. "$44"). */
  formattedUsd: string;
  /** Suffix shown alongside the price (e.g. "USD / mes", "DOP / mes"). */
  suffix: string;
  /** True when active currency differs from USD. */
  isConverted: boolean;
  /** Subtle USD reference text when converted (e.g. "≈ $44 USD / mes"). */
  usdReference: string | null;
  /** Micro-note clarifying estimated exchange rate and real billing currency. */
  disclaimer: string | null;
  rateSource: ExchangeRateSource;
}

export interface PricingPayload {
  currency: CurrencyCode;
  symbol: string;
  countryCode: string | null;
  rate: number;
  baseUsd: number;
  localAmount: number;
  formattedLocal: string;
  formattedUsd: string;
}

let cachedSupportedIsoSet: Set<string> | null = null;

function getSupportedIsoCurrencySet(): Set<string> | null {
  if (cachedSupportedIsoSet) {
    return cachedSupportedIsoSet;
  }
  try {
    const intlWithValues = Intl as unknown as {
      supportedValuesOf?: (key: string) => string[];
    };
    if (typeof intlWithValues.supportedValuesOf === 'function') {
      cachedSupportedIsoSet = new Set(
        intlWithValues.supportedValuesOf('currency').map((c) => c.toUpperCase())
      );
      return cachedSupportedIsoSet;
    }
  } catch {
    // Older runtimes without Intl.supportedValuesOf fall back to CURRENCY_CONFIG check.
  }
  return null;
}

export function isValidExchangeRate(rate: unknown): rate is number {
  return (
    typeof rate === 'number' &&
    Number.isFinite(rate) &&
    rate > 0 &&
    rate < MAX_SANE_FX_RATE
  );
}

/**
 * Validates that a currency code is both supported in our catalog and a valid ISO 4217 code
 * before passing it to Intl.NumberFormat (prevents RangeError: Invalid currency code).
 */
export function isSupportedCurrencyCode(
  code: unknown
): code is CurrencyCode {
  if (typeof code !== 'string') return false;
  const normalized = code.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) return false;
  if (!(normalized in CURRENCY_CONFIG)) return false;

  const isoSet = getSupportedIsoCurrencySet();
  if (isoSet && !isoSet.has(normalized)) {
    return false;
  }
  return true;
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
  const mapped = COUNTRY_TO_CURRENCY[normalized];
  return mapped && isSupportedCurrencyCode(mapped) ? mapped : 'USD';
}

export function roundLocalPrice(
  rawAmount: number,
  currency: CurrencyCode
): number {
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    return 0;
  }
  const config = CURRENCY_CONFIG[currency];
  if (config.decimals === 2) {
    return Math.round(rawAmount * 100) / 100;
  }
  const step = config.roundStep;
  if (step <= 1) {
    return Math.round(rawAmount);
  }
  return Math.round(rawAmount / step) * step;
}

function formatWithIntlSafe(
  amount: number,
  currency: CurrencyCode
): string {
  const safeCurrency = isSupportedCurrencyCode(currency) ? currency : 'USD';
  const config = CURRENCY_CONFIG[safeCurrency];
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;

  try {
    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: safeCurrency,
      minimumFractionDigits: config.decimals,
      maximumFractionDigits: config.decimals,
    }).format(safeAmount);
  } catch {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(safeAmount);
    } catch {
      return `$${Math.round(safeAmount)}`;
    }
  }
}

/**
 * Computes a complete, validated PriceQuote from a USD base amount and active pricing state.
 * Never throws and always falls back cleanly to USD if the currency code or rate is invalid.
 */
export function formatPlanPrice(
  baseUsd: number,
  pricing: ResolvedLocalPricing
): PriceQuote {
  const safeUsd = Number.isFinite(baseUsd) && baseUsd > 0 ? Math.round(baseUsd) : 0;
  const formattedUsd = formatWithIntlSafe(safeUsd, 'USD');

  const candidateCurrency = isSupportedCurrencyCode(pricing.currency)
    ? pricing.currency
    : 'USD';

  const hasValidRate =
    candidateCurrency === 'USD' || isValidExchangeRate(pricing.rate);

  const currency: CurrencyCode = hasValidRate ? candidateCurrency : 'USD';
  const rate = currency === 'USD' ? 1 : pricing.rate;
  const config = CURRENCY_CONFIG[currency];
  const isConverted = currency !== 'USD';

  const localAmount = isConverted
    ? roundLocalPrice(safeUsd * rate, currency)
    : safeUsd;

  const formattedLocal = formatWithIntlSafe(localAmount, currency);

  return {
    currency,
    symbol: config.symbol,
    countryCode: pricing.countryCode,
    rate,
    baseUsd: safeUsd,
    localAmount,
    formattedLocal,
    formattedUsd,
    suffix: `${currency} / mes`,
    isConverted,
    usdReference: isConverted ? `≈ ${formattedUsd} USD / mes` : null,
    disclaimer: isConverted
      ? 'Tipo de cambio referencial · Cobro procesado en USD'
      : null,
    rateSource: isConverted ? pricing.rateSource : 'default',
  };
}

export function getPlanQuoteByName(
  planName: string | null | undefined,
  pricing: ResolvedLocalPricing
): PriceQuote | null {
  const plan = getPlanByNameOrId(planName);
  if (!plan) return null;
  return formatPlanPrice(plan.baseUsd, pricing);
}

export function toPricingPayload(quote: PriceQuote): PricingPayload {
  return {
    currency: quote.currency,
    symbol: quote.symbol,
    countryCode: quote.countryCode,
    rate: Number(quote.rate.toFixed(6)),
    baseUsd: quote.baseUsd,
    localAmount: quote.localAmount,
    formattedLocal: quote.formattedLocal,
    formattedUsd: quote.formattedUsd,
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

interface CachedRatesEntry {
  rates: Partial<Record<CurrencyCode, number>>;
  timestamp: number;
}

interface CachedCountryEntry {
  countryCode: string;
  source: 'ip' | 'timezone' | 'language';
  timestamp: number;
}

function readLocalStorage<T>(key: string): T | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeLocalStorage(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or privacy-mode storage errors.
  }
}

function readCachedRates(): Partial<Record<CurrencyCode, number>> | null {
  const entry = readLocalStorage<CachedRatesEntry>(FX_RATES_CACHE_KEY);
  if (!entry || typeof entry.timestamp !== 'number' || !entry.rates) {
    return null;
  }
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    return null;
  }
  return entry.rates;
}

function writeCachedRates(rates: Partial<Record<CurrencyCode, number>>): void {
  writeLocalStorage(FX_RATES_CACHE_KEY, {
    rates,
    timestamp: Date.now(),
  } satisfies CachedRatesEntry);
}

function readCachedCountry(): {
  countryCode: string;
  source: 'ip' | 'timezone' | 'language';
} | null {
  const entry = readLocalStorage<CachedCountryEntry>(COUNTRY_CACHE_KEY);
  if (!entry || typeof entry.timestamp !== 'number' || !entry.countryCode) {
    return null;
  }
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    return null;
  }
  if (!/^[A-Z]{2}$/.test(entry.countryCode)) {
    return null;
  }
  const source =
    entry.source === 'ip' ||
    entry.source === 'timezone' ||
    entry.source === 'language'
      ? entry.source
      : 'ip';
  return { countryCode: entry.countryCode, source };
}

function writeCachedCountry(
  countryCode: string,
  source: 'ip' | 'timezone' | 'language'
): void {
  writeLocalStorage(COUNTRY_CACHE_KEY, {
    countryCode,
    source,
    timestamp: Date.now(),
  } satisfies CachedCountryEntry);
}

export function readCurrencyOverride(): CurrencyCode | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const raw = window.localStorage.getItem(CURRENCY_OVERRIDE_KEY);
    if (!raw || raw === 'AUTO') return null;
    return isSupportedCurrencyCode(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function writeCurrencyOverride(
  currency: CurrencyCode | 'AUTO'
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    if (currency === 'AUTO') {
      window.localStorage.removeItem(CURRENCY_OVERRIDE_KEY);
      return;
    }
    if (isSupportedCurrencyCode(currency)) {
      window.localStorage.setItem(CURRENCY_OVERRIDE_KEY, currency);
    }
  } catch {
    // Ignore storage errors.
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

async function fetchLiveRatesTable(): Promise<Partial<
  Record<CurrencyCode, number>
> | null> {
  try {
    const response = await fetchWithTimeout(
      'https://open.er-api.com/v6/latest/USD',
      EXCHANGE_RATE_TIMEOUT_MS,
      'application/json'
    );
    if (!response.ok) return null;

    const data = (await response.json()) as {
      result?: unknown;
      rates?: Record<string, unknown>;
    } | null;

    if (!data || data.result !== 'success' || !data.rates) {
      return null;
    }

    const sanitized: Partial<Record<CurrencyCode, number>> = {};
    for (const code of Object.keys(CURRENCY_CONFIG) as CurrencyCode[]) {
      const rawRate = data.rates[code];
      if (isValidExchangeRate(rawRate)) {
        sanitized[code] = rawRate;
      }
    }

    if (Object.keys(sanitized).length === 0) {
      return null;
    }

    writeCachedRates(sanitized);
    return sanitized;
  } catch {
    return null;
  }
}

/**
 * Resolves rate for a given currency.
 * - For auto-detection: requires a valid live or 24h-cached rate; otherwise returns null so caller falls back to USD.
 * - For explicit manual selection: tries cache -> live -> validated static fallback table.
 */
async function resolveExchangeRate(
  currency: CurrencyCode,
  allowStaticFallback: boolean
): Promise<{ rate: number; rateSource: ExchangeRateSource } | null> {
  if (currency === 'USD') {
    return { rate: 1, rateSource: 'default' };
  }

  const cachedRates = readCachedRates();
  const cachedRate = cachedRates?.[currency];
  if (isValidExchangeRate(cachedRate)) {
    return { rate: cachedRate, rateSource: 'cache' };
  }

  const liveRates = await fetchLiveRatesTable();
  const liveRate = liveRates?.[currency];
  if (isValidExchangeRate(liveRate)) {
    return { rate: liveRate, rateSource: 'live' };
  }

  if (allowStaticFallback) {
    const staticFallback = CURRENCY_CONFIG[currency].fallbackRate;
    if (isValidExchangeRate(staticFallback)) {
      return { rate: staticFallback, rateSource: 'fallback' };
    }
  }

  return null;
}

export async function resolvePricingForCurrency(
  currency: CurrencyCode,
  countryCode: string | null,
  source: PricingDetectionSource,
  allowStaticFallback: boolean
): Promise<ResolvedLocalPricing> {
  if (!isSupportedCurrencyCode(currency) || currency === 'USD') {
    return {
      countryCode: countryCode ?? 'US',
      currency: 'USD',
      rate: 1,
      source: source === 'manual' ? 'manual' : source,
      rateSource: 'default',
    };
  }

  const resolvedRate = await resolveExchangeRate(currency, allowStaticFallback);
  if (!resolvedRate) {
    // Hardened fallback: if rate is invalid/missing or network failed during auto-detection, fall back to USD.
    return {
      countryCode,
      currency: 'USD',
      rate: 1,
      source: 'default',
      rateSource: 'default',
    };
  }

  return {
    countryCode: countryCode ?? CURRENCY_DEFAULT_COUNTRY[currency],
    currency,
    rate: resolvedRate.rate,
    source,
    rateSource: resolvedRate.rateSource,
  };
}

export async function resolveLocalPricing(): Promise<ResolvedLocalPricing> {
  // 0. Honor explicit manual user override first
  const manualOverride = readCurrencyOverride();
  if (manualOverride) {
    return resolvePricingForCurrency(
      manualOverride,
      CURRENCY_DEFAULT_COUNTRY[manualOverride],
      'manual',
      true
    );
  }

  // 1. Check 24h cached country detection
  let countryCode: string | null = null;
  let source: 'ip' | 'timezone' | 'language' | 'default' = 'default';

  const cachedCountry = readCachedCountry();
  if (cachedCountry) {
    countryCode = cachedCountry.countryCode;
    source = cachedCountry.source;
  } else {
    // 2. Try fast IP geolocation (~2s timeout)
    const ipCountry = await detectCountryFromIp();
    if (ipCountry) {
      countryCode = ipCountry;
      source = 'ip';
    } else {
      // 3. Fall back to device timezone
      const tzCountry = detectCountryFromTimeZone();
      if (tzCountry) {
        countryCode = tzCountry;
        source = 'timezone';
      } else {
        // 4. Fall back to navigator.language region
        const langCountry = detectCountryFromLanguage();
        if (langCountry) {
          countryCode = langCountry;
          source = 'language';
        }
      }
    }

    if (countryCode && source !== 'default') {
      writeCachedCountry(countryCode, source);
    }
  }

  const currency = getCurrencyForCountry(countryCode);
  return resolvePricingForCurrency(currency, countryCode, source, false);
}
