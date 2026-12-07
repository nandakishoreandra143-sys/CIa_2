import { useState } from 'react';
import { Send } from 'lucide-react';
import { ACCESSIBILITY_FEATURES, LOCATION_CATEGORIES } from '../constants/campus.js';
import { submitLocationCorrection } from '../api/locations.js';
import { extractApiError } from '../api/client.js';
import { useToast } from './ToastProvider.jsx';

export function CorrectionForm({ location, onSubmitted }) {
  const [formState, setFormState] = useState({
    building: location.building || '',
    floor: location.floor || '',
    roomNumber: location.roomNumber || '',
    category: location.category || 'Facility',
    hours: location.hours || '',
    navigationNotes: location.navigationNotes || '',
    description: location.description || '',
    accessibility: {
      wheelchairRamp: Boolean(location.accessibility?.wheelchairRamp),
      elevator: Boolean(location.accessibility?.elevator),
      stepFreeEntrance: Boolean(location.accessibility?.stepFreeEntrance),
      brailleSignage: Boolean(location.accessibility?.brailleSignage),
      accessibleRestroom: Boolean(location.accessibility?.accessibleRestroom),
      automaticDoors: Boolean(location.accessibility?.automaticDoors),
      notes: location.accessibility?.notes || '',
    },
  });

  const [comment, setComment] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  const { addToast } = useToast();

  function buildProposedChanges() {
    const changes = {};
    const scalarFields = [
      'building',
      'floor',
      'roomNumber',
      'category',
      'hours',
      'navigationNotes',
      'description',
    ];

    for (const field of scalarFields) {
      const nextVal = formState[field].trim();
      const prevVal = (location[field] || '').trim();
      if (nextVal !== prevVal) {
        changes[field] = nextVal;
      }
    }

    const accChanges = {};
    for (const feat of ACCESSIBILITY_FEATURES) {
      const nextBool = Boolean(formState.accessibility[feat.key]);
      const prevBool = Boolean(location.accessibility?.[feat.key]);
      if (nextBool !== prevBool) {
        accChanges[feat.key] = nextBool;
      }
    }
    const nextAccNotes = formState.accessibility.notes.trim();
    const prevAccNotes = (location.accessibility?.notes || '').trim();
    if (nextAccNotes !== prevAccNotes) {
      accChanges.notes = nextAccNotes;
    }

    if (Object.keys(accChanges).length > 0) {
      changes.accessibility = accChanges;
    }

    return changes;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorInfo(null);

    const proposedChanges = buildProposedChanges();
    if (Object.keys(proposedChanges).length === 0) {
      setErrorInfo({
        message: 'Modify at least one field (room, hours, navigation note, or accessibility feature) before submitting.',
        details: [],
      });
      return;
    }

    if (comment.trim().length < 5) {
      setErrorInfo({
        message: 'Please provide a brief explanation (at least 5 characters) describing what changed.',
        details: [],
      });
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitLocationCorrection(location._id, {
        proposedChanges,
        comment: comment.trim(),
        submittedBy: {
          name: reporterName.trim() || 'Anonymous Visitor',
          email: reporterEmail.trim(),
        },
      });
      addToast({
        type: 'success',
        title: 'Correction submitted',
        message: 'Your update is queued in Moderation (/review) for maintainer approval.',
      });
      window.dispatchEvent(new CustomEvent('campusmap:moderation-updated'));
      setComment('');
      onSubmitted?.(created);
    } catch (err) {
      setErrorInfo(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {errorInfo && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-950"
        >
          <p className="font-semibold">{errorInfo.message}</p>
          {errorInfo.details?.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-xs">
              {errorInfo.details.map((d, i) => (
                <li key={`${d.path}-${i}`}>
                  <strong>{d.path}:</strong> {d.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="corr-building" className="block text-sm font-semibold text-slate-900">
            Building
          </label>
          <input
            id="corr-building"
            type="text"
            value={formState.building}
            onChange={(e) => setFormState((s) => ({ ...s, building: e.target.value }))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="corr-category" className="block text-sm font-semibold text-slate-900">
            Category
          </label>
          <select
            id="corr-category"
            value={formState.category}
            onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
          >
            {LOCATION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="corr-floor" className="block text-sm font-semibold text-slate-900">
            Floor
          </label>
          <input
            id="corr-floor"
            type="text"
            value={formState.floor}
            onChange={(e) => setFormState((s) => ({ ...s, floor: e.target.value }))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="corr-room" className="block text-sm font-semibold text-slate-900">
            Room / Landmark
          </label>
          <input
            id="corr-room"
            type="text"
            value={formState.roomNumber}
            onChange={(e) => setFormState((s) => ({ ...s, roomNumber: e.target.value }))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="corr-hours" className="block text-sm font-semibold text-slate-900">
          Operating Hours
        </label>
        <input
          id="corr-hours"
          type="text"
          value={formState.hours}
          onChange={(e) => setFormState((s) => ({ ...s, hours: e.target.value }))}
          className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="corr-nav-notes" className="block text-sm font-semibold text-slate-900">
          Practical Navigation Notes
        </label>
        <textarea
          id="corr-nav-notes"
          rows={3}
          value={formState.navigationNotes}
          onChange={(e) => setFormState((s) => ({ ...s, navigationNotes: e.target.value }))}
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
        />
      </div>

      <fieldset className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          Accessibility Features
        </legend>
        <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
          {ACCESSIBILITY_FEATURES.map((feat) => (
            <label
              key={feat.key}
              className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-sm text-slate-800 hover:bg-white"
            >
              <input
                type="checkbox"
                checked={Boolean(formState.accessibility[feat.key])}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    accessibility: {
                      ...s.accessibility,
                      [feat.key]: e.target.checked,
                    },
                  }))
                }
                className="h-4 w-4 rounded border-slate-400 text-blue-700"
              />
              <span>{feat.label}</span>
            </label>
          ))}
        </div>

        <div className="mt-3">
          <label htmlFor="corr-acc-notes" className="block text-xs font-semibold text-slate-800">
            Accessibility Notes
          </label>
          <input
            id="corr-acc-notes"
            type="text"
            value={formState.accessibility.notes}
            onChange={(e) =>
              setFormState((s) => ({
                ...s,
                accessibility: { ...s.accessibility, notes: e.target.value },
              }))
            }
            className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>
      </fieldset>

      <div>
        <label htmlFor="corr-comment" className="block text-sm font-semibold text-slate-900">
          Why is this update needed? <span className="text-red-700">*</span>
        </label>
        <textarea
          id="corr-comment"
          required
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="e.g., Observed new Fall hours posted outside the office door."
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="corr-name" className="block text-sm font-semibold text-slate-900">
            Your Name <span className="font-normal text-slate-600">(optional)</span>
          </label>
          <input
            id="corr-name"
            type="text"
            value={reporterName}
            onChange={(e) => setReporterName(e.target.value)}
            placeholder="Student or staff name"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="corr-email" className="block text-sm font-semibold text-slate-900">
            Email <span className="font-normal text-slate-600">(optional)</span>
          </label>
          <input
            id="corr-email"
            type="email"
            value={reporterEmail}
            onChange={(e) => setReporterEmail(e.target.value)}
            placeholder="you@campus.edu"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {submitting ? 'Submitting Correction...' : 'Submit Correction Request'}
        </button>
      </div>
    </form>
  );
}
