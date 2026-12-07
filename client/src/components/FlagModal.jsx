import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { FLAG_REASONS } from '../constants/campus.js';
import { submitLocationFlag } from '../api/locations.js';
import { extractApiError } from '../api/client.js';
import { useToast } from './ToastProvider.jsx';

export function FlagModal({ location, onClose, onFlagSuccess }) {
  const [reason, setReason] = useState(FLAG_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const selectRef = useRef(null);
  const { addToast } = useToast();

  useEffect(() => {
    if (!location) return;
    selectRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [location, onClose]);

  if (!location) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      const result = await submitLocationFlag(location._id, {
        reason,
        details: details.trim(),
      });
      addToast({
        type: 'success',
        title: 'Flag submitted for review',
        message: `${location.name} is now marked as under review.`,
      });
      window.dispatchEvent(new CustomEvent('campusmap:moderation-updated'));
      onFlagSuccess?.(result);
      onClose();
    } catch (err) {
      const parsed = extractApiError(err);
      setErrorMsg(parsed.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="flag-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-900">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="flag-modal-title" className="text-lg font-bold text-slate-950">
                Flag Outdated Information
              </h2>
              <p className="text-xs font-medium text-slate-600">{location.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close flag dialog"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-950"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-900"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="flag-reason-select" className="block text-sm font-semibold text-slate-900">
              What is outdated or incorrect?
            </label>
            <select
              ref={selectRef}
              id="flag-reason-select"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-950"
            >
              {FLAG_REASONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="flag-details-input" className="block text-sm font-semibold text-slate-900">
              Additional details <span className="font-normal text-slate-600">(optional)</span>
            </label>
            <textarea
              id="flag-details-input"
              rows={3}
              maxLength={1000}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="e.g., Construction barrier blocking the east ramp until Friday..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Flag'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
