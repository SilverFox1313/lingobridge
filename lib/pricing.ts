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
  DOP: { code: 'DOP', symbol: 'RD$', locale: 'es-DO', label: 'RD$ · DOP (República Dominicana)', decimals: 0, roundStep: 10, fallbackRate: 60.5 },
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
  'America/Ciudad_Juarez': 'MX',
  'America/Matamoros': 'MX',
  'America/Ojinaga': 'MX',
  'America/Bogota': 'CO',
  'America/Santiago': 'CL',
  'America/Punta_Arenas': 'CL',
  'Pacific/Easter': 'CL',
  'America/Lima': 'PE',
  'America/Buenos_Aires': 'AR',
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
  'America/Detroit': 'US',
  'America/Indianapolis': 'US',
  'Pacific/Honolulu': 'US',
  'US/Eastern': 'US',
  'US/Central': 'US',
  'US/Mountain': 'US',
  'US/Pacific': 'US',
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
  'Europe/Belfast': 'GB',
  'GB': 'GB',
  'Europe/Zurich': 'CH',
  'Europe/Oslo': 'NO',
  'Europe/Stockholm': 'SE',
  'Europe/Warsaw': 'PL',
};

const HEADER_GEO_TIMEOUT_MS = 1500;
const IP_GEO_TIMEOUT_MS = 3000;
const TERTIARY_IP_GEO_TIMEOUT_MS = 2000;
const EXCHANGE_RATE_TIMEOUT_MS = 3000;

export const PRICING_CACHE_SCHEMA_VERSION = 4;
const FX_RATES_CACHE_KEY = 'lb_fx_rates_v4';
const COUNTRY_CACHE_KEY = 'lb_country_v4';
export const CURRENCY_OVERRIDE_KEY = 'preferredCurrency';
const LEGACY_CURRENCY_OVERRIDE_KEY = 'lb_currency_override_v1';
export const PRICING_DEBUG_KEY = 'lb_pricing_debug';

const LEGACY_CACHE_KEYS = [
  'lb_fx_rates',
  'lb_fx_rates_v1',
  'lb_fx_rates_v2',
  'lb_fx_rates_v3',
  'lb_country',
  'lb_country_v1',
  'lb_country_v2',
  'lb_country_v3',
  'lb_local_pricing',
  'lingobridge_pricing',
] as const;

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const LOW_CONFIDENCE_COUNTRY_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_SANE_FX_RATE = 1_000_000;

export type PricingDetectionSource =
  | 'default'
  | 'manual'
  | 'header'
  | 'ip'
  | 'ip-primary'
  | 'ip-secondary'
  | 'ip-tertiary'
  | 'timezone'
  | 'language';

export type ExchangeRateSource =
  | 'default'
  | 'live'
  | 'cache'
  | 'stale-cache'
  | 'fallback';

export interface ResolvedLocalPricing {
  countryCode: string | null;
  currency: CurrencyCode;
  rate: number;
  source: PricingDetectionSource;
  rateSource: ExchangeRateSource;
  isEstimatedRate?: boolean;
}

export const DEFAULT_PRICING: ResolvedLocalPricing = {
  countryCode: 'US',
  currency: 'USD',
  rate: 1,
  source: 'default',
  rateSource: 'default',
  isEstimatedRate: false,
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

  const isStaleOrFallback =
    isConverted &&
    (pricing.rateSource === 'stale-cache' || pricing.rateSource === 'fallback');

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
      ? isStaleOrFallback
        ? 'Tipo de cambio estimado (caché/referencia) · Cobro procesado en USD'
        : 'Tipo de cambio referencial · Cobro procesado en USD'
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

const INVALID_COUNTRY_CODES = new Set(['XX', 'ZZ', 'T1', 'A1', 'A2', 'O1']);

function normalizeCountryCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || INVALID_COUNTRY_CODES.has(code)) {
    return null;
  }
  return code;
}

export interface PricingDebugSnapshot {
  geoEndpointStatus: string;
  fxEndpointStatus: string;
  timeZone: string;
  language: string;
  lastError: string | null;
  updatedAt: string;
}

const lastDebugSnapshot: PricingDebugSnapshot = {
  geoEndpointStatus: 'pending',
  fxEndpointStatus: 'pending',
  timeZone: '',
  language: '',
  lastError: null,
  updatedAt: '',
};

