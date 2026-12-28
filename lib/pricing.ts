export type CurrencyCode =
  | 'USD'
  | 'DOP'
  | 'GBP'
  | 'EUR'
  | 'CAD'
  | 'MXN'
  | 'COP'
  | 'ARS'
  | 'CLP'
  | 'PEN'
  | 'BRL'
  | 'CHF'
  | 'AUD'
  | 'JPY';
export type CurrencyChoice = 'AUTO' | CurrencyCode;

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  locale: string;
  label: string;
  roundStep: number;
  fallbackRate: number;
}

export const SUPPORTED_CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: {
    code: 'USD',
    symbol: '$',
    locale: 'en-US',
    label: 'USD · Dólar ($)',
    roundStep: 1,
    fallbackRate: 1,
  },
  DOP: {
    code: 'DOP',
    symbol: 'RD$',
    locale: 'es-DO',
    label: 'DOP · Peso dominicano (RD$)',
    roundStep: 10,
    fallbackRate: 60.5,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    locale: 'en-GB',
    label: 'GBP · Libra esterlina (£)',
    roundStep: 1,
    fallbackRate: 0.79,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    locale: 'es-ES',
    label: 'EUR · Euro (€)',
    roundStep: 1,
    fallbackRate: 0.92,
  },
  CAD: {
    code: 'CAD',
    symbol: 'CA$',
    locale: 'en-CA',
    label: 'CAD · Dólar canadiense (CA$)',
    roundStep: 1,
    fallbackRate: 1.4,
  },
  MXN: {
    code: 'MXN',
    symbol: '$',
    locale: 'es-MX',
    label: 'MXN · Peso mexicano ($)',
    roundStep: 10,
    fallbackRate: 20.2,
  },
  COP: {
    code: 'COP',
    symbol: '$',
    locale: 'es-CO',
    label: 'COP · Peso colombiano ($)',
    roundStep: 1000,
    fallbackRate: 4200,
  },
  ARS: {
    code: 'ARS',
    symbol: '$',
    locale: 'es-AR',
    label: 'ARS · Peso argentino ($)',
    roundStep: 100,
    fallbackRate: 1050,
  },
  CLP: {
    code: 'CLP',
    symbol: '$',
    locale: 'es-CL',
    label: 'CLP · Peso chileno ($)',
    roundStep: 100,
    fallbackRate: 980,
  },
  PEN: {
    code: 'PEN',
    symbol: 'S/',
    locale: 'es-PE',
    label: 'PEN · Sol peruano (S/)',
    roundStep: 1,
    fallbackRate: 3.75,
  },
  BRL: {
    code: 'BRL',
    symbol: 'R$',
    locale: 'pt-BR',
    label: 'BRL · Real brasileño (R$)',
    roundStep: 1,
    fallbackRate: 5.8,
  },
  CHF: {
    code: 'CHF',
    symbol: 'CHF',
    locale: 'de-CH',
    label: 'CHF · Franco suizo (CHF)',
    roundStep: 1,
    fallbackRate: 0.88,
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    locale: 'en-AU',
    label: 'AUD · Dólar australiano (A$)',
    roundStep: 1,
    fallbackRate: 1.55,
  },
  JPY: {
    code: 'JPY',
    symbol: '¥',
    locale: 'ja-JP',
    label: 'JPY · Yen japonés (¥)',
    roundStep: 100,
    fallbackRate: 155,
  },
};

export const SELECTOR_CURRENCIES: readonly CurrencyCode[] = [
  'USD',
  'DOP',
  'GBP',
  'EUR',
  'CAD',
  'MXN',
  'COP',
  'ARS',
  'CLP',
  'PEN',
  'BRL',
  'CHF',
  'AUD',
  'JPY',
] as const;

export interface PlanOption {
  id: string;
  name: string;
  frequency: string;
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

export type PricingDetectionSource =
  | 'default'
  | 'manual'
  | 'geo'
  | 'timezone'
  | 'locale';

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
  formattedLocal: string;
  formattedUsd: string;
  suffix: string;
  isConverted: boolean;
  usdReference: string | null;
  disclaimer: string | null;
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

export const PREFERRED_CURRENCY_KEY = 'preferredCurrency';
const FX_CACHE_KEY = 'lb_fx_rates_simple_v1';
const FX_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 1800;

const COUNTRY_TO_CURRENCY: Record<string, CurrencyCode> = {
  DO: 'DOP',
  GB: 'GBP',
  UK: 'GBP',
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
  CA: 'CAD',
  MX: 'MXN',
  CO: 'COP',
  AR: 'ARS',
  CL: 'CLP',
  PE: 'PEN',
  BR: 'BRL',
  CH: 'CHF',
  AU: 'AUD',
  JP: 'JPY',
};

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  'America/Santo_Domingo': 'DO',
  'Europe/London': 'GB',
  'Europe/Belfast': 'GB',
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
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Montreal': 'CA',
  'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA',
  'America/Halifax': 'CA',
  'America/Mexico_City': 'MX',
  'America/Cancun': 'MX',
  'America/Monterrey': 'MX',
  'America/Tijuana': 'MX',
  'America/Merida': 'MX',
  'America/Chihuahua': 'MX',
  'America/Hermosillo': 'MX',
  'America/Mazatlan': 'MX',
  'America/Ciudad_Juarez': 'MX',
  'America/Bogota': 'CO',
  'America/Buenos_Aires': 'AR',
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
  'Europe/Zurich': 'CH',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Adelaide': 'AU',
  'Asia/Tokyo': 'JP',
};

