import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../../context/useApp';
import { CourseCard } from '../../components/common/CourseCard';
import { CourseGridSkeleton } from '../../components/common/Skeletons';
import { EmptyState } from '../../components/common/EmptyState';
import { StarRating } from '../../components/common/StarRating';
import { formatPrice } from '../../utils/format';

const PAGE_SIZE = 9;

const SORTS = [
  { value: 'popular', label: 'Highest rated' },
  { value: 'latest', label: 'Newest' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
] as const;

type SortValue = (typeof SORTS)[number]['value'];

export const CoursesPage: React.FC = () => {
  const { courses, categories, catalogStatus } = useApp();
  const [params, setParams] = useSearchParams();

  const search = params.get('search')?.trim() ?? '';
  const category = params.get('category') ?? '';
  const sortBy = (SORTS.some((s) => s.value === params.get('sort')) ? params.get('sort') : 'popular') as SortValue;

  // Price ceiling comes from the data (it was hard-coded to $980, which silently
  // hid every course more expensive than that).
  const priceCeiling = useMemo(() => Math.max(0, ...courses.map((c) => Math.ceil(c.cost))), [courses]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [minRating, setMinRating] = useState<number | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);

  const effectiveMaxPrice = maxPrice ?? priceCeiling;

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  useEffect(() => setPage(1), [search, category, sortBy, maxPrice, minRating]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return courses
      .filter((c) => {
        if (q && !c.title.toLowerCase().includes(q) && !c.category.toLowerCase().includes(q) && !c.description.toLowerCase().includes(q)) return false;
        if (category && c.category !== category) return false;
        if (minRating !== null && c.rate < minRating) return false;
        if (c.cost > effectiveMaxPrice) return false;
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          // Previously sorted by comparing GUID strings, i.e. random order.
          case 'latest': return (b.createdAt ?? '').localeCompare(a.createdAt ?? '');
          case 'price-low': return a.cost - b.cost;
          case 'price-high': return b.cost - a.cost;
          default: return b.rate - a.rate;
        }
      });
  }, [courses, search, category, minRating, effectiveMaxPrice, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const activeFilterCount = (minRating !== null ? 1 : 0) + (maxPrice !== null && maxPrice < priceCeiling ? 1 : 0);
  const resetAll = () => {
    setMinRating(null);
    setMaxPrice(null);
    setParams({}, { replace: true });
  };

  const goTo = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const title = search ? `Results for “${search}”` : category || 'All courses';

  const filters = (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-sm font-semibold text-ink-950">Rating</legend>
        <div className="mt-3 space-y-1">
          {[4.5, 4, 3].map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-ink-50">
              <input
                type="radio"
                name="rating"
                className="h-4 w-4 accent-brand-600"
                checked={minRating === r}
                onChange={() => setMinRating(r)}
              />
              <StarRating rating={r} size={14} />
              <span className="text-sm text-ink-600">{r} & up</span>
            </label>
          ))}
          <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-ink-50">
            <input type="radio" name="rating" className="h-4 w-4 accent-brand-600" checked={minRating === null} onChange={() => setMinRating(null)} />
            <span className="text-sm text-ink-600">Any rating</span>
          </label>
        </div>
      </fieldset>

      {priceCeiling > 0 && (
        <div>
          <label htmlFor="max-price" className="flex items-center justify-between text-sm font-semibold text-ink-950">
            Max price <span className="font-medium text-ink-600">{formatPrice(effectiveMaxPrice)}</span>
          </label>
          <input
            id="max-price"
            type="range"
            min={0}
            max={priceCeiling}
            value={effectiveMaxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="mt-4 w-full accent-brand-600"
          />
          <div className="mt-1 flex justify-between text-[12px] text-ink-400">
            <span>$0</span>
            <span>{formatPrice(priceCeiling)}</span>
          </div>
        </div>
      )}

      <button type="button" onClick={resetAll} className="btn btn-secondary w-full">Reset filters</button>
    </div>
  );

  return (
    <div className="page py-10 sm:py-14">
      <header className="animate-fade-up">
        <p className="eyebrow">Catalog</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{title}</h1>
        <p className="mt-2 text-ink-500">
          {catalogStatus === 'loading' ? 'Loading courses…' : `${filtered.length} ${filtered.length === 1 ? 'course' : 'courses'}`}
        </p>
      </header>

      {/* Category chips — horizontally scrollable on mobile */}
      <div className="-mx-4 mt-8 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:px-0">
        <div className="flex w-max gap-2" role="group" aria-label="Filter by category">
          <button type="button" className={`chip ${!category ? 'chip-active' : 'hover:border-ink-300'}`} aria-pressed={!category} onClick={() => updateParam('category', null)}>
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.name}
              className={`chip ${category === c.name ? 'chip-active' : 'hover:border-ink-300'}`}
              onClick={() => updateParam('category', category === c.name ? null : c.name)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-b border-ink-200 pb-4">
        <button type="button" className="btn btn-secondary btn-sm lg:hidden" onClick={() => setFiltersOpen(true)}>
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filters
          {activeFilterCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink-950 px-1 text-[11px] text-white">{activeFilterCount}</span>}
        </button>
        {search && (
          <button type="button" className="chip hover:border-ink-300" onClick={() => updateParam('search', null)}>
            “{search}” <X className="h-3.5 w-3.5" aria-label="Clear search" />
          </button>
        )}
        <label className="ml-auto flex items-center gap-2 text-sm text-ink-500">
          Sort by
          <select
            value={sortBy}
            onChange={(e) => updateParam('sort', e.target.value === 'popular' ? null : e.target.value)}
            className="input w-auto rounded-lg py-2 pr-9 text-sm font-medium"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24">{filters}</div>
        </aside>

        <section aria-live="polite">
          {catalogStatus === 'loading' ? (
            <CourseGridSkeleton count={6} className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3" />
          ) : pageItems.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {pageItems.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<SearchX className="h-6 w-6" />}
              title="No courses match"
              description="Try a different search term or loosen your filters."
              action={<button type="button" className="btn btn-primary" onClick={resetAll}>Clear all filters</button>}
            />
          )}

          {totalPages > 1 && (
            <nav className="mt-12 flex items-center justify-center gap-1.5" aria-label="Pagination">
              <button type="button" className="btn btn-ghost btn-icon" disabled={currentPage === 1} onClick={() => goTo(currentPage - 1)} aria-label="Previous page">
                <ChevronLeft className="h-5 w-5" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-current={p === currentPage ? 'page' : undefined}
                  onClick={() => goTo(p)}
                  className={`btn btn-icon ${p === currentPage ? 'btn-primary' : 'btn-ghost'}`}
                >
                  {p}
                </button>
              ))}
              <button type="button" className="btn btn-ghost btn-icon" disabled={currentPage === totalPages} onClick={() => goTo(currentPage + 1)} aria-label="Next page">
                <ChevronRight className="h-5 w-5" />
              </button>
            </nav>
          )}
        </section>
      </div>

      {/* Mobile filter sheet */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 animate-fade-in bg-ink-950/40" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-6 shadow-lift [animation:fade-up_280ms_cubic-bezier(0.32,0.72,0,1)_both]">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button type="button" className="btn btn-ghost btn-icon" onClick={() => setFiltersOpen(false)} aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filters}
            <button type="button" className="btn btn-primary mt-3 w-full" onClick={() => setFiltersOpen(false)}>
              Show {filtered.length} {filtered.length === 1 ? 'course' : 'courses'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
