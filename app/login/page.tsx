'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Sparkle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getDashboardPath, isValidEmail } from '@/lib/validation';

export default function LoginPage() {
  const { user, profile, loading, isConfigured, signIn } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user && profile) {
      router.replace(getDashboardPath(profile.role));
    }
  }, [loading, user, profile, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!isValidEmail(email)) {
      setErrorMessage('Ingresa un correo electrónico válido.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Ingresa tu contraseña (mínimo 6 caracteres).');
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn(email, password);
      if (result.error || !result.profile) {
        setErrorMessage(
          result.error ?? 'No se pudo iniciar sesión. Verifica tus credenciales.'
        );
        return;
      }

      router.replace(getDashboardPath(result.profile.role));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="hero-peach-glow min-h-screen flex flex-col">
      <header className="h-20">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-[#111111] whitespace-nowrap"
          >
            <Sparkle
              className="h-5 w-5 text-[#111111] fill-[#111111]"
              aria-hidden="true"
            />
            <span>LingoBridge</span>
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/80 px-4 text-sm font-medium text-[#111111] shadow-[0_6px_18px_-10px_rgba(17,17,17,0.12)] transition-colors hover:bg-white whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver al inicio
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-10">
        <div className="soft-card-shadow w-full max-w-md rounded-3xl bg-white p-8 sm:p-10">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#C8F34A] px-3.5 py-1 text-xs font-semibold text-[#111111]">
              Acceso a portales
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111111]">
              Iniciar <span className="text-[#F45B35]">sesión</span>
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#5B616E]">
              Accede a tu portal de estudiante, profesor o administrador de
              LingoBridge.
            </p>
          </div>

          {!isConfigured && (
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-[#FDEFE4] px-4 py-3 text-sm text-[#3F444E]">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#F45B35]"
                aria-hidden="true"
              />
              <span>
                Faltan las variables{' '}
                <code className="font-mono text-xs font-semibold text-[#111111]">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{' '}
                y{' '}
                <code className="font-mono text-xs font-semibold text-[#111111]">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY
                </code>{' '}
                para conectar la autenticación con Supabase.
              </span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-[#111111]"
              >
                Correo electrónico
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="mt-1.5 block h-12 w-full rounded-2xl border border-slate-200 bg-[#F6F7F8] px-4 text-sm text-[#111111] placeholder:text-slate-400 transition-colors focus:border-[#F45B35] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F45B35]/20"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-[#111111]"
              >
                Contraseña
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tu contraseña"
                  className="block h-12 w-full rounded-2xl border border-slate-200 bg-[#F6F7F8] pl-4 pr-12 text-sm text-[#111111] placeholder:text-slate-400 transition-colors focus:border-[#F45B35] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F45B35]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                  }
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#5B616E] transition-colors hover:text-[#111111]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F45B35] px-6 text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgba(244,91,53,0.5)] transition-all hover:bg-[#DF4924] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {submitting ? 'Ingresando...' : 'Entrar a mi portal'}
            </button>
          </form>

          <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-[#5B616E]">
            ¿Aún no tienes cuenta?{' '}
            <Link
              href="/#quiero-aprender"
              className="font-semibold text-[#F45B35] hover:underline"
            >
              Solicita tu clase de prueba
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