export function isValidExchangeRate(rate: unknown): rate is number {
  return (
    typeof rate === 'number' &&
    Number.isFinite(rate) &&
    rate > 0 &&
    rate < 1_000_000
  );
}

export function isSupportedCurrencyCode(code: unknown): code is CurrencyCode {
  if (typeof code !== 'string') return false;
  const normalized = code.trim().toUpperCase();
  return normalized in SUPPORTED_CURRENCIES;
}

export function getCurrencyForCountry(
  countryCode: string | null | undefined
): CurrencyCode {
  if (!countryCode) return 'USD';
  const normalized = countryCode.trim().toUpperCase();
  return COUNTRY_TO_CURRENCY[normalized] ?? 'USD';
}

export function getPlanByNameOrId(
  identifier: string | null | undefined
): PlanOption | null {
  if (!identifier) return null;
  const normalized = identifier.trim().toLowerCase();
  return (
    PLAN_CATALOG.find(
      (plan) =>
        plan.id.toLowerCase() === normalized ||
        plan.name.toLowerCase() === normalized
    ) ?? null
  );
}

function roundLocalAmount(rawAmount: number, currency: CurrencyCode): number {
  const step = SUPPORTED_CURRENCIES[currency].roundStep;
  if (step <= 1) return Math.round(rawAmount);
  return Math.round(rawAmount / step) * step;
}

function formatCurrency(amount: number, currency: CurrencyCode): string {
  const safeCurrency = isSupportedCurrencyCode(currency) ? currency : 'USD';
  const meta = SUPPORTED_CURRENCIES[safeCurrency];
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency: safeCurrency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `$${Math.round(amount)}`;
  }
}

export function formatPlanPrice(
  baseUsd: number,
  pricing: ResolvedLocalPricing
): PriceQuote {
  const safeUsd = Number.isFinite(baseUsd) && baseUsd > 0 ? Math.round(baseUsd) : 0;
  const formattedUsd = formatCurrency(safeUsd, 'USD');

  const currency: CurrencyCode =
    isSupportedCurrencyCode(pricing.currency) &&
    (pricing.currency === 'USD' || isValidExchangeRate(pricing.rate))
      ? pricing.currency
      : 'USD';

  const rate = currency === 'USD' ? 1 : pricing.rate;
  const isConverted = currency !== 'USD';
  const localAmount = isConverted
    ? roundLocalAmount(safeUsd * rate, currency)
    : safeUsd;

  return {
    currency,
    symbol: SUPPORTED_CURRENCIES[currency].symbol,
    countryCode: pricing.countryCode,
    rate,
    baseUsd: safeUsd,
    localAmount,
    formattedLocal: formatCurrency(localAmount, currency),
    formattedUsd,
    suffix: `${currency} / mes`,
    isConverted,
    usdReference: isConverted ? `≈ ${formattedUsd} USD / mes` : null,
    disclaimer: isConverted
      ? 'Tipo de cambio referencial · Cobro procesado en USD'
      : null,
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

export function readPreferredCurrency(): CurrencyCode | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(PREFERRED_CURRENCY_KEY);
    if (!raw) return null;
    const normalized = raw.trim().toUpperCase();
    return isSupportedCurrencyCode(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

export function writePreferredCurrency(choice: CurrencyChoice): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (choice === 'AUTO') {
      window.localStorage.removeItem(PREFERRED_CURRENCY_KEY);
      return;
    }
    const normalized = choice.trim().toUpperCase();
    if (isSupportedCurrencyCode(normalized)) {
      window.localStorage.setItem(PREFERRED_CURRENCY_KEY, normalized);
    }
  } catch {
    // Ignore storage errors
  }
}

function readCachedFxRates(): Partial<Record<CurrencyCode, number>> | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(FX_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      rates?: Partial<Record<CurrencyCode, number>>;
      timestamp?: number;
    } | null;
    if (!parsed?.rates || typeof parsed.timestamp !== 'number') return null;
    if (Date.now() - parsed.timestamp > FX_CACHE_TTL_MS) return null;
    return parsed.rates;
  } catch {
    return null;
  }
}