function recordDebugSnapshot(patch: Partial<PricingDebugSnapshot>): void {
  Object.assign(lastDebugSnapshot, patch, {
    updatedAt: new Date().toISOString().slice(11, 19),
  });
}

export function getLastPricingDebugSnapshot(): PricingDebugSnapshot {
  let timeZone = lastDebugSnapshot.timeZone;
  let language = lastDebugSnapshot.language;
  try {
    if (!timeZone) {
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || '(none)';
    }
  } catch {
    timeZone = '(error)';
  }
  try {
    if (!language && typeof navigator !== 'undefined') {
      language = navigator.language || '(none)';
    }
  } catch {
    language = '(error)';
  }
  return { ...lastDebugSnapshot, timeZone, language };
}

export function isGeoDebugQueryEnabled(): boolean {
  try {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (
        params.get('debugGeo') === '1' ||
        params.get('debugPricing') === '1'
      ) {
        return true;
      }
      if (window.localStorage?.getItem(PRICING_DEBUG_KEY) === '1') {
        return true;
      }
    }
  } catch {
    // Ignore restricted environment access.
  }
  return false;
}

export function isPricingDebugEnabled(): boolean {
  try {
    if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
      return true;
    }
    if (isGeoDebugQueryEnabled()) {
      return true;
    }
  } catch {
    // Ignore restricted environment access.
  }
  return false;
}

function logPricingDebug(
  debug: boolean,
  stage: string,
  detail: Record<string, unknown>
): void {
  if (!debug) return;
  try {
    console.info(`[LingoBridge Pricing] ${stage}`, detail);
  } catch {
    // Ignore console failures.
  }
}

interface CachedRatesEntry {
  schemaVersion: number;
  rates: Partial<Record<CurrencyCode, number>>;
  sourceApi?: string;
  timestamp: number;
}

interface CachedCountryEntry {
  schemaVersion: number;
  countryCode: string;
  source: Exclude<PricingDetectionSource, 'default' | 'manual'>;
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

function removeLocalStorage(key: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Cleans up legacy or schema-mismatched pricing cache entries so stale formats never lock users into USD.
 */
export function purgeLegacyPricingCache(debug = false): string[] {
  const removed: string[] = [];
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return removed;
    }

    for (const legacyKey of LEGACY_CACHE_KEYS) {
      if (window.localStorage.getItem(legacyKey) !== null) {
        window.localStorage.removeItem(legacyKey);
        removed.push(legacyKey);
      }
    }

    const ratesEntry = readLocalStorage<Partial<CachedRatesEntry>>(FX_RATES_CACHE_KEY);
    if (
      ratesEntry !== null &&
      (ratesEntry.schemaVersion !== PRICING_CACHE_SCHEMA_VERSION ||
        typeof ratesEntry.timestamp !== 'number' ||
        !ratesEntry.rates ||
        typeof ratesEntry.rates !== 'object')
    ) {
      removeLocalStorage(FX_RATES_CACHE_KEY);
      removed.push(`${FX_RATES_CACHE_KEY}(invalid-schema)`);
    }

    const countryEntry =
      readLocalStorage<Partial<CachedCountryEntry>>(COUNTRY_CACHE_KEY);
    if (
      countryEntry !== null &&
      (countryEntry.schemaVersion !== PRICING_CACHE_SCHEMA_VERSION ||
        typeof countryEntry.timestamp !== 'number' ||
        !normalizeCountryCode(countryEntry.countryCode))
    ) {
      removeLocalStorage(COUNTRY_CACHE_KEY);
      removed.push(`${COUNTRY_CACHE_KEY}(invalid-schema)`);
    }

    if (removed.length > 0) {
      logPricingDebug(debug, 'cache-purged', { removed });
    }
  } catch {
    // Ignore storage errors.
  }
  return removed;
}

interface RatesCacheLookup {
  rates: Partial<Record<CurrencyCode, number>>;
  isFresh: boolean;
  ageMinutes: number;
  sourceApi: string;
}

