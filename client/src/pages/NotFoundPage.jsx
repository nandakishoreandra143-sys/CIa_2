import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <p className="text-sm font-bold text-blue-700">404</p>
      <h1 className="mt-1 text-2xl font-extrabold text-slate-950">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The campus guide page you requested does not exist or may have moved.
      </p>
      <Link
        to="/"
        className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Return to Directory
      </Link>
    </div>
  );
}
