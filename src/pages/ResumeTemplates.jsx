import { useState, useMemo, useEffect } from 'react';
import {
  Link,
  useNavigate,
  useLocation,
  useSearchParams,
} from 'react-router-dom';
import {
  FileText,
  ArrowLeft,
  LayoutDashboard,
  LogIn,
  Plus,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getUserResumes,
  createResumeDraft,
  saveResumeTemplateSelection,
} from '../services/resumeService';
import {
  RESUME_TEMPLATES,
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
  isValidTemplateId,
} from '../data/resumeTemplates';
import { SAMPLE_RESUME_DATA } from '../data/sampleResumeData';
import TemplateGallery from '../components/resume/TemplateGallery';
import TemplatePreviewDialog from '../components/resume/TemplatePreviewDialog';

/**
 * Dedicated Resume Templates Gallery Page (/templates).
 * Accessible both publicly (using fictional SAMPLE_RESUME_DATA) and to
 * authenticated demo users (supporting applying to an existing draft or creating
 * a new draft with the chosen template without altering saved content).
 */
export default function ResumeTemplates() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialResumeParam = searchParams.get('resumeId') || '';
  const rawIntendedTemplate =
    location.state?.intendedTemplateId || searchParams.get('template') || '';
  const intendedTemplateId = isValidTemplateId(rawIntendedTemplate)
    ? rawIntendedTemplate
    : '';

  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState(initialResumeParam);
  const [newDraftTitle, setNewDraftTitle] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setResumes([]);
      return;
    }

    const res = getUserResumes(user.id);
    const userResumes = res?.ok ? res.resumes : [];
    setResumes(userResumes);

    if (
      initialResumeParam &&
      userResumes.some((r) => r.id === initialResumeParam)
    ) {
      setSelectedResumeId(initialResumeParam);
    } else if (userResumes.length > 0 && !selectedResumeId) {
      setSelectedResumeId(userResumes[0].id);
    } else if (userResumes.length === 0) {
      setSelectedResumeId('__new__');
    }
  }, [isAuthenticated, user?.id, initialResumeParam]);

  useEffect(() => {
    if (intendedTemplateId) {
      const tpl = getTemplateById(intendedTemplateId);
      setPreviewTemplate(tpl);
      setFeedback({
        type: 'info',
        text: isAuthenticated
          ? `Ready to apply the ${tpl.name} template. Choose an existing resume or create a new draft below.`
          : `Inspecting ${tpl.name}. Sign in to apply this template to a resume draft.`,
      });
    }
  }, [intendedTemplateId, isAuthenticated]);

  const activeTargetResume = useMemo(() => {
    if (!isAuthenticated || !selectedResumeId || selectedResumeId === '__new__') {
      return null;
    }
    return resumes.find((r) => r.id === selectedResumeId) || null;
  }, [isAuthenticated, resumes, selectedResumeId]);

  const usingSampleData = !activeTargetResume;
  const previewResumeData = activeTargetResume || SAMPLE_RESUME_DATA;
  const currentSelectedTemplateId = activeTargetResume?.selectedTemplateId || null;

  const handleApplyTemplate = (template) => {
    setFeedback(null);

    if (!isAuthenticated || !user?.id) {
      navigate('/login', {
        state: {
          from: '/templates',
          intendedTemplateId: template.id,
        },
      });
      return;
    }

    if (activeTargetResume) {
      const saveResult = saveResumeTemplateSelection({
        resumeId: activeTargetResume.id,
        userId: user.id,
        selectedTemplateId: template.id,
        templateCompleted: true,
      });

      if (!saveResult.ok) {
        setFeedback({
          type: 'error',
          text: saveResult.error || 'Unable to apply template to selected resume.',
        });
        return;
      }

      setResumes((prev) =>
        prev.map((item) =>
          item.id === saveResult.resume.id ? saveResult.resume : item
        )
      );
      setPreviewTemplate(null);
      navigate(`/dashboard/resumes/${activeTargetResume.id}/edit?section=template`);
      return;
    }

    // Create new draft only when the authenticated user explicitly clicks Apply on a new draft
    const draftTitle =
      newDraftTitle.trim() || `${template.name} Resume`;
    const createResult = createResumeDraft({
      userId: user.id,
      title: draftTitle,
      selectedTemplateId: template.id,
    });

    if (!createResult.ok) {
      setFeedback({
        type: 'error',
        text: createResult.error || 'Unable to create resume draft.',
      });
      return;
    }

    setPreviewTemplate(null);
    navigate(`/dashboard/resumes/${createResult.resume.id}/edit?section=template`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8E7] text-[#1A1A1A]">
      {/* Dark Maroon Header */}
      <header className="sticky top-0 z-30 bg-[#8B0000] border-b-2 border-[#C9A86A] shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-3 group rounded-sm py-1"
          >
            <span className="flex items-center justify-center w-10 h-10 rounded-sm border border-[#C9A86A] bg-[#680000] text-[#C9A86A]">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <span className="font-[family-name:var(--font-heading)] text-lg sm:text-xl font-bold tracking-wide text-[#FFF8E7] block leading-tight">
                AI Resume Builder
              </span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#C9A86A] block">
                Template Gallery
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#C9A86A]/60 text-xs sm:text-sm font-medium text-[#C9A86A] hover:text-[#FFF8E7] hover:bg-[#680000] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Home</span>
            </Link>

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#C9A86A] hover:bg-[#b59252] text-[#1A1A1A] font-semibold text-xs sm:text-sm transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#C9A86A] hover:bg-[#b59252] text-[#1A1A1A] font-semibold text-xs sm:text-sm transition-colors"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Login / Get Started</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Page Heading */}
        <section className="bg-[#E8D5A8]/60 border border-[#C9A86A] rounded-sm p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] font-semibold text-[#6B5B45] mb-1.5">
                Pure Black &amp; White Resume Layouts ({RESUME_TEMPLATES.length} Templates)
              </p>
              <h1 className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl font-bold text-[#1A1A1A] mb-2">
                Explore Resume Templates
              </h1>
              <p className="text-sm sm:text-base text-[#6B5B45] max-w-2xl leading-relaxed">
                Inspect all {RESUME_TEMPLATES.length} clean, monochrome resume
                designs. Every template renders strictly in pure black text on
                a white page, while keeping your saved resume data intact when
                you switch layouts.
              </p>
            </div>

            {isAuthenticated && (
              <div className="w-full lg:w-80 bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 space-y-3 shrink-0">
                <label
                  htmlFor="target-resume-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6B5B45]"
                >
                  Apply Template To
                </label>
                <select
                  id="target-resume-select"
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFF8E7] border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
                >
                  {resumes.map((resume) => (
                    <option key={resume.id} value={resume.id}>
                      {resume.title} (Draft)
                    </option>
                  ))}
                  <option value="__new__">
                    + Create a New Resume Draft
                  </option>
                </select>

                {selectedResumeId === '__new__' && (
                  <div>
                    <label
                      htmlFor="new-template-draft-title"
                      className="block text-xs font-medium text-[#6B5B45] mb-1"
                    >
                      Optional New Draft Title
                    </label>
                    <div className="relative">
                      <Plus
                        className="w-3.5 h-3.5 text-[#6B5B45] absolute left-2.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        id="new-template-draft-title"
                        type="text"
                        value={newDraftTitle}
                        onChange={(e) => setNewDraftTitle(e.target.value)}
                        placeholder="e.g., Software Developer Resume"
                        maxLength={80}
                        className="w-full pl-8 pr-3 py-1.5 text-sm bg-[#FFF8E7] border border-[#C9A86A] rounded-sm text-[#1A1A1A] placeholder:text-[#6B5B45]/70"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-[#C9A86A]/70 flex items-start gap-2 text-xs text-[#6B5B45]">
            <Info className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {usingSampleData
                ? 'Thumbnails currently show a fictional sample resume ("Aarav Sharma") for layout comparison. No sample content is ever saved into user drafts.'
                : `Thumbnails and previews are rendering your saved details from "${activeTargetResume.title}". Empty sections stay hidden.`}
            </span>
          </div>
        </section>

        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`p-4 rounded-sm border flex items-start gap-2.5 text-sm ${
              feedback.type === 'error'
                ? 'bg-[#8B0000]/10 border-[#8B0000] text-[#8B0000]'
                : 'bg-[#E8D5A8]/65 border-[#C9A86A] text-[#1A1A1A]'
            }`}
          >
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#8B0000]" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Template Gallery */}
        <TemplateGallery
          previewResume={previewResumeData}
          selectedTemplateId={
            currentSelectedTemplateId ||
            intendedTemplateId ||
            DEFAULT_TEMPLATE_ID
          }
          hasExplicitSelection={Boolean(currentSelectedTemplateId)}
          onPreviewTemplate={(tpl) => setPreviewTemplate(tpl)}
          onApplyTemplate={handleApplyTemplate}
          applyLabel={
            !isAuthenticated
              ? 'Use Template'
              : activeTargetResume
                ? 'Apply Template'
                : 'Create Draft with Template'
          }
        />
      </main>

      {/* Dark Maroon Footer */}
      <footer className="bg-[#8B0000] border-t-2 border-[#C9A86A] text-[#FFF8E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-[#FFF8E7]/90">
            AI Resume Builder &bull; Pure black &amp; white templates ready for
            custom content.
          </p>
          <p className="text-[#C9A86A]">
            &copy; {new Date().getFullYear()} AI Resume Builder
          </p>
        </div>
      </footer>

      {/* Template Preview Dialog */}
      <TemplatePreviewDialog
        open={Boolean(previewTemplate)}
        template={previewTemplate}
        resume={previewResumeData}
        isSampleData={usingSampleData}
        onApply={handleApplyTemplate}
        onClose={() => setPreviewTemplate(null)}
        applyLabel={
          !isAuthenticated
            ? 'Login to Use Template'
            : activeTargetResume
              ? 'Apply Template to Draft'
              : 'Create Draft with Template'
        }
      />
    </div>
  );
}
