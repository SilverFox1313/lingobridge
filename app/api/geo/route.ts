import { NextRequest, NextResponse } from 'next/server';

const GEO_HEADERS = [
  'x-vercel-ip-country',
  'cf-ipcountry',
  'cloudfront-viewer-country',
  'fly-client-country',
  'x-appengine-country',
  'x-geo-country',
  'x-country-code',
] as const;

const INVALID_COUNTRY_CODES = new Set(['XX', 'ZZ', 'T1', 'A1', 'A2', 'O1']);
const IP_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const MAX_IP_CACHE_ENTRIES = 500;
const GEO_LOOKUP_TIMEOUT_MS = 2000;

interface IpCacheRecord {
  countryCode: string;
  source: 'ip-primary' | 'ip-secondary';
  expiresAt: number;
}

const ipGeoCache = new Map<string, IpCacheRecord>();

export const dynamic = 'force-dynamic';

function normalizeCountryCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || INVALID_COUNTRY_CODES.has(code)) {
    return null;
  }
  return code;
}

function isPrivateOrLocalIp(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (
    lower === '::1' ||
    lower === 'localhost' ||
    lower.startsWith('127.') ||
    lower.startsWith('10.') ||
    lower.startsWith('192.168.') ||
    lower.startsWith('169.254.') ||
    lower.startsWith('fc') ||
    lower.startsWith('fd') ||
    lower.startsWith('fe80:')
  ) {
    return true;
  }

  // RFC1918 172.16.0.0 - 172.31.255.255
  const match172 = lower.match(/^172\.(\d{1,3})\./);
  if (match172) {
    const second = Number(match172[1]);
    if (second >= 16 && second <= 31) return true;
  }

  // IPv4-mapped IPv6 loopback/private
  if (lower.startsWith('::ffff:')) {
    return isPrivateOrLocalIp(lower.slice(7));
  }

  return false;
}

function isValidIpFormat(ip: string): boolean {
  if (!ip || ip.length > 45) return false;
  // Conservative IPv4 / IPv6 character check
  return /^[0-9a-fA-F:.]+$/.test(ip);
}

function extractClientPublicIp(request: NextRequest): string | null {
  const candidates: string[] = [];

  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp) candidates.push(cfIp);

  const realIp = request.headers.get('x-real-ip');
  if (realIp) candidates.push(realIp);

  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    for (const part of forwarded.split(',')) {
      candidates.push(part);
    }
  }

  for (const raw of candidates) {
    const ip = raw.trim();
    if (!isValidIpFormat(ip)) continue;
    if (isPrivateOrLocalIp(ip)) continue;
    return ip;
  }

  return null;
}

function readIpCache(ip: string): IpCacheRecord | null {
  const entry = ipGeoCache.get(ip);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    ipGeoCache.delete(ip);
    return null;
  }
  return entry;
}

function writeIpCache(
  ip: string,
  countryCode: string,
  source: 'ip-primary' | 'ip-secondary'
): void {
  if (ipGeoCache.size >= MAX_IP_CACHE_ENTRIES) {
    const oldestKey = ipGeoCache.keys().next().value;
    if (oldestKey) ipGeoCache.delete(oldestKey);
  }
  ipGeoCache.set(ip, {
    countryCode,
    source,
    expiresAt: Date.now() + IP_CACHE_TTL_MS,
  });
}

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs: number
): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown> | null;
    return data && typeof data === 'object' ? data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function lookupCountryByIp(
  ip: string
): Promise<{ countryCode: string; source: 'ip-primary' | 'ip-secondary' } | null> {
  const encodedIp = encodeURIComponent(ip);

  // Primary: geojs.io (fast, no aggressive 429)
  const geoJs = await fetchJsonWithTimeout(
    `https://get.geojs.io/v1/ip/country/${encodedIp}.json`,
    GEO_LOOKUP_TIMEOUT_MS
  );
  const primaryCountry = normalizeCountryCode(geoJs?.country);
  if (primaryCountry) {
    return { countryCode: primaryCountry, source: 'ip-primary' };
  }

  // Secondary: api.country.is
  const countryIs = await fetchJsonWithTimeout(
    `https://api.country.is/${encodedIp}`,
    GEO_LOOKUP_TIMEOUT_MS
  );
  const secondaryCountry = normalizeCountryCode(countryIs?.country);
  if (secondaryCountry) {
    return { countryCode: secondaryCountry, source: 'ip-secondary' };
  }

  return null;
}

const RESPONSE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
  Vary: 'Accept-Language, CF-IPCountry, X-Vercel-IP-Country, X-Forwarded-For',
};

export async function GET(request: NextRequest) {
  // 1. Trusted hosting/CDN country headers (instant, 0 external calls)
  for (const headerName of GEO_HEADERS) {
    const countryCode = normalizeCountryCode(request.headers.get(headerName));
    if (countryCode) {
      return NextResponse.json(
        {
          countryCode,
          source: 'header',
          header: headerName,
          cached: false,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }
  }

  // 2. Fallback: server-side lookup using visitor's real public IP (avoids CORS/adblockers)
  const clientIp = extractClientPublicIp(request);
  if (clientIp) {
    const cached = readIpCache(clientIp);
    if (cached) {
      return NextResponse.json(
        {
          countryCode: cached.countryCode,
          source: cached.source,
          header: null,
          cached: true,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }

    const lookedUp = await lookupCountryByIp(clientIp);
    if (lookedUp) {
      writeIpCache(clientIp, lookedUp.countryCode, lookedUp.source);
      return NextResponse.json(
        {
          countryCode: lookedUp.countryCode,
          source: lookedUp.source,
          header: null,
          cached: false,
        },
        { status: 200, headers: RESPONSE_HEADERS }
      );
    }
  }

  return NextResponse.json(
    { countryCode: null, source: null, header: null, cached: false },
    { status: 200, headers: RESPONSE_HEADERS }
  );
}
