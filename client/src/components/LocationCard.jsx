import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Flag,
  Navigation,
} from 'lucide-react';
import { CATEGORY_STYLES } from '../constants/campus.js';
import { AccessibilityBadgeList } from './AccessibilityBadgeList.jsx';

export function LocationCard({ location, onQuickFlag }) {
  const isFlagged = location.status === 'flagged_outdated';
  const categoryStyle = CATEGORY_STYLES[location.category] || CATEGORY_STYLES.Facility;

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-shadow hover:shadow-md ${
        isFlagged ? 'border-amber-400 ring-1 ring-amber-200' : 'border-slate-200'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${categoryStyle}`}
          >
            {location.category}
          </span>

          {isFlagged ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-950">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-800" aria-hidden="true" />
              Outdated Info Under Review
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              Verified
            </span>
          )}
        </div>

        <h2 className="mt-3 text-lg font-bold text-slate-950">
          <Link
            to={`/locations/${location._id}`}
            className="rounded-sm hover:text-blue-700 hover:underline"
          >
            {location.name}
          </Link>
        </h2>

        <div className="mt-2 space-y-1 text-sm text-slate-700">
          <p className="flex items-center gap-2 font-medium">
            <Building2 className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            <span>
              {location.building} · {location.floor}
              {location.roomNumber ? ` · Room ${location.roomNumber}` : ''}
            </span>
          </p>
          {location.hours && (
            <p className="flex items-center gap-2 text-xs text-slate-600">
              <Clock className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
              <span>{location.hours}</span>
            </p>
          )}
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-slate-700">{location.description}</p>

        {location.navigationNotes && (
          <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-slate-800">
            <p className="flex items-start gap-2 leading-relaxed">
              <Navigation className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-blue-950">Nav tip: </strong>
                {location.navigationNotes}
              </span>
            </p>
          </div>
        )}

        <div className="mt-4">
          <AccessibilityBadgeList accessibility={location.accessibility} compact />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <Link
          to={`/locations/${location._id}`}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
        >
          Details &amp; Notes
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={() => onQuickFlag(location)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-950"
        >
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          Flag Outdated
        </button>
      </div>
    </article>
  );
}
