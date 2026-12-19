import { useState } from 'react';
import { Lightbulb, Plus, X, AlertCircle } from 'lucide-react';
import { TARGET_ROLE_SUGGESTIONS } from '../../data/skillSuggestions';
import {
  SKILL_CATEGORY_LABELS,
  findDuplicateSkillAcrossCategories,
} from '../../utils/validation';

/**
 * Rule-based Predefined Skill Suggestions panel.
 * Clearly labeled as predefined reference suggestions (not AI-generated).
 * Users select, review, and manually add chosen skills or dismiss the panel.
 */
export default function SkillSuggestions({ allSkills, onAddMultipleByCategory }) {
  const [dismissed, setDismissed] = useState(false);
  const [selectedRole, setSelectedRole] = useState('Frontend Developer');
  const [checkedMap, setCheckedMap] = useState({});
  const [feedback, setFeedback] = useState('');

  if (dismissed) {
    return (
      <div className="bg-[#E8D5A8]/40 border border-[#C9A86A] rounded-sm px-4 py-3 flex items-center justify-between gap-3">
        <span className="text-xs text-[#6B5B45]">
          Predefined Skill Suggestions panel dismissed.
        </span>
        <button
          type="button"
          onClick={() => setDismissed(false)}
          className="text-xs font-semibold text-[#8B0000] hover:underline cursor-pointer"
        >
          Show Suggestions
        </button>
      </div>
    );
  }

  const roleConfig =
    TARGET_ROLE_SUGGESTIONS.find((r) => r.role === selectedRole) ||
    TARGET_ROLE_SUGGESTIONS[0];

  const selectedItems = roleConfig.suggestions.filter(
    (s) => checkedMap[`${s.category}:${s.name}`]
  );

  const handleToggle = (item) => {
    const key = `${item.category}:${item.name}`;
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
    if (feedback) setFeedback('');
  };

  const handleAddSelected = () => {
    if (selectedItems.length === 0) {
      setFeedback('Select one or more suggestions above before adding.');
      return;
    }

    const grouped = {
      technicalSkills: [],
      softSkills: [],
      toolsAndTechnologies: [],
    };
    const skipped = [];

    for (const item of selectedItems) {
      const dup = findDuplicateSkillAcrossCategories(allSkills, item.name);
      if (dup) {
        skipped.push(
          `${dup.entry.name} (in ${SKILL_CATEGORY_LABELS[dup.categoryKey]})`
        );
        continue;
      }
      grouped[item.category].push({
        name: item.name,
        proficiency: 'Not Specified',
      });
    }

    const addedCount =
      grouped.technicalSkills.length +
      grouped.softSkills.length +
      grouped.toolsAndTechnologies.length;

    if (addedCount > 0) {
      onAddMultipleByCategory(grouped);
    }

    setCheckedMap({});
    if (skipped.length > 0 && addedCount > 0) {
      setFeedback(
        `Added ${addedCount} skill(s). Skipped existing duplicate(s): ${skipped.join(', ')}.`
      );
    } else if (skipped.length > 0) {
      setFeedback(`Already present in your resume: ${skipped.join(', ')}.`);
    } else {
      setFeedback(`Added ${addedCount} selected skill(s) to your resume.`);
    }
  };

  return (
    <section
      aria-labelledby="predefined-suggestions-heading"
      className="bg-[#E8D5A8]/55 border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] flex items-center justify-center text-[#8B0000] shrink-0 mt-0.5">
            <Lightbulb className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="predefined-suggestions-heading"
              className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-bold text-[#1A1A1A]"
            >
              Predefined Skill Suggestions
            </h2>
            <p className="text-xs text-[#6B5B45]">
              Rule-based reference list by target role (not AI-generated and not
              mandatory). Review and select only the skills you genuinely have.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss predefined skill suggestions"
          title="Dismiss"
          className="p-1.5 rounded-sm text-[#6B5B45] hover:text-[#1A1A1A] hover:bg-[#FFF8E7]/70 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="sm:w-64">
          <label
            htmlFor="target-role-select"
            className="block text-xs font-semibold text-[#1A1A1A] mb-1"
          >
            Target Job Role
          </label>
          <select
            id="target-role-select"
            value={selectedRole}
            onChange={(e) => {
              setSelectedRole(e.target.value);
              setCheckedMap({});
              setFeedback('');
            }}
            className="w-full px-3 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
          >
            {TARGET_ROLE_SUGGESTIONS.map((item) => (
              <option key={item.role} value={item.role}>
                {item.role}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleAddSelected}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-xs sm:text-sm font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
          <span>Add Selected ({selectedItems.length})</span>
        </button>
      </div>

      {/* Selectable Checkboxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
        {roleConfig.suggestions.map((item) => {
          const key = `${item.category}:${item.name}`;
          const dup = findDuplicateSkillAcrossCategories(allSkills, item.name);
          const isChecked = Boolean(checkedMap[key]);

          return (
            <label
              key={key}
              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-sm border text-xs cursor-pointer transition-colors ${
                dup
                  ? 'bg-[#FFF8E7]/60 border-[#C9A86A]/60 text-[#6B5B45]'
                  : isChecked
                    ? 'bg-[#FFF8E7] border-[#8B0000] text-[#1A1A1A]'
                    : 'bg-[#FFF8E7] border-[#C9A86A] text-[#1A1A1A] hover:bg-[#FFF8E7]/80'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={Boolean(dup)}
                  onChange={() => handleToggle(item)}
                  className="w-3.5 h-3.5 accent-[#8B0000] cursor-pointer disabled:cursor-not-allowed"
                />
                <span className="font-medium truncate">{item.name}</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#6B5B45] shrink-0">
                {dup
                  ? 'Added'
                  : item.category === 'technicalSkills'
                    ? 'Tech'
                    : item.category === 'softSkills'
                      ? 'Soft'
                      : 'Tool'}
              </span>
            </label>
          );
        })}
      </div>

      {feedback && (
        <p
          role="status"
          className="text-xs font-medium text-[#1A1A1A] flex items-center gap-1.5"
        >
          <AlertCircle className="w-3.5 h-3.5 text-[#8B0000] shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </p>
      )}
    </section>
  );
}