function readCachedRatesEntry(): RatesCacheLookup | null {
  const entry = readLocalStorage<CachedRatesEntry>(FX_RATES_CACHE_KEY);
  if (
    !entry ||
    entry.schemaVersion !== PRICING_CACHE_SCHEMA_VERSION ||
    typeof entry.timestamp !== 'number' ||
    !entry.rates ||
    typeof entry.rates !== 'object'
  ) {
    return null;
  }

  const sanitized: Partial<Record<CurrencyCode, number>> = {};
  for (const code of Object.keys(CURRENCY_CONFIG) as CurrencyCode[]) {
    const rawRate = entry.rates[code];
    if (isValidExchangeRate(rawRate)) {
      sanitized[code] = rawRate;
    }
  }

  if (Object.keys(sanitized).length === 0) {
    return null;
  }

  const ageMs = Math.max(0, Date.now() - entry.timestamp);
  return {
    rates: sanitized,
    isFresh: ageMs <= CACHE_TTL_MS,
    ageMinutes: Math.round(ageMs / 60000),
    sourceApi: entry.sourceApi ?? 'unknown',
  };
}

function writeCachedRates(
  rates: Partial<Record<CurrencyCode, number>>,
  sourceApi: string
): void {
  writeLocalStorage(FX_RATES_CACHE_KEY, {
    schemaVersion: PRICING_CACHE_SCHEMA_VERSION,
    rates,
    sourceApi,
    timestamp: Date.now(),
  } satisfies CachedRatesEntry);
}

const VALID_COUNTRY_SOURCES = new Set<
  Exclude<PricingDetectionSource, 'default' | 'manual'>
>([
  'header',
  'ip',
  'ip-primary',
  'ip-secondary',
  'ip-tertiary',
  'timezone',
  'language',
]);

function isHighConfidenceCountrySource(
  source: PricingDetectionSource
): boolean {
  return (
    source === 'header' ||
    source === 'ip' ||
    source === 'ip-primary' ||
    source === 'ip-secondary' ||
    source === 'ip-tertiary'
  );
}

function readCachedCountry(): {
  countryCode: string;
  source: Exclude<PricingDetectionSource, 'default' | 'manual'>;
  ageMinutes: number;
} | null {
  const entry = readLocalStorage<CachedCountryEntry>(COUNTRY_CACHE_KEY);
  if (
    !entry ||
    entry.schemaVersion !== PRICING_CACHE_SCHEMA_VERSION ||
    typeof entry.timestamp !== 'number'
  ) {
    return null;
  }
  const normalizedCountry = normalizeCountryCode(entry.countryCode);
  if (!normalizedCountry) {
    return null;
  }
  const source = VALID_COUNTRY_SOURCES.has(entry.source) ? entry.source : 'ip';
  const ttl = isHighConfidenceCountrySource(source)
    ? CACHE_TTL_MS
    : LOW_CONFIDENCE_COUNTRY_TTL_MS;
  const ageMs = Math.max(0, Date.now() - entry.timestamp);
  if (ageMs > ttl) {
    return null;
  }
  return {
    countryCode: normalizedCountry,
    source,
    ageMinutes: Math.round(ageMs / 60000),
  };
}

function writeCachedCountry(
  countryCode: string,
  source: Exclude<PricingDetectionSource, 'default' | 'manual'>
): void {
  const normalizedCountry = normalizeCountryCode(countryCode);
  if (!normalizedCountry) return;
  writeLocalStorage(COUNTRY_CACHE_KEY, {
    schemaVersion: PRICING_CACHE_SCHEMA_VERSION,
    countryCode: normalizedCountry,
    source,
    timestamp: Date.now(),
  } satisfies CachedCountryEntry);
}

export function readCurrencyOverride(): CurrencyCode | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const raw =
      window.localStorage.getItem(CURRENCY_OVERRIDE_KEY) ??
      window.localStorage.getItem(LEGACY_CURRENCY_OVERRIDE_KEY);
    if (!raw) return null;
    const normalized = raw.trim().toUpperCase();
    if (normalized === 'AUTO') return null;
    if (!isSupportedCurrencyCode(normalized)) return null;

    // Migrate legacy override key once found
    if (window.localStorage.getItem(CURRENCY_OVERRIDE_KEY) === null) {
      window.localStorage.setItem(CURRENCY_OVERRIDE_KEY, normalized);
      window.localStorage.removeItem(LEGACY_CURRENCY_OVERRIDE_KEY);
    }
    return normalized;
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
    window.localStorage.removeItem(LEGACY_CURRENCY_OVERRIDE_KEY);
    if (currency === 'AUTO') {
      window.localStorage.removeItem(CURRENCY_OVERRIDE_KEY);
      return;
    }
    const normalized = currency.trim().toUpperCase();
    if (isSupportedCurrencyCode(normalized)) {
      window.localStorage.setItem(CURRENCY_OVERRIDE_KEY, normalized);
    }
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Synchronous pricing resolver used for instant 0ms UI updates when a user selects
 * a currency manually or reloads with preferredCurrency stored in localStorage.
 * Uses cached rate (fresh or stale) when available, otherwise the validated fallbackRate.
 */
