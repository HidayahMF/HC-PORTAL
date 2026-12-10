import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';

export default function RouterError() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const message = isRouteErrorResponse(error)
    ? error.statusText || 'Halaman tidak ditemukan.'
    : 'Terjadi kesalahan saat memuat halaman.';

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16 text-slate-900">
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Error {status}</p>
        <h1 className="mt-3 text-3xl font-bold">Halaman tidak tersedia</h1>
        <p className="mt-3 text-slate-600">{message}</p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Kembali ke halaman utama
        </Link>
      </div>
    </main>
  );
}
