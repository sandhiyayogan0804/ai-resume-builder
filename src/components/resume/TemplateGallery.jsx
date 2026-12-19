import { useState, useMemo } from 'react';
import { LayoutTemplate } from 'lucide-react';
import { RESUME_TEMPLATES } from '../../data/resumeTemplates';
import TemplateFilters from './TemplateFilters';
import TemplateCard from './TemplateCard';

/**
 * Reusable filterable and searchable Template Gallery rendering TemplateCards.
 */
export default function TemplateGallery({
  previewResume,
  selectedTemplateId,
  hasExplicitSelection,
  onPreviewTemplate,
  onApplyTemplate,
  applyLabel,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All Templates');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTemplates = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return RESUME_TEMPLATES.filter((tpl) => {
      const matchesCat =
        selectedCategory === 'All Templates' ||
        tpl.categories.includes(selectedCategory);
      if (!matchesCat) return false;
      if (!query) return true;
      return (
        tpl.name.toLowerCase().includes(query) ||
        tpl.description.toLowerCase().includes(query)
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleResetFilters = () => {
    setSelectedCategory('All Templates');
    setSearchQuery('');
  };

  return (
    <div className="space-y-5">
      <TemplateFilters
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        totalCount={RESUME_TEMPLATES.length}
        matchingCount={filteredTemplates.length}
        onSelectCategory={setSelectedCategory}
        onSearchChange={setSearchQuery}
        onResetFilters={handleResetFilters}
      />

      {filteredTemplates.length === 0 ? (
        <div className="bg-[#E8D5A8]/35 border border-dashed border-[#C9A86A] rounded-sm p-10 text-center">
          <LayoutTemplate
            className="w-10 h-10 mx-auto text-[#8B0000] mb-3"
            aria-hidden="true"
          />
          <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A] mb-1">
            No Matching Templates Found
          </h3>
          <p className="text-sm text-[#6B5B45] max-w-md mx-auto mb-5">
            No templates matched &ldquo;{searchQuery.trim()}&rdquo; under{' '}
            {selectedCategory}.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-5 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredTemplates.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              previewResume={previewResume}
              isSelected={tpl.id === selectedTemplateId}
              isExplicitlySaved={hasExplicitSelection}
              onPreview={onPreviewTemplate}
              onApply={onApplyTemplate}
              applyLabel={applyLabel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
