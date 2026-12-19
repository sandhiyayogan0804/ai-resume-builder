import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FileText,
  ArrowLeft,
  Edit3,
  Eye,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getResumeForUser,
  saveResumeATSAnalysis,
  saveResumeSkills,
  createSkillEntry,
} from '../services/resumeService';
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
  isValidTemplateId,
} from '../data/resumeTemplates';
import {
  validateSkillName,
  findDuplicateSkillAcrossCategories,
  getSkillsSectionStatus,
  getATSSectionStatus,
} from '../utils/validation';
import {
  runLocalATSAnalysis,
  isATSAnalysisOutdated,
} from '../services/atsAnalysisService';
import ATSAnalysis from '../components/resume/ATSAnalysis';
import LivePreview from '../components/resume/LivePreview';

/**
 * Dedicated Protected ATS Score Analysis Page (/dashboard/resumes/:resumeId/ats)
 * Integrates Dashboard -> ATS Checker launch with real saved resume data,
 * local deterministic scoring, confirmation-gated skill addition, and Live Preview.
 */
export default function ATSAnalysisPage() {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loadState, setLoadState] = useState({
    status: 'loading',
    resume: null,
    error: '',
  });

  const [targetJobRole, setTargetJobRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [atsAnalysis, setAtsAnalysis] = useState(null);
  const [atsSkipped, setAtsSkipped] = useState(false);
  const [atsMarkedCompleted, setAtsMarkedCompleted] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [mobileTab, setMobileTab] = useState('analysis');

  useEffect(() => {
    const result = getResumeForUser(resumeId, user?.id);
    if (result.status !== 'ok') {
      setLoadState({
        status: result.status,
        resume: null,
        error: result.error || 'Unable to load resume for ATS analysis.',
      });
      return;
    }

    const loaded = result.resume;
    setLoadState({ status: 'ok', resume: loaded, error: '' });
    setAtsAnalysis(loaded.atsAnalysis || null);
    setAtsSkipped(Boolean(loaded.skippedSections?.atsAnalysis));
    setAtsMarkedCompleted(Boolean(loaded.completedSections?.atsAnalysis));
    setTargetJobRole(
      loaded.atsAnalysis?.targetJobRole ||
        loaded.suggestionPreferences?.targetJobRole ||
        loaded.personalInformation?.professionalTitle ||
        ''
    );
    setJobDescription('');
    setFeedback(null);
  }, [resumeId, user?.id]);

  const resume = loadState.resume;

  const isATSOutdated = useMemo(() => {
    if (!resume) return false;
    return isATSAnalysisOutdated(atsAnalysis, {
      resumeData: resume,
      selectedTemplateId: resume.selectedTemplateId,
      jobDescription,
      targetJobRole,
    });
  }, [resume, atsAnalysis, jobDescription, targetJobRole]);

  const atsStatus = getATSSectionStatus({
    isSkipped: atsSkipped,
    isMarkedCompleted: atsMarkedCompleted,
    hasAnalysis: Boolean(atsAnalysis),
    isOutdated: isATSOutdated,
    isAnalyzing,
  });

  const handleAnalyze = () => {
    if (!resume || isAnalyzing) return;
    setFeedback(null);
    setIsAnalyzing(true);

    try {
      const effectiveTplId =
        resume.selectedTemplateId && isValidTemplateId(resume.selectedTemplateId)
          ? resume.selectedTemplateId
          : DEFAULT_TEMPLATE_ID;
      const tplMeta = getTemplateById(effectiveTplId);

      const nextAnalysis = runLocalATSAnalysis({
        resumeData: resume,
        templateMeta: tplMeta,
        targetJobRole,
        jobDescription,
      });

      setAtsAnalysis(nextAnalysis);
      setAtsSkipped(false);
      setAtsMarkedCompleted(false);

      const saveRes = saveResumeATSAnalysis({
        resumeId: resume.id,
        userId: user.id,
        atsAnalysis: nextAnalysis,
        atsCompleted: false,
        atsSkipped: false,
      });

      if (saveRes.ok) {
        setLoadState((prev) => ({ ...prev, resume: saveRes.resume }));
      } else {
        setFeedback({
          type: 'error',
          text:
            saveRes.error ||
            'Analysis completed in memory, but unable to save to Local Storage.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Unable to analyze resume. Please verify your entries and try again.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleConfirmAddSkill = async (skillName) => {
    if (!resume) return { ok: false, error: 'Resume not loaded.' };
    const clean = typeof skillName === 'string' ? skillName.trim() : '';
    const err = validateSkillName(clean);
    if (err) return { ok: false, error: err };

    const dup = findDuplicateSkillAcrossCategories(resume.skills, clean);
    if (dup) {
      return {
        ok: false,
        error: `"${clean}" is already listed under ${dup.categoryLabel}.`,
      };
    }

    const newSkill = createSkillEntry({
      name: clean,
      proficiency: 'Not Specified',
    });
    const nextSkills = {
      ...(resume.skills || {}),
      technicalSkills: [...(resume.skills?.technicalSkills || []), newSkill],
    };

    const saveRes = saveResumeSkills({
      resumeId: resume.id,
      userId: user.id,
      skills: nextSkills,
      skillsCompleted:
        getSkillsSectionStatus({ skills: nextSkills, isSkipped: false }) ===
        'Completed',
      skillsSkipped: false,
    });

    if (!saveRes.ok) {
      return { ok: false, error: saveRes.error || 'Unable to save skill.' };
    }

    setLoadState((prev) => ({ ...prev, resume: saveRes.resume }));
    return { ok: true };
  };

  const handleToggleSkip = (skipVal) => {
    if (!resume) return;
    setFeedback(null);
    setAtsSkipped(skipVal);
    if (skipVal) setAtsMarkedCompleted(false);

    const saveRes = saveResumeATSAnalysis({
      resumeId: resume.id,
      userId: user.id,
      atsAnalysis,
      atsCompleted: false,
      atsSkipped: skipVal,
    });
    if (saveRes.ok) {
      setLoadState((prev) => ({ ...prev, resume: saveRes.resume }));
    }
  };

  const handleSaveDraft = () => {
    if (!resume) return;
    setIsSaving(true);
    setFeedback(null);
    const saveRes = saveResumeATSAnalysis({
      resumeId: resume.id,
      userId: user.id,
      atsAnalysis,
      atsCompleted: atsMarkedCompleted,
      atsSkipped,
    });
    setIsSaving(false);

    if (!saveRes.ok) {
      setFeedback({
        type: 'error',
        text: saveRes.error || 'Unable to save ATS analysis draft.',
      });
      return;
    }
    setLoadState((prev) => ({ ...prev, resume: saveRes.resume }));
    setFeedback({
      type: 'success',
      text: 'ATS analysis draft saved successfully.',
    });
  };

  const handleSaveAndContinue = () => {
    if (!resume) return;
    setIsSaving(true);
    setFeedback(null);
    const completed = !atsSkipped && Boolean(atsAnalysis) && !isATSOutdated;

    const saveRes = saveResumeATSAnalysis({
      resumeId: resume.id,
      userId: user.id,
      atsAnalysis,
      atsCompleted: completed,
      atsSkipped,
    });
    setIsSaving(false);

    if (!saveRes.ok) {
      setFeedback({
        type: 'error',
        text: saveRes.error || 'Unable to save ATS analysis state.',
      });
      return;
    }

    setLoadState((prev) => ({ ...prev, resume: saveRes.resume }));
    setAtsMarkedCompleted(completed);
    setFeedback({
      type: 'success',
      text: atsSkipped
        ? 'ATS Analysis marked as skipped and saved.'
        : 'ATS analysis results saved.',
    });
  };

  if (loadState.status !== 'ok') {
    if (loadState.status === 'loading') {
      return (
        <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center p-6">
          <p className="text-sm font-medium text-[#6B5B45]">
            Loading ATS resume analysis...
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
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#8B0000] border-b-2 border-[#C9A86A] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:flex items-center justify-center w-8 h-8 rounded-sm border border-[#C9A86A] bg-[#680000] text-[#C9A86A] shrink-0">
              <FileText className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A86A] leading-none">
                ATS Readiness Checker
              </p>
              <p className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-bold text-[#FFF8E7] truncate">
                {resume.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to={`/dashboard/resumes/${resume.id}/preview`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#C9A86A]/70 text-xs font-medium text-[#C9A86A] hover:text-[#FFF8E7] hover:bg-[#680000] transition-colors"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Live Preview</span>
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

        {/* Mobile Tabs */}
        <div className="lg:hidden grid grid-cols-2 border-t border-[#C9A86A]/50 bg-[#680000]">
          <button
            type="button"
            onClick={() => setMobileTab('analysis')}
            className={`py-2.5 text-xs font-semibold cursor-pointer ${
              mobileTab === 'analysis'
                ? 'bg-[#FFF8E7] text-[#1A1A1A]'
                : 'text-[#C9A86A]'
            }`}
          >
            ATS Analysis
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
            Live Preview
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`lg:col-span-7 space-y-4 min-w-0 ${
              mobileTab === 'analysis' ? 'block' : 'hidden lg:block'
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
                  aria-label="Dismiss notification"
                  className="opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <ATSAnalysis
              analysis={atsAnalysis}
              isOutdated={isATSOutdated}
              isAnalyzing={isAnalyzing}
              isSkipped={atsSkipped}
              atsStatus={atsStatus}
              targetJobRole={targetJobRole}
              jobDescription={jobDescription}
              onChangeTargetRole={setTargetJobRole}
              onChangeJobDescription={setJobDescription}
              onAnalyze={handleAnalyze}
              onEditSection={(secId) =>
                navigate(`/dashboard/resumes/${resume.id}/edit?section=${secId}`)
              }
              onOpenAiSuggestions={() =>
                navigate(
                  `/dashboard/resumes/${resume.id}/edit?section=aiSuggestions`
                )
              }
              onConfirmAddSkill={handleConfirmAddSkill}
              onToggleSkip={handleToggleSkip}
              onPrevious={() =>
                navigate(`/dashboard/resumes/${resume.id}/preview`)
              }
              onSaveDraft={handleSaveDraft}
              onSaveAndContinue={handleSaveAndContinue}
              onBackToDashboard={() => navigate('/dashboard')}
              isSaving={isSaving}
              jdNoticeForSavedRun={
                atsAnalysis?.hasJobDescription && !jobDescription.trim()
                  ? 'Previous saved score used a pasted job description (not stored permanently). Paste it again before clicking Reanalyze Resume for job-specific matching.'
                  : ''
              }
            />
          </div>

          <div
            className={`lg:col-span-5 lg:sticky lg:top-20 lg:max-h-[calc(var(--scaled-vh,100vh)-6rem)] lg:overflow-y-auto min-w-0 ${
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
