import { ArrowRight } from 'lucide-react';
import '../styles/resumeDocument.css';

/**
 * Two-column Hero section:
 * Left: Cream Beige luxury introduction with gold decorative lines and CTAs.
 * Right: Realistic A4 resume preview rendered strictly in pure white (#FFFFFF) and pure black (#000000).
 */
export default function Hero({ onComingSoon }) {
  return (
    <section
      id="home"
      className="border-b-2 border-[#C9A86A] bg-[#FFF8E7]"
      aria-labelledby="hero-heading"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Left Column — Cream Beige Luxury Canvas */}
        <div className="lg:col-span-6 bg-[#E8D5A8] px-6 sm:px-10 lg:px-12 py-14 sm:py-16 lg:py-20 flex flex-col justify-center border-b-2 lg:border-b-0 lg:border-r-2 border-[#C9A86A]">
          <div className="max-w-xl mx-auto lg:mx-0">
            {/* Top Gold Decorative Rule */}
            <div className="flex items-center gap-3 mb-6" aria-hidden="true">
              <span className="h-px w-12 bg-[#C9A86A]" />
              <span className="w-2 h-2 rotate-45 border border-[#C9A86A] bg-[#FFF8E7]" />
              <span className="h-px flex-1 bg-[#C9A86A]" />
            </div>

            <p className="text-xs sm:text-sm uppercase tracking-[0.2em] font-semibold text-[#6B5B45] mb-3">
              Professional Resume Craftsmanship
            </p>

            <h1
              id="hero-heading"
              className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl lg:text-[3.25rem] font-bold leading-tight text-[#1A1A1A] mb-5"
            >
              Build Your Future with AI
            </h1>

            {/* Gold Accent Divider */}
            <div className="w-24 h-0.5 bg-[#C9A86A] mb-6" aria-hidden="true" />

            <p className="text-base sm:text-lg leading-relaxed text-[#1A1A1A]/90 mb-8">
              Create professional resumes with smart content suggestions and
              clean, ATS-friendly templates.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
              <button
                type="button"
                onClick={() => onComingSoon('Create My Resume')}
                className="inline-flex items-center justify-center gap-2 bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm sm:text-base px-7 py-3.5 rounded-sm border border-[#C9A86A]/70 shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Create My Resume</span>
                <ArrowRight className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
              </button>

              <a
                href="#templates"
                className="inline-flex items-center justify-center bg-[#FFF8E7] hover:bg-[#1A1A1A] text-[#1A1A1A] hover:text-[#FFF8E7] font-semibold text-sm sm:text-base px-7 py-3.5 rounded-sm border-2 border-[#C9A86A] transition-all duration-200"
              >
                Explore Templates
              </a>
            </div>

            {/* Bottom Gold Decorative Rule */}
            <div className="flex items-center gap-3" aria-hidden="true">
              <span className="h-px flex-1 bg-[#C9A86A]" />
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#6B5B45] font-medium">
                Timeless • Structured • ATS-Ready
              </span>
              <span className="h-px w-8 bg-[#C9A86A]" />
            </div>
          </div>
        </div>

        {/* Right Column — Realistic Pure White & Black A4 Resume Preview */}
        <div className="lg:col-span-6 bg-[#FFF8E7] px-5 sm:px-10 py-12 sm:py-16 flex flex-col items-center justify-center">
          <div className="w-full max-w-[520px]">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-xs uppercase tracking-widest font-medium text-[#6B5B45]">
                Sample A4 Resume Preview
              </span>
              <span className="text-xs text-[#6B5B45]">210 × 297 mm Ratio</span>
            </div>

            {/* Strictly Pure White (#FFFFFF) and Pure Black (#000000) Resume Document */}
            <article
              aria-label="Sample A4 Resume Preview"
              className="resume-sheet resume-sheet--a4"
            >
              {/* Personal Information Header */}
              <header className="text-center pb-2.5 border-b border-black">
                <h2 className="text-lg sm:text-xl font-bold tracking-wide uppercase">
                  Jonathan Mercer
                </h2>
                <p className="text-[11px] sm:text-xs font-medium mt-0.5">
                  Software Engineer
                </p>
                <p className="text-[10px] sm:text-[11px] mt-1">
                  Austin, TX &nbsp;|&nbsp; jonathan.mercer@example.com &nbsp;|&nbsp; +1 (555) 234-8910 &nbsp;|&nbsp; github.com/jmercer
                </p>
              </header>

              {/* Professional Summary */}
              <section className="mt-2.5">
                <h3 className="resume-section-heading text-[11px] sm:text-xs">
                  Professional Summary
                </h3>
                <hr className="resume-rule--thin" />
                <p className="text-[10.5px] sm:text-[11px] leading-snug">
                  Detail-oriented Software Engineer with strong foundations in full-stack web
                  development, RESTful API design, and database modeling. Experienced in building
                  responsive, accessible applications with clean architecture and automated testing.
                </p>
              </section>

              {/* Education */}
              <section className="mt-2.5">
                <h3 className="resume-section-heading text-[11px] sm:text-xs">
                  Education
                </h3>
                <hr className="resume-rule--thin" />
                <div className="flex flex-wrap justify-between items-baseline text-[10.5px] sm:text-[11px]">
                  <span className="font-bold">Bachelor of Science in Computer Science</span>
                  <span>2020 – 2024</span>
                </div>
                <div className="flex flex-wrap justify-between items-baseline text-[10px] sm:text-[10.5px] mt-0.5">
                  <span>State University, College of Engineering</span>
                  <span>GPA: 3.82 / 4.00</span>
                </div>
                <p className="text-[10px] mt-0.5">
                  Relevant Coursework: Data Structures, Algorithms, Operating Systems, Database Management.
                </p>
              </section>

              {/* Skills */}
              <section className="mt-2.5">
                <h3 className="resume-section-heading text-[11px] sm:text-xs">
                  Technical Skills
                </h3>
                <hr className="resume-rule--thin" />
                <div className="text-[10px] sm:text-[10.5px] space-y-0.5">
                  <p>
                    <span className="font-bold">Languages:</span> JavaScript, Python, Java, SQL, HTML5, CSS3
                  </p>
                  <p>
                    <span className="font-bold">Frameworks &amp; Libraries:</span> React.js, Node.js, Express, Tailwind CSS
                  </p>
                  <p>
                    <span className="font-bold">Tools &amp; Databases:</span> Git, Docker, PostgreSQL, Vite, REST APIs
                  </p>
                </div>
              </section>

              {/* Projects */}
              <section className="mt-2.5">
                <h3 className="resume-section-heading text-[11px] sm:text-xs">
                  Projects
                </h3>
                <hr className="resume-rule--thin" />

                <div className="space-y-2 text-[10px] sm:text-[10.5px]">
                  <div>
                    <div className="flex flex-wrap justify-between items-baseline">
                      <span className="font-bold">TaskFlow — Collaborative Project Tracker</span>
                      <span>React, Node.js, PostgreSQL</span>
                    </div>
                    <ul className="resume-list">
                      <li>
                        Designed a role-based workspace dashboard supporting sprint boards and milestone filtering.
                      </li>
                      <li>
                        Normalized relational schemas and optimized API queries for sub-100ms list responses.
                      </li>
                    </ul>
                  </div>

                  <div>
                    <div className="flex flex-wrap justify-between items-baseline">
                      <span className="font-bold">DocuParse — Academic Note Organizer</span>
                      <span>Python, Flask, SQLite</span>
                    </div>
                    <ul className="resume-list">
                      <li>
                        Built full-text keyword indexing across uploaded lecture summaries and study guides.
                      </li>
                      <li>
                        Implemented clean printable export views with consistent typographic hierarchy.
                      </li>
                    </ul>
                  </div>
                </div>
              </section>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
