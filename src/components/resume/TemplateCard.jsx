import { Eye, CheckCircle2, Info } from 'lucide-react';
import ResumeTemplateRenderer from './ResumeTemplateRenderer';

/**
 * Vintage Luxury template card housing a pure black-and-white live thumbnail,
 * template metadata, Preview button, and Apply/Selected button.
 */
export default function TemplateCard({
  template,
  previewResume,
  isSelected,
  isExplicitlySaved,
  onPreview,
  onApply,
  applyLabel = 'Apply Template',
}) {
  return (
    <article
      className={`rounded-sm p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all duration-200 ${
        isSelected
          ? 'bg-[#E8D5A8]/60 border-2 border-[#8B0000] shadow-md'
          : 'bg-[#FFF8E7] border border-[#C9A86A] hover:border-[#8B0000]/70 hover:shadow-md'
      }`}
    >
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]">
              {template.name}
            </h3>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {template.categories.map((cat) => (
                <span
                  key={cat}
                  className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-sm bg-[#E8D5A8]/80 text-[#6B5B45] border border-[#C9A86A]/70"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>

          {isSelected && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-[#8B0000] text-[#FFF8E7] border border-[#C9A86A] shrink-0">
              <CheckCircle2 className="w-3 h-3 text-[#C9A86A]" aria-hidden="true" />
              <span>{isExplicitlySaved ? 'Selected' : 'Default'}</span>
            </span>
          )}
        </div>

        {/* Pure Black & White Live Thumbnail */}
        <div className="mb-3 overflow-hidden rounded-sm border border-[#C9A86A]/70 bg-white max-h-60">
          <ResumeTemplateRenderer
            resume={previewResume}
            templateId={template.id}
            compact={true}
          />
        </div>

        <p className="text-xs text-[#6B5B45] leading-relaxed">
          {template.description}
        </p>

        {template.restrictionsNote && (
          <p className="mt-2 text-[11px] text-[#6B5B45] bg-[#E8D5A8]/45 border border-[#C9A86A]/60 rounded-sm p-2 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{template.restrictionsNote}</span>
          </p>
        )}
      </div>

      {/* Preview & Apply Actions */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#C9A86A]/50">
        <button
          type="button"
          onClick={() => onPreview(template)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] transition-colors cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
          <span>Preview</span>
        </button>

        <button
          type="button"
          onClick={() => onApply(template)}
          className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
            isSelected && isExplicitlySaved
              ? 'bg-[#680000] text-[#FFF8E7] border-[#C9A86A]'
              : 'bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] border-[#C9A86A]/70'
          }`}
        >
          <span>{isSelected && isExplicitlySaved ? 'Applied' : applyLabel}</span>
        </button>
      </div>
    </article>
  );
}
