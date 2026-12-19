import { useState, useMemo } from 'react';
import {
  Sparkles,
  Save,
  ArrowLeft,
  ArrowRight,
  SkipForward,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Clock,
  Slash,
  Info,
  Plus,
} from 'lucide-react';
import {
  TARGET_JOB_ROLE_OPTIONS,
  CAREER_LEVEL_OPTIONS,
} from '../../data/summaryTemplates';
import { TARGET_ROLE_SUGGESTIONS } from '../../data/skillSuggestions';
import { findDuplicateSkillAcrossCategories, getAISuggestionsSectionStatus } from '../../utils/validation';
import { getSuggestionService } from '../../services/suggestionService';
import SuggestionCategory from './SuggestionCategory';
import SuggestionCard from './SuggestionCard';
import ProfessionalSummaryForm from './ProfessionalSummaryForm';
import CareerObjectiveForm from './CareerObjectiveForm';
import ActionVerbSuggestions from './ActionVerbSuggestions';
import KeywordSuggestions from './KeywordSuggestions';
import ConfirmDialog from '../common/ConfirmDialog';

const GENERATION_STATE_LABELS = {
  ready: 'Ready to Generate',
  generating: 'Generating Suggestions',
  available: 'Suggestions Available',
  no_suggestions: 'No Suggestions Available',
  insufficient_info: 'Insufficient Information',
  error: 'Unable to Generate',
};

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
 * Module 9 – AI Resume Assistant workspace using deterministic rule-based
 * suggestions with explicit demo disclosure, stale-content checks, and undo.
 */
