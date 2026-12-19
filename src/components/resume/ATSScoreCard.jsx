import { RefreshCw, Clock, AlertTriangle, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';
import ATSScoreGauge from './ATSScoreGauge';

/**
 * Overall ATS Readiness Score Dashboard summary card.
 */
export default function ATSScoreCard({
  analysis,
  isOutdated,
  isAnalyzing,
  onReanalyze,
  jdNoticeForSavedRun,
}) {
  if (!analysis) return null;

  const isInsufficient = analysis.analysisStatus === 'insufficient_information';

  return (
    <section
      aria-labelledby="ats-overall-card-heading"
      className="bg-[#E8D5A8]/60 border-2 border-[#C9A86A] rounded-sm p-5 sm:p-6 shadow-sm space-y-4"
    >
      {isOutdated && (
        <div
          role="alert"
          className="p-3 rounded-sm border border-[#8B0000] bg-[#8B0000]/10 text-xs text-[#8B0000] flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Resume updated &ndash; Reanalysis required.</span>
          </div>
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={onReanalyze}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
            <span>Reanalyze Now</span>
          </button>
        </div>
      )}

      {jdNoticeForSavedRun && !isOutdated && (
        <div className="p-3 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-xs text-[#6B5B45]">
          {jdNoticeForSavedRun}
        </div>
      )}

      <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
        <ATSScoreGauge
          score={analysis.overallScore}
          readinessBand={analysis.readinessBand}
        />

        <div className="flex-1 min-w-0 space-y-3 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#6B5B45]">
                {analysis.analysisMode}
              </p>
              <h2
                id="ats-overall-card-heading"
                className="font-[family-name:var(--font-heading)] text-xl sm:text-2xl font-bold text-[#1A1A1A]"
              >
                {isInsufficient
                  ? 'Insufficient Resume Information'
                  : analysis.overallScore !== null
                    ? `Estimated Score: ${analysis.overallScore} / 100`
                    : 'Not Analyzed'}
              </h2>
            </div>

            <button
              type="button"
              disabled={isAnalyzing}
              onClick={onReanalyze}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] text-xs font-semibold border border-[#C9A86A]/70 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#C9A86A] ${isAnalyzing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isAnalyzing ? 'Analyzing Resume...' : 'Reanalyze Resume'}</span>
            </button>
          </div>

          {analysis.readinessBand && (
            <p className="text-xs sm:text-sm text-[#1A1A1A]/90">
              {analysis.readinessBand.summary}
            </p>
          )}

          {/* Metric Counts */}
          {!isInsufficient && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-left">
              <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold">
                  Points Earned
                </p>
                <p className="text-sm font-bold text-[#1A1A1A]">
                  {analysis.earnedPoints} / {analysis.applicableMaximumPoints}
                </p>
              </div>
              <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
                  Passed
                </p>
                <p className="text-sm font-bold text-[#1A1A1A]">
                  {analysis.passedChecks?.length || 0} checks
                </p>
              </div>
              <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold flex items-center gap-1">
                  <XCircle className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
                  Issues
                </p>
                <p className="text-sm font-bold text-[#8B0000]">
                  {analysis.failedChecks?.length || 0} detected
                </p>
              </div>
              <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold flex items-center gap-1">
                  <MinusCircle className="w-3 h-3 text-[#6B5B45]" aria-hidden="true" />
                  Non-Applicable
                </p>
                <p className="text-sm font-bold text-[#6B5B45]">
                  {analysis.nonApplicableChecks?.length || 0} checks
                </p>
              </div>
            </div>
          )}

          {analysis.analyzedAt && (
            <p className="text-[11px] text-[#6B5B45] flex items-center justify-center md:justify-start gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                Last analyzed: {new Date(analysis.analyzedAt).toLocaleString()} &bull; Rules v{analysis.scoringVersion}
              </span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
