import { Filter, RotateCcw, Search, X } from 'lucide-react';
import { ACCESSIBILITY_FEATURES, LOCATION_CATEGORIES } from '../constants/campus.js';

export function SearchFilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedAccessibility,
  onToggleAccessibility,
  selectedStatus,
  onStatusChange,
  onResetFilters,
}) {
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    Boolean(selectedCategory) ||
    selectedAccessibility.length > 0 ||
    Boolean(selectedStatus);

  return (
    <section
      aria-label="Search and filter campus locations"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="campus-search-input" className="sr-only">
            Search by place name, building, room number, department, or tags
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            id="campus-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, building, room # (e.g. 204B), department, or ramp notes..."
            className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-11 pl-11 text-sm text-slate-950 placeholder:text-slate-500 focus:border-blue-700 focus:bg-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-2 text-slate-600 hover:bg-slate-200 hover:text-slate-950"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="status-filter-select" className="sr-only">
            Filter by verification status
          </label>
          <select
            id="status-filter-select"
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value)}
            className="min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800"
          >
            <option value="">All statuses</option>
            <option value="verified">Verified only</option>
            <option value="flagged_outdated">Flagged / Needs Review</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
        <div>
          <span className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            Category
          </span>
          <div role="group" aria-label="Filter by place category" className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={!selectedCategory}
              onClick={() => onCategoryChange('')}
              className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                !selectedCategory
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
              }`}
            >
              All Categories
            </button>
            {LOCATION_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onCategoryChange(active ? '' : category)}
                  className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs font-bold tracking-wide text-slate-700 uppercase">
            Accessibility Features
          </span>
          <div
            role="group"
            aria-label="Filter by accessibility features"
            className="flex flex-wrap gap-2"
          >
            {ACCESSIBILITY_FEATURES.map((feature) => {
              const active = selectedAccessibility.includes(feature.key);
              return (
                <button
                  key={feature.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleAccessibility(feature.key)}
                  className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-emerald-800 bg-emerald-700 text-white'
                      : 'border-slate-300 bg-white text-slate-800 hover:bg-emerald-50 hover:text-emerald-950'
                  }`}
                >
                  {active ? `✓ ${feature.label}` : feature.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
