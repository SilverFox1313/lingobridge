import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import type { Database } from '@/types/database';

import {
  isSupportedCurrencyCode,
  isValidExchangeRate,
  type PricingPayload,
} from '@/lib/pricing';

interface TrialNotificationPayload {
  fullName: string;
  email: string;
  phone: string;
  englishLevel: string;
  goal: string;
  selectedPlan?: string;
  pricing?: PricingPayload;
  preferredSchedule?: string;
  source?: string;
  submittedAt?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 6;
const RATE_LIMIT_MAX_ENTRIES = 1_000;
const EMAIL_COOLDOWN_MS = 120_000;
const EMAIL_COOLDOWN_MAX_ENTRIES = 1_000;
const LEAD_VERIFICATION_WINDOW_MS = 5 * 60_000;
const LEAD_VERIFICATION_TIMEOUT_MS = 5_000;
const TELEGRAM_TIMEOUT_MS = 8_000;

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();
const emailCooldownStore = new Map<string, number>();
let loggedMissingServiceRole = false;

interface LeadVerificationResult {
  verified: boolean;
  reason?: string;
  diagnosticCode?: string;
  message?: string;
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function escapeTelegramHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function clampString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function getAllowedAppOrigin(): string | null {
  const candidates = [process.env.APP_URL, process.env.NEXT_PUBLIC_SITE_URL];
  for (const raw of candidates) {
    if (!raw) continue;
    try {
      const parsed = new URL(raw.trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin.toLowerCase();
      }
    } catch {
      // Ignore invalid env URL
    }
  }
  return null;
}

function isSameOriginRequest(request: NextRequest): boolean {
  const fetchSite = request.headers.get('sec-fetch-site')?.toLowerCase();
  if (fetchSite === 'cross-site') {
    return false;
  }

  const origin = request.headers.get('origin')?.trim() ?? '';
  const rawHost =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '';
  const host = rawHost.split(',')[0]?.trim().toLowerCase() ?? '';
  const isProduction = process.env.NODE_ENV === 'production';

  if (!origin) {
    // Production rejects requests without Origin; dev allows local CLI smoke tests
    return !isProduction;
  }

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    return false;
  }

  if (parsedOrigin.protocol !== 'https:' && parsedOrigin.protocol !== 'http:') {
    return false;
  }

  const allowedAppOrigin = getAllowedAppOrigin();
  if (allowedAppOrigin && parsedOrigin.origin.toLowerCase() === allowedAppOrigin) {
    return true;
  }

  if (!host) {
    return false;
  }

  return parsedOrigin.host.toLowerCase() === host;
}

function pruneRateLimitStore(now: number) {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now >= entry.resetAt) {
      rateLimitStore.delete(key);
    }
  }

  while (rateLimitStore.size >= RATE_LIMIT_MAX_ENTRIES) {
    const oldestKey = rateLimitStore.keys().next().value;
    if (oldestKey === undefined) break;
    rateLimitStore.delete(oldestKey);
  }
}

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(clientKey);

  if (!entry || now >= entry.resetAt) {
    if (entry) {
      rateLimitStore.delete(clientKey);
    }
    pruneRateLimitStore(now);
    rateLimitStore.set(clientKey, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return true;
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }

  entry.count += 1;
  return true;
}

function pruneEmailCooldownStore(now: number) {
  for (const [key, expiresAt] of emailCooldownStore.entries()) {
    if (now >= expiresAt) {
      emailCooldownStore.delete(key);
    }
  }

  while (emailCooldownStore.size >= EMAIL_COOLDOWN_MAX_ENTRIES) {
    const oldestKey = emailCooldownStore.keys().next().value;
    if (oldestKey === undefined) break;
    emailCooldownStore.delete(oldestKey);
  }
}

function isEmailOnCooldown(email: string): boolean {
  const now = Date.now();
  const expiresAt = emailCooldownStore.get(email);
  if (expiresAt === undefined) return false;
  if (now >= expiresAt) {
    emailCooldownStore.delete(email);
    return false;
  }
  return true;
}

function markEmailCooldown(email: string) {
  const now = Date.now();
  pruneEmailCooldownStore(now);
  emailCooldownStore.set(email, now + EMAIL_COOLDOWN_MS);
}