export function getInstantPricingForCurrency(
  currency: CurrencyCode,
  source: PricingDetectionSource = 'manual'
): ResolvedLocalPricing {
  const normalized =
    typeof currency === 'string' ? currency.trim().toUpperCase() : 'USD';
  if (!isSupportedCurrencyCode(normalized) || normalized === 'USD') {
    return {
      countryCode: 'US',
      currency: 'USD',
      rate: 1,
      source,
      rateSource: 'default',
      isEstimatedRate: false,
    };
  }

  const cachedEntry = readCachedRatesEntry();
  const cachedRate = cachedEntry?.rates[normalized];
  if (isValidExchangeRate(cachedRate)) {
    const isFresh = Boolean(cachedEntry?.isFresh);
    return {
      countryCode: CURRENCY_DEFAULT_COUNTRY[normalized],
      currency: normalized,
      rate: cachedRate,
      source,
      rateSource: isFresh ? 'cache' : 'stale-cache',
      isEstimatedRate: !isFresh,
    };
  }

  const fallbackRate = CURRENCY_CONFIG[normalized].fallbackRate;
  if (isValidExchangeRate(fallbackRate)) {
    return {
      countryCode: CURRENCY_DEFAULT_COUNTRY[normalized],
      currency: normalized,
      rate: fallbackRate,
      source,
      rateSource: 'fallback',
      isEstimatedRate: true,
    };
  }

  return {
    countryCode: 'US',
    currency: 'USD',
    rate: 1,
    source: 'default',
    rateSource: 'default',
    isEstimatedRate: false,
  };
}

interface GeoEndpointAttempt {
  countryCode: string | null;
  source: Exclude<PricingDetectionSource, 'default' | 'manual'>;
}

async function detectCountryFromHeader(
  debug: boolean
): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  try {
    const response = await fetchWithTimeout(
      '/api/geo',
      HEADER_GEO_TIMEOUT_MS,
      'application/json'
    );
    if (!response.ok) {
      recordDebugSnapshot({
        geoEndpointStatus: `HTTP ${response.status}`,
      });
      logPricingDebug(debug, 'geo-attempt', {
        source: 'header',
        status: response.status,
        countryCode: null,
      });
      return null;
    }
    const data = (await response.json()) as {
      countryCode?: unknown;
      source?: unknown;
      header?: unknown;
    } | null;
    const countryCode = normalizeCountryCode(data?.countryCode);
    const via =
      typeof data?.header === 'string'
        ? data.header
        : typeof data?.source === 'string'
          ? data.source
          : 'none';
    recordDebugSnapshot({
      geoEndpointStatus: `HTTP ${response.status} · ${countryCode ?? 'null'} (${via})`,
    });
    logPricingDebug(debug, 'geo-attempt', {
      source: 'header',
      status: response.status,
      countryCode,
      via,
    });
    return countryCode;
  } catch (error) {
    const errLabel = error instanceof Error ? error.name : 'Error';
    recordDebugSnapshot({
      geoEndpointStatus: `ERR ${errLabel}`,
      lastError: `/api/geo: ${errLabel}`,
    });
    logPricingDebug(debug, 'geo-attempt', {
      source: 'header',
      error: errLabel,
    });
    return null;
  }
}

