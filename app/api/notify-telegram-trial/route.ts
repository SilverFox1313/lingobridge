import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import type { Database } from '@/types/database';

interface TrialNotificationPayload {
  fullName: string;
  email: string;
  phone: string;
  englishLevel: string;
  goal: string;
  selectedPlan?: string;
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
const TELEGRAM_TIMEOUT_MS = 8_000;

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();
const emailCooldownStore = new Map<string, number>();
let loggedMissingServiceRole = false;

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

async function verifyLeadExistsInDatabase(params: {
  email: string;
  fullName: string;
}): Promise<{ verified: boolean; reason?: string }> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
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

  try {
    const adminClient = createClient<Database>(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const windowStartIso = new Date(
      Date.now() - LEAD_VERIFICATION_WINDOW_MS
    ).toISOString();

    const { data, error } = await adminClient
      .from('leads')
      .select('id, full_name, email')
      .eq('type', 'student')
      .eq('email', params.email)
      .gte('created_at', windowStartIso)
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) {
      console.error(
        '[notify-telegram-trial] Failed to verify lead in Supabase:',
        error.code ?? error.message
      );
      return { verified: false, reason: 'lead_verification_error' };
    }

    const normalizedName = params.fullName.trim().toLowerCase();
    const matched = (data ?? []).some(
      (row) => row.full_name.trim().toLowerCase() === normalizedName
    );

    if (!matched) {
      return { verified: false, reason: 'lead_not_verified' };
    }

    return { verified: true };
  } catch (err) {
    console.error(
      '[notify-telegram-trial] Unexpected error verifying lead:',
      err instanceof Error ? err.message : String(err)
    );
    return { verified: false, reason: 'lead_verification_error' };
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
      { ok: false, skipped: false, reason: 'forbidden_origin' },
      { status: 403 }
    );
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return NextResponse.json(
      { ok: false, skipped: false, reason: 'invalid_content_type' },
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
      { ok: false, skipped: false, reason: 'rate_limited' },
      { status: 429 }
    );
  }

  let rawBody: Record<string, unknown>;
  try {
    rawBody = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, skipped: false, reason: 'invalid_json' },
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
      { ok: false, skipped: false, reason: 'validation_failed' },
      { status: 400 }
    );
  }

  if (isEmailOnCooldown(email)) {
    return NextResponse.json(
      { ok: false, skipped: true, reason: 'duplicate_recent' },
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
      const errorText = await response.text().catch(() => '');
      console.error(
        `[notify-telegram-trial] Telegram API returned HTTP ${response.status}: ${errorText.slice(0, 240)}`
      );
      return NextResponse.json({
        ok: false,
        skipped: false,
        reason: 'telegram_error',
      });
    }

    return NextResponse.json({ ok: true, skipped: false });
  } catch (error) {
    const reason =
      error instanceof Error && error.name === 'AbortError'
        ? 'telegram_timeout'
        : 'telegram_network_error';
    console.error(`[notify-telegram-trial] Failed to notify Telegram (${reason}).`);
    return NextResponse.json({
      ok: false,
      skipped: false,
      reason,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
