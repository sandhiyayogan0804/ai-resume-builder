import { FileText } from 'lucide-react';

const FOOTER_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'Templates', href: '#templates' },
  { label: 'About', href: '#about' },
];

/**
 * Dark Maroon footer with cream white text, gold decorative borders,
 * navigation anchors, and copyright information.
 */
export default function Footer() {
  return (
    <footer className="bg-[#8B0000] text-[#FFF8E7] border-t border-[#C9A86A]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-[#C9A86A]/40">
          {/* Brand & Description */}
          <div className="max-w-md">
            <a href="#home" className="inline-flex items-center gap-3 mb-3 rounded-sm">
              <span className="flex items-center justify-center w-9 h-9 rounded-sm border border-[#C9A86A] bg-[#680000] text-[#C9A86A]">
                <FileText className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#FFF8E7]">
                AI Resume Builder
              </span>
            </a>
            <p className="text-sm text-[#FFF8E7]/85 leading-relaxed">
              Helping students, freshers, and job seekers craft clean,
              professional, ATS-friendly resumes with timeless structure.
            </p>
          </div>

          {/* Footer Navigation */}
          <nav aria-label="Footer Navigation">
            <ul className="flex flex-wrap items-center gap-6 sm:gap-8 list-none m-0 p-0">
              {FOOTER_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm font-medium text-[#C9A86A] hover:text-[#FFF8E7] transition-colors duration-200"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Copyright Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FFF8E7]/80">
          <p>&copy; {new Date().getFullYear()} AI Resume Builder. All rights reserved.</p>
          <p className="text-[#C9A86A]">Module 1 &mdash; Home Page</p>
        </div>
      </div>
    </footer>
  );
}
