import { NextRequest, NextResponse } from 'next/server';

const EDGE_COUNTRY_HEADERS = [
  'x-vercel-ip-country',
  'cf-ipcountry',
  'cloudfront-viewer-country',
  'fly-client-country',
  'x-appengine-country',
  'x-geo-country',
  'x-country-code',
] as const;

const INVALID_CODES = new Set(['XX', 'ZZ', 'T1', 'A1', 'A2', 'O1']);

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  for (const header of EDGE_COUNTRY_HEADERS) {
    const raw = request.headers.get(header)?.trim().toUpperCase();
    if (raw && /^[A-Z]{2}$/.test(raw) && !INVALID_CODES.has(raw)) {
      return NextResponse.json(
        { countryCode: raw, header },
        {
          status: 200,
          headers: {
            'Cache-Control': 'no-store, max-age=0',
            Vary: 'X-Vercel-IP-Country, CF-IPCountry',
          },
        }
      );
    }
  }

  return NextResponse.json(
    { countryCode: null, header: null },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
        Vary: 'X-Vercel-IP-Country, CF-IPCountry',
      },
    }
  );
}
