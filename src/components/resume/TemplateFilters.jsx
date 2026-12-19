import { Search, X, RotateCcw } from 'lucide-react';
import { TEMPLATE_CATEGORY_FILTERS } from '../../data/resumeTemplates';

/**
 * Category filter tabs and case-insensitive search bar for the template gallery.
 */
export default function TemplateFilters({
  selectedCategory,
  searchQuery,
  totalCount,
  matchingCount,
  onSelectCategory,
  onSearchChange,
  onResetFilters,
}) {
  const hasActiveFilter =
    selectedCategory !== 'All Templates' || searchQuery.trim().length > 0;

  return (
    <div className="bg-[#E8D5A8]/45 border border-[#C9A86A] rounded-sm p-4 space-y-3">
      {/* Search + Count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <label htmlFor="template-search-input" className="sr-only">
            Search resume templates
          </label>
          <Search
            className="w-4 h-4 text-[#6B5B45] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="template-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search templates by name or description..."
            className="w-full pl-9 pr-9 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none focus:border-[#8B0000]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear template search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B5B45] hover:text-[#1A1A1A] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <span className="text-xs font-medium text-[#6B5B45]">
            Showing <strong className="text-[#1A1A1A]">{matchingCount}</strong> of{' '}
            <strong className="text-[#1A1A1A]">{totalCount}</strong> templates
          </span>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        role="group"
        aria-label="Template categories"
        className="flex flex-wrap gap-2"
      >
        {TEMPLATE_CATEGORY_FILTERS.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectCategory(cat)}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#8B0000] text-[#FFF8E7] border-[#C9A86A]'
                  : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}
