'use client';

import { useRef, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import {
  AVAILABILITY_MAX_LENGTH,
  isValidEmail,
  isValidExternalVideoUrl,
} from '@/lib/validation';

export function TeacherLeadForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [availability, setAvailability] = useState('');
  const [desiredRate, setDesiredRate] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const isSubmittingRef = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmittingRef.current || submitting) {
      return;
    }
    setErrorMessage(null);

    if (fullName.trim().length < 2) {
      setErrorMessage('Ingresa tu nombre completo.');
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMessage('Ingresa un correo electrónico válido.');
      return;
    }
    const trimmedAvailability = availability.trim();
    if (trimmedAvailability.length < 5) {
      setErrorMessage('Indica tu disponibilidad horaria semanal.');
      return;
    }
    if (trimmedAvailability.length > AVAILABILITY_MAX_LENGTH) {
      setErrorMessage(
        `Tu disponibilidad no puede superar los ${AVAILABILITY_MAX_LENGTH} caracteres.`
      );
      return;
    }

    const parsedRate = Number(desiredRate);
    if (!Number.isFinite(parsedRate) || parsedRate <= 0 || parsedRate > 500) {
      setErrorMessage('Ingresa una tarifa válida por hora en USD (entre 1 y 500).');
      return;
    }

    if (!isValidExternalVideoUrl(videoUrl)) {
      setErrorMessage(
        'Ingresa un enlace válido de YouTube o Google Drive que comience con https://.'
      );
      return;
    }

    isSubmittingRef.current = true;
    setSubmitting(true);
    try {
      const { isSupabaseConfigured, supabase } = await import('@/lib/supabase');

      if (!isSupabaseConfigured || !supabase) {
        setErrorMessage(
          'La conexión con Supabase aún no está configurada en este entorno. Define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY para recibir postulaciones.'
        );
        return;
      }

      const { error } = await supabase.from('leads').insert({
        type: 'teacher',
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: null,
        english_level: null,
        goal_or_availability: trimmedAvailability,
        video_url: videoUrl.trim(),
        desired_rate: parsedRate,
        status: 'new',
      });

      if (error) {
        setErrorMessage(
          'No pudimos enviar tu postulación en este momento. Intenta de nuevo en unos minutos.'
        );
        return;
      }

      setSubmitted(true);
    } finally {
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  }

  function handleReset() {
    setSubmitted(false);
    setFullName('');
    setEmail('');
    setAvailability('');
    setDesiredRate('');
    setVideoUrl('');
    setErrorMessage(null);
  }

  return (
    <section
      id="ensena"
      className="scroll-mt-20 bg-[#111111] py-20 text-white md:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center rounded-full bg-[#C8F34A] px-4 py-1.5 text-xs font-semibold text-[#111111]">
              Profesores freelance
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white md:text-4xl text-balance">
              Enseña con{' '}
              <span className="text-[#F45B35]">nosotros</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/70">
              Buscamos profesores de inglés responsables y claros al enseñar.
              Nosotros gestionamos la captación y facturación mensual para que
              te concentres en dar excelentes clases.
            </p>

            <div className="mt-8 space-y-3">
              <div className="rounded-2xl bg-white/5 px-5 py-4">
                <p className="font-display text-sm font-semibold text-white">
                  Estudiantes recurrentes
                </p>
                <p className="mt-1 text-xs leading-relaxed text-white/60">
                  Te asignamos alumnos bajo suscripción mensual con horarios
                  acordados según tu disponibilidad.
                </p>
              </div>
              <div className="rounded-2xl bg-white/5 px-5 py-4">
                <p className="font-display text-sm font-semibold text-white">
                  Sin subir archivos pesados
                </p>
                <p className="mt-1 text-xs leading-relaxed text-white/60">
                  Comparte solo un enlace a tu video de presentación en YouTube
                  (no listado) o Google Drive.
                </p>
              </div>
              <div className="rounded-2xl bg-white/5 px-5 py-4">
                <p className="font-display text-sm font-semibold text-white">
                  Control claro de clases y pagos
                </p>
                <p className="mt-1 text-xs leading-relaxed text-white/60">
                  Desde tu portal registrarás cada sesión impartida y consultarás
                  tu historial de pagos.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white p-7 text-[#111111] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] sm:p-9">
              {submitted ? (
                <div className="space-y-5 py-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C8F34A] text-[#111111]">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#111111]">
                        Postulación enviada
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#5B616E]">
                        Recibimos tu perfil y el enlace a tu video de
                        presentación. Nuestro equipo revisará tu postulación y
                        te contactará al correo proporcionado.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex h-11 items-center justify-center rounded-full border border-[#111111]/15 bg-white px-6 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#F6F7F8]"
                  >
                    Enviar otra postulación
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#111111]">
                      Formulario para profesores
                    </h3>
                    <p className="mt-1 text-sm text-[#5B616E]">
                      Completa tus datos para aplicar a la red de docentes de
                      LingoBridge.
                    </p>
                  </div>

                  {errorMessage && (
                    <div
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
                        htmlFor="teacher-name"
                        className="block text-sm font-semibold text-[#111111]"
                      >
                        Nombre completo
                      </label>
                      <input
                        id="teacher-name"
                        name="full_name"
                        type="text"
                        required
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ej. Carlos Méndez"
                        className="mt-1.5 block h-12 w-full rounded-2xl border border-slate-200 bg-[#F6F7F8] px-4 text-sm text-[#111111] placeholder:text-slate-400 transition-colors focus:border-[#F45B35] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F45B35]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="teacher-email"
                        className="block text-sm font-semibold text-[#111111]"
                      >
                        Correo electrónico
                      </label>
                      <input
                        id="teacher-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="carlos@correo.com"
                        className="mt-1.5 block h-12 w-full rounded-2xl border border-slate-200 bg-[#F6F7F8] px-4 text-sm text-[#111111] placeholder:text-slate-400 transition-colors focus:border-[#F45B35] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F45B35]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="teacher-availability"
                      className="block text-sm font-semibold text-[#111111]"
                    >
                      Disponibilidad horaria
                    </label>
                    <input
                      id="teacher-availability"
                      name="goal_or_availability"
                      type="text"
                      required
                      maxLength={AVAILABILITY_MAX_LENGTH}
                      value={availability}
                      aria-describedby="teacher-availability-counter"
                      onChange={(e) =>
                        setAvailability(
                          e.target.value.slice(0, AVAILABILITY_MAX_LENGTH)
                        )
                      }
                      placeholder="Ej. Lunes a viernes, 6:00 p. m. a 9:00 p. m. (AST)"
                      className="mt-1.5 block h-12 w-full rounded-2xl border border-slate-200 bg-[#F6F7F8] px-4 text-sm text-[#111111] placeholder:text-slate-400 transition-colors focus:border-[#F45B35] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F45B35]/20"
                    />
                    <div className="mt-1.5 flex items-center justify-end">
                      <span
                        id="teacher-availability-counter"
                        aria-live="polite"
                        className={`text-xs tabular-nums transition-colors ${
                          availability.length >= AVAILABILITY_MAX_LENGTH
                            ? 'font-semibold text-[#F45B35]'
                            : availability.length >= AVAILABILITY_MAX_LENGTH - 50
                              ? 'font-medium text-amber-600'
                              : 'text-[#5B616E]'
                        }`}
                      >
                        {availability.length} / {AVAILABILITY_MAX_LENGTH}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <label
                        htmlFor="teacher-rate"
                        className="block text-sm font-semibold text-[#111111]"
                      >
                        Tarifa por hora (USD)
                      </label>
                      <input
                        id="teacher-rate"
                        name="desired_rate"
                        type="number"
                        min={1}
                        max={500}
                        step="0.5"
                        required
                        value={desiredRate}
                        onChange={(e) => setDesiredRate(e.target.value)}
                        placeholder="Ej. 12"
                        className="mt-1.5 block h-12 w-full rounded-2xl border border-slate-200 bg-[#F6F7F8] px-4 text-sm text-[#111111] tabular-nums placeholder:text-slate-400 transition-colors focus:border-[#F45B35] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F45B35]/20"
                      />
                    </div>

                    <div className="sm:col-span-7">
                      <label
                        htmlFor="teacher-video"
                        className="block text-sm font-semibold text-[#111111]"
                      >
                        Enlace a video de presentación
                      </label>
                      <input
                        id="teacher-video"
                        name="video_url"
                        type="url"
                        required
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://youtube.com/... o Google Drive"
                        className="mt-1.5 block h-12 w-full rounded-2xl border border-slate-200 bg-[#F6F7F8] px-4 text-sm text-[#111111] placeholder:text-slate-400 transition-colors focus:border-[#F45B35] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F45B35]/20"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-8 text-sm font-semibold text-white transition-all hover:bg-[#F45B35] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 sm:w-auto"
                  >
                    {submitting && (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    )}
                    {submitting ? 'Enviando postulación...' : 'Enviar postulación'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