async function detectCountryFromGeoJs(debug: boolean): Promise<string | null> {
  try {
    const response = await fetchWithTimeout(
      'https://get.geojs.io/v1/ip/country.json',
      IP_GEO_TIMEOUT_MS,
      'application/json'
    );
    if (!response.ok) {
      logPricingDebug(debug, 'geo-attempt', {
        source: 'ip-primary (geojs)',
        status: response.status,
        countryCode: null,
      });
      return null;
    }
    const data = (await response.json()) as { country?: unknown } | null;
    const countryCode = normalizeCountryCode(data?.country);
    logPricingDebug(debug, 'geo-attempt', {
      source: 'ip-primary (geojs)',
      status: response.status,
      countryCode,
    });
    return countryCode;
  } catch (error) {
    logPricingDebug(debug, 'geo-attempt', {
      source: 'ip-primary (geojs)',
      error: error instanceof Error ? error.name : 'Error',
    });
    return null;
  }
}

async function detectCountryFromCountryIs(
  debug: boolean
): Promise<string | null> {
  try {
    const response = await fetchWithTimeout(
      'https://api.country.is/',
      IP_GEO_TIMEOUT_MS,
      'application/json'
    );
    if (!response.ok) {
      logPricingDebug(debug, 'geo-attempt', {
        source: 'ip-secondary (country.is)',
        status: response.status,
        countryCode: null,
      });
      return null;
    }
    const data = (await response.json()) as { country?: unknown } | null;
    const countryCode = normalizeCountryCode(data?.country);
    logPricingDebug(debug, 'geo-attempt', {
      source: 'ip-secondary (country.is)',
      status: response.status,
      countryCode,
    });
    return countryCode;
  } catch (error) {
    logPricingDebug(debug, 'geo-attempt', {
      source: 'ip-secondary (country.is)',
      error: error instanceof Error ? error.name : 'Error',
    });
    return null;
  }
}

async function detectCountryFromIpApi(debug: boolean): Promise<string | null> {
  try {
    const response = await fetchWithTimeout(
      'https://ipapi.co/country/',
      TERTIARY_IP_GEO_TIMEOUT_MS,
      'text/plain'
    );
    if (!response.ok) {
      logPricingDebug(debug, 'geo-attempt', {
        source: 'ip-tertiary (ipapi.co)',
        status: response.status,
        countryCode: null,
      });
      return null;
    }
    const countryCode = normalizeCountryCode(await response.text());
    logPricingDebug(debug, 'geo-attempt', {
      source: 'ip-tertiary (ipapi.co)',
      status: response.status,
      countryCode,
    });
    return countryCode;
  } catch (error) {
    logPricingDebug(debug, 'geo-attempt', {
      source: 'ip-tertiary (ipapi.co)',
      error: error instanceof Error ? error.name : 'Error',
    });
    return null;
  }
}

async function detectCountryCascade(
  debug: boolean,
  forceOffline = false
): Promise<GeoEndpointAttempt | null> {
  if (!forceOffline) {
    const headerCountry = await detectCountryFromHeader(debug);
    if (headerCountry) {
      return { countryCode: headerCountry, source: 'header' };
    }

    const geoJsCountry = await detectCountryFromGeoJs(debug);
    if (geoJsCountry) {
      return { countryCode: geoJsCountry, source: 'ip-primary' };
    }

    const countryIsCountry = await detectCountryFromCountryIs(debug);
    if (countryIsCountry) {
      return { countryCode: countryIsCountry, source: 'ip-secondary' };
    }

    const ipApiCountry = await detectCountryFromIpApi(debug);
    if (ipApiCountry) {
      return { countryCode: ipApiCountry, source: 'ip-tertiary' };
    }
  }

  const tzCountry = detectCountryFromTimeZone();
  logPricingDebug(debug, 'geo-attempt', {
    source: 'timezone',
    countryCode: tzCountry,
  });
  if (tzCountry) {
    return { countryCode: tzCountry, source: 'timezone' };
  }

  const langCountry = detectCountryFromLanguage();
  logPricingDebug(debug, 'geo-attempt', {
    source: 'language',
    countryCode: langCountry,
  });
  if (langCountry) {
    return { countryCode: langCountry, source: 'language' };
  }

  return null;
}

function sanitizeRatesMap(
  rawRates: Record<string, unknown>,
  lowercaseKeys = false
): Partial<Record<CurrencyCode, number>> | null {
  const sanitized: Partial<Record<CurrencyCode, number>> = {};
  for (const code of Object.keys(CURRENCY_CONFIG) as CurrencyCode[]) {
    const key = lowercaseKeys ? code.toLowerCase() : code;
    const rawRate = rawRates[key];
    if (isValidExchangeRate(rawRate)) {
      sanitized[code] = rawRate;
    }
  }
  return Object.keys(sanitized).length > 0 ? sanitized : null;
}

