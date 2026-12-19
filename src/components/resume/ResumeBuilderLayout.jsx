import { useState, useEffect } from 'react';
import { FileText, Menu, X, Eye, PenLine, ArrowLeft } from 'lucide-react';
import ResumeSidebar from './ResumeSidebar';
import SaveStatus from './SaveStatus';

/**
 * Responsive 3-section Resume Builder layout:
 * - Desktop: Left ResumeSidebar, Centre Form, Right sticky Live A4 Preview
 * - Tablet: Collapsible sidebar + stacked/split Form & Preview
 * - Mobile: Hamburger section drawer + Form / Preview tabs without horizontal overflow
 */
export default function ResumeBuilderLayout({
  resumeTitle,
  resumeStatus = 'Draft',
  activeSection,
  saveState,
  saveError,
  lastSavedAt,
  isPersonalInfoCompleted,
  summaryStatus,
  educationStatus,
  workExperienceStatus,
  skillsStatus,
  projectsStatus,
  certificationsStatus,
  aiSuggestionsStatus,
  templateStatus,
  previewStatus,
  atsStatus,
  pdfStatus,
  themeStatus,
  websiteAppearanceClasses = '',
  onSelectSection,
  onSelectFutureSection,
  onBackToDashboard,
  formSlot,
  previewSlot,
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileActiveTab, setMobileActiveTab] = useState('form');

  useEffect(() => {
    if (!mobileDrawerOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen]);

  return (
    <div className={`min-h-screen flex flex-col bg-[#FFF8E7] text-[#1A1A1A] ${websiteAppearanceClasses}`}>
      {/* Dark Maroon Builder Header */}
      <header className="sticky top-0 z-30 bg-[#8B0000] border-b-2 border-[#C9A86A] shadow-sm">
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen((prev) => !prev)}
              aria-label={mobileDrawerOpen ? 'Close resume sections' : 'Open resume sections'}
              aria-expanded={mobileDrawerOpen}
              className="md:hidden inline-flex items-center justify-center p-2 rounded-sm border border-[#C9A86A]/60 text-[#C9A86A] hover:text-[#FFF8E7] hover:bg-[#680000] cursor-pointer"
            >
              {mobileDrawerOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-sm border border-[#C9A86A] bg-[#680000] text-[#C9A86A] shrink-0">
              <FileText className="w-4 h-4" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] leading-none">
                Resume Builder &bull; {resumeStatus}
              </p>
              <p className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-bold text-[#FFF8E7] truncate">
                {resumeTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <SaveStatus
              saveState={saveState}
              saveError={saveError}
              lastSavedAt={lastSavedAt}
              savedLabel={
                activeSection === 'template'
                  ? 'Template Saved'
                  : activeSection === 'atsScore'
                    ? 'Analysis Saved'
                    : activeSection === 'theme'
                      ? 'Customization Saved'
                      : 'Draft Saved'
              }
            />

            <button
              type="button"
              onClick={onBackToDashboard}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#C9A86A] text-xs font-medium text-[#FFF8E7] hover:bg-[#680000] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
              <span>Dashboard</span>
            </button>
          </div>
        </div>

        {/* Mobile Form / Preview Tabs */}
        <div className="lg:hidden grid grid-cols-2 border-t border-[#C9A86A]/50 bg-[#680000]">
          <button
            type="button"
            onClick={() => setMobileActiveTab('form')}
            className={`py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              mobileActiveTab === 'form'
                ? 'bg-[#FFF8E7] text-[#1A1A1A]'
                : 'text-[#C9A86A] hover:text-[#FFF8E7]'
            }`}
          >
            <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {activeSection === 'preview'
                ? 'Review Checklist'
                : activeSection === 'atsScore'
                  ? 'ATS Analysis'
                  : activeSection === 'download'
                    ? 'Download PDF'
                    : activeSection === 'theme'
                      ? 'Customize Styles'
                      : 'Edit Details'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileActiveTab('preview')}
            className={`py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              mobileActiveTab === 'preview'
                ? 'bg-[#FFF8E7] text-[#1A1A1A]'
                : 'text-[#C9A86A] hover:text-[#FFF8E7]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Live Preview</span>
          </button>
        </div>
      </header>

      {/* Main Three-Section Workspace */}
      <div className="flex-1 flex relative">
        {/* Desktop & Tablet Sidebar */}
        <div className="hidden md:block shrink-0">
          <ResumeSidebar
            activeSection={activeSection}
            isPersonalInfoCompleted={isPersonalInfoCompleted}
            summaryStatus={summaryStatus}
            educationStatus={educationStatus}
            workExperienceStatus={workExperienceStatus}
            skillsStatus={skillsStatus}
            projectsStatus={projectsStatus}
            certificationsStatus={certificationsStatus}
            aiSuggestionsStatus={aiSuggestionsStatus}
            templateStatus={templateStatus}
            previewStatus={previewStatus}
            atsStatus={atsStatus}
            pdfStatus={pdfStatus}
            themeStatus={themeStatus}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
            onSelectSection={onSelectSection}
            onSelectFutureSection={onSelectFutureSection}
          />
        </div>

        {/* Mobile Drawer Sidebar */}
        {mobileDrawerOpen && (
          <div
            className="fixed inset-0 z-40 md:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Resume Sections Menu"
          >
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <div className="relative z-10 h-full">
              <ResumeSidebar
                activeSection={activeSection}
                isPersonalInfoCompleted={isPersonalInfoCompleted}
                summaryStatus={summaryStatus}
                educationStatus={educationStatus}
                workExperienceStatus={workExperienceStatus}
                skillsStatus={skillsStatus}
                projectsStatus={projectsStatus}
                certificationsStatus={certificationsStatus}
                aiSuggestionsStatus={aiSuggestionsStatus}
                templateStatus={templateStatus}
                previewStatus={previewStatus}
                atsStatus={atsStatus}
                pdfStatus={pdfStatus}
                themeStatus={themeStatus}
                collapsed={false}
                onToggleCollapse={() => {}}
                onSelectSection={onSelectSection}
                onSelectFutureSection={onSelectFutureSection}
                onCloseMobile={() => setMobileDrawerOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Centre Form + Right Preview Grid */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 ui-app-content">
          <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Centre Section — Form / Review Panel */}
            <div
              className={`${activeSection === 'preview' ? 'lg:col-span-5' : 'lg:col-span-7'} min-w-0 ${
                mobileActiveTab === 'form' ? 'block' : 'hidden lg:block'
              }`}
            >
              {formSlot}
            </div>

            {/* Right Section — Sticky Scrollable Live A4 Resume Preview */}
            <div
              className={`${
                activeSection === 'preview' ? 'lg:col-span-7' : 'lg:col-span-5'
              } lg:sticky lg:top-20 lg:max-h-[calc(var(--scaled-vh,100vh)-6rem)] lg:overflow-y-auto lg:pr-1 min-w-0 ${
                mobileActiveTab === 'preview' ? 'block' : 'hidden lg:block'
              }`}
            >
              {previewSlot}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
