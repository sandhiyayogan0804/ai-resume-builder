import { useState } from 'react';
import { Search, Plus, CheckCircle2, AlertCircle } from 'lucide-react';
import { compareJobDescriptionKeywords } from '../../utils/keywordMatching';
import { findDuplicateSkillAcrossCategories } from '../../utils/validation';

/**
 * Basic Keyword Comparison panel (plain-text job description kept in temporary state).
 * Does NOT generate ATS scores or claim employer requirements.
 * Requires explicit confirmation of actual skill possession before adding missing skills.
 */
export default function KeywordSuggestions({
  resumeSkills,
  onAddConfirmedSkills,
}) {
  const [jobDescription, setJobDescription] = useState('');
  const [comparison, setComparison] = useState(null);
  const [selectedMissing, setSelectedMissing] = useState({});
  const [confirmPossession, setConfirmPossession] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleCompare = () => {
    setFeedback(null);
    setSelectedMissing({});
    setConfirmPossession(false);

    if (!jobDescription.trim()) {
      setComparison(null);
      setFeedback({
        type: 'error',
        text: 'Paste a plain-text job description above to run basic keyword comparison.',
      });
      return;
    }

    const result = compareJobDescriptionKeywords({
      jobDescription,
      resumeSkills,
    });
    setComparison(result);
  };

  const handleToggleKeyword = (kw) => {
    setSelectedMissing((prev) => ({ ...prev, [kw]: !prev[kw] }));
    if (feedback) setFeedback(null);
  };

  const chosenList = comparison
    ? comparison.missingKeywords.filter((kw) => selectedMissing[kw])
    : [];

  const handleAddSelected = () => {
    setFeedback(null);
    if (chosenList.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Select one or more missing keywords to add.',
      });
      return;
    }
    if (!confirmPossession) {
      setFeedback({
        type: 'error',
        text: 'Please confirm that you actually possess the selected skill(s) before adding them.',
      });
      return;
    }

    const toAdd = chosenList.filter(
      (kw) => !findDuplicateSkillAcrossCategories(resumeSkills, kw)
    );

    if (toAdd.length === 0) {
      setFeedback({
        type: 'info',
        text: 'All selected skills already exist in your Skills section.',
      });
      return;
    }

    onAddConfirmedSkills(toAdd);
    setSelectedMissing({});
    setConfirmPossession(false);
    setFeedback({
      type: 'success',
      text: `Added ${toAdd.length} confirmed skill(s) to Technical Skills.`,
    });
  };

  return (
    <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="inline-block text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-sm bg-[#E8D5A8] text-[#1A1A1A] border border-[#C9A86A] mb-1.5">
            Basic Keyword Comparison
          </span>
          <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]">
            Job Description Keyword Comparison
          </h3>
          <p className="text-xs text-[#6B5B45] mt-0.5">
            Paste a job description below as plain text (kept only in temporary
            session state). This comparison does not calculate an ATS score and
            does not imply every recognized term is a mandatory requirement.
          </p>
        </div>
      </div>

      <div>
        <label
          htmlFor="jd-paste-input"
          className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
        >
          Job Description (Plain Text, Optional)
        </label>
        <textarea
          id="jd-paste-input"
          rows={4}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste plain-text job description responsibilities and requirements here..."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none focus:border-[#8B0000]"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCompare}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-xs sm:text-sm font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 transition-colors cursor-pointer"
        >
          <Search className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
          <span>Compare Keywords</span>
        </button>

        {jobDescription && (
          <button
            type="button"
            onClick={() => {
              setJobDescription('');
              setComparison(null);
              setSelectedMissing({});
              setConfirmPossession(false);
              setFeedback(null);
            }}
            className="px-3.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {feedback && (
        <p
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`text-xs font-medium flex items-center gap-1.5 ${
            feedback.type === 'error' ? 'text-[#8B0000]' : 'text-[#1A1A1A]'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2
              className="w-3.5 h-3.5 text-[#8B0000] shrink-0"
              aria-hidden="true"
            />
          )}
          <span>{feedback.text}</span>
        </p>
      )}

      {comparison && (
        <div className="space-y-4 pt-3 border-t border-[#C9A86A]/60">
          {comparison.recognizedKeywords.length === 0 ? (
            <p className="text-xs text-[#6B5B45]">
              No technical dictionary keywords were recognized in the pasted
              text.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Matched Keywords */}
              <div className="bg-[#E8D5A8]/35 border border-[#C9A86A] rounded-sm p-3.5">
                <h4 className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A] mb-2">
                  Found in Both Resume &amp; Job Description (
                  {comparison.matchedKeywords.length})
                </h4>
                {comparison.matchedKeywords.length === 0 ? (
                  <p className="text-xs text-[#6B5B45]">
                    No overlapping keywords found yet.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {comparison.matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-xs font-medium text-[#1A1A1A]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Missing Recognized Keywords */}
              <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-3.5 space-y-3">
                <h4 className="text-xs uppercase tracking-wider font-semibold text-[#8B0000]">
                  Recognized Keywords Not in Resume (
                  {comparison.missingKeywords.length})
                </h4>
                {comparison.missingKeywords.length === 0 ? (
                  <p className="text-xs text-[#6B5B45]">
                    All recognized dictionary keywords from this text are already
                    listed in your skills.
                  </p>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      {comparison.missingKeywords.map((kw) => {
                        const alreadyExists = Boolean(
                          findDuplicateSkillAcrossCategories(resumeSkills, kw)
                        );
                        const checked = Boolean(selectedMissing[kw]);

                        return (
                          <label
                            key={kw}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-xs cursor-pointer ${
                              alreadyExists
                                ? 'bg-[#E8D5A8]/60 border-[#C9A86A] text-[#6B5B45]'
                                : checked
                                  ? 'bg-[#8B0000] text-[#FFF8E7] border-[#C9A86A]'
                                  : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]/50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={alreadyExists}
                              onChange={() => handleToggleKeyword(kw)}
                              className="w-3.5 h-3.5 accent-[#8B0000] cursor-pointer"
                            />
                            <span>{kw}</span>
                          </label>
                        );
                      })}
                    </div>

                    <div className="pt-2 border-t border-[#C9A86A]/50 space-y-2">
                      <label className="flex items-start gap-2 text-xs text-[#1A1A1A] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={confirmPossession}
                          onChange={(e) => setConfirmPossession(e.target.checked)}
                          className="mt-0.5 w-3.5 h-3.5 accent-[#8B0000] cursor-pointer"
                        />
                        <span>
                          I confirm that I actually possess the selected
                          skill(s) and want to add them (do not add unverified
                          keywords).
                        </span>
                      </label>

                      <button
                        type="button"
                        onClick={handleAddSelected}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-xs font-semibold text-[#FFF8E7] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
                        <span>Add Selected ({chosenList.length})</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
