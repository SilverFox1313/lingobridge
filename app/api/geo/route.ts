import { NextRequest, NextResponse } from 'next/server';

const GEO_HEADERS = [
  'cf-ipcountry',
  'x-vercel-ip-country',
  'x-appengine-country',
  'x-geo-country',
  'x-country-code',
] as const;

const INVALID_COUNTRY_CODES = new Set(['XX', 'ZZ', 'T1', 'A1', 'A2', 'O1']);

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  for (const headerName of GEO_HEADERS) {
    const raw = request.headers.get(headerName)?.trim().toUpperCase();
    if (!raw) continue;
    if (/^[A-Z]{2}$/.test(raw) && !INVALID_COUNTRY_CODES.has(raw)) {
      return NextResponse.json(
        { countryCode: raw, header: headerName },
        {
          status: 200,
          headers: { 'Cache-Control': 'no-store, max-age=0' },
        }
      );
    }
  }

  return NextResponse.json(
    { countryCode: null, header: null },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    }
  );
}
