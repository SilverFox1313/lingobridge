'use client';

import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[AppError]', error);
  }, [error]);

  const isChunkError =
    error.name === 'ChunkLoadError' ||
    error.message.includes('Loading chunk') ||
    error.message.includes('ChunkLoadError');

  return (
    <div className="hero-peach-glow min-h-screen flex items-center justify-center px-6">
      <div className="soft-card-shadow w-full max-w-md rounded-3xl bg-white p-8 text-center">
        <h1 className="font-display text-xl font-bold text-[#111111]">
          {isChunkError
            ? 'Actualizando recursos de LingoBridge'
            : 'Algo salió mal al cargar la página'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5B616E]">
          {isChunkError
            ? 'La vista previa se estaba reiniciando o tardó en descargar un archivo. Recarga para continuar.'
            : 'Ocurrió un error inesperado al mostrar esta pantalla.'}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F45B35] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#DF4924]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Recargar página
          </button>
          {!isChunkError && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-11 items-center rounded-full border border-slate-200 px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#F6F7F8]"
            >
              Reintentar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
