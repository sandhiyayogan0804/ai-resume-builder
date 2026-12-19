import {
  Info,
  Save,
  ArrowLeft,
  ArrowRight,
  SkipForward,
  CheckCircle2,
  Clock,
  Slash,
  Edit3,
} from 'lucide-react';
import { ATS_ESTIMATE_DISCLAIMER } from '../../data/atsScoringRules';
import JobDescriptionInput from './JobDescriptionInput';
import ATSScoreCard from './ATSScoreCard';
import ATSScoreBreakdown from './ATSScoreBreakdown';
import KeywordMatchResults from './KeywordMatchResults';
import ResumeStrengths from './ResumeStrengths';
import ImprovementSuggestions from './ImprovementSuggestions';
import ScoringMethodology from './ScoringMethodology';

function StatusBadge({ status }) {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#8B0000]">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (status === 'Skipped') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-sm bg-[#E8D5A8]/60 border border-[#C9A86A] text-[#6B5B45]">
        <Slash className="w-3.5 h-3.5" aria-hidden="true" />
        Skipped
      </span>
    );
  }
  if (status === 'In Progress') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#1A1A1A]">
        <Clock className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#6B5B45]">
      Not Started
    </span>
  );
}

/**
 * Module 12 – ATS Score Analysis Centre Panel.
 * Evaluates current in-memory & saved resume data deterministically with optional
 * Job Description keyword matching and zero automated resume mutations.
 */
export default function ATSAnalysis({
  analysis,
  isOutdated,
  isAnalyzing,
  isSkipped,
  atsStatus,
  targetJobRole,
  jobDescription,
  onChangeTargetRole,
  onChangeJobDescription,
  onAnalyze,
  onEditSection,
  onOpenAiSuggestions,
  onConfirmAddSkill,
  onToggleSkip,
  onPrevious,
  onSaveDraft,
  onSaveAndContinue,
  onBackToDashboard,
  isSaving,
  jdNoticeForSavedRun,
}) {
  const hasAnalysis = Boolean(analysis && analysis.analysisStatus);
  const isInsufficient = analysis?.analysisStatus === 'insufficient_information';

  return (
    <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-[#C9A86A]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45]">
            Step 9 of Resume Builder &bull; Local Rule-Based Evaluation
          </p>
          <StatusBadge status={atsStatus} />
        </div>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-1.5">
          ATS Resume Analysis
        </h1>
        <p className="text-sm text-[#6B5B45]">
          Evaluate your resume using transparent, rule-based readiness checks.
        </p>
      </div>

      {/* Mandatory Estimated Score Disclaimer */}
      <div className="p-3.5 rounded-sm bg-[#E8D5A8]/65 border border-[#C9A86A] text-xs text-[#1A1A1A] flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
        <span>{ATS_ESTIMATE_DISCLAIMER}</span>
      </div>

      {/* Job Description Input */}
      <JobDescriptionInput
        targetJobRole={targetJobRole}
        jobDescription={jobDescription}
        onChangeTargetRole={onChangeTargetRole}
        onChangeJobDescription={onChangeJobDescription}
        onAnalyze={onAnalyze}
        isAnalyzing={isAnalyzing}
        hasAnalysis={hasAnalysis}
        isOutdated={isOutdated}
      />

      {/* Skip / Skipped Banner */}
      {isSkipped && (
        <div className="p-4 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/55 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[#1A1A1A]">
            ATS Analysis is currently marked as skipped. You may run an analysis or continue to upcoming modules without a score.
          </span>
          <button
            type="button"
            onClick={() => onToggleSkip(false)}
            className="px-3 py-1.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] font-semibold text-[#8B0000] cursor-pointer"
          >
            Resume Analysis Mode
          </button>
        </div>
      )}

      {/* Results Area */}
      {!hasAnalysis ? (
        <div className="p-6 rounded-sm border border-dashed border-[#C9A86A] bg-[#E8D5A8]/30 text-center space-y-2">
          <p className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]">
            Ready to Analyze
          </p>
          <p className="text-xs text-[#6B5B45] max-w-lg mx-auto">
            Click <strong>Analyze Resume</strong> above to calculate your General Resume Readiness score or paste a job description to include keyword comparison.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <ATSScoreCard
            analysis={analysis}
            isOutdated={isOutdated}
            isAnalyzing={isAnalyzing}
            onReanalyze={onAnalyze}
            jdNoticeForSavedRun={jdNoticeForSavedRun}
          />

          {isInsufficient ? (
            <div className="p-4 rounded-sm border border-[#8B0000]/50 bg-[#8B0000]/5 space-y-3 text-xs">
              <p className="font-semibold text-[#8B0000]">
                Add Personal Information and at least one resume section before scoring.
              </p>
              <button
                type="button"
                onClick={() => onEditSection('personal')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#8B0000] text-[#FFF8E7] font-semibold cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
                <span>Edit Resume Content</span>
              </button>
            </div>
          ) : (
            <>
              <ATSScoreBreakdown
                categoryScores={analysis.categoryScores}
                earnedPoints={analysis.earnedPoints}
                applicableMaximumPoints={analysis.applicableMaximumPoints}
              />

              <KeywordMatchResults
                analysis={analysis}
                onConfirmAddSkill={onConfirmAddSkill}
                onEditSkills={() => onEditSection('skills')}
                onOpenAiSuggestions={onOpenAiSuggestions}
              />

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <ResumeStrengths passedChecks={analysis.passedChecks} />
                <ImprovementSuggestions
                  recommendations={analysis.recommendations}
                  onEditSection={onEditSection}
                  onOpenAiSuggestions={onOpenAiSuggestions}
                />
              </div>
            </>
          )}
        </div>
      )}

      {/* Scoring Methodology */}
      <ScoringMethodology />

      {/* Footer Actions */}
      <div className="pt-6 border-t-2 border-[#C9A86A] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onPrevious}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-sm font-medium text-[#1A1A1A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 hover:bg-[#E8D5A8] text-sm font-medium text-[#1A1A1A] transition-colors cursor-pointer"
          >
            <span>Back to Dashboard</span>
          </button>

          {!isSkipped && (
            <button
              type="button"
              onClick={() => onToggleSkip(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs sm:text-sm font-medium text-[#6B5B45] transition-colors cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Skip Analysis</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={onSaveDraft}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm border-2 border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-sm font-semibold text-[#1A1A1A] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={onSaveAndContinue}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-sm border border-[#C9A86A]/70 bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] shadow-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>Save and Continue</span>
            <ArrowRight className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
