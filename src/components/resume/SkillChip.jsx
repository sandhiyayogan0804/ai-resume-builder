import { useState } from 'react';
import {
  X,
  Edit2,
  Check,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  SKILL_MAX_LENGTH,
  SKILL_PROFICIENCY_OPTIONS,
  SKILL_CATEGORY_KEYS,
  SKILL_CATEGORY_LABELS,
  validateSkillName,
  findDuplicateSkillAcrossCategories,
} from '../../utils/validation';

/**
 * Vintage Luxury editable skill chip with cream background, gold border,
 * maroon remove icon, optional proficiency selector, category move control,
 * and accessible Move Left/Up & Right/Down reordering buttons.
 */
export default function SkillChip({
  skill,
  categoryKey,
  allSkills,
  includeProficiency,
  index,
  totalCount,
  onUpdateSkill,
  onMoveCategory,
  onRemove,
  onMoveOrder,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(skill.name);
  const [draftProficiency, setDraftProficiency] = useState(
    skill.proficiency || 'Not Specified'
  );
  const [targetCategory, setTargetCategory] = useState(categoryKey);
  const [editError, setEditError] = useState('');

  const handleSaveEdit = () => {
    const trimmed = draftName.trim();
    const nameErr = validateSkillName(trimmed);
    if (nameErr) {
      setEditError(nameErr);
      return;
    }

    const dup = findDuplicateSkillAcrossCategories(allSkills, trimmed, {
      excludeId: skill.id,
    });
    if (dup) {
      setEditError(
        `"${dup.entry.name}" already exists in ${SKILL_CATEGORY_LABELS[dup.categoryKey]}.`
      );
      return;
    }

    setEditError('');
    if (targetCategory !== categoryKey) {
      onMoveCategory(skill.id, categoryKey, targetCategory, {
        name: trimmed,
        proficiency:
          targetCategory === 'softSkills' ? undefined : draftProficiency,
      });
    } else {
      onUpdateSkill(skill.id, {
        name: trimmed,
        ...(includeProficiency ? { proficiency: draftProficiency } : {}),
      });
    }
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="w-full sm:w-auto min-w-[260px] bg-[#FFF8E7] border-2 border-[#8B0000] rounded-sm p-3 shadow-sm space-y-2">
        <div className="flex items-center gap-2">
          <label htmlFor={`edit-skill-${skill.id}`} className="sr-only">
            Edit skill name
          </label>
          <input
            id={`edit-skill-${skill.id}`}
            type="text"
            maxLength={SKILL_MAX_LENGTH}
            value={draftName}
            onChange={(e) => {
              setDraftName(e.target.value);
              if (editError) setEditError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSaveEdit();
              } else if (e.key === 'Escape') {
                setIsEditing(false);
                setDraftName(skill.name);
                setDraftProficiency(skill.proficiency || 'Not Specified');
                setTargetCategory(categoryKey);
                setEditError('');
              }
            }}
            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
          />
          <button
            type="button"
            onClick={handleSaveEdit}
            aria-label="Save skill changes"
            className="p-1.5 rounded-sm bg-[#8B0000] text-[#FFF8E7] hover:bg-[#680000] cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsEditing(false);
              setDraftName(skill.name);
              setDraftProficiency(skill.proficiency || 'Not Specified');
              setTargetCategory(categoryKey);
              setEditError('');
            }}
            aria-label="Cancel editing skill"
            className="p-1.5 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 text-[#1A1A1A] hover:bg-[#E8D5A8] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label htmlFor={`move-cat-${skill.id}`} className="sr-only">
              Category
            </label>
            <select
              id={`move-cat-${skill.id}`}
              value={targetCategory}
              onChange={(e) => setTargetCategory(e.target.value)}
              className="w-full px-2 py-1 text-xs bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A]"
            >
              {SKILL_CATEGORY_KEYS.map((key) => (
                <option key={key} value={key}>
                  {SKILL_CATEGORY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          {targetCategory !== 'softSkills' && (
            <div>
              <label htmlFor={`edit-prof-${skill.id}`} className="sr-only">
                Proficiency level
              </label>
              <select
                id={`edit-prof-${skill.id}`}
                value={draftProficiency}
                onChange={(e) => setDraftProficiency(e.target.value)}
                className="w-full px-2 py-1 text-xs bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A]"
              >
                {SKILL_PROFICIENCY_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {editError && (
          <p role="alert" className="text-[11px] font-medium text-[#8B0000] flex items-center gap-1">
            <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{editError}</span>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] shadow-sm text-xs text-[#1A1A1A] max-w-full">
      <span className="font-medium break-words">{skill.name}</span>

      {includeProficiency &&
        skill.proficiency &&
        skill.proficiency !== 'Not Specified' && (
          <span className="text-[11px] px-1.5 py-0.5 rounded-sm bg-[#E8D5A8]/80 text-[#6B5B45] border border-[#C9A86A]/60">
            {skill.proficiency}
          </span>
        )}

      <div className="inline-flex items-center gap-0.5 ml-1 pl-1.5 border-l border-[#C9A86A]/60">
        <button
          type="button"
          onClick={() => onMoveOrder(index, index - 1)}
          disabled={index === 0}
          aria-label={`Move ${skill.name} earlier`}
          title="Move Earlier"
          className="p-1 rounded-sm text-[#6B5B45] hover:text-[#1A1A1A] hover:bg-[#E8D5A8]/70 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <ArrowLeft className="w-3 h-3" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onMoveOrder(index, index + 1)}
          disabled={index === totalCount - 1}
          aria-label={`Move ${skill.name} later`}
          title="Move Later"
          className="p-1 rounded-sm text-[#6B5B45] hover:text-[#1A1A1A] hover:bg-[#E8D5A8]/70 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <ArrowRight className="w-3 h-3" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => {
            setDraftName(skill.name);
            setDraftProficiency(skill.proficiency || 'Not Specified');
            setTargetCategory(categoryKey);
            setEditError('');
            setIsEditing(true);
          }}
          aria-label={`Edit ${skill.name}`}
          title="Edit skill"
          className="p-1 rounded-sm text-[#6B5B45] hover:text-[#1A1A1A] hover:bg-[#E8D5A8]/70 cursor-pointer"
        >
          <Edit2 className="w-3 h-3" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onRemove(skill.id)}
          aria-label={`Remove ${skill.name}`}
          title="Remove skill"
          className="p-1 rounded-sm text-[#8B0000] hover:bg-[#8B0000] hover:text-[#FFF8E7] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
