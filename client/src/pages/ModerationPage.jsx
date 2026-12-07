import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  fetchModerationQueue,
  resolveModerationFlag,
  reviewModerationCorrection,
} from '../api/locations.js';
import { extractApiError } from '../api/client.js';
import { ACCESSIBILITY_FEATURES } from '../constants/campus.js';
import { useToast } from '../components/ToastProvider.jsx';

const FIELD_LABELS = {
  name: 'Place Name',
  category: 'Category',
  building: 'Building',
  floor: 'Floor',
  roomNumber: 'Room / Landmark',
  department: 'Department',
  hours: 'Operating Hours',
  navigationNotes: 'Navigation Notes',
  description: 'Description',
};

function formatChangeEntries(proposed = {}, current = {}) {
  const entries = [];
  for (const [key, label] of Object.entries(FIELD_LABELS)) {
    if (proposed[key] !== undefined) {
      entries.push({
        label,
        before: current?.[key] || '—',
        after: proposed[key] || '—',
      });
    }
  }

  if (proposed.accessibility) {
    for (const feat of ACCESSIBILITY_FEATURES) {
      if (proposed.accessibility[feat.key] !== undefined) {
        entries.push({
          label: `Accessibility: ${feat.label}`,
          before: current?.accessibility?.[feat.key] ? 'Yes' : 'No',
          after: proposed.accessibility[feat.key] ? 'Yes' : 'No',
        });
      }
    }
    if (proposed.accessibility.notes !== undefined) {
      entries.push({
        label: 'Accessibility Notes',
        before: current?.accessibility?.notes || '—',
        after: proposed.accessibility.notes || '—',
      });
    }
  }
  return entries;
}