async function fetchLiveRatesFromErApi(
  debug: boolean
): Promise<Partial<Record<CurrencyCode, number>> | null> {
  try {
    const response = await fetchWithTimeout(
      'https://open.er-api.com/v6/latest/USD',
      EXCHANGE_RATE_TIMEOUT_MS,
      'application/json'
    );
    if (!response.ok) {
      logPricingDebug(debug, 'fx-attempt', {
        source: 'open.er-api.com',
        status: response.status,
      });
      return null;
    }

    const data = (await response.json()) as {
      result?: unknown;
      rates?: Record<string, unknown>;
    } | null;

    if (!data || data.result !== 'success' || !data.rates) {
      logPricingDebug(debug, 'fx-attempt', {
        source: 'open.er-api.com',
        status: response.status,
        invalidPayload: true,
      });
      return null;
    }

    const sanitized = sanitizeRatesMap(data.rates, false);
    logPricingDebug(debug, 'fx-attempt', {
      source: 'open.er-api.com',
      status: response.status,
      currenciesLoaded: sanitized ? Object.keys(sanitized).length : 0,
    });
    if (!sanitized) return null;

    writeCachedRates(sanitized, 'open.er-api.com');
    return sanitized;
  } catch (error) {
    logPricingDebug(debug, 'fx-attempt', {
      source: 'open.er-api.com',
      error: error instanceof Error ? error.name : 'Error',
    });
    return null;
  }
}

async function fetchLiveRatesFromCurrencyApi(
  debug: boolean
): Promise<Partial<Record<CurrencyCode, number>> | null> {
  try {
    const response = await fetchWithTimeout(
      'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
      EXCHANGE_RATE_TIMEOUT_MS,
      'application/json'
    );
    if (!response.ok) {
      logPricingDebug(debug, 'fx-attempt', {
        source: 'currency-api (jsdelivr)',
        status: response.status,
      });
      return null;
    }

    const data = (await response.json()) as {
      usd?: Record<string, unknown>;
    } | null;

    if (!data || !data.usd || typeof data.usd !== 'object') {
      logPricingDebug(debug, 'fx-attempt', {
        source: 'currency-api (jsdelivr)',
        status: response.status,
        invalidPayload: true,
      });
      return null;
    }

    const sanitized = sanitizeRatesMap(data.usd, true);
    logPricingDebug(debug, 'fx-attempt', {
      source: 'currency-api (jsdelivr)',
      status: response.status,
      currenciesLoaded: sanitized ? Object.keys(sanitized).length : 0,
    });
    if (!sanitized) return null;

    writeCachedRates(sanitized, 'currency-api');
    return sanitized;
  } catch (error) {
    logPricingDebug(debug, 'fx-attempt', {
      source: 'currency-api (jsdelivr)',
      error: error instanceof Error ? error.name : 'Error',
    });
    return null;
  }
}

async function fetchLiveRatesFromServerApi(
  debug: boolean
): Promise<Partial<Record<CurrencyCode, number>> | null> {
  if (typeof window === 'undefined') return null;
  try {
    const response = await fetchWithTimeout(
      '/api/fx',
      EXCHANGE_RATE_TIMEOUT_MS,
      'application/json'
    );
    if (!response.ok) {
      recordDebugSnapshot({
        fxEndpointStatus: `HTTP ${response.status}`,
      });
      logPricingDebug(debug, 'fx-attempt', {
        source: '/api/fx',
        status: response.status,
      });
      return null;
    }

    const data = (await response.json()) as {
      rates?: Record<string, unknown> | null;
      source?: unknown;
      stale?: unknown;
    } | null;

    if (!data || !data.rates || typeof data.rates !== 'object') {
      recordDebugSnapshot({
        fxEndpointStatus: `HTTP ${response.status} · invalid`,
      });
      logPricingDebug(debug, 'fx-attempt', {
        source: '/api/fx',
        status: response.status,
        invalidPayload: true,
      });
      return null;
    }

    const sanitized = sanitizeRatesMap(data.rates, false);
    const upstream = typeof data.source === 'string' ? data.source : 'server';
    recordDebugSnapshot({
      fxEndpointStatus: `HTTP ${response.status} · ${upstream}${data.stale ? ' (stale)' : ''}`,
    });
    logPricingDebug(debug, 'fx-attempt', {
      source: '/api/fx',
      status: response.status,
      upstream,
      stale: Boolean(data.stale),
      currenciesLoaded: sanitized ? Object.keys(sanitized).length : 0,
    });
    if (!sanitized) return null;

    writeCachedRates(sanitized, `/api/fx:${upstream}`);
    return sanitized;
  } catch (error) {
    const errLabel = error instanceof Error ? error.name : 'Error';
    recordDebugSnapshot({
      fxEndpointStatus: `ERR ${errLabel}`,
      lastError: `/api/fx: ${errLabel}`,
    });
    logPricingDebug(debug, 'fx-attempt', {
      source: '/api/fx',
      error: errLabel,
    });
    return null;
  }
}

