import {
  Save,
  ArrowLeft,
  ArrowRight,
  Wrench,
  CheckCircle2,
  Clock,
  Slash,
  SkipForward,
  Info,
} from 'lucide-react';
import {
  TECHNICAL_SKILL_SUGGESTIONS,
  SOFT_SKILL_SUGGESTIONS,
  TOOLS_SUGGESTIONS,
} from '../../data/skillSuggestions';
import { getSkillsSectionStatus } from '../../utils/validation';
import SkillCategory from './SkillCategory';
import SkillSuggestions from './SkillSuggestions';
import LanguageForm from './LanguageForm';

function StatusBadge({ status }) {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#8B0000]">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (status === 'Skipped') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#6B5B45]">
        <Slash className="w-3.5 h-3.5" aria-hidden="true" />
        Skipped
      </span>
    );
  }
  if (status === 'In Progress') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#1A1A1A]">
        <Clock className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#6B5B45]">
      Not Started
    </span>
  );
}

/**
 * Centre-column Skills & Languages form combining Technical Skills, Soft Skills,
 * Tools & Technologies, Predefined Skill Suggestions, Languages, Proficiency visibility
 * toggle, and explicit Skip/Restore support.
 */
export default function SkillsForm({
  skills,
  isSkipped,
  hasPendingInvalidInput,
  onPendingInvalidChange,
  onAddSkills,
  onAddMultipleByCategory,
  onUpdateSkill,
  onMoveCategory,
  onRemoveSkill,
  onReorderSkill,
  onClearCategory,
  onToggleShowProficiency,
  onAddLanguage,
  onUpdateLanguage,
  onRemoveLanguage,
  onReorderLanguage,
  onToggleSkip,
  onPrevious,
  onSaveDraft,
  onSaveAndContinue,
  onBackToDashboard,
  isSaving,
}) {
  const sectionStatus = getSkillsSectionStatus({
    skills,
    isSkipped,
    hasPendingInvalidInput,
  });

  const totalEntriesCount =
    (skills?.technicalSkills?.length || 0) +
    (skills?.softSkills?.length || 0) +
    (skills?.toolsAndTechnologies?.length || 0) +
    (skills?.languages?.length || 0);

  return (
    <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-5 sm:p-7 shadow-sm space-y-6">
      <div className="pb-4 border-b border-[#C9A86A]">
        <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45] mb-1">
          Step 4 of Resume Builder
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-1.5">
          Skills
        </h1>
        <p className="text-sm text-[#6B5B45]">
          Showcase your technical abilities, professional strengths and language
          proficiency.
        </p>
      </div>

      {/* Section Status & Explicit Skip Control */}
      <div className="bg-[#E8D5A8]/50 border border-[#C9A86A] rounded-sm p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs uppercase tracking-wider font-semibold text-[#6B5B45]">
                Skills Section Status:
              </span>
              <StatusBadge status={sectionStatus} />
            </div>
            <p className="text-xs text-[#6B5B45]">
              {sectionStatus === 'Skipped'
                ? 'Skills and Languages are hidden from your resume preview.'
                : sectionStatus === 'Completed'
                  ? `${totalEntriesCount} skill/language entry(s) saved across your chosen categories.`
                  : sectionStatus === 'In Progress'
                    ? 'Resolve the pending input issue or add valid skills below.'
                    : 'Add skills in any category below, add languages, or skip this section.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleSkip(!isSkipped)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] transition-colors cursor-pointer shrink-0"
          >
            <SkipForward className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
            <span>
              {isSkipped ? 'Include Skills Section' : 'Skip Skills Section'}
            </span>
          </button>
        </div>

        {/* Show Proficiency Toggle */}
        {!isSkipped && (
          <div className="pt-2.5 border-t border-[#C9A86A]/60 flex items-center justify-between gap-4">
            <label
              htmlFor="show-proficiency-toggle"
              className="text-xs sm:text-sm font-medium text-[#1A1A1A] cursor-pointer"
            >
              Show Proficiency in Resume{' '}
              <span className="text-xs font-normal text-[#6B5B45]">
                (displays plain text proficiency beside skills when specified)
              </span>
            </label>
            <input
              id="show-proficiency-toggle"
              type="checkbox"
              checked={Boolean(skills?.showProficiency)}
              onChange={(e) => onToggleShowProficiency(e.target.checked)}
              className="w-4 h-4 accent-[#8B0000] cursor-pointer shrink-0"
            />
          </div>
        )}

        {isSkipped && totalEntriesCount > 0 && (
          <p className="text-xs text-[#6B5B45] flex items-start gap-1.5 pt-1">
            <Info className="w-3.5 h-3.5 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Your {totalEntriesCount} saved skill and language entries remain
              preserved in your draft and will reappear if you restore this
              section.
            </span>
          </p>
        )}
      </div>

      {isSkipped ? (
        <div className="bg-[#E8D5A8]/35 border border-[#C9A86A] rounded-sm p-8 text-center">
          <Wrench
            className="w-10 h-10 mx-auto text-[#8B0000] mb-3"
            aria-hidden="true"
          />
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A] mb-1.5">
            Skills Section Skipped
          </h2>
          <p className="text-sm text-[#6B5B45] max-w-md mx-auto mb-5">
            Both Skills and Languages are currently excluded from your resume
            preview. Saved entries are kept safely in your draft.
          </p>
          <button
            type="button"
            onClick={() => onToggleSkip(false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] cursor-pointer"
          >
            <span>
              {totalEntriesCount > 0
                ? 'Restore Saved Skills & Languages'
                : 'Add Skills Instead'}
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Rule-Based Predefined Skill Suggestions */}
          <SkillSuggestions
            allSkills={skills}
            onAddMultipleByCategory={onAddMultipleByCategory}
          />

          {/* Technical Skills */}
          <SkillCategory
            categoryKey="technicalSkills"
            title="Technical Skills"
            description="Programming languages, core engineering concepts, and domain skills."
            placeholder="e.g., React.js, Python, C++, C#, .NET"
            suggestions={TECHNICAL_SKILL_SUGGESTIONS}
            includeProficiency={true}
            allSkills={skills}
            onAddSkills={onAddSkills}
            onUpdateSkill={onUpdateSkill}
            onMoveCategory={onMoveCategory}
            onRemoveSkill={onRemoveSkill}
            onReorderSkill={onReorderSkill}
            onClearCategory={onClearCategory}
            onPendingInvalidChange={onPendingInvalidChange}
          />

          {/* Soft Skills */}
          <SkillCategory
            categoryKey="softSkills"
            title="Soft Skills"
            description="Interpersonal strengths, collaboration, and workplace habits."
            placeholder="e.g., Communication, Leadership, Problem Solving"
            suggestions={SOFT_SKILL_SUGGESTIONS}
            includeProficiency={false}
            allSkills={skills}
            onAddSkills={onAddSkills}
            onUpdateSkill={onUpdateSkill}
            onMoveCategory={onMoveCategory}
            onRemoveSkill={onRemoveSkill}
            onReorderSkill={onReorderSkill}
            onClearCategory={onClearCategory}
            onPendingInvalidChange={onPendingInvalidChange}
          />

          {/* Tools and Technologies */}
          <SkillCategory
            categoryKey="toolsAndTechnologies"
            title="Tools & Technologies"
            description="Software, frameworks, version control, design, and analytics platforms."
            placeholder="e.g., Git, GitHub, Docker, Figma, Power BI"
            suggestions={TOOLS_SUGGESTIONS}
            includeProficiency={true}
            allSkills={skills}
            onAddSkills={onAddSkills}
            onUpdateSkill={onUpdateSkill}
            onMoveCategory={onMoveCategory}
            onRemoveSkill={onRemoveSkill}
            onReorderSkill={onReorderSkill}
            onClearCategory={onClearCategory}
            onPendingInvalidChange={onPendingInvalidChange}
          />

          {/* Spoken & Written Languages */}
          <LanguageForm
            languages={skills?.languages}
            onAddLanguage={onAddLanguage}
            onUpdateLanguage={onUpdateLanguage}
            onRemoveLanguage={onRemoveLanguage}
            onReorderLanguage={onReorderLanguage}
            onPendingInvalidChange={onPendingInvalidChange}
          />
        </div>
      )}

      {/* Navigation & Save Actions */}
      <div className="pt-6 border-t-2 border-[#C9A86A] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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
