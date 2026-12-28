'use client';

import { useRef, useState, type FormEvent, type RefObject } from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Plane,
  Sparkle,
  User,
  X,
} from 'lucide-react';
import {
  COUNTRY_DIAL_CODES,
  DEFAULT_COUNTRY_ISO,
  GOAL_MAX_LENGTH,
  buildStudentWhatsAppUrl,
  isValidEmail,
  normalizeAndFormatPhone,
} from '@/lib/validation';
import { ScrollReveal } from '@/components/ScrollReveal';
import {
  DEFAULT_PRICING,
  getPlanQuoteByName,
  toPricingPayload,
  type PricingPayload,
  type ResolvedLocalPricing,
} from '@/lib/pricing';

const ENGLISH_LEVELS = ['Básico', 'Intermedio', 'Avanzado'] as const;

const BARCODE_WIDTHS = [
  'w-[2px]',
  'w-px',
  'w-[3px]',
  'w-px',
  'w-[2px]',
  'w-px',
  'w-[2px]',
  'w-[3px]',
  'w-px',
  'w-[2px]',
  'w-px',
  'w-px',
  'w-[3px]',
  'w-[2px]',
  'w-px',
  'w-[2px]',
  'w-px',
  'w-[3px]',
  'w-px',
  'w-[2px]',
  'w-px',
  'w-[2px]',
] as const;

interface StudentLeadFormProps {
  selectedPlan: string;
  onClearPlan: () => void;
  pricing?: ResolvedLocalPricing;
}

interface StudentLeadFormContentProps extends StudentLeadFormProps {
  idPrefix?: string;
  headingId?: string;
  onClose?: () => void;
  className?: string;
}

interface SubmittedData {
  fullName: string;
  email: string;
  phone: string;
  englishLevel: string;
  goal: string;
  selectedPlan: string;
  pricingSummary: string | null;
  pricingPayload: PricingPayload | null;
  savedToDatabase: boolean;
}

type FieldKey = 'fullName' | 'email' | 'phone' | 'englishLevel' | 'goal';

const BASE_INPUT_CLASSES =
  'block h-10 sm:h-11 w-full rounded-xl border bg-white text-sm text-[#111111] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2';
const VALID_INPUT_CLASSES =
  'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20';
const INVALID_INPUT_CLASSES =
  'border-[#F45B35] bg-[#FFF8F6] ring-2 ring-[#F45B35]/25 focus:border-red-500 focus:ring-red-500/25';

function MinimalBarcode({
  code = 'LB-2026-TRIAL',
  compact = false,
}: {
  code?: string;
  compact?: boolean;
}) {
  return (
    <div className={compact ? 'flex flex-col items-end' : 'flex flex-col items-start'}>
      <div
        aria-hidden="true"
        className={`flex items-stretch ${compact ? 'h-4 gap-[1.5px]' : 'h-6 gap-[2px]'}`}
      >
        {(compact ? BARCODE_WIDTHS.slice(0, 16) : BARCODE_WIDTHS).map(
          (widthClass, idx) => (
            <span
              key={idx}
              className={`${widthClass} rounded-[0.5px] bg-[#111111]/80`}
            />
          )
        )}
      </div>
      <span
        className={`mt-0.5 font-mono font-medium tracking-[0.12em] text-[#5B616E] tabular-nums ${
          compact ? 'text-[7.5px]' : 'text-[8.5px]'
        }`}
      >
        {code}
      </span>
    </div>
  );
}

