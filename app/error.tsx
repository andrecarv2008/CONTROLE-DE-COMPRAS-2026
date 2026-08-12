'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-slate-100 p-4">
      <h2 className="text-2xl font-bold mb-2">Algo deu errado</h2>
      <p className="text-slate-400 mb-4 text-sm">Ocorreu um erro ao carregar esta página.</p>
      <button
        onClick={() => reset()}
        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold transition-colors"
      >
        Tentar novamente
      </button>
    </div>
  );
}
