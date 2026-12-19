import { ArrowRight } from 'lucide-react';

/**
 * Dark Maroon Call-to-Action section with high-contrast gold button.
 */
export default function CallToAction({ onComingSoon }) {
  return (
    <section
      className="bg-[#8B0000] border-y-2 border-[#C9A86A] py-16 sm:py-20"
      aria-labelledby="cta-heading"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-5" aria-hidden="true">
          <span className="h-px w-12 bg-[#C9A86A]" />
          <span className="w-2 h-2 rotate-45 bg-[#C9A86A]" />
          <span className="h-px w-12 bg-[#C9A86A]" />
        </div>

        <h2
          id="cta-heading"
          className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-[#FFF8E7] mb-4 leading-tight"
        >
          Your Career Starts with a Great Resume
        </h2>

        <p className="text-sm sm:text-base text-[#E8D5A8] max-w-2xl mx-auto leading-relaxed mb-8">
          Prepare for your next opportunity with clean, ATS-compatible layouts
          and thoughtful structure built for modern hiring standards.
        </p>

        <button
          type="button"
          onClick={() => onComingSoon('Get Started')}
          className="inline-flex items-center justify-center gap-2 bg-[#C9A86A] hover:bg-[#DFBE80] text-[#1A1A1A] font-semibold text-base px-8 py-3.5 rounded-sm border border-[#FFF8E7]/40 shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <span>Get Started</span>
          <ArrowRight className="w-4 h-4 text-[#1A1A1A]" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
