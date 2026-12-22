import { NextRequest, NextResponse } from 'next/server';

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
const TELEGRAM_TIMEOUT_MS = 8_000;

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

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

function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!host) return true;

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(clientKey);

  if (!entry || now >= entry.resetAt) {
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

function formatRegistrationDate(rawIso?: string): string {
  const parsed = rawIso ? new Date(rawIso) : new Date();
  const validDate = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(validDate) + ' UTC';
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
  const clientIp = forwardedFor.split(',')[0]?.trim() || 'unknown';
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
