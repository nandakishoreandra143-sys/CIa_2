import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  Flag,
  Navigation,
  Tag,
  XCircle,
} from 'lucide-react';
import { fetchLocationById } from '../api/locations.js';
import { extractApiError } from '../api/client.js';
import { ACCESSIBILITY_FEATURES, CATEGORY_STYLES } from '../constants/campus.js';
import { FlagModal } from '../components/FlagModal.jsx';
import { CorrectionForm } from '../components/CorrectionForm.jsx';

export function LocationDetailPage() {
  const { id } = useParams();
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchLocationById(id);
      setLocation(data);
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
      </div>
    );
  }

  if (errorMsg || !location) {
    return (
      <div role="alert" className="rounded-2xl border border-red-200 bg-white p-6">
        <h1 className="text-lg font-bold text-slate-950">Unable to load campus location</h1>
        <p className="mt-1 text-sm text-red-800">{errorMsg || 'Location not found.'}</p>
        <Link
          to="/"
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Campus Directory
        </Link>
      </div>
    );
  }

  const isFlagged = location.status === 'flagged_outdated';
  const categoryStyle = CATEGORY_STYLES[location.category] || CATEGORY_STYLES.Facility;
  const verifiedDate = location.lastVerifiedAt
    ? new Date(location.lastVerifiedAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'N/A';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg px-2 text-sm font-semibold text-blue-800 hover:bg-blue-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Directory
        </Link>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowCorrectionForm((v) => !v)}
            aria-expanded={showCorrectionForm}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-blue-700 bg-white px-4 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-50"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            {showCorrectionForm ? 'Hide Correction Form' : 'Suggest Correction'}
          </button>

          <button
            type="button"
            onClick={() => setShowFlagModal(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
            Flag as Outdated
          </button>
        </div>
      </div>

      {isFlagged && (
        <div
          role="region"
          aria-label="Outdated information warning"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" aria-hidden="true" />
            <div className="space-y-2">
              <p className="text-sm font-bold">
                This location has {location.activeFlags?.length || location.flagCount || 1} active
                outdated report(s) under maintainer review.
              </p>
              {location.activeFlags?.length > 0 && (
                <ul className="space-y-1.5 text-sm">
                  {location.activeFlags.map((flag) => (
                    <li key={flag._id} className="rounded-lg bg-white/80 px-3 py-2">
                      <span className="font-semibold">{flag.reason}:</span>{' '}
                      {flag.details || 'No extra details provided.'}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${categoryStyle}`}
          >
            {location.category}
          </span>
          {isFlagged ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Flagged Outdated
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Verified · {verifiedDate}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-extrabold text-slate-950 sm:text-3xl">
          {location.name}
        </h1>
        {location.department && (
          <p className="mt-1 text-sm font-medium text-slate-600">{location.department}</p>
        )}

        <p className="mt-4 text-base leading-relaxed text-slate-800">{location.description}</p>

        <div className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
          <div>
            <span className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-600 uppercase">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              Location
            </span>
            <p className="mt-1 text-sm font-semibold text-slate-950">{location.building}</p>
            <p className="text-sm text-slate-700">
              {location.floor}
              {location.roomNumber ? ` · Room ${location.roomNumber}` : ''}
            </p>
          </div>

          <div>
            <span className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-600 uppercase">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Operating Hours
            </span>
            <p className="mt-1 text-sm font-semibold text-slate-950">
              {location.hours || 'Hours not specified'}
            </p>
          </div>

          <div>
            <span className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-600 uppercase">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              Search Tags
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {location.tags?.length > 0 ? (
                location.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200"
                  >
                    #{tag}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-600">None</span>
              )}
            </div>
          </div>
        </div>

        <section aria-labelledby="nav-notes-heading" className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-5">
          <h2 id="nav-notes-heading" className="flex items-center gap-2 text-base font-bold text-blue-950">
            <Navigation className="h-5 w-5 text-blue-700" aria-hidden="true" />
            Practical Navigation Notes
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-900">
            {location.navigationNotes || 'No special entrance or corridor notes recorded yet.'}
          </p>
        </section>

        <section aria-labelledby="acc-checklist-heading" className="mt-6">
          <h2 id="acc-checklist-heading" className="text-base font-bold text-slate-950">
            Verified Accessibility Details
          </h2>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {ACCESSIBILITY_FEATURES.map((feat) => {
              const available = Boolean(location.accessibility?.[feat.key]);
              return (
                <div
                  key={feat.key}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
                    available
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {available ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  )}
                  <span>
                    {feat.label}: <strong>{available ? 'Yes' : 'Not listed'}</strong>
                  </span>
                </div>
              );
            })}
          </div>
          {location.accessibility?.notes && (
            <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-800">
              <strong className="font-semibold text-slate-950">Accessibility note: </strong>
              {location.accessibility.notes}
            </p>
          )}
        </section>
      </article>

      {showCorrectionForm && (
        <section
          aria-labelledby="correction-section-heading"
          className="rounded-2xl border border-blue-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <h2 id="correction-section-heading" className="text-xl font-bold text-slate-950">
            Suggest a Correction for {location.name}
          </h2>
          <p className="mt-1 mb-5 text-sm text-slate-600">
            Edit only the fields that changed. Submitted updates go to the moderation queue before
            updating the public listing.
          </p>
          <CorrectionForm
            location={location}
            onSubmitted={() => {
              setShowCorrectionForm(false);
              loadDetail();
            }}
          />
        </section>
      )}

      {location.recentCorrections?.length > 0 && (
        <section
          aria-labelledby="recent-notes-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6"
        >
          <h2 id="recent-notes-heading" className="text-base font-bold text-slate-950">
            Recent Community Correction Notes
          </h2>
          <ul className="mt-3 space-y-2.5">
            {location.recentCorrections.map((item) => (
              <li key={item._id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    {item.submittedBy?.name || 'Anonymous Visitor'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      item.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-900'
                        : item.status === 'rejected'
                          ? 'bg-red-100 text-red-900'
                          : 'bg-blue-100 text-blue-900'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-1 text-slate-700">{item.comment}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <FlagModal
        location={showFlagModal ? location : null}
        onClose={() => setShowFlagModal(false)}
        onFlagSuccess={() => loadDetail()}
      />
    </div>
  );
}