export function StudentLeadFormContent({
  selectedPlan,
  onClearPlan,
  pricing = DEFAULT_PRICING,
  idPrefix = 'student',
  headingId,
  onClose,
  className = '',
}: StudentLeadFormContentProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [countryIso, setCountryIso] = useState<string>(DEFAULT_COUNTRY_ISO);
  const [phone, setPhone] = useState('');
  const [englishLevel, setEnglishLevel] = useState<string>('Básico');
  const [goal, setGoal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<FieldKey | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedData | null>(null);
  const [mobileStep, setMobileStep] = useState<1 | 2>(1);

  const fullNameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLInputElement | null>(null);
  const levelGroupRef = useRef<HTMLDivElement | null>(null);
  const goalRef = useRef<HTMLTextAreaElement | null>(null);
  const isSubmittingRef = useRef(false);

  function clearFieldError(field: FieldKey) {
    if (invalidField === field) {
      setInvalidField(null);
      setErrorMessage(null);
    }
  }

  function focusInvalidField(
    field: FieldKey,
    ref: RefObject<
      HTMLInputElement | HTMLTextAreaElement | HTMLDivElement | null
    >,
    message: string
  ) {
    setInvalidField(field);
    setErrorMessage(message);

    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const topClearance = 88;
    const bottomClearance = window.innerWidth < 768 ? 104 : 24;
    const needsScroll =
      rect.top < topClearance ||
      rect.bottom > window.innerHeight - bottomClearance;

    if (needsScroll) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.focus?.({ preventScroll: true });
    } else {
      element.focus?.();
    }
  }

  function validateStep1Fields():
    | {
        valid: true;
        normalizedPhone: ReturnType<typeof normalizeAndFormatPhone>;
      }
    | { valid: false } {
    const selectedCountry =
      COUNTRY_DIAL_CODES.find((c) => c.iso === countryIso) ??
      COUNTRY_DIAL_CODES[0];
    const normalizedPhone = normalizeAndFormatPhone(
      selectedCountry.dialCode,
      phone
    );

    if (fullName.trim().length < 2) {
      focusInvalidField('fullName', fullNameRef, 'Ingresa tu nombre completo.');
      return { valid: false };
    }
    if (!isValidEmail(email)) {
      focusInvalidField(
        'email',
        emailRef,
        'Ingresa un correo electrónico válido.'
      );
      return { valid: false };
    }
    if (!normalizedPhone.hasValidChars) {
      focusInvalidField(
        'phone',
        phoneRef,
        'Ingresa solo dígitos en tu número de WhatsApp.'
      );
      return { valid: false };
    }
    if (
      normalizedPhone.localDigits.length < 7 ||
      normalizedPhone.localDigits.length > 15 ||
      normalizedPhone.totalDigits > 15
    ) {
      focusInvalidField(
        'phone',
        phoneRef,
        'Ingresa un número de WhatsApp válido (entre 7 y 15 dígitos en total).'
      );
      return { valid: false };
    }

    return { valid: true, normalizedPhone };
  }

  function handleContinueToStep2() {
    setErrorMessage(null);
    setInvalidField(null);
    const result = validateStep1Fields();
    if (!result.valid) {
      return;
    }
    setMobileStep(2);
  }

  function handleBackToStep1() {
    setErrorMessage(null);
    setInvalidField(null);
    setMobileStep(1);
  }

  function handleClose() {
    setMobileStep(1);
    onClose?.();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmittingRef.current || submitting) {
      return;
    }

    if (
      mobileStep === 1 &&
      typeof window !== 'undefined' &&
      window.innerWidth < 640
    ) {
      handleContinueToStep2();
      return;
    }

    setErrorMessage(null);
    setInvalidField(null);

    const step1Result = validateStep1Fields();
    if (!step1Result.valid) {
      if (typeof window !== 'undefined' && window.innerWidth < 640) {
        setMobileStep(1);
      }
      return;
    }

    const { normalizedPhone } = step1Result;
    const trimmedGoal = goal.trim();
    if (!englishLevel.trim()) {
      focusInvalidField(
        'englishLevel',
        levelGroupRef,
        'Selecciona tu nivel estimado de inglés.'
      );
      return;
    }
    if (trimmedGoal.length < 5) {
      focusInvalidField(
        'goal',
        goalRef,
        'Cuéntanos brevemente tu objetivo con el inglés.'
      );
      return;
    }
    if (trimmedGoal.length > GOAL_MAX_LENGTH) {
      focusInvalidField(
        'goal',
        goalRef,
        `Tu objetivo no puede superar los ${GOAL_MAX_LENGTH} caracteres.`
      );
      return;
    }

    const activePlanQuote = getPlanQuoteByName(selectedPlan, pricing);
    const pricingPayload = activePlanQuote
      ? toPricingPayload(activePlanQuote)
      : null;
    const pricingSummary = activePlanQuote
      ? activePlanQuote.isConverted
        ? `${activePlanQuote.formattedLocal} ${activePlanQuote.currency}/mes (≈ ${activePlanQuote.formattedUsd} USD)`
        : `${activePlanQuote.formattedUsd} USD/mes`
      : null;

    const composedGoal = selectedPlan
      ? pricingSummary
        ? `[Interés: ${selectedPlan} · ${pricingSummary}] ${trimmedGoal}`
        : `[Interés: ${selectedPlan}] ${trimmedGoal}`
      : trimmedGoal;

    const hasSupabaseUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim());
    const hasSupabaseAnonKey = Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
    );

    if (!hasSupabaseUrl || !hasSupabaseAnonKey) {
      console.error(
        '[StudentLeadForm] Missing Supabase public environment variables:',
        {
          hasSupabaseUrl,
          hasSupabaseAnonKey,
        }
      );
    }

    isSubmittingRef.current = true;
    setSubmitting(true);
    try {
      const { isSupabaseConfigured, supabase } = await import('@/lib/supabase');

      const trimmedName = fullName.trim();
      const trimmedEmail = email.trim();
      const trimmedPhone = normalizedPhone.formatted;

      if (!isSupabaseConfigured || !supabase) {
        setMobileStep(1);
        setSubmitted({
          fullName: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          englishLevel,
          goal: trimmedGoal,
          selectedPlan,
          pricingSummary,
          pricingPayload,
          savedToDatabase: false,
        });
        return;
      }

      const payload = {
        type: 'student' as const,
        full_name: trimmedName,
        email: trimmedEmail.toLowerCase(),
        phone: trimmedPhone,
        english_level: englishLevel,
        goal_or_availability: composedGoal,
        video_url: null,
        desired_rate: null,
        status: 'new' as const,
      };

      const { error, status, statusText } = await supabase
        .from('leads')
        .insert(payload);

      if (error) {
        const errRecord = error as unknown as Record<string, unknown>;
        let serialized = '';
        try {
          serialized = JSON.stringify(
            error,
            error && typeof error === 'object'
              ? Object.getOwnPropertyNames(error)
              : undefined
          );
        } catch {
          serialized = String(error);
        }

        const errorCode =
          typeof errRecord?.code === 'string' ? errRecord.code : undefined;
        const errorStatus =
          typeof errRecord?.status === 'number' ? errRecord.status : status;

        console.error('[StudentLeadForm] Supabase leads insert error:', {
          typeofError: typeof error,
          isErrorInstance: error instanceof Error,
          httpStatus: status,
          httpStatusText: statusText,
          errorStatus,
          code: errRecord?.code ?? null,
          message: errRecord?.message ?? null,
          details: errRecord?.details ?? null,
          hint: errRecord?.hint ?? null,
          serialized,
        });

        setErrorMessage(
          process.env.NODE_ENV !== 'production' && (errorCode || errorStatus)
            ? `No pudimos registrar tu solicitud (${errorCode ?? `HTTP ${errorStatus}`}). Revisa Console/Network para ver el detalle.`
            : 'No pudimos registrar tu solicitud en este momento. Intenta de nuevo en unos minutos.'
        );
        return;
      }

      // Confirm registration immediately; Telegram notification never blocks or overrides success
      setMobileStep(1);
      setSubmitted({
        fullName: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        englishLevel,
        goal: trimmedGoal,
        selectedPlan,
        pricingSummary,
        pricingPayload,
        savedToDatabase: true,
      });

      // Collect optional UTM/source metadata safely and notify Telegram asynchronously
      try {
        const params = new URLSearchParams(window.location.search);
        const utmParts = [
          params.get('utm_source') && `src=${params.get('utm_source')}`,
          params.get('utm_medium') && `med=${params.get('utm_medium')}`,
          params.get('utm_campaign') && `cmp=${params.get('utm_campaign')}`,
        ].filter(Boolean);
        const source =
          utmParts.length > 0
            ? utmParts.join(' · ')
            : window.location.pathname || 'landing';

        void fetch('/api/notify-telegram-trial', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            fullName: trimmedName,
            email: trimmedEmail,
            phone: trimmedPhone,
            englishLevel,
            goal: trimmedGoal,
            selectedPlan: selectedPlan || undefined,
            pricing: pricingPayload || undefined,
            source,
            submittedAt: new Date().toISOString(),
          }),
        })
          .then(async (res) => {
            const data = (await res.json().catch(() => null)) as {
              ok?: boolean;
              skipped?: boolean;
              reason?: string;
              diagnosticCode?: string;
              message?: string;
            } | null;

            if (!res.ok || data?.ok === false) {
              console.warn(
                '[StudentLeadForm] Telegram notification diagnostic (lead already saved):',
                {
                  httpStatus: res.status,
                  skipped: Boolean(data?.skipped),
                  reason: data?.reason ?? null,
                  diagnosticCode: data?.diagnosticCode ?? null,
                  message: data?.message ?? null,
                }
              );
            }
          })
          .catch((notifyError) => {
            console.warn(
              '[StudentLeadForm] Telegram notification failed (lead already saved):',
              notifyError
            );
          });
      } catch (notifySyncError) {
        console.warn(
          '[StudentLeadForm] Could not dispatch Telegram notification (lead already saved):',
          notifySyncError
        );
      }
    } catch (unexpectedError) {
      const errObj = unexpectedError as Record<string, unknown> | null;
      let serialized = '';
      try {
        serialized = JSON.stringify(
          unexpectedError,
          unexpectedError && typeof unexpectedError === 'object'
            ? Object.getOwnPropertyNames(unexpectedError)
            : undefined
        );
      } catch {
        serialized = String(unexpectedError);
      }

      console.error('[StudentLeadForm] Unexpected leads insert failure:', {
        typeofError: typeof unexpectedError,
        isErrorInstance: unexpectedError instanceof Error,
        status: errObj?.status ?? null,
        code: errObj?.code ?? null,
        message:
          typeof errObj?.message === 'string'
            ? errObj.message
            : String(unexpectedError),
        details: errObj?.details ?? null,
        hint: errObj?.hint ?? null,
        serialized,
      });
      setErrorMessage(
        'No pudimos registrar tu solicitud en este momento. Intenta de nuevo en unos minutos.'
      );
    } finally {
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  }

  function handleReset() {
    setSubmitted(null);
    setMobileStep(1);
    setFullName('');
    setEmail('');
    setCountryIso(DEFAULT_COUNTRY_ISO);
    setPhone('');
    setEnglishLevel('Básico');
    setGoal('');
    setErrorMessage(null);
    setInvalidField(null);
  }

  const whatsAppUrl = submitted
    ? buildStudentWhatsAppUrl({
        fullName: submitted.fullName,
        email: submitted.email,
        phone: submitted.phone,
        englishLevel: submitted.englishLevel,
        goal: submitted.goal,
        selectedPlan: submitted.selectedPlan || undefined,
        pricingSummary: submitted.pricingSummary || undefined,
      })
    : '';

  const errorId = `${idPrefix}-form-error`;
  const nameId = `${idPrefix}-name`;
  const emailId = `${idPrefix}-email`;
  const countryCodeId = `${idPrefix}-country-code`;
  const phoneId = `${idPrefix}-phone`;
  const levelLabelId = `${idPrefix}-level-label`;
  const goalId = `${idPrefix}-goal`;
  const goalCounterId = `${idPrefix}-goal-counter`;

  const selectedCountryOption =
    COUNTRY_DIAL_CODES.find((c) => c.iso === countryIso) ??
    COUNTRY_DIAL_CODES[0];
  const hasPhoneInteracted =
    phone.trim().length > 0 || countryIso !== DEFAULT_COUNTRY_ISO;
  const goalLength = goal.length;
  const isGoalAtLimit = goalLength >= GOAL_MAX_LENGTH;
  const isGoalNearLimit = !isGoalAtLimit && goalLength >= GOAL_MAX_LENGTH - 50;

  const displayPassenger = submitted
    ? submitted.fullName
    : fullName.trim() || 'Ej. María Gómez';
  const isPassengerPlaceholder = !submitted && !fullName.trim();
  const displayLevel = submitted ? submitted.englishLevel : englishLevel;

  return (
    <div className={`relative mx-auto w-full max-w-[540px] ${className}`}>
      {/* Soft ambient shadow sitting behind the card so nothing casts gray shadow inside the transparent ticket notches */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-2 top-5 -z-10 rounded-3xl bg-[#111111]/12 blur-2xl"
      />

      {/* Boarding Pass Header (compact horizontal ticket on mobile; right stub layout on sm+) */}
      <div className="bp-notch-top relative z-10 overflow-hidden rounded-t-3xl bg-[#FAF6EE] sm:border sm:border-b-0 sm:border-[#EAE2D3] sm:bg-gradient-to-r sm:from-[#FCF9F3] sm:via-[#FAF6EE] sm:to-[#F6EFE2]">
        {/* Mobile layout mirroring the reference Boarding Pass (< sm) */}
        <div className="px-3 pb-3 pt-2.5 sm:hidden">
          {/* Top row: lime badge + circular close button */}
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex min-w-0 items-center gap-1 rounded-full bg-[#d4f542] px-2.5 py-1 text-[8.5px] font-bold uppercase tracking-[0.03em] text-[#111111] whitespace-nowrap min-[390px]:text-[9.5px] min-[390px]:tracking-[0.04em]">
              <Plane
                className="h-2.5 w-2.5 shrink-0 rotate-45"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span className="truncate">
                Pasaporte a tu inglés · Clase 1 a 1
              </span>
            </span>

            {onClose && (
              <button
                type="button"
                onClick={handleClose}
                aria-label="Cerrar formulario"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EDE5D5] text-[#111111] transition-colors hover:bg-[#FDEFE4] hover:text-[#F45B35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Two columns separated by vertical dashed perforation */}
          <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)_104px] items-stretch min-[400px]:grid-cols-[minmax(0,1fr)_122px]">
            {/* Left: ES -> EN illustration + single-line flight info */}
            <div className="flex min-w-0 flex-col justify-between pr-2.5">
              <div className="flex flex-1 items-center justify-center py-0.5">
                <Image
                  src="/images/boarding-pass-route.png"
                  alt="Ruta de aprendizaje de español a inglés"
                  width={1622}
                  height={481}
                  priority
                  referrerPolicy="no-referrer"
                  className="h-12 w-full max-w-[196px] object-contain min-[400px]:h-14"
                />
              </div>
              <p className="mt-1.5 whitespace-nowrap text-center text-[8px] leading-tight tracking-[-0.01em] text-[#5B616E] min-[390px]:text-[8.5px] min-[430px]:text-[9.5px] min-[430px]:tracking-normal">
                Vuelo:{' '}
                <span className="font-semibold text-[#111111]">
                  LingoBridge
                </span>{' '}
                · Embarque:{' '}
                <span className="font-semibold text-[#111111]">Hoy mismo</span>
              </p>
            </div>

            {/* Right stub: stacked Pasajero, Nivel, thin divider, barcode & code */}
            <div className="flex min-w-0 flex-col justify-between border-l border-dashed border-[#D8CEBC] pl-2.5">
              <div className="min-w-0 space-y-1.5">
                <div className="min-w-0">
                  <p className="text-[7.5px] font-bold uppercase leading-none tracking-[0.1em] text-[#5B616E]">
                    Pasajero:
                  </p>
                  <p
                    className={`mt-0.5 truncate font-display text-[10.5px] font-bold leading-tight ${
                      isPassengerPlaceholder
                        ? 'text-slate-400'
                        : 'text-[#111111]'
                    }`}
                  >
                    {displayPassenger}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-[7.5px] font-bold uppercase leading-none tracking-[0.1em] text-[#5B616E]">
                    Nivel:
                  </p>
                  <p className="mt-0.5 truncate font-display text-[10.5px] font-bold leading-tight text-[#111111]">
                    {displayLevel}
                  </p>
                </div>
              </div>

              <div className="mt-1.5 border-t border-[#E6DEC8] pt-1.5">
                <div
                  aria-hidden="true"
                  className="flex h-7 w-full items-stretch justify-between overflow-hidden"
                >
                  {BARCODE_WIDTHS.map((widthClass, idx) => (
                    <span
                      key={idx}
                      className={`${widthClass} shrink-0 rounded-[0.5px] bg-[#111111]/80`}
                    />
                  ))}
                </div>
                <p className="mt-0.5 truncate text-center font-mono text-[7px] font-medium tracking-[0.09em] text-[#5B616E] tabular-nums">
                  LB-2026-TRIAL
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop layout (sm+ — unchanged) */}
        <div className="hidden sm:flex sm:flex-row sm:items-stretch sm:justify-between">
          {/* Left Main Flight Column */}
          <div className="min-w-0 flex-1 px-6 pb-4 pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#d4f542] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.05em] text-[#111111] whitespace-nowrap">
                <Plane
                  className="h-3 w-3 shrink-0 rotate-45"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <span className="truncate">
                  Pasaporte a tu inglés · Clase 1 a 1
                </span>
              </span>
            </div>

            {/* Route illustration (ES -> plane & bridge -> EN) */}
            <div className="mt-3 flex items-center justify-start">
              <Image
                src="/images/boarding-pass-route.png"
                alt="Ruta de aprendizaje de español a inglés"
                width={1622}
                height={481}
                priority
                referrerPolicy="no-referrer"
                className="h-16 w-auto max-w-full object-contain md:h-[70px]"
              />
            </div>

            <p className="mt-2.5 text-left text-[11.5px] text-[#5B616E]">
              Vuelo:{' '}
              <span className="font-semibold text-[#111111]">LingoBridge</span>{' '}
              · Embarque:{' '}
              <span className="font-semibold text-[#111111]">Hoy mismo</span>
            </p>
          </div>

          {/* Desktop Right Ticket Stub */}
          <div className="relative flex w-[162px] shrink-0 flex-col items-stretch justify-between border-l border-dashed border-[#D8CEBC] bg-transparent px-4 pb-4 pt-4">
            {onClose && (
              <button
                type="button"
                onClick={handleClose}
                aria-label="Cerrar formulario"
                className="self-end inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#EDE5D5] text-[#111111] transition-colors hover:bg-[#FDEFE4] hover:text-[#F45B35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            <div className="mt-1 flex flex-col items-start gap-1.5">
              <div className="w-full min-w-0">
                <p className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#5B616E]">
                  Pasajero:
                </p>
                <p
                  className={`mt-0.5 truncate font-display text-xs font-bold leading-tight ${
                    isPassengerPlaceholder ? 'text-slate-400' : 'text-[#111111]'
                  }`}
                >
                  {displayPassenger}
                </p>
              </div>

              <div className="shrink-0">
                <p className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#5B616E]">
                  Nivel:
                </p>
                <p className="mt-0.5 font-display text-xs font-bold leading-tight text-[#111111]">
                  {displayLevel}
                </p>
              </div>
            </div>

            <div className="mt-2.5 shrink-0">
              <MinimalBarcode />
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal dashed perforation line stopping cleanly inside the 8px transparent side notches */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-20 mx-[8px] -my-[0.5px] h-px border-t border-dashed border-[#D8CEBC]"
      />

      {/* Bottom Form Body: white (#FFFFFF) with a subtle 64px top gradient blending from #FAF6EE */}
      <div className="bp-notch-bottom relative z-10 overflow-hidden rounded-b-3xl bg-white sm:border sm:border-t-0 sm:border-[#EAE2D3]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#FAF6EE] to-white"
        />
        <div className="relative px-4 pb-4 pt-3 sm:px-6 sm:pb-6 sm:pt-5">
          {submitted ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    submitted.savedToDatabase
                      ? 'bg-[#d4f542] text-[#111111]'
                      : 'bg-[#FDEFE4] text-[#F45B35]'
                  }`}
                >
                  {submitted.savedToDatabase ? (
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <h3
                    id={headingId}
                    className="font-display text-xl font-bold text-[#111111]"
                  >
                    {submitted.savedToDatabase
                      ? 'Boleto confirmado'
                      : 'Datos listos para enviar por WhatsApp'}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#5B616E]">
                    {submitted.savedToDatabase
                      ? `Gracias, ${submitted.fullName}. Guardamos tu solicitud para nivel ${submitted.englishLevel}. Si deseas acelerar la asignación de tu profesor, escríbenos ahora por WhatsApp.`
                      : `Gracias, ${submitted.fullName}. La conexión con Supabase aún no está configurada en este entorno, así que no se guardó en base de datos. Puedes enviarnos tus datos directamente por WhatsApp usando el botón de abajo.`}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 rounded-2xl border border-slate-200/80 bg-[#FAF7F0]/70 p-4 text-sm text-[#5B616E]">
                <p>
                  <span className="font-semibold text-[#111111]">Correo:</span>{' '}
                  {submitted.email}
                </p>
                <p>
                  <span className="font-semibold text-[#111111]">
                    WhatsApp:
                  </span>{' '}
                  {submitted.phone}
                </p>
                <p>
                  <span className="font-semibold text-[#111111]">Nivel:</span>{' '}
                  {submitted.englishLevel}
                </p>
                {submitted.selectedPlan && (
                  <p>
                    <span className="font-semibold text-[#111111]">Plan:</span>{' '}
                    {submitted.selectedPlan}
                    {submitted.pricingSummary && (
                      <span className="text-[#5B616E]">
                        {' '}
                        · {submitted.pricingSummary}
                      </span>
                    )}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#F45B35] px-6 text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgba(244,91,53,0.5)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:bg-[#DF4924] hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Continuar por WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold text-[#111111] transition-[transform,background-color,border-color] duration-200 ease-out hover:bg-[#F6F7F8] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                >
                  Enviar otra solicitud
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-3 sm:space-y-3.5">
              {/* Form Heading + subtle mobile-only progress indicator */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2
                    id={headingId}
                    className="font-display text-xl font-bold tracking-tight text-[#111111] sm:text-2xl"
                  >
                    Quiero aprender{' '}
                    <span className="text-[#F45B35]">inglés</span>
                  </h2>
                  <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
                    <span className="text-[11px] font-semibold text-[#5B616E] tabular-nums">
                      Paso {mobileStep} de 2
                    </span>
                    <div
                      aria-hidden="true"
                      className="flex items-center gap-1"
                    >
                      <span
                        className={`h-1.5 w-4 rounded-full transition-colors ${
                          mobileStep === 1 ? 'bg-[#F45B35]' : 'bg-[#d4f542]'
                        }`}
                      />
                      <span
                        className={`h-1.5 w-4 rounded-full transition-colors ${
                          mobileStep === 2 ? 'bg-[#F45B35]' : 'bg-slate-200'
                        }`}
                      />
                    </div>
                  </div>
                </div>
                <p className="mt-0.5 text-xs leading-snug text-[#5B616E]">
                  Completa tu boleto para coordinar tu clase de prueba gratis
                  hoy mismo.
                </p>
              </div>

              {selectedPlan && (() => {
                const quote = getPlanQuoteByName(selectedPlan, pricing);
                return (
                  <div className="flex items-start justify-between gap-3 rounded-2xl bg-[#FDEFE4] px-3.5 py-2 text-xs">
                    <div className="min-w-0">
                      <p className="truncate text-[#3F444E]">
                        Plan seleccionado:{' '}
                        <span className="font-bold text-[#111111]">
                          {selectedPlan}
                        </span>
                      </p>
                      {quote && (
                        <p className="mt-0.5 text-[11px] font-medium text-[#5B616E] tabular-nums">
                          {quote.formattedLocal} {quote.suffix}
                          {quote.isConverted && quote.usdReference
                            ? ` (${quote.usdReference} · referencial)`
                            : ''}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={onClearPlan}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold text-[#F45B35] transition-colors hover:bg-white/70"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Quitar
                    </button>
                  </div>
                );
              })()}

              {errorMessage && (
                <div
                  id={errorId}
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 sm:text-sm"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Mobile Step 1 fields (always visible on sm+) */}
              <div
                className={`space-y-3 sm:space-y-3.5 ${
                  mobileStep === 1 ? 'block' : 'hidden sm:block'
                }`}
              >
                {/* Name & Email */}
                <div className="grid grid-cols-1 gap-3 sm:gap-3.5">
                <div>
                  <label
                    htmlFor={nameId}
                    className="block text-xs font-semibold text-[#111111]"
                  >
                    Nombre completo
                  </label>
                  <div className="relative mt-1">
                    <User
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      ref={fullNameRef}
                      id={nameId}
                      name="full_name"
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      aria-invalid={
                        invalidField === 'fullName' ? 'true' : undefined
                      }
                      aria-describedby={
                        invalidField === 'fullName' ? errorId : undefined
                      }
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearFieldError('fullName');
                      }}
                      placeholder="Ej. María Gómez"
                      className={`${BASE_INPUT_CLASSES} pl-10 pr-3.5 ${
                        invalidField === 'fullName'
                          ? INVALID_INPUT_CLASSES
                          : VALID_INPUT_CLASSES
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={emailId}
                    className="block text-xs font-semibold text-[#111111]"
                  >
                    Correo electrónico
                  </label>
                  <div className="relative mt-1">
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      ref={emailRef}
                      id={emailId}
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      aria-invalid={
                        invalidField === 'email' ? 'true' : undefined
                      }
                      aria-describedby={
                        invalidField === 'email' ? errorId : undefined
                      }
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      placeholder="maria@correo.com"
                      className={`${BASE_INPUT_CLASSES} pl-10 pr-3.5 ${
                        invalidField === 'email'
                          ? INVALID_INPUT_CLASSES
                          : VALID_INPUT_CLASSES
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* WhatsApp with country code selector + phone icon */}
              <div>
                <label
                  htmlFor={phoneId}
                  className="block text-xs font-semibold text-[#111111]"
                >
                  WhatsApp
                </label>
                <div className="mt-1 flex items-stretch gap-2">
                  <div
                    className={`relative flex h-10 sm:h-11 w-[94px] shrink-0 items-center justify-between rounded-xl border bg-white px-2.5 text-sm transition-colors focus-within:ring-2 ${
                      invalidField === 'phone'
                        ? 'border-[#F45B35] bg-[#FFF8F6] ring-2 ring-[#F45B35]/25 focus-within:border-red-500 focus-within:ring-red-500/25'
                        : 'border-slate-200 focus-within:border-[#F45B35] focus-within:ring-[#F45B35]/20'
                    }`}
                  >
                    <span
                      className={`tabular-nums whitespace-nowrap text-xs transition-colors sm:text-sm ${
                        hasPhoneInteracted
                          ? 'font-medium text-[#111111]'
                          : 'font-normal text-slate-400'
                      }`}
                    >
                      {selectedCountryOption.shortLabel}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                        hasPhoneInteracted ? 'text-[#5B616E]' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <select
                      id={countryCodeId}
                      name="country_code"
                      aria-label="Código de país"
                      value={countryIso}
                      onChange={(e) => {
                        setCountryIso(e.target.value);
                        clearFieldError('phone');
                      }}
                      className="absolute inset-0 h-full w-full cursor-pointer text-[#111111] opacity-0"
                    >
                      {COUNTRY_DIAL_CODES.map((country) => (
                        <option
                          key={country.iso}
                          value={country.iso}
                          className="bg-white text-[#111111]"
                        >
                          {country.label} ({country.dialCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="relative min-w-0 flex-1">
                    <Phone
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      ref={phoneRef}
                      id={phoneId}
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      required
                      autoComplete="tel-national"
                      maxLength={20}
                      value={phone}
                      aria-invalid={
                        invalidField === 'phone' ? 'true' : undefined
                      }
                      aria-describedby={
                        invalidField === 'phone' ? errorId : undefined
                      }
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearFieldError('phone');
                      }}
                      placeholder="809 000 0000"
                      className={`${BASE_INPUT_CLASSES} pl-10 pr-3.5 tabular-nums ${
                        invalidField === 'phone'
                          ? INVALID_INPUT_CLASSES
                          : VALID_INPUT_CLASSES
                      }`}
                    />
                  </div>
                </div>
              </div>
              </div>

              {/* Mobile Step 2 fields (always visible on sm+) */}
              <div
                className={`space-y-3 sm:space-y-3.5 ${
                  mobileStep === 2 ? 'block' : 'hidden sm:block'
                }`}
              >
                {/* Unified Segmented Level Control (matching reference) */}
              <div>
                <span
                  id={levelLabelId}
                  className="block text-xs font-semibold text-[#111111]"
                >
                  Nivel estimado
                </span>
                <div
                  ref={levelGroupRef}
                  tabIndex={-1}
                  role="radiogroup"
                  aria-labelledby={levelLabelId}
                  aria-invalid={
                    invalidField === 'englishLevel' ? 'true' : undefined
                  }
                  className="mt-1 grid grid-cols-3 rounded-xl border border-slate-200 bg-white p-[2px] focus:outline-none"
                >
                  {ENGLISH_LEVELS.map((level, index) => {
                    const isActive = englishLevel === level;
                    const showLeftDivider =
                      index > 0 &&
                      !isActive &&
                      englishLevel !== ENGLISH_LEVELS[index - 1];
                    return (
                      <button
                        key={level}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        onClick={() => {
                          setEnglishLevel(level);
                          clearFieldError('englishLevel');
                        }}
                        className={`relative flex h-9 sm:h-10 items-center justify-center rounded-[9px] px-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35]/40 sm:text-sm ${
                          isActive
                            ? 'bg-[#d4f542]/35 text-[#111111] ring-1 ring-inset ring-[#F45B35]/65'
                            : 'bg-white text-[#5B616E] hover:bg-[#FAF7F0]/60 hover:text-[#111111]'
                        }`}
                      >
                        {showLeftDivider && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-2 bottom-2 w-px bg-slate-200"
                          />
                        )}
                        <span className="truncate">{level}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Goal textarea with live character counter */}
              <div>
                <label
                  htmlFor={goalId}
                  className="block text-xs font-semibold text-[#111111]"
                >
                  Objetivo{' '}
                  <span className="font-normal text-[#5B616E]">
                    (¿Para qué quieres aprender?)
                  </span>
                </label>
                <textarea
                  ref={goalRef}
                  id={goalId}
                  name="goal"
                  required
                  rows={2}
                  maxLength={GOAL_MAX_LENGTH}
                  value={goal}
                  aria-invalid={invalidField === 'goal' ? 'true' : undefined}
                  aria-describedby={
                    invalidField === 'goal'
                      ? `${errorId} ${goalCounterId}`
                      : goalCounterId
                  }
                  onChange={(e) => {
                    setGoal(e.target.value.slice(0, GOAL_MAX_LENGTH));
                    clearFieldError('goal');
                  }}
                  placeholder="Cuéntanos para qué quieres aprender inglés y tus horarios disponibles"
                  className={`mt-1 block min-h-[68px] sm:min-h-[78px] w-full resize-y rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                    invalidField === 'goal'
                      ? INVALID_INPUT_CLASSES
                      : VALID_INPUT_CLASSES
                  }`}
                />
                <div className="mt-1 flex items-center justify-end">
                  <span
                    id={goalCounterId}
                    aria-live="polite"
                    className={`text-[11px] tabular-nums transition-colors ${
                      isGoalAtLimit
                        ? 'font-semibold text-[#F45B35]'
                        : isGoalNearLimit
                          ? 'font-medium text-amber-600'
                          : 'text-[#5B616E]'
                    }`}
                  >
                    {goalLength} / {GOAL_MAX_LENGTH}
                  </span>
                </div>
              </div>
              </div>

              {/* Mobile Step 1 action (hidden on sm+) */}
              {mobileStep === 1 && (
                <div className="pt-0.5 sm:hidden">
                  <button
                    type="button"
                    onClick={handleContinueToStep2}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#F45B35] px-6 text-sm font-semibold text-white shadow-[0_12px_24px_-10px_rgba(244,91,53,0.55)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:bg-[#DF4924] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2"
                  >
                    <span>Continuar</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Final Coral CTA (+ Back button on mobile Step 2) + Trust micro-line (always visible on sm+) */}
              <div
                className={`pt-0.5 ${
                  mobileStep === 2 ? 'block' : 'hidden sm:block'
                }`}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleBackToStep1}
                    disabled={submitting}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#5B616E] transition-colors hover:bg-[#F6F7F8] hover:text-[#111111] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 sm:hidden min-[390px]:px-3"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Atrás</span>
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#F45B35] px-3 text-[12.5px] font-semibold text-white shadow-[0_12px_24px_-10px_rgba(244,91,53,0.55)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:bg-[#DF4924] hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 whitespace-nowrap min-[390px]:px-3.5 min-[390px]:text-[13px] sm:h-12 sm:px-6 sm:text-sm sm:gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 shrink-0 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Confirmando reserva...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirmar y reservar clase</span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[10.5px] font-medium text-[#5B616E] sm:text-[11.5px]">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Check
                      className="h-3 w-3 text-[#7CA216]"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    Sin tarjeta
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Check
                      className="h-3 w-3 text-[#7CA216]"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    Respuesta en &lt; 2 horas
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Check
                      className="h-3 w-3 text-[#7CA216]"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    100% Gratis
                  </span>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function StudentLeadForm({
  selectedPlan,
  onClearPlan,
  pricing,
}: StudentLeadFormProps) {
  return (
    <section
      id="quiero-aprender"
      className="hidden md:block scroll-mt-20 bg-[#FDEFE4]/60 py-20 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
          <ScrollReveal className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8F34A] px-4 py-1.5 text-xs font-semibold text-[#111111]">
              <Sparkle
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Clase de prueba
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111111] md:text-4xl text-balance">
              Tu pase directo al{' '}
              <span className="text-[#F45B35]">inglés real</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5B616E]">
              Déjanos tus datos para coordinar tu clase de prueba y asignarte un
              profesor compatible con tu nivel y horario. Respondemos el mismo
              día por WhatsApp o correo.
            </p>

            <div className="mt-8 space-y-3">
              <div className="soft-card-shadow rounded-2xl bg-white/85 px-5 py-4 transition-transform duration-200 ease-out hover:-translate-y-0.5">
                <p className="font-display text-sm font-bold text-[#111111]">
                  Evaluación sin compromiso
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5B616E]">
                  Confirmamos tu nivel actual antes de elegir tu plan mensual.
                </p>
              </div>
              <div className="soft-card-shadow rounded-2xl bg-white/85 px-5 py-4 transition-transform duration-200 ease-out hover:-translate-y-0.5">
                <p className="font-display text-sm font-bold text-[#111111]">
                  Contacto directo por WhatsApp
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5B616E]">
                  Al enviar el formulario podrás abrir una conversación directa
                  con nuestro equipo con tus datos listos.
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal staggerIndex={1} className="lg:col-span-7">
            <StudentLeadFormContent
              selectedPlan={selectedPlan}
              onClearPlan={onClearPlan}
              pricing={pricing}
              idPrefix="student"
            />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
