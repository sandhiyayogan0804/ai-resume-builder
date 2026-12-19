import { Link } from 'react-router-dom';
import { ArrowRight, LayoutTemplate } from 'lucide-react';
import { RESUME_TEMPLATES } from '../data/resumeTemplates';
import { SAMPLE_RESUME_DATA } from '../data/sampleResumeData';
import ResumeTemplateRenderer from './resume/ResumeTemplateRenderer';

const SHOWCASE_IDS = [
  'classic-professional',
  'modern-minimal',
  'fresher-graduate',
];

/**
 * Displays three featured sample resume templates from the centralized registry:
 * - Classic Professional
 * - Modern Minimal
 * - Fresher / Graduate
 *
 * Surrounding cards follow the website's Vintage Luxury palette,
 * while each resume document strictly uses pure white (#FFFFFF)
 * backgrounds, pure black (#000000) text, and clean typography.
 */
export default function TemplateShowcase() {
  const featuredTemplates = SHOWCASE_IDS.map((id) =>
    RESUME_TEMPLATES.find((tpl) => tpl.id === id)
  ).filter(Boolean);

  return (
    <section
      id="templates"
      className="py-16 sm:py-20 lg:py-24 bg-[#FFF8E7]"
      aria-labelledby="templates-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mx-auto text-center mb-14">
          <p className="text-xs uppercase tracking-[0.22em] font-semibold text-[#6B5B45] mb-2">
            Clean Document Standards
          </p>
          <h2
            id="templates-heading"
            className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-[#1A1A1A] mb-4"
          >
            Resume Template Showcase
          </h2>
          <div className="vintage-divider mb-4" aria-hidden="true">
            <span className="w-2 h-2 rotate-45 bg-[#C9A86A]" />
          </div>
          <p className="text-sm sm:text-base text-[#6B5B45] leading-relaxed">
            Every template adheres to pure white-and-black document standards
            with structured headings, balanced spacing, and clean typography.
          </p>
        </div>

        {/* Three Featured Live Templates (Pure Black & White Document Preview) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {featuredTemplates.map((tpl, index) => (
            <article
              key={tpl.id}
              className="bg-[#E8D5A8]/45 border border-[#C9A86A] rounded-sm p-5 sm:p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg flex flex-col"
            >
              <div className="mb-4 pb-3 border-b border-[#C9A86A]/70 flex items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A]">
                    {tpl.name}
                  </h3>
                  <p className="text-xs text-[#6B5B45] mt-0.5 line-clamp-2">
                    {tpl.description}
                  </p>
                </div>
                <span className="text-[11px] uppercase tracking-wider font-semibold text-[#8B0000] shrink-0">
                  0{index + 1}
                </span>
              </div>

              {/* Scaled Monochrome Template Thumbnail */}
              <div
                className="relative h-[340px] bg-white border border-neutral-300 overflow-hidden flex-1"
                aria-label={`${tpl.name} Resume Template Preview`}
              >
                <div className="origin-top-left scale-[0.44] w-[227%] pointer-events-none select-none">
                  <ResumeTemplateRenderer
                    resume={SAMPLE_RESUME_DATA}
                    templateId={tpl.id}
                    compact={true}
                  />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#C9A86A]/50 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[#6B5B45]">
                  {tpl.layoutType}
                </span>
                <Link
                  to={`/templates?template=${tpl.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B0000] hover:underline"
                >
                  <span>Preview Template</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Full Gallery CTA */}
        <div className="mt-12 text-center">
          <Link
            to="/templates"
            className="inline-flex items-center gap-2 bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm px-6 py-3 rounded-sm border border-[#C9A86A]/80 shadow-sm transition-colors"
          >
            <LayoutTemplate className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
            <span>Explore All {RESUME_TEMPLATES.length} Resume Templates</span>
            <ArrowRight className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