async function fetchLiveRatesTable(
  debug: boolean
): Promise<Partial<Record<CurrencyCode, number>> | null> {
  const server = await fetchLiveRatesFromServerApi(debug);
  if (server) return server;
  const primary = await fetchLiveRatesFromErApi(debug);
  if (primary) return primary;
  return fetchLiveRatesFromCurrencyApi(debug);
}

export interface ResolvePricingOptions {
  /** Force a specific ISO 3166-1 alpha-2 country code (for diagnostics/tests). */
  forceCountry?: string;
  /** Skip reading cached country/rates (stale cache still checked if live fails unless skipCache). */
  skipCache?: boolean;
  /** Simulate offline network (skips external fetch calls). */
  forceOffline?: boolean;
  /** Override dev/flag console diagnostics. */
  debug?: boolean;
}

/**
 * Resolves exchange rate using resilient fallback order:
 * 1. Fresh cache (<= 24h) -> rateSource: 'cache'
 * 2. Live FX cascade (open.er-api.com -> currency-api jsdelivr) -> rateSource: 'live'
 * 3. Stale cache (> 24h, still valid finite numeric rate) -> rateSource: 'stale-cache' (marked estimated)
 * 4. Static fallback table (only when allowStaticFallback === true, e.g., explicit manual selection) -> rateSource: 'fallback'
 * 5. Otherwise null -> caller cleanly falls back to USD.
 */
async function resolveExchangeRate(
  currency: CurrencyCode,
  allowStaticFallback: boolean,
  options: ResolvePricingOptions = {}
): Promise<{
  rate: number;
  rateSource: ExchangeRateSource;
  isEstimatedRate: boolean;
} | null> {
  if (currency === 'USD') {
    return { rate: 1, rateSource: 'default', isEstimatedRate: false };
  }

  const debug = options.debug ?? isPricingDebugEnabled();
  const cachedEntry = options.skipCache ? null : readCachedRatesEntry();

  if (cachedEntry?.isFresh) {
    const freshRate = cachedEntry.rates[currency];
    if (isValidExchangeRate(freshRate)) {
      logPricingDebug(debug, 'fx-resolved', {
        currency,
        rate: freshRate,
        rateSource: 'cache',
        ageMinutes: cachedEntry.ageMinutes,
        sourceApi: cachedEntry.sourceApi,
      });
      return { rate: freshRate, rateSource: 'cache', isEstimatedRate: false };
    }
  }

  if (!options.forceOffline) {
    const liveRates = await fetchLiveRatesTable(debug);
    const liveRate = liveRates?.[currency];
    if (isValidExchangeRate(liveRate)) {
      logPricingDebug(debug, 'fx-resolved', {
        currency,
        rate: liveRate,
        rateSource: 'live',
      });
      return { rate: liveRate, rateSource: 'live', isEstimatedRate: false };
    }
  } else {
    logPricingDebug(debug, 'fx-offline', { currency });
  }

  // Fallback to expired valid cached rate (marked estimated) before giving up to USD.
  if (cachedEntry && !cachedEntry.isFresh) {
    const staleRate = cachedEntry.rates[currency];
    if (isValidExchangeRate(staleRate)) {
      logPricingDebug(debug, 'fx-resolved', {
        currency,
        rate: staleRate,
        rateSource: 'stale-cache',
        ageMinutes: cachedEntry.ageMinutes,
        sourceApi: cachedEntry.sourceApi,
      });
      return {
        rate: staleRate,
        rateSource: 'stale-cache',
        isEstimatedRate: true,
      };
    }
  }

  if (allowStaticFallback) {
    const staticFallback = CURRENCY_CONFIG[currency].fallbackRate;
    if (isValidExchangeRate(staticFallback)) {
      logPricingDebug(debug, 'fx-resolved', {
        currency,
        rate: staticFallback,
        rateSource: 'fallback',
      });
      return {
        rate: staticFallback,
        rateSource: 'fallback',
        isEstimatedRate: true,
      };
    }
  }

  logPricingDebug(debug, 'fx-unresolved-fallback-usd', { currency });
  return null;
}

