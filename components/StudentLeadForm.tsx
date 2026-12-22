'use client';

import { useRef, useState, type FormEvent, type RefObject } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Loader2,
  MessageCircle,
  Sparkle,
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

const ENGLISH_LEVELS = [
  'Principiante',
  'Básico',
  'Intermedio',
  'Avanzado',
] as const;

interface StudentLeadFormProps {
  selectedPlan: string;
  onClearPlan: () => void;
}

interface StudentLeadFormContentProps extends StudentLeadFormProps {
  idPrefix?: string;
}

interface SubmittedData {
  fullName: string;
  email: string;
  phone: string;
  englishLevel: string;
  goal: string;
  selectedPlan: string;
  savedToDatabase: boolean;
}

type FieldKey = 'fullName' | 'email' | 'phone' | 'englishLevel' | 'goal';

const BASE_CONTROL_CLASSES =
  'mt-1.5 block w-full rounded-2xl border px-4 text-sm text-[#111111] placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2';
const VALID_CONTROL_CLASSES =
  'border-slate-200 bg-[#F6F7F8] focus:border-[#F45B35] focus:ring-[#F45B35]/20';
const INVALID_CONTROL_CLASSES =
  'border-[#F45B35] bg-[#FFF8F6] ring-2 ring-[#F45B35]/25 focus:border-red-500 focus:ring-red-500/25';

