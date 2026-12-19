import { GraduationCap, Compass, Briefcase } from 'lucide-react';

const AUDIENCES = [
  {
    icon: GraduationCap,
    title: 'Students',
    description:
      'Present academic milestones, coursework, and campus projects clearly when applying for internships or first opportunities.',
  },
  {
    icon: Compass,
    title: 'Freshers',
    description:
      'Structure skills and project work into a clean, readable layout even before accumulating formal industry experience.',
  },
  {
    icon: Briefcase,
    title: 'Job Seekers',
    description:
      'Organize career progression, core competencies, and measurable responsibilities into an ATS-friendly format.',
  },
];

/**
 * Honest, concise About section explaining how AI Resume Builder is intended
 * to assist students, freshers, and job seekers without unsupported claims.
 */
export default function About() {
  return (
    <section
      id="about"
      className="py-16 sm:py-20 bg-[#E8D5A8] border-t-2 border-[#C9A86A]"
      aria-labelledby="about-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <p className="text-xs uppercase tracking-[0.22em] font-semibold text-[#6B5B45] mb-2">
            Our Purpose
          </p>
          <h2
            id="about-heading"
            className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-[#1A1A1A] mb-4"
          >
            Built to Make Resume Writing Clear &amp; Accessible
          </h2>
          <div className="vintage-divider mb-5" aria-hidden="true">
            <span className="w-2 h-2 rotate-45 bg-[#8B0000]" />
          </div>
          <p className="text-base leading-relaxed text-[#1A1A1A]/90">
            AI Resume Builder is designed to help students, freshers, and job
            seekers create well-structured, professional resumes without
            struggling with formatting or layout inconsistencies. By pairing
            smart content guidance with clean, ATS-friendly resume templates,
            it aims to let applicants focus on presenting their skills and
            experience clearly.
          </p>
        </div>

        {/* Three Audience Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {AUDIENCES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-7 shadow-sm text-center"
              >
                <div className="w-12 h-12 mx-auto rounded-full bg-[#E8D5A8]/70 border border-[#C9A86A] flex items-center justify-center text-[#8B0000] mb-4">
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#6B5B45] leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