export default function AISuggestionPanel({
  resumeSnapshot,
  selectedIntroductionType,
  professionalSummary,
  careerObjective,
  preferences,
  acceptedHistory,
  isSkipped,
  isMarkedCompleted,
  hasUnsavedChanges,
  onChangeIntroductionType,
  onChangeSummary,
  onChangeObjective,
  onChangePreferences,
  onAcceptSuggestion,
  onUndoLastSuggestion,
  onAddConfirmedSkills,
  onToggleSkip,
  onPrevious,
  onSaveDraft,
  onSaveAndContinue,
  onBackToDashboard,
  isSaving,
  getTargetCurrentValue,
}) {
  const suggestionService = useMemo(() => getSuggestionService(), []);

  const [activeCategory, setActiveCategory] = useState('professionalSummary');
  const [generationState, setGenerationState] = useState('ready');
  const [generationMessage, setGenerationMessage] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  // Context selectors for Work Experience & Project improvement
  const [selectedExpId, setSelectedExpId] = useState(
    () => resumeSnapshot.workExperience?.[0]?.id || ''
  );
  const [selectedExpBulletIdx, setSelectedExpBulletIdx] = useState('all');
  const [selectedProjectId, setSelectedProjectId] = useState(
    () => resumeSnapshot.projects?.[0]?.id || ''
  );

  // Skills Recommendations local confirmation state
  const [selectedRecSkills, setSelectedRecSkills] = useState({});
  const [confirmRecPossession, setConfirmRecPossession] = useState(false);
  const [recFeedback, setRecFeedback] = useState(null);

  // Stale-suggestion & Undo confirmation dialogs
  const [staleConflict, setStaleConflict] = useState(null); // { card, finalText, currentVal }
  const [undoConfirmConflict, setUndoConfirmConflict] = useState(null); // { entry, currentVal }

  const sectionStatus = getAISuggestionsSectionStatus({
    isSkipped,
    hasUnsavedChanges,
    isMarkedCompleted,
    hasAcceptedOrIntro:
      acceptedHistory.length > 0 ||
      Boolean(professionalSummary?.trim()) ||
      Boolean(careerObjective?.trim()),
  });

  // Availability notes per category based on user's actual saved resume data
  const availabilityMap = useMemo(() => {
    const map = {};
    if (resumeSnapshot.skippedSections?.workExperience) {
      map.workExperience = 'Skipped';
    } else if (!resumeSnapshot.workExperience?.length) {
      map.workExperience = 'No entries';
    }
    if (resumeSnapshot.skippedSections?.projects) {
      map.projectDescription = 'Skipped';
    } else if (!resumeSnapshot.projects?.length) {
      map.projectDescription = 'No entries';
    }
    return map;
  }, [resumeSnapshot]);

  const handleSelectCategory = (catId) => {
    setActiveCategory(catId);
    setSuggestions([]);
    setGenerationState('ready');
    setGenerationMessage('');
    setRecFeedback(null);
  };

  const handleGenerate = (categoryOverride) => {
    const targetCategory = categoryOverride || activeCategory;
    if (generationState === 'generating') return;

    setGenerationState('generating');
    setGenerationMessage('');
    setSuggestions([]);

    try {
      const response = suggestionService.generateSuggestions({
        category: targetCategory,
        resume: resumeSnapshot,
        preferences,
        context: {
          selectedEntryId: selectedExpId,
          selectedBulletIndex:
            selectedExpBulletIdx === 'all'
              ? undefined
              : Number(selectedExpBulletIdx),
          selectedProjectId,
        },
      });

      if (response.status === 'available') {
        setSuggestions(response.suggestions);
        setGenerationState('available');
        setGenerationMessage('');
      } else if (response.status === 'insufficient_info') {
        setGenerationState('insufficient_info');
        setGenerationMessage(response.message);
      } else {
        setGenerationState('no_suggestions');
        setGenerationMessage(response.message);
      }
    } catch {
      setGenerationState('error');
      setGenerationMessage(
        'An unexpected error occurred while processing rule-based suggestions.'
      );
    }
  };

  const handleAcceptCard = (card, finalText) => {
    const currentLiveVal = getTargetCurrentValue(card);
    if (
      typeof currentLiveVal === 'string' &&
      currentLiveVal !== card.originalContent
    ) {
      setStaleConflict({ card, finalText, currentVal: currentLiveVal });
      return;
    }

    onAcceptSuggestion(card, finalText);
    setSuggestions((prev) => prev.filter((item) => item.id !== card.id));
  };

  const handleDismissCard = (cardId) => {
    setSuggestions((prev) => {
      const remaining = prev.filter((item) => item.id !== cardId);
      if (remaining.length === 0) {
        setGenerationState('ready');
      }
      return remaining;
    });
  };

  const handleRequestUndo = () => {
    if (!acceptedHistory.length) return;
    const latest = acceptedHistory[acceptedHistory.length - 1];
    const currentLiveVal = getTargetCurrentValue(latest);

    if (
      typeof currentLiveVal === 'string' &&
      currentLiveVal !== latest.acceptedContent
    ) {
      setUndoConfirmConflict({ entry: latest, currentVal: currentLiveVal });
      return;
    }

    onUndoLastSuggestion();
  };

  // Predefined Role Skills Recommendation helpers
  const roleRecommendationConfig = useMemo(() => {
    const roleQuery = (preferences.targetJobRole || '').trim().toLowerCase();
    const matched = TARGET_ROLE_SUGGESTIONS.find(
      (r) => r.role.toLowerCase() === roleQuery
    );
    return (
      matched ||
      TARGET_ROLE_SUGGESTIONS.find((r) => r.role === 'Frontend Developer') ||
      TARGET_ROLE_SUGGESTIONS[0]
    );
  }, [preferences.targetJobRole]);

  const roleSkillComparison = useMemo(() => {
    const alreadyAdded = [];
    const suggested = [];

    for (const item of roleRecommendationConfig.suggestions) {
      const dup = findDuplicateSkillAcrossCategories(
        resumeSnapshot.skills,
        item.name
      );
      if (dup) {
        alreadyAdded.push({ ...item, existingName: dup.entry.name });
      } else {
        suggested.push(item);
      }
    }
    return { alreadyAdded, suggested };
  }, [roleRecommendationConfig, resumeSnapshot.skills]);

  const selectedRecommendedItems = roleSkillComparison.suggested.filter(
    (s) => selectedRecSkills[`${s.category}:${s.name}`]
  );

  const handleAddRecommendedSkills = () => {
    setRecFeedback(null);
    if (selectedRecommendedItems.length === 0) {
      setRecFeedback({
        type: 'error',
        text: 'Select one or more skills to consider before adding.',
      });
      return;
    }
    if (!confirmRecPossession) {
      setRecFeedback({
        type: 'error',
        text: 'Please confirm that you actually possess the selected skill(s).',
      });
      return;
    }

    onAddConfirmedSkills(selectedRecommendedItems);
    setSelectedRecSkills({});
    setConfirmRecPossession(false);
    setRecFeedback({
      type: 'success',
      text: `Added ${selectedRecommendedItems.length} confirmed skill(s) to your Skills section.`,
    });
  };

  const showTopGenerateBar =
    activeCategory === 'workExperience' ||
    activeCategory === 'projectDescription' ||
    activeCategory === 'grammarAndFormatting';

  const selectedWorkExpEntry =
    resumeSnapshot.workExperience?.find((e) => e.id === selectedExpId) ||
    resumeSnapshot.workExperience?.[0];

  const selectedWorkExpBullets = selectedWorkExpEntry
    ? [
        ...(selectedWorkExpEntry.responsibilities || []),
        ...(selectedWorkExpEntry.achievements || []),
      ].filter((b) => typeof b === 'string' && b.trim())
    : [];

  return (
    <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header & Demo Disclosure */}
      <div className="pb-4 border-b border-[#C9A86A]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45]">
            Step 6 of Resume Builder
          </p>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-sm bg-[#E8D5A8] text-[#1A1A1A] border border-[#C9A86A]">
            {suggestionService.metadata.label}
          </span>
        </div>

        <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-1.5">
          AI Resume Assistant
        </h1>
        <p className="text-sm text-[#6B5B45]">
          Improve your resume content with personalized writing suggestions.
        </p>
        <p className="text-xs text-[#6B5B45] mt-1.5">
          Note: Suggestions are generated locally using deterministic frontend
          templates and formatting rules. No external AI model is connected.
        </p>
      </div>

      {/* Section Status, Undo & Skip Bar */}
      <div className="bg-[#E8D5A8]/50 border border-[#C9A86A] rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#6B5B45]">
              AI Suggestions Status:
            </span>
            <StatusBadge status={sectionStatus} />
          </div>
          <p className="text-xs text-[#6B5B45]">
            {acceptedHistory.length > 0
              ? `${acceptedHistory.length} suggestion(s) accepted in history.`
              : 'Accepting suggestions is optional—you may write manually or skip this step.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {acceptedHistory.length > 0 && !isSkipped && (
            <button
              type="button"
              onClick={handleRequestUndo}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
              <span>Undo Last Accepted</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleSkip(!isSkipped)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
            <span>{isSkipped ? 'Resume Suggestions' : 'Skip Suggestions'}</span>
          </button>
        </div>
      </div>

      {isSkipped ? (
        <div className="bg-[#E8D5A8]/35 border border-[#C9A86A] rounded-sm p-8 text-center">
          <Sparkles
            className="w-10 h-10 mx-auto text-[#8B0000] mb-3"
            aria-hidden="true"
          />
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A] mb-1.5">
            AI Suggestions Skipped
          </h2>
          <p className="text-sm text-[#6B5B45] max-w-md mx-auto mb-5">
            All your previously saved resume sections, summary, and objective
            content remain preserved.
          </p>
          <button
            type="button"
            onClick={() => onToggleSkip(false)}
            className="px-5 py-2.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] cursor-pointer"
          >
            Open Suggestion Assistant
          </button>
        </div>
      ) : (
        <>
          {/* Target Job Role & Career Level Preferences */}
          <div className="bg-[#E8D5A8]/35 border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4">
            <h2 className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-bold text-[#1A1A1A]">
              Suggestion Context
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ai-target-role-input"
                  className="block text-xs font-semibold text-[#1A1A1A] mb-1"
                >
                  Target Job Role
                </label>
                <input
                  id="ai-target-role-input"
                  type="text"
                  list="ai-role-examples"
                  value={preferences.targetJobRole}
                  onChange={(e) =>
                    onChangePreferences({ targetJobRole: e.target.value })
                  }
                  placeholder="e.g., Frontend Developer"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
                />
                <datalist id="ai-role-examples">
                  {TARGET_JOB_ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role} />
                  ))}
                </datalist>
                <p className="text-[11px] text-[#6B5B45] mt-1">
                  Editing this does not alter your saved Personal Information
                  Professional Title.
                </p>
              </div>

              <div>
                <label
                  htmlFor="ai-career-level-select"
                  className="block text-xs font-semibold text-[#1A1A1A] mb-1"
                >
                  Career Level
                </label>
                <select
                  id="ai-career-level-select"
                  value={preferences.careerLevel || 'Not Specified'}
                  onChange={(e) =>
                    onChangePreferences({ careerLevel: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
                >
                  {CAREER_LEVEL_OPTIONS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 8 Suggestion Categories */}
          <div className="space-y-2.5">
            <h2 className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-bold text-[#1A1A1A]">
              Choose a Suggestion Category
            </h2>
            <SuggestionCategory
              activeCategory={activeCategory}
              availabilityMap={availabilityMap}
              onSelectCategory={handleSelectCategory}
            />
          </div>

          {/* Active Category Workspace */}
          {activeCategory === 'professionalSummary' && (
            <ProfessionalSummaryForm
              selectedIntroductionType={selectedIntroductionType}
              professionalSummary={professionalSummary}
              onChangeIntroductionType={onChangeIntroductionType}
              onChangeSummary={onChangeSummary}
              onGenerateSuggestions={() => handleGenerate('professionalSummary')}
              isGenerating={generationState === 'generating'}
            />
          )}

          {activeCategory === 'careerObjective' && (
            <CareerObjectiveForm
              selectedIntroductionType={selectedIntroductionType}
              careerObjective={careerObjective}
              careerGoal={preferences.careerGoal || ''}
              onChangeIntroductionType={onChangeIntroductionType}
              onChangeObjective={onChangeObjective}
              onChangeCareerGoal={(val) =>
                onChangePreferences({ careerGoal: val })
              }
              onGenerateSuggestions={() => handleGenerate('careerObjective')}
              isGenerating={generationState === 'generating'}
            />
          )}

          {activeCategory === 'workExperience' && (
            <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4">
              <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]">
                Work Experience Bullet Review
              </h3>
              {resumeSnapshot.skippedSections?.workExperience ||
              !resumeSnapshot.workExperience?.length ? (
                <p className="text-xs text-[#6B5B45]">
                  {resumeSnapshot.skippedSections?.workExperience
                    ? 'Work Experience is currently marked as skipped (Fresher). Experience-based suggestions are unavailable.'
                    : 'No Work Experience entries found. Add entries in Work Experience first.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="ai-exp-entry-select"
                      className="block text-xs font-semibold text-[#1A1A1A] mb-1"
                    >
                      Work Experience Entry
                    </label>
                    <select
                      id="ai-exp-entry-select"
                      value={selectedWorkExpEntry?.id || ''}
                      onChange={(e) => {
                        setSelectedExpId(e.target.value);
                        setSelectedExpBulletIdx('all');
                        setSuggestions([]);
                        setGenerationState('ready');
                      }}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A]"
                    >
                      {resumeSnapshot.workExperience.map((exp) => (
                        <option key={exp.id} value={exp.id}>
                          {exp.jobTitle || 'Role'} —{' '}
                          {exp.companyName || 'Company'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ai-exp-bullet-select"
                      className="block text-xs font-semibold text-[#1A1A1A] mb-1"
                    >
                      Bullet Point Scope
                    </label>
                    <select
                      id="ai-exp-bullet-select"
                      value={selectedExpBulletIdx}
                      onChange={(e) => {
                        setSelectedExpBulletIdx(e.target.value);
                        setSuggestions([]);
                        setGenerationState('ready');
                      }}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A]"
                    >
                      <option value="all">
                        All bullets ({selectedWorkExpBullets.length})
                      </option>
                      {selectedWorkExpBullets.map((text, idx) => (
                        <option key={idx} value={String(idx)}>
                          Bullet {idx + 1}: {text.slice(0, 42)}
                          {text.length > 42 ? '...' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeCategory === 'projectDescription' && (
            <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-3">
              <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]">
                Project Content Review
              </h3>
              {resumeSnapshot.skippedSections?.projects ||
              !resumeSnapshot.projects?.length ? (
                <p className="text-xs text-[#6B5B45]">
                  {resumeSnapshot.skippedSections?.projects
                    ? 'Projects section is currently skipped. Restore Projects to inspect descriptions and bullets.'
                    : 'No Projects found. Add a project first to review its description and bullet points.'}
                </p>
              ) : (
                <div>
                  <label
                    htmlFor="ai-prj-select"
                    className="block text-xs font-semibold text-[#1A1A1A] mb-1"
                  >
                    Select Project
                  </label>
                  <select
                    id="ai-prj-select"
                    value={
                      selectedProjectId || resumeSnapshot.projects[0]?.id || ''
                    }
                    onChange={(e) => {
                      setSelectedProjectId(e.target.value);
                      setSuggestions([]);
                      setGenerationState('ready');
                    }}
                    className="w-full sm:w-80 px-3 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A]"
                  >
                    {resumeSnapshot.projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title || 'Untitled Project'} ({p.status || 'Not Specified'})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {activeCategory === 'skillsRecommendations' && (
            <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4">
              <div>
                <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]">
                  Predefined Role Skill Recommendations ({roleRecommendationConfig.role})
                </h3>
                <p className="text-xs text-[#6B5B45] mt-0.5">
                  Comparison against predefined role reference lists—these are
                  suggestions for review, not verified job requirements or
                  confirmed abilities.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#E8D5A8]/35 border border-[#C9A86A] rounded-sm p-3.5">
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A] mb-2">
                    Already Added Skills ({roleSkillComparison.alreadyAdded.length})
                  </h4>
                  {roleSkillComparison.alreadyAdded.length === 0 ? (
                    <p className="text-xs text-[#6B5B45]">
                      None of this role&apos;s reference skills are in your
                      Skills section yet.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {roleSkillComparison.alreadyAdded.map((item) => (
                        <span
                          key={item.name}
                          className="px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-xs font-medium text-[#1A1A1A]"
                        >
                          {item.existingName}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-3.5 space-y-3">
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-[#8B0000]">
                    Suggested Skills to Consider ({roleSkillComparison.suggested.length})
                  </h4>
                  {roleSkillComparison.suggested.length === 0 ? (
                    <p className="text-xs text-[#6B5B45]">
                      You already have all predefined reference skills for this
                      role.
                    </p>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        {roleSkillComparison.suggested.map((item) => {
                          const key = `${item.category}:${item.name}`;
                          const checked = Boolean(selectedRecSkills[key]);
                          return (
                            <label
                              key={key}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-xs cursor-pointer ${
                                checked
                                  ? 'bg-[#8B0000] text-[#FFF8E7] border-[#C9A86A]'
                                  : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]/50'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setSelectedRecSkills((prev) => ({
                                    ...prev,
                                    [key]: !prev[key],
                                  }))
                                }
                                className="w-3.5 h-3.5 accent-[#8B0000] cursor-pointer"
                              />
                              <span>{item.name}</span>
                            </label>
                          );
                        })}
                      </div>

                      <div className="pt-2 border-t border-[#C9A86A]/50 space-y-2">
                        <label className="flex items-start gap-2 text-xs text-[#1A1A1A] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={confirmRecPossession}
                            onChange={(e) =>
                              setConfirmRecPossession(e.target.checked)
                            }
                            className="mt-0.5 w-3.5 h-3.5 accent-[#8B0000] cursor-pointer"
                          />
                          <span>
                            I confirm I actually possess the selected skill(s).
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={handleAddRecommendedSkills}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-xs font-semibold text-[#FFF8E7] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
                          <span>
                            Add Selected Skills ({selectedRecommendedItems.length})
                          </span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {recFeedback && (
                <p
                  role={recFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`text-xs font-medium flex items-center gap-1.5 ${
                    recFeedback.type === 'error'
                      ? 'text-[#8B0000]'
                      : 'text-[#1A1A1A]'
                  }`}
                >
                  {recFeedback.type === 'error' ? (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                  )}
                  <span>{recFeedback.text}</span>
                </p>
              )}
            </div>
          )}

          {activeCategory === 'actionVerbs' && <ActionVerbSuggestions />}

          {activeCategory === 'jobKeywords' && (
            <KeywordSuggestions
              resumeSkills={resumeSnapshot.skills}
              onAddConfirmedSkills={(names) =>
                onAddConfirmedSkills(
                  names.map((name) => ({
                    name,
                    category: 'technicalSkills',
                  }))
                )
              }
            />
          )}

          {/* Generate Button & State Banner for Rule-Card Categories */}
          {(showTopGenerateBar ||
            activeCategory === 'professionalSummary' ||
            activeCategory === 'careerObjective') && (
            <div className="space-y-4">
              {showTopGenerateBar && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#E8D5A8]/40 border border-[#C9A86A] rounded-sm p-3.5">
                  <div className="flex items-center gap-2 text-xs text-[#6B5B45]">
                    <Info className="w-4 h-4 text-[#8B0000] shrink-0" aria-hidden="true" />
                    <span>
                      Status:{' '}
                      <strong className="text-[#1A1A1A]">
                        {GENERATION_STATE_LABELS[generationState]}
                      </strong>
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={generationState === 'generating'}
                    onClick={() => handleGenerate()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-xs sm:text-sm font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Sparkles className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
                    <span>
                      {generationState === 'generating'
                        ? 'Generating Suggestions...'
                        : 'Generate Suggestions'}
                    </span>
                  </button>
                </div>
              )}

              {!showTopGenerateBar && (
                <div className="flex items-center gap-2 text-xs text-[#6B5B45]">
                  <span>
                    Suggestion State:{' '}
                    <strong className="text-[#1A1A1A]">
                      {GENERATION_STATE_LABELS[generationState]}
                    </strong>
                  </span>
                </div>
              )}

              {generationMessage && (
                <div
                  role={generationState === 'error' ? 'alert' : 'status'}
                  className={`p-3.5 rounded-sm border text-xs sm:text-sm flex items-start gap-2 ${
                    generationState === 'error'
                      ? 'bg-[#8B0000]/10 border-[#8B0000] text-[#8B0000]'
                      : 'bg-[#E8D5A8]/45 border-[#C9A86A] text-[#1A1A1A]'
                  }`}
                >
                  <Info className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{generationMessage}</span>
                </div>
              )}

              {suggestions.length > 0 && (
                <div className="space-y-3">
                  {suggestions.map((card) => (
                    <SuggestionCard
                      key={card.id}
                      card={card}
                      onAccept={handleAcceptCard}
                      onDismiss={handleDismissCard}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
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

      {/* Stale Suggestion Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(staleConflict)}
        title="Target Content Changed"
        message="You have manually edited this resume field since generating the suggestion."
        details="Applying this suggestion now would overwrite your newer manual text. Review or cancel to regenerate."
        confirmLabel="Apply Anyway"
        cancelLabel="Keep Manual Edits"
        onCancel={() => setStaleConflict(null)}
        onConfirm={() => {
          if (staleConflict) {
            onAcceptSuggestion(staleConflict.card, staleConflict.finalText);
            setSuggestions((prev) =>
              prev.filter((item) => item.id !== staleConflict.card.id)
            );
          }
          setStaleConflict(null);
        }}
      />

      {/* Undo Conflict Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(undoConfirmConflict)}
        title="Confirm Undo Over Newer Edits"
        message="The field modified by the last accepted suggestion has since been edited manually."
        details="Undoing now will restore the original content from before that suggestion was accepted."
        confirmLabel="Restore Original"
        cancelLabel="Keep Current Text"
        onCancel={() => setUndoConfirmConflict(null)}
        onConfirm={() => {
          onUndoLastSuggestion();
          setUndoConfirmConflict(null);
        }}
      />
    </div>
  );
}
