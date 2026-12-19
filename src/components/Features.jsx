import {
  Sparkles,
  FileText,
  Eye,
  ShieldCheck,
  SlidersHorizontal,
  Download,
} from 'lucide-react';

const PLANNED_FEATURES = [
  {
    icon: Sparkles,
    title: 'AI Content Suggestions',
    description:
      'Planned intelligent phrasing assistance to help articulate experience, project impact, and role-relevant bullet points clearly.',
  },
  {
    icon: FileText,
    title: 'Professional Resume Templates',
    description:
      'A curated collection of clean, structured layouts tailored for freshers, graduates, and experienced professionals.',
  },
  {
    icon: Eye,
    title: 'Real-Time Resume Preview',
    description:
      'Planned live side-by-side document preview so formatting and section balance remain visible as you refine your details.',
  },
  {
    icon: ShieldCheck,
    title: 'ATS Compatibility Checker',
    description:
      'Planned layout and keyword readiness checks designed to help resumes parse reliably across Applicant Tracking Systems.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Easy Resume Customization',
    description:
      'Planned intuitive controls to organize sections, adjust spacing, and tailor content for specific career opportunities.',
  },
  {
    icon: Download,
    title: 'PDF Download',
    description:
      'Planned one-click export to print-ready A4 PDF files preserving crisp typography and clean black-on-white formatting.',
  },
];

/**
 * Displays the six planned application features with cream backgrounds,
 * gold borders, Lucide icons, and subtle hover animations.
 */
export default function Features() {
  return (
    <section
      id="features"
      className="py-16 sm:py-20 lg:py-24 bg-[#FFF8E7]"
      aria-labelledby="features-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mx-auto text-center mb-14">
          <p className="text-xs uppercase tracking-[0.22em] font-semibold text-[#6B5B45] mb-2">
            Planned Application Capabilities
          </p>
          <h2
            id="features-heading"
            className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-[#1A1A1A] mb-4"
          >
            Designed for Effortless Precision
          </h2>
          <div className="vintage-divider mb-4" aria-hidden="true">
            <span className="w-2 h-2 rotate-45 bg-[#C9A86A]" />
          </div>
          <p className="text-sm sm:text-base text-[#6B5B45] leading-relaxed">
            The upcoming builder modules will bring together these six core
            features to help you craft polished, recruiter-ready resumes.
          </p>
        </div>

        {/* Six Responsive Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {PLANNED_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="group bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-[#8B0000]/70 flex flex-col"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-sm bg-[#E8D5A8]/60 border border-[#C9A86A] flex items-center justify-center text-[#8B0000] transition-colors duration-300 group-hover:bg-[#8B0000] group-hover:text-[#FFF8E7]">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] uppercase tracking-wider font-medium px-2.5 py-1 rounded-sm bg-[#E8D5A8]/60 text-[#6B5B45] border border-[#C9A86A]/50">
                    Planned Feature
                  </span>
                </div>

                <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A] mb-2.5">
                  {feature.title}
                </h3>

                <p className="text-sm text-[#6B5B45] leading-relaxed">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
