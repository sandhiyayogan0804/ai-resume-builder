import {
  User,
  AlignLeft,
  GraduationCap,
  Briefcase,
  Wrench,
  FolderGit2,
  Award,
  Sparkles,
  LayoutTemplate,
  Eye,
  Gauge,
  Download,
  Palette,
  CheckCircle2,
  Clock,
  Slash,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const BUILDER_SECTIONS = [
  { id: 'personal', label: 'Personal Information', icon: User, available: true },
  { id: 'summary', label: 'Professional Summary', icon: AlignLeft, available: true },
  { id: 'education', label: 'Education', icon: GraduationCap, available: true },
  { id: 'experience', label: 'Work Experience', icon: Briefcase, available: true },
  { id: 'skills', label: 'Skills', icon: Wrench, available: true },
  { id: 'projects', label: 'Projects', icon: FolderGit2, available: true },
  { id: 'certifications', label: 'Certifications', icon: Award, available: true },
  { id: 'aiSuggestions', label: 'AI Suggestions', icon: Sparkles, available: true },
  { id: 'template', label: 'Template Selection', icon: LayoutTemplate, available: true },
  { id: 'preview', label: 'Live Preview', icon: Eye, available: true },
  { id: 'atsScore', label: 'ATS Score', icon: Gauge, available: true },
  { id: 'download', label: 'PDF Download', icon: Download, available: true },
  { id: 'theme', label: 'Theme Customization', icon: Palette, available: true },
];

/**
 * Left Cream Beige Resume Navigation sidebar.
 * Highlights the active section (Personal Information, Education, or Work Experience),
 * displays real section completion/skip status, and keeps unimplemented modules marked.
 */
export default function ResumeSidebar({
  activeSection = 'personal',
  isPersonalInfoCompleted,
  summaryStatus = 'Not Started',
  educationStatus = 'Not Started',
  workExperienceStatus = 'Not Started',
  skillsStatus = 'Not Started',
  projectsStatus = 'Not Started',
  certificationsStatus = 'Not Started',
  aiSuggestionsStatus = 'Not Started',
  templateStatus = 'Not Started',
  previewStatus = 'Not Started',
  atsStatus = 'Not Started',
  pdfStatus = 'Not Started',
  themeStatus = 'Not Started',
  collapsed,
  onToggleCollapse,
  onSelectSection,
  onSelectFutureSection,
  onCloseMobile,
}) {
  const renderSectionStatusIcon = (sectionId) => {
    if (sectionId === 'personal' && isPersonalInfoCompleted) {
      return (
        <CheckCircle2
          className="w-4 h-4 text-[#C9A86A] shrink-0"
          aria-label="Completed"
        />
      );
    }

    const status =
      sectionId === 'summary'
        ? summaryStatus
        : sectionId === 'education'
          ? educationStatus
          : sectionId === 'experience'
            ? workExperienceStatus
            : sectionId === 'skills'
              ? skillsStatus
              : sectionId === 'projects'
                ? projectsStatus
                : sectionId === 'certifications'
                  ? certificationsStatus
                  : sectionId === 'aiSuggestions'
                    ? aiSuggestionsStatus
                    : sectionId === 'template'
                      ? templateStatus
                      : sectionId === 'preview'
                        ? previewStatus
                        : sectionId === 'atsScore'
                          ? atsStatus
                          : sectionId === 'download'
                            ? pdfStatus
                            : sectionId === 'theme'
                              ? themeStatus
                              : null;

    if (status === 'Completed') {
      return (
        <CheckCircle2
          className="w-4 h-4 text-[#C9A86A] shrink-0"
          aria-label="Completed"
        />
      );
    }
    if (status === 'Skipped') {
      return (
        <Slash
          className="w-3.5 h-3.5 text-[#C9A86A] shrink-0"
          aria-label="Skipped"
        />
      );
    }
    if (status === 'In Progress') {
      return (
        <Clock
          className="w-3.5 h-3.5 text-[#C9A86A] shrink-0"
          aria-label="In Progress"
        />
      );
    }

    return null;
  };

  return (
    <aside
      aria-label="Resume Sections"
      className={`bg-[#E8D5A8] border-r-2 border-[#C9A86A] flex flex-col justify-between h-full transition-all duration-200 ${
        collapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      <div className="p-3 sm:p-4">
        <div
          className={`flex items-center mb-4 pb-3 border-b border-[#C9A86A] ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && (
            <span className="text-xs uppercase tracking-[0.18em] font-semibold text-[#6B5B45]">
              Resume Sections
            </span>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:inline-flex items-center justify-center w-7 h-7 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#8B0000] hover:text-[#FFF8E7] transition-colors cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav aria-label="Resume Builder Sections">
          <ul className="space-y-1.5 list-none m-0 p-0">
            {BUILDER_SECTIONS.map((section) => {
              const Icon = section.icon;
              const isActive = section.available && section.id === activeSection;

              return (
                <li key={section.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'step' : undefined}
                    title={
                      collapsed
                        ? `${section.label}${section.available ? '' : ' (Future module)'}`
                        : undefined
                    }
                    onClick={() => {
                      if (section.available) {
                        onSelectSection?.(section.id);
                        onCloseMobile?.();
                      } else {
                        onSelectFutureSection(section.label);
                        onCloseMobile?.();
                      }
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-left text-sm transition-colors cursor-pointer ${
                      collapsed ? 'justify-center' : 'justify-between'
                    } ${
                      isActive
                        ? 'bg-[#8B0000] text-[#FFF8E7] font-semibold border border-[#C9A86A] shadow-sm'
                        : section.available
                          ? 'text-[#1A1A1A] font-medium hover:bg-[#FFF8E7]/85 border border-transparent hover:border-[#C9A86A]'
                          : 'text-[#6B5B45] hover:bg-[#FFF8E7]/60 border border-transparent hover:border-[#C9A86A]/70'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? 'text-[#C9A86A]'
                            : section.available
                              ? 'text-[#8B0000]'
                              : 'text-[#6B5B45]'
                        }`}
                        aria-hidden="true"
                      />
                      {!collapsed && (
                        <span className="truncate">{section.label}</span>
                      )}
                    </span>

                    {!collapsed && renderSectionStatusIcon(section.id)}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {!collapsed && (
        <div className="p-4 border-t border-[#C9A86A] text-xs text-[#6B5B45] leading-relaxed">
          <p className="font-semibold text-[#1A1A1A] mb-0.5">Active Modules</p>
          <p>
            Personal Info, Summary, Education, Experience, Skills, Projects,
            Certifications, AI Suggestions, Templates, Live Preview, ATS Score &amp; PDF Download are active.
          </p>
        </div>
      )}
    </aside>
  );
}