export function ModerationPage() {
  const [queue, setQueue] = useState({
    openFlags: [],
    pendingCorrections: [],
    recentActivity: { resolvedFlags: [], reviewedCorrections: [] },
    counts: { openFlags: 0, pendingCorrections: 0, totalPending: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [busyId, setBusyId] = useState('');
  const [notesById, setNotesById] = useState({});
  const { addToast } = useToast();

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchModerationQueue();
      setQueue(data);
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  async function handleResolveFlag(flagId, markLocationVerified) {
    setBusyId(flagId);
    try {
      await resolveModerationFlag(flagId, {
        status: 'resolved',
        markLocationVerified,
        resolutionNote: (notesById[flagId] || '').trim(),
      });
      addToast({
        type: 'success',
        title: markLocationVerified ? 'Flag resolved & place re-verified' : 'Flag dismissed',
        message: 'Moderation queue updated.',
      });
      window.dispatchEvent(new CustomEvent('campusmap:moderation-updated'));
      await loadQueue();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Action failed',
        message: extractApiError(err).message,
      });
    } finally {
      setBusyId('');
    }
  }

  async function handleReviewCorrection(correctionId, decision) {
    setBusyId(correctionId);
    try {
      await reviewModerationCorrection(correctionId, {
        status: decision,
        reviewNote: (notesById[correctionId] || '').trim(),
      });
      addToast({
        type: 'success',
        title: decision === 'approved' ? 'Correction approved & applied' : 'Correction rejected',
        message:
          decision === 'approved'
            ? 'Parent campus location record has been updated automatically.'
            : 'The correction request was marked rejected.',
      });
      window.dispatchEvent(new CustomEvent('campusmap:moderation-updated'));
      await loadQueue();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Action failed',
        message: extractApiError(err).message,
      });
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-blue-800">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold tracking-wider uppercase">Maintainer Review</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
            Moderation Queue
          </h1>
          <p className="mt-1 text-sm text-slate-700">
            Inspect outdated-information flags and approve or reject community-submitted updates.
          </p>
        </div>

        <button
          type="button"
          onClick={loadQueue}
          disabled={loading}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Refresh Queue
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-xs font-bold tracking-wide text-amber-900 uppercase">Open Flags</p>
          <p className="mt-1 text-3xl font-extrabold text-amber-950">{queue.counts.openFlags}</p>
        </div>
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-xs font-bold tracking-wide text-blue-900 uppercase">
            Pending Corrections
          </p>
          <p className="mt-1 text-3xl font-extrabold text-blue-950">
            {queue.counts.pendingCorrections}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold tracking-wide text-slate-600 uppercase">Total Pending</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-950">{queue.counts.totalPending}</p>
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-950">
          {errorMsg}
        </div>
      )}

      {/* Open Flags Section */}
      <section aria-labelledby="open-flags-heading" className="space-y-4">
        <h2 id="open-flags-heading" className="flex items-center gap-2 text-xl font-bold text-slate-950">
          <AlertTriangle className="h-5 w-5 text-amber-700" aria-hidden="true" />
          Outdated Information Flags ({queue.openFlags.length})
        </h2>

        {queue.openFlags.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No open outdated flags right now. All flagged locations have been reviewed.
          </div>
        ) : (
          <div className="space-y-4">
            {queue.openFlags.map((flag) => {
              const loc = flag.locationId;
              const isBusy = busyId === flag._id;
              return (
                <article
                  key={flag._id}
                  className="rounded-2xl border border-amber-300 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                        {flag.reason}
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-slate-950">
                        {loc ? (
                          <Link to={`/locations/${loc._id}`} className="hover:text-blue-700 hover:underline">
                            {loc.name}
                          </Link>
                        ) : (
                          'Deleted Location'
                        )}
                      </h3>
                      {loc && (
                        <p className="text-xs text-slate-600">
                          {loc.building} · {loc.floor}
                          {loc.roomNumber ? ` · Room ${loc.roomNumber}` : ''}
                        </p>
                      )}
                    </div>
                    <time className="text-xs text-slate-500">
                      Reported {new Date(flag.createdAt).toLocaleString()}
                    </time>
                  </div>

                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-800">
                    {flag.details || 'No additional notes provided by reporter.'}
                  </p>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label htmlFor={`flag-note-${flag._id}`} className="sr-only">
                      Resolution note
                    </label>
                    <input
                      id={`flag-note-${flag._id}`}
                      type="text"
                      value={notesById[flag._id] || ''}
                      onChange={(e) =>
                        setNotesById((prev) => ({ ...prev, [flag._id]: e.target.value }))
                      }
                      placeholder="Optional resolution note..."
                      className="min-h-[42px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleResolveFlag(flag._id, true)}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Resolve &amp; Re-verify
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleResolveFlag(flag._id, false)}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-60"
                      >
                        Dismiss Flag
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Pending Corrections Section */}
      <section aria-labelledby="pending-corrections-heading" className="space-y-4">
        <h2
          id="pending-corrections-heading"
          className="flex items-center gap-2 text-xl font-bold text-slate-950"
        >
          <ClipboardCheck className="h-5 w-5 text-blue-700" aria-hidden="true" />
          Pending User Corrections ({queue.pendingCorrections.length})
        </h2>

        {queue.pendingCorrections.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No pending correction requests in the queue.
          </div>
        ) : (
          <div className="space-y-4">
            {queue.pendingCorrections.map((corr) => {
              const loc = corr.locationId;
              const diffs = formatChangeEntries(corr.proposedChanges, loc);
              const isBusy = busyId === corr._id;

              return (
                <article
                  key={corr._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-950">
                        {loc ? (
                          <Link to={`/locations/${loc._id}`} className="hover:text-blue-700 hover:underline">
                            {loc.name}
                          </Link>
                        ) : (
                          'Unknown Location'
                        )}
                      </h3>
                      <p className="text-xs text-slate-600">
                        Submitted by{' '}
                        <strong className="font-semibold text-slate-800">
                          {corr.submittedBy?.name || 'Anonymous Visitor'}
                        </strong>
                        {corr.submittedBy?.email ? ` (${corr.submittedBy.email})` : ''}
                      </p>
                    </div>
                    <time className="text-xs text-slate-500">
                      {new Date(corr.createdAt).toLocaleString()}
                    </time>
                  </div>

                  <p className="mt-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-sm text-slate-900">
                    <strong className="font-semibold">Reason: </strong>
                    {corr.comment}
                  </p>

                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-bold tracking-wide text-slate-600 uppercase">
                      Proposed Changes
                    </p>
                    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                      {diffs.map((diff, idx) => (
                        <div key={idx} className="grid gap-2 p-3 text-xs sm:grid-cols-3">
                          <div className="font-semibold text-slate-900">{diff.label}</div>
                          <div className="text-slate-600">
                            <span className="font-semibold text-slate-500">Current: </span>
                            {diff.before}
                          </div>
                          <div className="font-medium text-emerald-900">
                            <span className="font-semibold text-emerald-700">Proposed: </span>
                            {diff.after}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label htmlFor={`corr-note-${corr._id}`} className="sr-only">
                      Review note
                    </label>
                    <input
                      id={`corr-note-${corr._id}`}
                      type="text"
                      value={notesById[corr._id] || ''}
                      onChange={(e) =>
                        setNotesById((prev) => ({ ...prev, [corr._id]: e.target.value }))
                      }
                      placeholder="Optional reviewer note..."
                      className="min-h-[42px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReviewCorrection(corr._id, 'approved')}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Approve &amp; Apply
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReviewCorrection(corr._id, 'rejected')}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-50 disabled:opacity-60"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        Reject
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
