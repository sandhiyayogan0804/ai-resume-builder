import { Search, Trash2, ClipboardPaste, Info } from 'lucide-react';

/**
 * Target Job Role and optional plain-text Job Description panel.
 * Keeps pasted job descriptions in temporary frontend state by default.
 */
export default function JobDescriptionInput({
  targetJobRole,
  jobDescription,
  onChangeTargetRole,
  onChangeJobDescription,
  onAnalyze,
  isAnalyzing,
  hasAnalysis,
  isOutdated,
}) {
  const handlePasteClipboard = async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.clipboard ||
      typeof navigator.clipboard.readText !== 'function'
    ) {
      return;
    }
    try {
      const text = await navigator.clipboard.readText();
      if (typeof text === 'string' && text.trim()) {
        onChangeJobDescription(text);
      }
    } catch {
      // Browser permission denied; user can paste directly into textarea
    }
  };

  return (
    <section
      aria-labelledby="jd-input-heading"
      className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2
            id="jd-input-heading"
            className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]"
          >
            Target Role &amp; Optional Job Description
          </h2>
          <p className="text-xs text-[#6B5B45] mt-0.5">
            Run a General Resume Readiness check immediately, or paste a plain-text job description for rule-based keyword comparison.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label
            htmlFor="ats-target-job-role"
            className="block text-xs font-semibold text-[#1A1A1A] mb-1"
          >
            Target Job Role (Optional — does not alter your saved Professional Title)
          </label>
          <input
            id="ats-target-job-role"
            type="text"
            value={targetJobRole}
            onChange={(e) => onChangeTargetRole(e.target.value)}
            placeholder="e.g., Frontend Developer, Data Analyst"
            maxLength={100}
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <label
              htmlFor="ats-job-description"
              className="block text-xs font-semibold text-[#1A1A1A]"
            >
              Job Description (Plain Text, Optional)
            </label>
            <div className="flex items-center gap-2">
              {typeof navigator !== 'undefined' &&
                navigator.clipboard &&
                typeof navigator.clipboard.readText === 'function' && (
                  <button
                    type="button"
                    onClick={handlePasteClipboard}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 hover:bg-[#E8D5A8] text-[11px] font-medium text-[#1A1A1A] cursor-pointer"
                  >
                    <ClipboardPaste className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
                    <span>Paste</span>
                  </button>
                )}
              {jobDescription.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeJobDescription('')}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-sm border border-[#8B0000]/40 text-[11px] font-medium text-[#8B0000] hover:bg-[#8B0000]/10 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          <textarea
            id="ats-job-description"
            rows={5}
            value={jobDescription}
            onChange={(e) => onChangeJobDescription(e.target.value)}
            placeholder="Paste a job description here to compare recognized technical and professional skills against your visible resume sections..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000] resize-y"
          />

          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B5B45]">
            <span>{jobDescription.length} characters</span>
            <span className="inline-flex items-center gap-1">
              <Info className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
              Kept temporarily in browser memory; never sent externally.
            </span>
          </div>
        </div>
      </div>

      <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[#6B5B45]">
          {jobDescription.trim()
            ? 'Mode: Job-Targeted ATS Readiness (up to 100 pts)'
            : 'Mode: General Resume Readiness (Keyword section excluded)'}
        </span>

        <button
          type="button"
          disabled={isAnalyzing}
          onClick={onAnalyze}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] text-sm font-semibold border border-[#C9A86A]/70 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
        >
          <Search className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
          <span>
            {isAnalyzing
              ? 'Analyzing Resume...'
              : hasAnalysis || isOutdated
                ? 'Reanalyze Resume'
                : 'Analyze Resume'}
          </span>
        </button>
      </div>
    </section>
  );
}
