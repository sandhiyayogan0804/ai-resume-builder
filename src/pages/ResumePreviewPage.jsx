import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FileText,
  ArrowLeft,
  Edit3,
  LayoutTemplate,
  AlertCircle,
  CheckCircle2,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getResumeForUser,
  saveResumePreviewReview,
} from '../services/resumeService';
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
  isValidTemplateId,
} from '../data/resumeTemplates';
import {
  getPreviewSectionStatus,
  getResumeReviewSummary,
} from '../utils/validation';
import LivePreview from '../components/resume/LivePreview';

/**
 * Dedicated Protected Resume Preview Page (/dashboard/resumes/:resumeId/preview)
 * Enables reviewing a saved resume in full-width Advanced Live Preview mode
 * directly from the Dashboard while preserving all existing resume data.
 */
export default function ResumePreviewPage() {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loadState, setLoadState] = useState({
    status: 'loading',
    resume: null,
    error: '',
  });
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const result = getResumeForUser(resumeId, user?.id);
    if (result.status !== 'ok') {
      setLoadState({
        status: result.status,
        resume: null,
        error: result.error || 'Unable to load resume preview.',
      });
      return;
    }

    const loaded = result.resume;
    if (!loaded.previewVisited) {
      const visitRes = saveResumePreviewReview({
        resumeId: loaded.id,
        userId: user.id,
        previewCompleted: Boolean(loaded.completedSections?.preview),
        previewVisited: true,
      });
      if (visitRes.ok) {
        setLoadState({ status: 'ok', resume: visitRes.resume, error: '' });
        return;
      }
    }

    setLoadState({ status: 'ok', resume: loaded, error: '' });
  }, [resumeId, user?.id]);

  const resume = loadState.resume;

  const isTemplateValid =
    !resume?.selectedTemplateId || isValidTemplateId(resume.selectedTemplateId);

  const reviewValidation = useMemo(
    () =>
      resume
        ? getResumeReviewSummary(resume, {
            selectedTemplateId: resume.selectedTemplateId,
            isTemplateValid,
            hasUnsavedChanges: false,
          })
        : { warnings: [], hasBlockingErrors: false, isPersonalValid: false },
    [resume, isTemplateValid]
  );

  const previewStatus = resume
    ? getPreviewSectionStatus({
        isMarkedCompleted: Boolean(resume.completedSections?.preview),
        hasVisitedPreview: true,
        hasBlockingErrors: reviewValidation.hasBlockingErrors,
        hasUnsavedChanges: false,
      })
    : 'Not Started';

  const handleMarkReviewComplete = () => {
    if (!resume) return;
    setFeedback(null);

    if (reviewValidation.hasBlockingErrors) {
      setFeedback({
        type: 'error',
        text:
          reviewValidation.warnings[0]?.message ||
          'Resolve required personal information or entry notices in the Resume Builder first.',
      });
      return;
    }

    const saveRes = saveResumePreviewReview({
      resumeId: resume.id,
      userId: user.id,
      previewCompleted: true,
      previewVisited: true,
    });

    if (!saveRes.ok) {
      setFeedback({
        type: 'error',
        text: saveRes.error || 'Unable to save review completion.',
      });
      return;
    }

    setLoadState((prev) => ({ ...prev, resume: saveRes.resume }));
    setFeedback({
      type: 'success',
      text: 'Resume review saved and completed. ATS Score analysis will be available in Module 12.',
    });
  };

  if (loadState.status !== 'ok') {
    if (loadState.status === 'loading') {
      return (
        <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center p-6">
          <p className="text-sm font-medium text-[#6B5B45]">
            Loading resume preview...
          </p>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm shadow-lg overflow-hidden">
          <div className="bg-[#8B0000] px-6 py-4 border-b border-[#C9A86A] flex items-center gap-2.5 text-[#FFF8E7]">
            <AlertCircle className="w-5 h-5 text-[#C9A86A]" aria-hidden="true" />
            <h1 className="font-[family-name:var(--font-heading)] text-lg font-bold">
              {loadState.status === 'forbidden'
                ? 'Access Restricted in Demo Workspace'
                : 'Resume Not Found'}
            </h1>
          </div>

          <div className="p-6">
            <p className="text-sm text-[#1A1A1A] leading-relaxed mb-4">
              {loadState.error}
            </p>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm px-5 py-2.5 rounded-sm border border-[#C9A86A]/70 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
              <span>Back to Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const templateMeta = getTemplateById(
    resume.selectedTemplateId && isTemplateValid
      ? resume.selectedTemplateId
      : DEFAULT_TEMPLATE_ID
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8E7] text-[#1A1A1A]">
      {/* Top Maroon Header */}
      <header className="sticky top-0 z-30 bg-[#8B0000] border-b-2 border-[#C9A86A] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:flex items-center justify-center w-8 h-8 rounded-sm border border-[#C9A86A] bg-[#680000] text-[#C9A86A] shrink-0">
              <FileText className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] leading-none">
                Live Preview &bull; {templateMeta.name}
              </p>
              <h1 className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-bold text-[#FFF8E7] truncate">
                {resume.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to={`/dashboard/resumes/${resume.id}/edit?section=template`}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#C9A86A]/70 text-xs font-medium text-[#C9A86A] hover:text-[#FFF8E7] hover:bg-[#680000] transition-colors"
            >
              <LayoutTemplate className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Change Template</span>
            </Link>

            <Link
              to={`/dashboard/resumes/${resume.id}/edit`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#C9A86A] hover:bg-[#b59252] text-xs font-semibold text-[#1A1A1A] transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit Resume</span>
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#C9A86A] text-xs font-medium text-[#FFF8E7] hover:bg-[#680000] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`p-4 rounded-sm border flex items-center gap-2.5 text-sm ${
              feedback.type === 'error'
                ? 'bg-[#8B0000]/10 border-[#8B0000] text-[#8B0000]'
                : 'bg-[#E8D5A8]/65 border-[#C9A86A] text-[#1A1A1A]'
            }`}
          >
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#8B0000]" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Review Summary Strip */}
        <section className="bg-[#E8D5A8]/60 border border-[#C9A86A] rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5B45]">
              Review Status:{' '}
              <span className="text-[#8B0000]">{previewStatus}</span>
              {' '}&bull; Document Status: <span className="text-[#1A1A1A]">{resume.status || 'Draft'}</span>
            </p>
            {reviewValidation.warnings.length > 0 ? (
              <p className="text-xs text-[#8B0000] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{reviewValidation.warnings[0].message}</span>
              </p>
            ) : (
              <p className="text-xs text-[#6B5B45]">
                All required fields pass validation. Inspect pages, zoom, and switch to Resume Builder anytime.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to={`/dashboard/resumes/${resume.id}/edit?section=preview`}
              className="px-3.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] transition-colors"
            >
              Open Full Review Checklist
            </Link>
            {previewStatus !== 'Completed' && !reviewValidation.hasBlockingErrors && (
              <button
                type="button"
                onClick={handleMarkReviewComplete}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] text-xs font-semibold border border-[#C9A86A]/70 transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
                <span>Mark Review Complete</span>
              </button>
            )}
          </div>
        </section>

        {/* Full Advanced Live Preview */}
        <LivePreview
          resumeData={resume}
          selectedTemplateId={resume.selectedTemplateId}
          onEditPersonal={() =>
            navigate(`/dashboard/resumes/${resume.id}/edit?section=personal`)
          }
        />
      </main>
    </div>
  );
}