function getJwtRoleHint(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const decoded = Buffer.from(parts[1], 'base64url').toString('utf8');
    const parsed = JSON.parse(decoded) as { role?: unknown };
    return typeof parsed.role === 'string' ? parsed.role : null;
  } catch {
    return null;
  }
}

async function verifyLeadExistsInDatabase(params: {
  email: string;
  fullName: string;
}): Promise<LeadVerificationResult> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';

  if (!supabaseUrl || !serviceRoleKey) {
    if (!loggedMissingServiceRole) {
      loggedMissingServiceRole = true;
      console.warn(
        '[notify-telegram-trial] SUPABASE_SERVICE_ROLE_KEY is not set; skipping database lead verification. For zero-trust notifications, set SUPABASE_SERVICE_ROLE_KEY or trigger Telegram from a Supabase Database Webhook.'
      );
    }
    return { verified: true };
  }

  if (!isValidHttpUrl(supabaseUrl)) {
    console.error(
      '[notify-telegram-trial] Lead verification failed: NEXT_PUBLIC_SUPABASE_URL is not a valid HTTP/HTTPS URL.'
    );
    return {
      verified: false,
      reason: 'lead_verification_invalid_url',
      diagnosticCode: 'SUPABASE_INVALID_URL',
      message:
        'NEXT_PUBLIC_SUPABASE_URL en el servidor no tiene un formato HTTP/HTTPS válido.',
    };
  }

  const jwtRole = getJwtRoleHint(serviceRoleKey);
  if (
    (anonKey && serviceRoleKey === anonKey) ||
    serviceRoleKey.startsWith('sb_publishable_') ||
    jwtRole === 'anon'
  ) {
    console.error(
      '[notify-telegram-trial] Misconfigured SUPABASE_SERVICE_ROLE_KEY: received a public anon/publishable key instead of service_role/sb_secret_.'
    );
    return {
      verified: false,
      reason: 'lead_verification_auth_error',
      diagnosticCode: 'SUPABASE_PUBLIC_KEY_IN_SECRET_SLOT',
      message:
        'SUPABASE_SERVICE_ROLE_KEY contiene una clave pública (anon o sb_publishable_). Reemplázala por la clave secreta (service_role o sb_secret_) o déjala vacía.',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    LEAD_VERIFICATION_TIMEOUT_MS
  );
  const isNewSecretKey = serviceRoleKey.startsWith('sb_secret_');

  try {
    const adminClient = createClient<Database>(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (isNewSecretKey) {
            headers.delete('Authorization');
            headers.delete('authorization');
            headers.set('apikey', serviceRoleKey);
          }
          return fetch(input, { ...init, headers, signal: controller.signal });
        },
      },
    });

    const windowStartIso = new Date(
      Date.now() - LEAD_VERIFICATION_WINDOW_MS
    ).toISOString();

    const { data, error, status } = await adminClient
      .from('leads')
      .select('id, full_name, email')
      .eq('type', 'student')
      .eq('email', params.email)
      .gte('created_at', windowStartIso)
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) {
      const normalizedMsg = (error.message ?? '').toLowerCase();
      const pgCode = error.code ?? null;

      if (pgCode === '42501') {
        console.error(
          '[notify-telegram-trial] Supabase verification permission error (42501):',
          {
            diagnosticCode: '42501',
            httpStatus: status,
          }
        );
        return {
          verified: false,
          reason: 'lead_verification_permission_error',
          diagnosticCode: '42501',
          message:
            'Permiso denegado (42501) al leer public.leads. Ejecuta en Supabase SQL Editor: grant usage on schema public to service_role; grant select on table public.leads to service_role; y verifica que SUPABASE_SERVICE_ROLE_KEY sea secret/service_role.',
        };
      }

      if (
        status === 401 ||
        status === 403 ||
        normalizedMsg.includes('invalid api key') ||
        normalizedMsg.includes('jwt') ||
        normalizedMsg.includes('permission') ||
        normalizedMsg.includes('signature')
      ) {
        const diagnosticCode =
          pgCode ?? (status ? `HTTP_${status}` : 'SUPABASE_AUTH_REJECTED');
        console.error('[notify-telegram-trial] Supabase verification auth error:', {
          diagnosticCode,
          httpStatus: status,
        });
        return {
          verified: false,
          reason: 'lead_verification_auth_error',
          diagnosticCode,
          message:
            'SUPABASE_SERVICE_ROLE_KEY fue rechazada por Supabase o no corresponde al mismo proyecto que NEXT_PUBLIC_SUPABASE_URL.',
        };
      }

      if (
        pgCode === '42P01' ||
        pgCode === 'PGRST205' ||
        normalizedMsg.includes('schema cache') ||
        normalizedMsg.includes('does not exist')
      ) {
        const diagnosticCode = pgCode ?? 'SUPABASE_SCHEMA_ERROR';
        console.error('[notify-telegram-trial] Supabase verification schema error:', {
          diagnosticCode,
          httpStatus: status,
        });
        return {
          verified: false,
          reason: 'lead_verification_schema_error',
          diagnosticCode,
          message:
            'No se encontró la tabla public.leads en Supabase durante la verificación.',
        };
      }

      if (
        normalizedMsg.includes('abort') ||
        normalizedMsg.includes('timeout') ||
        normalizedMsg.includes('fetch failed') ||
        normalizedMsg.includes('enotfound') ||
        normalizedMsg.includes('econnrefused')
      ) {
        const diagnosticCode = normalizedMsg.includes('abort')
          ? 'SUPABASE_TIMEOUT'
          : 'SUPABASE_NETWORK_ERROR';
        console.error('[notify-telegram-trial] Supabase verification network error:', {
          diagnosticCode,
          httpStatus: status,
        });
        return {
          verified: false,
          reason: 'lead_verification_network_error',
          diagnosticCode,
          message:
            'No se pudo conectar desde el servidor con Supabase para verificar el lead.',
        };
      }

      const diagnosticCode =
        pgCode ?? (status ? `HTTP_${status}` : 'SUPABASE_QUERY_ERROR');
      console.error('[notify-telegram-trial] Supabase verification query error:', {
        diagnosticCode,
        httpStatus: status,
      });
      return {
        verified: false,
        reason: 'lead_verification_error',
        diagnosticCode,
        message: 'Error al consultar public.leads en Supabase desde el servidor.',
      };
    }

    const normalizedName = params.fullName.trim().toLowerCase();
    const matched = (data ?? []).some(
      (row) => row.full_name.trim().toLowerCase() === normalizedName
    );

    if (!matched) {
      return {
        verified: false,
        reason: 'lead_not_verified',
        diagnosticCode: 'LEAD_NOT_FOUND',
        message:
          'No se encontró un lead reciente coincidente en public.leads para enviar la notificación.',
      };
    }

    return { verified: true };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    const diagnosticCode = isAbort
      ? 'SUPABASE_TIMEOUT'
      : 'SUPABASE_CLIENT_INIT_ERROR';
    console.error('[notify-telegram-trial] Unexpected verification failure:', {
      diagnosticCode,
      errorName: err instanceof Error ? err.name : typeof err,
    });
    return {
      verified: false,
      reason: isAbort
        ? 'lead_verification_timeout'
        : 'lead_verification_init_error',
      diagnosticCode,
      message: isAbort
        ? 'Tiempo de espera agotado al verificar el lead en Supabase.'
        : 'Fallo al inicializar o ejecutar el cliente de verificación de Supabase en el servidor.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

function formatRegistrationDate(rawIso?: string): string {
  const parsed = rawIso ? new Date(rawIso) : new Date();
  const validDate = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  return (
    new Intl.DateTimeFormat('es-ES', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    }).format(validDate) + ' UTC'
  );
}