function writeCachedFxRates(rates: Partial<Record<CurrencyCode, number>>): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      FX_CACHE_KEY,
      JSON.stringify({ rates, timestamp: Date.now() })
    );
  } catch {
    // Ignore storage errors
  }
}

export function getSyncPricingForCurrency(
  currency: CurrencyCode,
  source: PricingDetectionSource,
  countryCode: string | null = null
): ResolvedLocalPricing {
  if (currency === 'USD') {
    return {
      countryCode: countryCode ?? 'US',
      currency: 'USD',
      rate: 1,
      source,
      rateSource: 'default',
    };
  }

  const cachedRates = readCachedFxRates();
  const cachedRate = cachedRates?.[currency];
  if (isValidExchangeRate(cachedRate)) {
    return {
      countryCode,
      currency,
      rate: cachedRate,
      source,
      rateSource: 'cache',
    };
  }

  return {
    countryCode,
    currency,
    rate: SUPPORTED_CURRENCIES[currency].fallbackRate,
    source,
    rateSource: 'fallback',
  };
}

export async function fetchFxRates(): Promise<Partial<
  Record<CurrencyCode, number>
> | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch('/api/fx', {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      rates?: Record<string, unknown>;
    } | null;
    if (!data?.rates) return null;

    const clean: Partial<Record<CurrencyCode, number>> = { USD: 1 };
    for (const code of SELECTOR_CURRENCIES) {
      const value = data.rates[code];
      if (isValidExchangeRate(value)) {
        clean[code] = value;
      }
    }
    writeCachedFxRates(clean);
    return clean;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function detectCountryFromTimeZone(): string | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz) return null;
    if (tz in TIMEZONE_TO_COUNTRY) {
      return TIMEZONE_TO_COUNTRY[tz];
    }
    if (tz.startsWith('America/Argentina/')) {
      return 'AR';
    }
    return null;
  } catch {
    return null;
  }
}

export function detectCountryFromLocale(): string | null {
  try {
    if (typeof navigator === 'undefined') return null;
    const locales = [
      ...(Array.isArray(navigator.languages) ? navigator.languages : []),
      navigator.language,
    ].filter(Boolean);

    for (const loc of locales) {
      const match = loc.match(/^[a-z]{2,3}[-_]([A-Za-z]{2})(?:[-_]|$)/);
      if (match?.[1]) {
        const region = match[1].toUpperCase();
        if (region in COUNTRY_TO_CURRENCY || region === 'US') {
          return region;
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function detectCountryFromGeoApi(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch('/api/geo', {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { countryCode?: unknown } | null;
    if (
      typeof data?.countryCode === 'string' &&
      /^[A-Z]{2}$/.test(data.countryCode.trim().toUpperCase())
    ) {
      return data.countryCode.trim().toUpperCase();
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function resolveRateForCurrency(
  currency: CurrencyCode,
  source: PricingDetectionSource,
  countryCode: string | null = null
): Promise<ResolvedLocalPricing> {
  if (currency === 'USD') {
    return {
      countryCode: countryCode ?? 'US',
      currency: 'USD',
      rate: 1,
      source,
      rateSource: 'default',
    };
  }

  const cachedRates = readCachedFxRates();
  const cachedRate = cachedRates?.[currency];
  if (isValidExchangeRate(cachedRate)) {
    return {
      countryCode,
      currency,
      rate: cachedRate,
      source,
      rateSource: 'cache',
    };
  }

  const liveRates = await fetchFxRates();
  const liveRate = liveRates?.[currency];
  if (isValidExchangeRate(liveRate)) {
    return {
      countryCode,
      currency,
      rate: liveRate,
      source,
      rateSource: 'live',
    };
  }

  return {
    countryCode,
    currency,
    rate: SUPPORTED_CURRENCIES[currency].fallbackRate,
    source,
    rateSource: 'fallback',
  };
}

export async function resolveAutoPricing(): Promise<ResolvedLocalPricing> {
  const geoCountry = await detectCountryFromGeoApi();
  if (geoCountry) {
    return resolveRateForCurrency(
      getCurrencyForCountry(geoCountry),
      'geo',
      geoCountry
    );
  }

  const tzCountry = detectCountryFromTimeZone();
  if (tzCountry) {
    return resolveRateForCurrency(
      getCurrencyForCountry(tzCountry),
      'timezone',
      tzCountry
    );
  }

  const localeCountry = detectCountryFromLocale();
  if (localeCountry) {
    return resolveRateForCurrency(
      getCurrencyForCountry(localeCountry),
      'locale',
      localeCountry
    );
  }

  return DEFAULT_PRICING;
}
