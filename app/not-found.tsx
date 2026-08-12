import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-slate-100 p-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-xl p-6 text-center shadow-xl">
        <h2 className="text-2xl font-bold mb-2 text-white">Página não encontrada</h2>
        <p className="text-slate-400 mb-6 text-sm">A página que você está procurando não existe.</p>
        <Link
          href="/"
          className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold transition-colors"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