function buildTelegramMessage(payload: TrialNotificationPayload): string {
  const lines = [
    '🎓 <b>Nueva clase gratis agendada — LingoBridge</b>',
    '',
    `👤 <b>Nombre:</b> ${escapeTelegramHtml(payload.fullName)}`,
    `📧 <b>Correo:</b> ${escapeTelegramHtml(payload.email)}`,
    `💬 <b>WhatsApp:</b> ${escapeTelegramHtml(payload.phone)}`,
    `📚 <b>Nivel:</b> ${escapeTelegramHtml(payload.englishLevel)}`,
  ];

  if (payload.selectedPlan) {
    lines.push(
      `📦 <b>Plan de interés:</b> ${escapeTelegramHtml(payload.selectedPlan)}`
    );
  }

  if (payload.pricing) {
    const p = payload.pricing;
    const priceLabel =
      p.currency === 'USD'
        ? `${p.formattedUsd} USD / mes`
        : `${p.formattedLocal} ${p.currency} / mes (≈ ${p.formattedUsd} USD · tasa ${p.rate})`;
    lines.push(
      `💰 <b>Precio mostrado:</b> ${escapeTelegramHtml(priceLabel)}`
    );
  }

  if (payload.preferredSchedule) {
    lines.push(
      `🕒 <b>Horario / preferencia:</b> ${escapeTelegramHtml(payload.preferredSchedule)}`
    );
  }

  lines.push(`📝 <b>Objetivo / Nota:</b> ${escapeTelegramHtml(payload.goal)}`);

  if (payload.source) {
    lines.push(`🔗 <b>Origen / UTM:</b> ${escapeTelegramHtml(payload.source)}`);
  }

  lines.push(
    `📅 <b>Registro:</b> ${escapeTelegramHtml(formatRegistrationDate(payload.submittedAt))}`
  );

  return lines.join('\n');
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      {
        ok: false,
        skipped: false,
        reason: 'forbidden_origin',
        diagnosticCode: 'FORBIDDEN_ORIGIN',
        message: 'Origen de petición no autorizado.',
      },
      { status: 403 }
    );
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return NextResponse.json(
      {
        ok: false,
        skipped: false,
        reason: 'invalid_content_type',
        diagnosticCode: 'INVALID_CONTENT_TYPE',
        message: 'Content-Type debe ser application/json.',
      },
      { status: 415 }
    );
  }

  const forwardedFor = request.headers.get('x-forwarded-for') ?? '';
  const realIp = request.headers.get('x-real-ip') ?? '';
  const clientIp =
    (forwardedFor.split(',')[0]?.trim() || realIp.trim() || 'unknown').slice(
      0,
      64
    );

  if (!checkRateLimit(clientIp)) {
    return NextResponse.json(
      {
        ok: false,
        skipped: false,
        reason: 'rate_limited',
        diagnosticCode: 'RATE_LIMITED',
        message: 'Demasiadas solicitudes en un minuto. Intenta más tarde.',
      },
      { status: 429 }
    );
  }

  let rawBody: Record<string, unknown>;
  try {
    rawBody = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        skipped: false,
        reason: 'invalid_json',
        diagnosticCode: 'INVALID_JSON',
        message: 'El cuerpo JSON de la petición no es válido.',
      },
      { status: 400 }
    );
  }

  const fullName = clampString(rawBody.fullName, 120);
  const email = clampString(rawBody.email, 160).toLowerCase();
  const phone = clampString(rawBody.phone, 40);
  const englishLevel = clampString(rawBody.englishLevel, 60);
  const goal = clampString(rawBody.goal, 1000);
  const selectedPlan = clampString(rawBody.selectedPlan, 120);
  const preferredSchedule = clampString(rawBody.preferredSchedule, 200);
  const source = clampString(rawBody.source, 240);
  const submittedAt = clampString(rawBody.submittedAt, 40);

  let pricing: PricingPayload | undefined;
  if (rawBody.pricing && typeof rawBody.pricing === 'object') {
    const rawPricing = rawBody.pricing as Record<string, unknown>;
    const rawCurrency =
      typeof rawPricing.currency === 'string'
        ? rawPricing.currency.trim().toUpperCase()
        : '';
    const baseUsd = Number(rawPricing.baseUsd);
    const localAmount = Number(rawPricing.localAmount);
    const rate = Number(rawPricing.rate);
    const formattedLocal = clampString(rawPricing.formattedLocal, 40);
    const formattedUsd = clampString(rawPricing.formattedUsd, 40);
    const symbol = clampString(rawPricing.symbol, 12);
    const rawCountry = clampString(rawPricing.countryCode, 4).toUpperCase();
    const countryCode = /^[A-Z]{2}$/.test(rawCountry) ? rawCountry : null;

    if (
      isSupportedCurrencyCode(rawCurrency) &&
      Number.isFinite(baseUsd) &&
      baseUsd > 0 &&
      baseUsd < 10_000 &&
      Number.isFinite(localAmount) &&
      localAmount > 0 &&
      localAmount < 100_000_000 &&
      isValidExchangeRate(rate) &&
      formattedLocal &&
      formattedUsd
    ) {
      pricing = {
        currency: rawCurrency,
        symbol,
        countryCode,
        rate: Number(rate.toFixed(6)),
        baseUsd: Math.round(baseUsd),
        localAmount,
        formattedLocal,
        formattedUsd,
      };
    }
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (
    fullName.length < 2 ||
    !EMAIL_PATTERN.test(email) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15 ||
    !englishLevel ||
    goal.length < 3
  ) {
    return NextResponse.json(
      {
        ok: false,
        skipped: false,
        reason: 'validation_failed',
        diagnosticCode: 'VALIDATION_FAILED',
        message: 'Datos de notificación incompletos o inválidos.',
      },
      { status: 400 }
    );
  }

  if (isEmailOnCooldown(email)) {
    return NextResponse.json(
      {
        ok: false,
        skipped: true,
        reason: 'duplicate_recent',
        diagnosticCode: 'DUPLICATE_RECENT',
        message: 'Ya se envió una notificación reciente para este correo.',
      },
      { status: 429 }
    );
  }

  const verification = await verifyLeadExistsInDatabase({ email, fullName });
  if (!verification.verified) {
    const status = verification.reason === 'lead_not_verified' ? 403 : 503;
    return NextResponse.json(
      {
        ok: false,
        skipped: false,
        reason: verification.reason ?? 'lead_not_verified',
        diagnosticCode: verification.diagnosticCode ?? 'LEAD_VERIFICATION_FAILED',
        message:
          verification.message ??
          'No se pudo verificar el registro del lead en Supabase.',
      },
      { status }
    );
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? '';
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim() ?? '';

  if (!botToken || !chatId) {
    console.warn(
      '[notify-telegram-trial] Telegram secrets not configured (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID).'
    );
    return NextResponse.json({
      ok: false,
      skipped: true,
      reason: 'not_configured',
      diagnosticCode: 'TELEGRAM_ENV_MISSING',
      message:
        'Variables TELEGRAM_BOT_TOKEN o TELEGRAM_CHAT_ID no configuradas en el servidor.',
    });
  }

  markEmailCooldown(email);

  const text = buildTelegramMessage({
    fullName,
    email,
    phone,
    englishLevel,
    goal,
    selectedPlan: selectedPlan || undefined,
    pricing,
    preferredSchedule: preferredSchedule || undefined,
    source: source || undefined,
    submittedAt: submittedAt || undefined,
  });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TELEGRAM_TIMEOUT_MS);

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      const diagnosticCode = `TELEGRAM_HTTP_${response.status}`;
      console.error(
        `[notify-telegram-trial] Telegram API returned HTTP ${response.status}.`
      );
      return NextResponse.json({
        ok: false,
        skipped: false,
        reason: 'telegram_error',
        diagnosticCode,
        message:
          'Telegram rechazó la solicitud; verifica TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID.',
      });
    }

    return NextResponse.json({ ok: true, skipped: false });
  } catch (error) {
    const isAbort = error instanceof Error && error.name === 'AbortError';
    const reason = isAbort ? 'telegram_timeout' : 'telegram_network_error';
    const diagnosticCode = isAbort
      ? 'TELEGRAM_TIMEOUT'
      : 'TELEGRAM_NETWORK_ERROR';
    console.error(`[notify-telegram-trial] Failed to notify Telegram (${reason}).`);
    return NextResponse.json({
      ok: false,
      skipped: false,
      reason,
      diagnosticCode,
      message: isAbort
        ? 'Tiempo de espera agotado al contactar con la API de Telegram.'
        : 'Error de red desde el servidor al contactar con la API de Telegram.',
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
