import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, MapPin, PlusCircle, RefreshCw } from 'lucide-react';
import { fetchLocations } from '../api/locations.js';
import { extractApiError } from '../api/client.js';
import { SearchFilterBar } from '../components/SearchFilterBar.jsx';
import { LocationCard } from '../components/LocationCard.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { FlagModal } from '../components/FlagModal.jsx';

export function DirectoryPage() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');
  const [accessibility, setAccessibility] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [locations, setLocations] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [flagTarget, setFlagTarget] = useState(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadLocations = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetchLocations({
        q: debouncedSearch,
        category,
        accessibility,
        status,
        page,
        limit: 9,
      });
      setLocations(response.data || []);
      setMeta(response.meta || { page: 1, limit: 9, total: 0, totalPages: 1 });
    } catch (err) {
      const parsed = extractApiError(err);
      setErrorMsg(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, accessibility, status, page]);

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  function handleCategoryChange(nextCategory) {
    setCategory(nextCategory);
    setPage(1);
  }

  function handleToggleAccessibility(featureKey) {
    setAccessibility((prev) =>
      prev.includes(featureKey) ? prev.filter((item) => item !== featureKey) : [...prev, featureKey]
    );
    setPage(1);
  }

  function handleStatusChange(nextStatus) {
    setStatus(nextStatus);
    setPage(1);
  }

  function handleResetFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setCategory('');
    setAccessibility([]);
    setStatus('');
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Campus Directory &amp; Access Notes
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-700">
            Find campus offices, labs, accessible entrances, restrooms, and practical step-free
            navigation tips verified by the community.
          </p>
        </div>

        <Link
          to="/add"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-800"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Add Campus Place
        </Link>
      </div>

      <SearchFilterBar
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        selectedCategory={category}
        onCategoryChange={handleCategoryChange}
        selectedAccessibility={accessibility}
        onToggleAccessibility={handleToggleAccessibility}
        selectedStatus={status}
        onStatusChange={handleStatusChange}
        onResetFilters={handleResetFilters}
      />

      <div aria-live="polite" className="flex items-center justify-between text-sm text-slate-700">
        {loading ? (
          <span>Searching campus directory...</span>
        ) : (
          <span>
            Showing <strong className="font-semibold text-slate-950">{locations.length}</strong> of{' '}
            <strong className="font-semibold text-slate-950">{meta.total}</strong> campus places
          </span>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-950 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <div>
              <p className="font-semibold">Could not load campus locations</p>
              <p className="text-sm">{errorMsg}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadLocations}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-900 hover:bg-red-100"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div
          aria-label="Loading campus places"
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="h-5 w-24 rounded-full bg-slate-200" />
              <div className="mt-4 h-6 w-3/4 rounded bg-slate-200" />
              <div className="mt-3 h-4 w-2/3 rounded bg-slate-200" />
              <div className="mt-4 h-16 rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      ) : locations.length === 0 && !errorMsg ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <MapPin className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">No matching places found</h2>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing a few accessibility filters or searching by building or room number.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((loc) => (
            <LocationCard key={loc._id} location={loc} onQuickFlag={setFlagTarget} />
          ))}
        </div>
      )}

      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        total={meta.total}
        onPageChange={setPage}
      />

      <FlagModal
        location={flagTarget}
        onClose={() => setFlagTarget(null)}
        onFlagSuccess={() => loadLocations()}
      />
    </div>
  );
}