export async function resolvePricingForCurrency(
  currency: CurrencyCode,
  countryCode: string | null,
  source: PricingDetectionSource,
  allowStaticFallback: boolean,
  options: ResolvePricingOptions = {}
): Promise<ResolvedLocalPricing> {
  if (!isSupportedCurrencyCode(currency) || currency === 'USD') {
    return {
      countryCode: countryCode ?? 'US',
      currency: 'USD',
      rate: 1,
      source: source === 'manual' ? 'manual' : source,
      rateSource: 'default',
      isEstimatedRate: false,
    };
  }

  const resolvedRate = await resolveExchangeRate(
    currency,
    allowStaticFallback,
    options
  );
  if (!resolvedRate) {
    return {
      countryCode,
      currency: 'USD',
      rate: 1,
      source: 'default',
      rateSource: 'default',
      isEstimatedRate: false,
    };
  }

  return {
    countryCode: countryCode ?? CURRENCY_DEFAULT_COUNTRY[currency],
    currency,
    rate: resolvedRate.rate,
    source,
    rateSource: resolvedRate.rateSource,
    isEstimatedRate: resolvedRate.isEstimatedRate,
  };
}

export async function resolveLocalPricing(
  options: ResolvePricingOptions = {}
): Promise<ResolvedLocalPricing> {
  const debug = options.debug ?? isPricingDebugEnabled();
  purgeLegacyPricingCache(debug);

  // 0. Honor explicit manual user override first (unless forceCountry test option is passed)
  if (!options.forceCountry) {
    const manualOverride = readCurrencyOverride();
    if (manualOverride) {
      const manualResult = await resolvePricingForCurrency(
        manualOverride,
        CURRENCY_DEFAULT_COUNTRY[manualOverride],
        'manual',
        true,
        options
      );
      logPricingDebug(debug, 'resolved', { ...manualResult });
      return manualResult;
    }
  }

  let countryCode: string | null = null;
  let source: PricingDetectionSource = 'default';

  const forcedCountry = normalizeCountryCode(options.forceCountry);
  if (forcedCountry) {
    countryCode = forcedCountry;
    source = 'manual';
  } else {
    // 1. Check cached country detection (24h for IP/header, 15m for timezone/language)
    const cachedCountry = options.skipCache ? null : readCachedCountry();
    if (cachedCountry) {
      countryCode = cachedCountry.countryCode;
      source = cachedCountry.source;
      logPricingDebug(debug, 'geo-cache-hit', {
        countryCode,
        source,
        ageMinutes: cachedCountry.ageMinutes,
      });
    } else {
      // 2. Resilient cascade: /api/geo -> geojs -> country.is -> ipapi -> timezone -> language -> USD
      const detected = await detectCountryCascade(
        debug,
        Boolean(options.forceOffline)
      );
      if (detected?.countryCode) {
        countryCode = detected.countryCode;
        source = detected.source;
        // Persist high-confidence IP/header detections for 24h; low-confidence only for 15m
        // so transient geo-IP failures never permanently pin a visitor to USD.
        writeCachedCountry(detected.countryCode, detected.source);
      }
    }
  }

  const currency = getCurrencyForCountry(countryCode);
  // If a supported non-USD country was detected (via /api/geo, IP, timezone, or locale)
  // and live + cached FX rates are unavailable, use the validated reference fallbackRate
  // (marked estimated) instead of silently collapsing back to USD.
  const resolved = await resolvePricingForCurrency(
    currency,
    countryCode,
    source,
    currency !== 'USD',
    options
  );
  logPricingDebug(debug, 'resolved', { ...resolved });
  return resolved;
}
