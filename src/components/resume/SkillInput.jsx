import { useState } from 'react';
import { Plus, AlertCircle, ArrowRightLeft } from 'lucide-react';
import {
  SKILL_MAX_LENGTH,
  SKILL_PROFICIENCY_OPTIONS,
  SKILL_CATEGORY_LABELS,
  validateSkillName,
  parseCommaSeparatedNames,
  findDuplicateSkillAcrossCategories,
} from '../../utils/validation';

/**
 * Reusable skill addition input supporting:
 * - Single skill entry or comma-separated batch input
 * - Enter key submission
 * - Optional proficiency selector (technical skills & tools)
 * - Case-insensitive duplicate detection with Move-Category prompt
 */
export default function SkillInput({
  categoryKey,
  allSkills,
  includeProficiency,
  placeholder,
  onAddSkills,
  onMoveExistingSkill,
  onPendingInvalidChange,
}) {
  const [inputValue, setInputValue] = useState('');
  const [proficiency, setProficiency] = useState('Not Specified');
  const [error, setError] = useState('');
  const [crossCategoryDuplicate, setCrossCategoryDuplicate] = useState(null);

  const handleSubmit = () => {
    setError('');
    setCrossCategoryDuplicate(null);

    const raw = inputValue;
    if (!raw.trim()) {
      setError('Skill name is required.');
      onPendingInvalidChange?.(true);
      return;
    }

    const candidates = parseCommaSeparatedNames(raw);
    if (candidates.length === 0) {
      setError('Please enter at least one valid skill name.');
      onPendingInvalidChange?.(true);
      return;
    }

    const validToAdd = [];
    const seenBatch = new Set();
    const skippedDuplicates = [];
    let firstCrossDuplicate = null;

    for (const candidate of candidates) {
      const nameErr = validateSkillName(candidate);
      if (nameErr) {
        setError(nameErr);
        onPendingInvalidChange?.(true);
        return;
      }

      const lower = candidate.toLowerCase();
      if (seenBatch.has(lower)) {
        skippedDuplicates.push(candidate);
        continue;
      }

      const dup = findDuplicateSkillAcrossCategories(allSkills, candidate);
      if (dup) {
        if (dup.categoryKey === categoryKey) {
          skippedDuplicates.push(dup.entry.name);
        } else {
          if (!firstCrossDuplicate) {
            firstCrossDuplicate = {
              entry: dup.entry,
              fromCategory: dup.categoryKey,
            };
          }
          skippedDuplicates.push(
            `${dup.entry.name} (in ${SKILL_CATEGORY_LABELS[dup.categoryKey]})`
          );
        }
        continue;
      }

      seenBatch.add(lower);
      validToAdd.push({ name: candidate, proficiency });
    }

    if (validToAdd.length > 0) {
      onAddSkills(categoryKey, validToAdd);
      setInputValue('');
      setProficiency('Not Specified');
      onPendingInvalidChange?.(false);
    }

    if (skippedDuplicates.length > 0) {
      if (firstCrossDuplicate && candidates.length === 1) {
        setCrossCategoryDuplicate(firstCrossDuplicate);
        setError(
          `"${firstCrossDuplicate.entry.name}" already exists in ${SKILL_CATEGORY_LABELS[firstCrossDuplicate.fromCategory]}.`
        );
      } else {
        setError(
          `Duplicate skill(s) skipped: ${skippedDuplicates.join(', ')}.`
        );
      }
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor={`skill-input-${categoryKey}`}
              className="text-xs font-medium text-[#6B5B45]"
            >
              Add one or comma-separated skills (Press Enter to add)
            </label>
            <span className="text-[11px] text-[#6B5B45]">
              {inputValue.trim().length}/{SKILL_MAX_LENGTH} max per skill
            </span>
          </div>
          <input
            id={`skill-input-${categoryKey}`}
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              if (error) setError('');
              if (crossCategoryDuplicate) setCrossCategoryDuplicate(null);
              onPendingInvalidChange?.(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder={placeholder}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `skill-err-${categoryKey}` : undefined}
            className={`w-full px-3.5 py-2 text-sm bg-white border rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none ${
              error
                ? 'border-[#8B0000] focus:border-[#8B0000]'
                : 'border-[#C9A86A] focus:border-[#8B0000]'
            }`}
          />
        </div>

        {includeProficiency && (
          <div className="sm:w-40 shrink-0">
            <label
              htmlFor={`skill-prof-${categoryKey}`}
              className="block text-xs font-medium text-[#6B5B45] mb-1"
            >
              Proficiency (Optional)
            </label>
            <select
              id={`skill-prof-${categoryKey}`}
              value={proficiency}
              onChange={(e) => setProficiency(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
            >
              {SKILL_PROFICIENCY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="sm:pt-5 shrink-0">
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
            <span>Add Skill</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          id={`skill-err-${categoryKey}`}
          role="alert"
          className="text-xs font-medium text-[#8B0000] flex flex-wrap items-center gap-2"
        >
          <span className="inline-flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </span>

          {crossCategoryDuplicate && onMoveExistingSkill && (
            <button
              type="button"
              onClick={() => {
                onMoveExistingSkill(
                  crossCategoryDuplicate.entry.id,
                  crossCategoryDuplicate.fromCategory,
                  categoryKey,
                  {
                    name: crossCategoryDuplicate.entry.name,
                    proficiency: includeProficiency ? proficiency : undefined,
                  }
                );
                setInputValue('');
                setError('');
                setCrossCategoryDuplicate(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold cursor-pointer"
            >
              <ArrowRightLeft className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
              <span>Move to {SKILL_CATEGORY_LABELS[categoryKey]}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