export function StudentLeadFormContent({
  selectedPlan,
  onClearPlan,
  idPrefix = 'student',
}: StudentLeadFormContentProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [countryIso, setCountryIso] = useState<string>(DEFAULT_COUNTRY_ISO);
  const [phone, setPhone] = useState('');
  const [englishLevel, setEnglishLevel] = useState<string>('Básico');
  const [hasLevelInteracted, setHasLevelInteracted] = useState(false);
  const [goal, setGoal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<FieldKey | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedData | null>(null);

  const fullNameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLInputElement | null>(null);
  const englishLevelRef = useRef<HTMLSelectElement | null>(null);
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
    ref: RefObject<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null>,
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
      element.focus({ preventScroll: true });
    } else {
      element.focus();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmittingRef.current || submitting) {
      return;
    }
    setErrorMessage(null);
    setInvalidField(null);

    const selectedCountry =
      COUNTRY_DIAL_CODES.find((c) => c.iso === countryIso) ??
      COUNTRY_DIAL_CODES[0];
    const normalizedPhone = normalizeAndFormatPhone(
      selectedCountry.dialCode,
      phone
    );
    const trimmedGoal = goal.trim();

    if (fullName.trim().length < 2) {
      focusInvalidField('fullName', fullNameRef, 'Ingresa tu nombre completo.');
      return;
    }
    if (!isValidEmail(email)) {
      focusInvalidField(
        'email',
        emailRef,
        'Ingresa un correo electrónico válido.'
      );
      return;
    }
    if (!normalizedPhone.hasValidChars) {
      focusInvalidField(
        'phone',
        phoneRef,
        'Ingresa solo dígitos en tu número de WhatsApp.'
      );
      return;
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
      return;
    }
    if (!englishLevel.trim()) {
      focusInvalidField(
        'englishLevel',
        englishLevelRef,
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

    const composedGoal = selectedPlan
      ? `[Interés: ${selectedPlan}] ${trimmedGoal}`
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
        setSubmitted({
          fullName: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          englishLevel,
          goal: trimmedGoal,
          selectedPlan,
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
      setSubmitted({
        fullName: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        englishLevel,
        goal: trimmedGoal,
        selectedPlan,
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
    setFullName('');
    setEmail('');
    setCountryIso(DEFAULT_COUNTRY_ISO);
    setPhone('');
    setEnglishLevel('Básico');
    setHasLevelInteracted(false);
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
      })
    : '';

  const errorId = `${idPrefix}-form-error`;
  const nameId = `${idPrefix}-name`;
  const emailId = `${idPrefix}-email`;
  const countryCodeId = `${idPrefix}-country-code`;
  const phoneId = `${idPrefix}-phone`;
  const levelId = `${idPrefix}-level`;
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

  return submitted ? (
                <div className="space-y-6">
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        submitted.savedToDatabase
                          ? 'bg-[#C8F34A] text-[#111111]'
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
                      <h3 className="font-display text-xl font-bold text-[#111111]">
                        {submitted.savedToDatabase
                          ? 'Solicitud recibida'
                          : 'Datos listos para enviar por WhatsApp'}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#5B616E]">
                        {submitted.savedToDatabase
                          ? `Gracias, ${submitted.fullName}. Guardamos tu solicitud para nivel ${submitted.englishLevel}. Si deseas acelerar la asignación de tu profesor, escríbenos ahora por WhatsApp.`
                          : `Gracias, ${submitted.fullName}. La conexión con Supabase aún no está configurada en este entorno, así que no se guardó en base de datos. Puedes enviarnos tus datos directamente por WhatsApp usando el botón de abajo.`}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F6F7F8] p-5 text-sm text-[#5B616E] space-y-1.5">
                    <p>
                      <span className="font-semibold text-[#111111]">Correo:</span>{' '}
                      {submitted.email}
                    </p>
                    <p>
                      <span className="font-semibold text-[#111111]">WhatsApp:</span>{' '}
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
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <a
                      href={whatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#F45B35] px-6 text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgba(244,91,53,0.5)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:bg-[#DF4924] hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Continuar por WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex h-12 items-center justify-center rounded-full border border-[#111111]/15 bg-white px-6 text-sm font-semibold text-[#111111] transition-[transform,background-color,border-color] duration-200 ease-out hover:bg-[#F6F7F8] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
                    >
                      Enviar otra solicitud
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {selectedPlan && (
                    <div className="flex items-center justify-between gap-3 rounded-full bg-[#FDEFE4] px-4 py-2 text-sm">
                      <p className="text-[#3F444E]">
                        Plan seleccionado:{' '}
                        <span className="font-bold text-[#111111]">
                          {selectedPlan}
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={onClearPlan}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold text-[#F45B35] transition-colors hover:bg-white/70"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        Quitar
                      </button>
                    </div>
                  )}

                  {errorMessage && (
                    <div
                      id={errorId}
                      role="alert"
                      className="flex items-start gap-2.5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={nameId}
                        className="block text-sm font-semibold text-[#111111]"
                      >
                        Nombre completo
                      </label>
                      <input
                        ref={fullNameRef}
                        id={nameId}
                        name="full_name"
                        type="text"
                        required
                        autoComplete="name"
                        value={fullName}
                        aria-invalid={invalidField === 'fullName' ? 'true' : undefined}
                        aria-describedby={
                          invalidField === 'fullName' ? errorId : undefined
                        }
                        onChange={(e) => {
                          setFullName(e.target.value);
                          clearFieldError('fullName');
                        }}
                        placeholder="Ej. María Gómez"
                        className={`h-12 ${BASE_CONTROL_CLASSES} ${
                          invalidField === 'fullName'
                            ? INVALID_CONTROL_CLASSES
                            : VALID_CONTROL_CLASSES
                        }`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={emailId}
                        className="block text-sm font-semibold text-[#111111]"
                      >
                        Correo electrónico
                      </label>
                      <input
                        ref={emailRef}
                        id={emailId}
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        aria-invalid={invalidField === 'email' ? 'true' : undefined}
                        aria-describedby={
                          invalidField === 'email' ? errorId : undefined
                        }
                        onChange={(e) => {
                          setEmail(e.target.value);
                          clearFieldError('email');
                        }}
                        placeholder="maria@correo.com"
                        className={`h-12 ${BASE_CONTROL_CLASSES} ${
                          invalidField === 'email'
                            ? INVALID_CONTROL_CLASSES
                            : VALID_CONTROL_CLASSES
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={phoneId}
                        className="block text-sm font-semibold text-[#111111]"
                      >
                        WhatsApp
                      </label>
                      <div className="mt-1.5 flex items-stretch gap-2">
                        <div
                          className={`relative flex h-12 w-[98px] shrink-0 items-center justify-between rounded-2xl border px-3 text-sm transition-colors focus-within:bg-white focus-within:ring-2 ${
                            invalidField === 'phone'
                              ? 'border-[#F45B35] bg-[#FFF8F6] ring-2 ring-[#F45B35]/25 focus-within:border-red-500 focus-within:ring-red-500/25'
                              : 'border-slate-200 bg-[#F6F7F8] focus-within:border-[#F45B35] focus-within:ring-[#F45B35]/20'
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
                              hasPhoneInteracted
                                ? 'text-[#5B616E]'
                                : 'text-slate-400'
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
                          className={`h-12 min-w-0 flex-1 rounded-2xl border px-4 text-sm text-[#111111] tabular-nums placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                            invalidField === 'phone'
                              ? INVALID_CONTROL_CLASSES
                              : VALID_CONTROL_CLASSES
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={levelId}
                        className="block text-sm font-semibold text-[#111111]"
                      >
                        Nivel estimado
                      </label>
                      <div className="relative mt-1.5">
                        <select
                          ref={englishLevelRef}
                          id={levelId}
                          name="english_level"
                          required
                          value={englishLevel}
                          aria-invalid={
                            invalidField === 'englishLevel' ? 'true' : undefined
                          }
                          aria-describedby={
                            invalidField === 'englishLevel' ? errorId : undefined
                          }
                          onChange={(e) => {
                            setEnglishLevel(e.target.value);
                            setHasLevelInteracted(true);
                            clearFieldError('englishLevel');
                          }}
                          className={`block h-12 w-full cursor-pointer appearance-none rounded-2xl border pl-4 pr-10 text-sm transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                            hasLevelInteracted
                              ? 'text-[#111111]'
                              : 'text-slate-400'
                          } ${
                            invalidField === 'englishLevel'
                              ? INVALID_CONTROL_CLASSES
                              : VALID_CONTROL_CLASSES
                          }`}
                        >
                          {ENGLISH_LEVELS.map((level) => (
                            <option
                              key={level}
                              value={level}
                              className="bg-white text-[#111111]"
                            >
                              {level}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className={`pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${
                            hasLevelInteracted
                              ? 'text-[#5B616E]'
                              : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={goalId}
                      className="block text-sm font-semibold text-[#111111]"
                    >
                      Objetivo
                    </label>
                    <textarea
                      ref={goalRef}
                      id={goalId}
                      name="goal"
                      required
                      rows={3}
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
                      placeholder="Cuéntanos para qué quieres aprender inglés y qué días u horarios te funcionan mejor."
                      className={`min-h-[104px] resize-y py-3 ${BASE_CONTROL_CLASSES} ${
                        invalidField === 'goal'
                          ? INVALID_CONTROL_CLASSES
                          : VALID_CONTROL_CLASSES
                      }`}
                    />
                    <div className="mt-1.5 flex items-center justify-end">
                      <span
                        id={goalCounterId}
                        aria-live="polite"
                        className={`text-xs tabular-nums transition-colors ${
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

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F45B35] px-8 text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgba(244,91,53,0.5)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:bg-[#DF4924] hover:-translate-y-0.5 hover:shadow-[0_18px_32px_-10px_rgba(244,91,53,0.6)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 sm:w-auto"
                  >
                    {submitting && (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    )}
                    {submitting ? 'Enviando solicitud...' : 'Solicitar clase de prueba'}
                  </button>
                </form>
  );
}

export function StudentLeadForm({
  selectedPlan,
  onClearPlan,
}: StudentLeadFormProps) {
  return (
    <section
      id="quiero-aprender"
      className="hidden md:block scroll-mt-20 bg-[#FDEFE4]/60 py-20 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-start">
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
              Quiero aprender{' '}
              <span className="text-[#F45B35]">inglés</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5B616E]">
              Déjanos tus datos para coordinar tu clase de prueba y asignarte un
              profesor compatible con tu nivel y horario. Respondemos el mismo
              día por WhatsApp o correo.
            </p>

            <div className="mt-8 space-y-3">
              <div className="rounded-2xl bg-white/85 px-5 py-4 soft-card-shadow transition-transform duration-200 ease-out hover:-translate-y-0.5">
                <p className="font-display text-sm font-bold text-[#111111]">
                  Evaluación sin compromiso
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5B616E]">
                  Confirmamos tu nivel actual antes de elegir tu plan mensual.
                </p>
              </div>
              <div className="rounded-2xl bg-white/85 px-5 py-4 soft-card-shadow transition-transform duration-200 ease-out hover:-translate-y-0.5">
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
            <div className="soft-card-shadow rounded-3xl bg-white p-7 sm:p-9">
              <StudentLeadFormContent
                selectedPlan={selectedPlan}
                onClearPlan={onClearPlan}
                idPrefix="student"
              />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
