import { PenLine, LayoutTemplate, FileDown } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Enter Your Details',
    description:
      'Add your education, skills, projects, and work experience in a clear, guided structure.',
    icon: PenLine,
  },
  {
    number: '02',
    title: 'Choose Your Resume Template',
    description:
      'Select from clean, ATS-friendly layouts tailored for professionals, modern roles, or freshers.',
    icon: LayoutTemplate,
  },
  {
    number: '03',
    title: 'Download Your Resume',
    description:
      'Review your formatted resume and export a crisp, print-ready document for your applications.',
    icon: FileDown,
  },
];

/**
 * Three-step process section with numbered icons, gold connecting lines,
 * and responsive Cream Beige styling.
 */
export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-16 sm:py-20 bg-[#E8D5A8] border-y-2 border-[#C9A86A]"
      aria-labelledby="how-it-works-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mx-auto text-center mb-14">
          <p className="text-xs uppercase tracking-[0.22em] font-semibold text-[#6B5B45] mb-2">
            Simple Workflow
          </p>
          <h2
            id="how-it-works-heading"
            className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-[#1A1A1A] mb-4"
          >
            How It Works
          </h2>
          <div className="vintage-divider mb-4" aria-hidden="true">
            <span className="w-2 h-2 rotate-45 bg-[#8B0000]" />
          </div>
          <p className="text-sm sm:text-base text-[#1A1A1A]/85 leading-relaxed">
            Three straightforward steps designed to turn your academic and
            career history into a polished resume.
          </p>
        </div>

        {/* Three-Step Process with Gold Connecting Lines */}
        <div className="relative">
          {/* Horizontal Gold Connecting Line (Desktop) */}
          <div
            className="hidden md:block absolute top-11 left-[16%] right-[16%] h-0.5 bg-[#C9A86A]"
            aria-hidden="true"
          />

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 list-none m-0 p-0 relative">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.number}
                  className="relative flex flex-col items-center text-center"
                >
                  {/* Numbered Icon Badge */}
                  <div className="relative z-10 flex items-center justify-center w-20 h-20 rounded-full bg-[#FFF8E7] border-2 border-[#C9A86A] shadow-md mb-6">
                    <Icon className="w-8 h-8 text-[#8B0000]" aria-hidden="true" />
                    <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#8B0000] text-[#FFF8E7] border border-[#C9A86A] text-xs font-bold flex items-center justify-center">
                      {step.number}
                    </span>
                  </div>

                  {/* Mobile Vertical Gold Connector */}
                  {index < STEPS.length - 1 && (
                    <span
                      className="md:hidden w-0.5 h-6 bg-[#C9A86A] -mt-3 mb-3"
                      aria-hidden="true"
                    />
                  )}

                  {/* Step Content Card */}
                  <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-6 w-full h-full shadow-sm">
                    <p className="text-xs uppercase tracking-widest font-semibold text-[#6B5B45] mb-1.5">
                      Step {index + 1}
                    </p>
                    <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A] mb-2.5">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#6B5B45] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
