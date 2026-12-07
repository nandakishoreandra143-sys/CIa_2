import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { ACCESSIBILITY_FEATURES, LOCATION_CATEGORIES } from '../constants/campus.js';
import { createLocation } from '../api/locations.js';
import { extractApiError } from '../api/client.js';
import { useToast } from '../components/ToastProvider.jsx';

export function AddLocationPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    category: LOCATION_CATEGORIES[0],
    building: '',
    floor: '',
    roomNumber: '',
    department: '',
    tags: '',
    description: '',
    navigationNotes: '',
    hours: 'Mon-Fri 8:00 AM - 5:00 PM',
    accessibility: {
      wheelchairRamp: false,
      elevator: false,
      stepFreeEntrance: false,
      brailleSignage: false,
      accessibleRestroom: false,
      automaticDoors: false,
      notes: '',
    },
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorInfo(null);
    setSubmitting(true);

    try {
      const created = await createLocation({
        ...form,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      addToast({
        type: 'success',
        title: 'Campus location added',
        message: `${created.name} is now live in the directory.`,
      });
      navigate(`/locations/${created._id}`);
    } catch (err) {
      setErrorInfo(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/"
        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg px-2 text-sm font-semibold text-blue-800 hover:bg-blue-50"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Directory
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-950">Add a Campus Location</h1>
        <p className="mt-1 text-sm text-slate-600">
          Share verified room numbers, hours, step-free entrances, and practical wayfinding tips.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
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
            <div className="sm:col-span-2">
              <label htmlFor="add-name" className="block text-sm font-semibold text-slate-900">
                Place Name <span className="text-red-700">*</span>
              </label>
              <input
                id="add-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                placeholder="e.g., Robotics & Embedded Systems Lab"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="add-category" className="block text-sm font-semibold text-slate-900">
                Category <span className="text-red-700">*</span>
              </label>
              <select
                id="add-category"
                value={form.category}
                onChange={(e) => setForm((s) => ({ ...s, category: e.target.value }))}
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
              <label htmlFor="add-building" className="block text-sm font-semibold text-slate-900">
                Building <span className="text-red-700">*</span>
              </label>
              <input
                id="add-building"
                type="text"
                required
                value={form.building}
                onChange={(e) => setForm((s) => ({ ...s, building: e.target.value }))}
                placeholder="e.g., Turing Engineering Center"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="add-floor" className="block text-sm font-semibold text-slate-900">
                Floor <span className="text-red-700">*</span>
              </label>
              <input
                id="add-floor"
                type="text"
                required
                value={form.floor}
                onChange={(e) => setForm((s) => ({ ...s, floor: e.target.value }))}
                placeholder="e.g., 2nd Floor"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="add-room" className="block text-sm font-semibold text-slate-900">
                Room / Landmark
              </label>
              <input
                id="add-room"
                type="text"
                value={form.roomNumber}
                onChange={(e) => setForm((s) => ({ ...s, roomNumber: e.target.value }))}
                placeholder="e.g., 204B or East Plaza"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="add-dept" className="block text-sm font-semibold text-slate-900">
                Department
              </label>
              <input
                id="add-dept"
                type="text"
                value={form.department}
                onChange={(e) => setForm((s) => ({ ...s, department: e.target.value }))}
                placeholder="e.g., Computer Engineering"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="add-hours" className="block text-sm font-semibold text-slate-900">
                Operating Hours
              </label>
              <input
                id="add-hours"
                type="text"
                value={form.hours}
                onChange={(e) => setForm((s) => ({ ...s, hours: e.target.value }))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="add-tags" className="block text-sm font-semibold text-slate-900">
                Search Tags <span className="font-normal text-slate-600">(comma-separated)</span>
              </label>
              <input
                id="add-tags"
                type="text"
                value={form.tags}
                onChange={(e) => setForm((s) => ({ ...s, tags: e.target.value }))}
                placeholder="e.g., ramp, transcripts, power door"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="add-description" className="block text-sm font-semibold text-slate-900">
              Description <span className="text-red-700">*</span>
            </label>
            <textarea
              id="add-description"
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
              placeholder="Summarize what services or facilities visitors can find here (at least 10 characters)."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="add-nav-notes" className="block text-sm font-semibold text-slate-900">
              Practical Navigation Notes
            </label>
            <textarea
              id="add-nav-notes"
              rows={3}
              value={form.navigationNotes}
              onChange={(e) => setForm((s) => ({ ...s, navigationNotes: e.target.value }))}
              placeholder="e.g., Use the east side ramp; north door stairs are steep."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <fieldset className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <legend className="px-1 text-sm font-semibold text-slate-900">
              Verified Accessibility Features
            </legend>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
              {ACCESSIBILITY_FEATURES.map((feat) => (
                <label
                  key={feat.key}
                  className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-sm text-slate-800 hover:bg-white"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(form.accessibility[feat.key])}
                    onChange={(e) =>
                      setForm((s) => ({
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
              <label htmlFor="add-acc-notes" className="block text-xs font-semibold text-slate-800">
                Accessibility Details
              </label>
              <input
                id="add-acc-notes"
                type="text"
                value={form.accessibility.notes}
                onChange={(e) =>
                  setForm((s) => ({
                    ...s,
                    accessibility: { ...s.accessibility, notes: e.target.value },
                  }))
                }
                placeholder="e.g., Lowered desk available; Braille signage at 48 inches."
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </fieldset>

          <div className="flex justify-end gap-3 pt-2">
            <Link
              to="/"
              className="inline-flex min-h-[46px] items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Saving Location...' : 'Publish Campus Location'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
