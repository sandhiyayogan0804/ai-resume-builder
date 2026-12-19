import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FileText,
  ArrowLeft,
  Edit3,
  Gauge,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getResumeForUser,
  recordResumePdfExport,
  saveResumePdfSectionState,
  markResumeCompletedStatus,
} from '../services/resumeService';
import { isValidTemplateId, DEFAULT_TEMPLATE_ID } from '../data/resumeTemplates';
import {
  getResumeReviewSummary,
  getPdfDownloadSectionStatus,
} from '../utils/validation';
import { isATSAnalysisOutdated } from '../services/atsAnalysisService';
import { computeResumeContentFingerprint } from '../utils/resumeFingerprint';
import { useResumePagination } from '../hooks/useResumePagination';
import PDFDownload from '../components/resume/PDFDownload';
import LivePreview from '../components/resume/LivePreview';

/**
 * Dedicated Protected PDF Download Page (/dashboard/resumes/:resumeId/download)
 * Integrates Dashboard -> Download PDF with current resume validation,
 * @react-pdf/renderer export, print fallback, Finish Resume, and Live Preview.
 */
export default function PDFDownloadPage() {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loadState, setLoadState] = useState({
    status: 'loading',
    resume: null,
    error: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [mobileTab, setMobileTab] = useState('download');

  useEffect(() => {
    const result = getResumeForUser(resumeId, user?.id);
    if (result.status !== 'ok') {
      setLoadState({
        status: result.status,
        resume: null,
        error: result.error || 'Unable to load resume for PDF export.',
      });
      return;
    }

    setLoadState({ status: 'ok', resume: result.resume, error: '' });
    setFeedback(null);
  }, [resumeId, user?.id]);

  const resume = loadState.resume;

  const effectiveTplId =
    resume?.selectedTemplateId && isValidTemplateId(resume.selectedTemplateId)
      ? resume.selectedTemplateId
      : DEFAULT_TEMPLATE_ID;

  const paginationMeta = useResumePagination({
    resume: resume || {},
    templateId: effectiveTplId,
  });

  const currentFingerprint = useMemo(
    () =>
      resume ? computeResumeContentFingerprint(resume, effectiveTplId) : '',
    [resume, effectiveTplId]
  );

  const isExportOutdated = Boolean(
    resume?.lastExportedResumeFingerprint &&
      resume.lastExportedResumeFingerprint !== currentFingerprint
  );

  const isAtsOutdated = useMemo(() => {
    if (!resume?.atsAnalysis) return false;
    return isATSAnalysisOutdated(resume.atsAnalysis, {
      resumeData: resume,
      selectedTemplateId: resume.selectedTemplateId,
    });
  }, [resume]);

  const pdfSectionStatus = resume
    ? getPdfDownloadSectionStatus({
        isSkipped: Boolean(resume.skippedSections?.pdfDownload),
        isMarkedCompleted: Boolean(resume.completedSections?.pdfDownload),
        hasGeneratedPdf: Boolean(resume.lastPdfGeneratedAt),
        isExportOutdated,
      })
    : 'Not Started';

  const handleRecordExportMetadata = (meta) => {
    if (!resume) return;
    const res = recordResumePdfExport({
      resumeId: resume.id,
      userId: user.id,
      exportMeta: meta,
    });
    if (res.ok) {
      setLoadState((prev) => ({ ...prev, resume: res.resume }));
    }
  };

  const handleConfirmPdfCompleted = () => {
    if (!resume) return;
    setIsSaving(true);
    setFeedback(null);
    const res = saveResumePdfSectionState({
      resumeId: resume.id,
      userId: user.id,
      pdfCompleted: true,
      pdfSkipped: false,
    });
    setIsSaving(false);
    if (res.ok) {
      setLoadState((prev) => ({ ...prev, resume: res.resume }));
      setFeedback({
        type: 'success',
        text: 'PDF export step confirmed and saved as Completed.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || 'Unable to save PDF export completion.',
      });
    }
  };

  const handleFinishResume = () => {
    if (!resume) return;
    setFeedback(null);
    const isTplValid =
      !resume.selectedTemplateId || isValidTemplateId(resume.selectedTemplateId);
    const review = getResumeReviewSummary(resume, {
      selectedTemplateId: resume.selectedTemplateId,
      isTemplateValid: isTplValid,
      hasUnsavedChanges: false,
    });

    if (review.hasBlockingErrors || !isTplValid) {
      setFeedback({
        type: 'error',
        text:
          review.warnings[0]?.message ||
          'Resolve required Personal Information or template issues before finalizing.',
      });
      return;
    }

    setIsSaving(true);
    const res = markResumeCompletedStatus({
      resumeId: resume.id,
      userId: user.id,
      completed: true,
    });
    setIsSaving(false);

    if (!res.ok) {
      setFeedback({
        type: 'error',
        text: res.error || 'Unable to mark resume as Completed.',
      });
      return;
    }

    setLoadState((prev) => ({ ...prev, resume: res.resume }));
    setFeedback({
      type: 'success',
      text: 'Resume validated, saved, and marked Completed.',
    });
  };

  const handleToggleSkipPdf = (skipVal) => {
    if (!resume) return;
    setIsSaving(true);
    const res = saveResumePdfSectionState({
      resumeId: resume.id,
      userId: user.id,
      pdfCompleted: false,
      pdfSkipped: skipVal,
    });
    setIsSaving(false);
    if (res.ok) {
      setLoadState((prev) => ({ ...prev, resume: res.resume }));
      setFeedback({
        type: 'success',
        text: 'PDF export marked as skipped for now. Opening Theme Customization...',
      });
      navigate(`/dashboard/resumes/${resume.id}/customize`);
    }
  };

  const handleSaveDraft = () => {
    if (!resume) return;
    setIsSaving(true);
    const res = saveResumePdfSectionState({
      resumeId: resume.id,
      userId: user.id,
      pdfCompleted: Boolean(resume.completedSections?.pdfDownload),
      pdfSkipped: Boolean(resume.skippedSections?.pdfDownload),
    });
    setIsSaving(false);
    if (res.ok) {
      setLoadState((prev) => ({ ...prev, resume: res.resume }));
      setFeedback({
        type: 'success',
        text: 'Draft saved successfully.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || 'Unable to save draft.',
      });
    }
  };

  if (loadState.status !== 'ok') {
    if (loadState.status === 'loading') {
      return (
        <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center p-6">
          <p className="text-sm font-medium text-[#6B5B45]">
            Loading PDF download workspace...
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

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8E7] text-[#1A1A1A]">
      <header className="sticky top-0 z-30 bg-[#8B0000] border-b-2 border-[#C9A86A] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:flex items-center justify-center w-8 h-8 rounded-sm border border-[#C9A86A] bg-[#680000] text-[#C9A86A] shrink-0">
              <FileText className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] leading-none">
                PDF Export &amp; Finalization
              </p>
              <p className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-bold text-[#FFF8E7] truncate">
                {resume.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to={`/dashboard/resumes/${resume.id}/ats`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#C9A86A]/70 text-xs font-medium text-[#C9A86A] hover:text-[#FFF8E7] hover:bg-[#680000] transition-colors"
            >
              <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ATS Score</span>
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

        <div className="lg:hidden grid grid-cols-2 border-t border-[#C9A86A]/50 bg-[#680000]">
          <button
            type="button"
            onClick={() => setMobileTab('download')}
            className={`py-2.5 text-xs font-semibold cursor-pointer ${
              mobileTab === 'download'
                ? 'bg-[#FFF8E7] text-[#1A1A1A]'
                : 'text-[#C9A86A]'
            }`}
          >
            Download Settings
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`py-2.5 text-xs font-semibold cursor-pointer ${
              mobileTab === 'preview'
                ? 'bg-[#FFF8E7] text-[#1A1A1A]'
                : 'text-[#C9A86A]'
            }`}
          >
            Final Preview
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`lg:col-span-6 space-y-4 min-w-0 ${
              mobileTab === 'download' ? 'block' : 'hidden lg:block'
            }`}
          >
            {feedback && (
              <div
                role={feedback.type === 'error' ? 'alert' : 'status'}
                className={`p-4 rounded-sm border flex items-start justify-between gap-3 text-sm ${
                  feedback.type === 'error'
                    ? 'bg-[#8B0000]/10 border-[#8B0000] text-[#8B0000]'
                    : 'bg-[#E8D5A8]/65 border-[#C9A86A] text-[#1A1A1A]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {feedback.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5 text-[#8B0000]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{feedback.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  aria-label="Dismiss message"
                  className="opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <PDFDownload
              userId={user?.id}
              resumeId={resume.id}
              resumeTitle={resume.title}
              resumeOverallStatus={resume.status}
              resumeData={resume}
              selectedTemplateId={resume.selectedTemplateId}
              lastExportedResumeFingerprint={resume.lastExportedResumeFingerprint}
              pdfSectionStatus={pdfSectionStatus}
              atsAnalysis={resume.atsAnalysis}
              isAtsOutdated={isAtsOutdated}
              hasUnsavedChanges={false}
              previewPageCount={paginationMeta.totalPages}
              previewMode={paginationMeta.previewMode}
              onRecordExportMetadata={handleRecordExportMetadata}
              onConfirmPdfCompleted={handleConfirmPdfCompleted}
              onFinishResume={handleFinishResume}
              onToggleSkipPdf={handleToggleSkipPdf}
              onPrevious={() => navigate(`/dashboard/resumes/${resume.id}/ats`)}
              onEditResume={(secId) =>
                navigate(`/dashboard/resumes/${resume.id}/edit?section=${secId}`)
              }
              onChangeTemplate={() =>
                navigate(`/dashboard/resumes/${resume.id}/edit?section=template`)
              }
              onReviewAts={() => navigate(`/dashboard/resumes/${resume.id}/ats`)}
              onSaveDraft={handleSaveDraft}
              onContinueNextModule={() => {
                handleSaveDraft();
                navigate(`/dashboard/resumes/${resume.id}/customize`);
              }}
              onBackToDashboard={() => navigate('/dashboard')}
              isSaving={isSaving}
            />
          </div>

          <div
            className={`lg:col-span-6 lg:sticky lg:top-20 lg:max-h-[calc(var(--scaled-vh,100vh)-6rem)] lg:overflow-y-auto min-w-0 ${
              mobileTab === 'preview' ? 'block' : 'hidden lg:block'
            }`}
          >
            <LivePreview
              resumeData={resume}
              selectedTemplateId={resume.selectedTemplateId}
              onEditPersonal={() =>
                navigate(`/dashboard/resumes/${resume.id}/edit?section=personal`)
              }
            />
          </div>
        </div>
      </main>
    </div>
  );
}
