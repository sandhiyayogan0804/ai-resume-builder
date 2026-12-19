import { useState } from 'react';
import {
  Plus,
  X,
  Edit2,
  Check,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  SKILL_MAX_LENGTH,
  validateSkillName,
  parseCommaSeparatedNames,
} from '../../utils/validation';

/**
 * Reusable Technology chip editor for a project entry.
 * Supports single/comma-separated additions, Enter key submission,
 * optional explicit selection from previously saved Skills, inline edit,
 * remove, reorder, and case-insensitive duplicate prevention.
 */
export default function ProjectTechnologyInput({
  projectId,
  technologies,
  savedSkills,
  onChange,
}) {
  const [inputVal, setInputVal] = useState('');
  const [error, setError] = useState('');

  const [editingIdx, setEditingIdx] = useState(null);
  const [editVal, setEditVal] = useState('');
  const [editErr, setEditErr] = useState('');

  const list = Array.isArray(technologies) ? technologies : [];

  // Build unique selectable saved skill candidates from Technical Skills & Tools
  const savedSkillCandidates = (() => {
    const raw = [
      ...(Array.isArray(savedSkills?.technicalSkills)
        ? savedSkills.technicalSkills
        : []),
      ...(Array.isArray(savedSkills?.toolsAndTechnologies)
        ? savedSkills.toolsAndTechnologies
        : []),
    ];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      const name = typeof item?.name === 'string' ? item.name.trim() : '';
      if (!name) continue;
      const lower = name.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        out.push(name);
      }
    }
    return out;
  })();

  const hasTechCaseInsensitive = (candidate, excludeIdx = -1) => {
    const target = candidate.trim().toLowerCase();
    return list.some(
      (item, idx) => idx !== excludeIdx && item.trim().toLowerCase() === target
    );
  };

  const handleAdd = () => {
    setError('');
    if (!inputVal.trim()) {
      setError('Technology name cannot be empty.');
      return;
    }

    const candidates = parseCommaSeparatedNames(inputVal);
    if (candidates.length === 0) {
      setError('Enter at least one valid technology name.');
      return;
    }

    const nextAdditions = [];
    const seenBatch = new Set();
    const duplicates = [];

    for (const candidate of candidates) {
      const err = validateSkillName(candidate);
      if (err) {
        setError(err);
        return;
      }

      const lower = candidate.toLowerCase();
      if (seenBatch.has(lower) || hasTechCaseInsensitive(candidate)) {
        duplicates.push(candidate);
        continue;
      }

      seenBatch.add(lower);
      nextAdditions.push(candidate);
    }

    if (nextAdditions.length > 0) {
      onChange([...list, ...nextAdditions]);
      setInputVal('');
    }

    if (duplicates.length > 0) {
      setError(`Duplicate technology skipped: ${duplicates.join(', ')}.`);
    }
  };

  const handleAddFromSaved = (name) => {
    setError('');
    if (hasTechCaseInsensitive(name)) {
      setError(`"${name}" is already added to this project.`);
      return;
    }
    onChange([...list, name]);
  };

  const handleSaveEdit = (idx) => {
    const trimmed = editVal.trim();
    const err = validateSkillName(trimmed);
    if (err) {
      setEditErr(err);
      return;
    }
    if (hasTechCaseInsensitive(trimmed, idx)) {
      setEditErr(`"${trimmed}" is already in this project's technologies.`);
      return;
    }

    onChange(list.map((item, i) => (i === idx ? trimmed : item)));
    setEditingIdx(null);
    setEditErr('');
  };

  const handleMove = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= list.length) return;
    const copy = [...list];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    onChange(copy);
  };

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label
            htmlFor={`prj-tech-input-${projectId}`}
            className="text-sm font-medium text-[#1A1A1A]"
          >
            Technologies Used{' '}
            <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
          </label>
          <span className="text-[11px] text-[#6B5B45]">
            Comma-separated or Enter key ({SKILL_MAX_LENGTH} chars max)
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id={`prj-tech-input-${projectId}`}
            type="text"
            value={inputVal}
            onChange={(e) => {
              setInputVal(e.target.value);
              if (error) setError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAdd();
              }
            }}
            placeholder="e.g., React.js, Node.js, C++, PostgreSQL"
            className={`flex-1 px-3.5 py-2 text-sm bg-white border rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none ${
              error
                ? 'border-[#8B0000] focus:border-[#8B0000]'
                : 'border-[#C9A86A] focus:border-[#8B0000]'
            }`}
          />
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-1.5 text-xs font-medium text-[#8B0000] flex items-center gap-1"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>

      {/* Selected Technology Chips */}
      {list.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {list.map((tech, idx) =>
            editingIdx === idx ? (
              <div
                key={`${projectId}-tech-edit-${idx}`}
                className="inline-flex flex-col gap-1 bg-[#FFF8E7] border-2 border-[#8B0000] rounded-sm p-2"
              >
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    maxLength={SKILL_MAX_LENGTH}
                    value={editVal}
                    onChange={(e) => {
                      setEditVal(e.target.value);
                      if (editErr) setEditErr('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveEdit(idx);
                      } else if (e.key === 'Escape') {
                        setEditingIdx(null);
                        setEditErr('');
                      }
                    }}
                    aria-label="Edit technology name"
                    className="w-36 px-2 py-1 text-xs bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A]"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(idx)}
                    aria-label="Save technology"
                    className="p-1 rounded-sm bg-[#8B0000] text-[#FFF8E7] cursor-pointer"
                  >
                    <Check className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingIdx(null);
                      setEditErr('');
                    }}
                    aria-label="Cancel editing technology"
                    className="p-1 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 text-[#1A1A1A] cursor-pointer"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
                {editErr && (
                  <span role="alert" className="text-[11px] text-[#8B0000]">
                    {editErr}
                  </span>
                )}
              </div>
            ) : (
              <div
                key={`${projectId}-tech-${idx}-${tech}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-xs text-[#1A1A1A] shadow-sm"
              >
                <span className="font-medium break-words">{tech}</span>
                <div className="inline-flex items-center gap-0.5 pl-1 border-l border-[#C9A86A]/60">
                  <button
                    type="button"
                    onClick={() => handleMove(idx, idx - 1)}
                    disabled={idx === 0}
                    aria-label={`Move ${tech} left`}
                    className="p-0.5 text-[#6B5B45] hover:text-[#1A1A1A] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(idx, idx + 1)}
                    disabled={idx === list.length - 1}
                    aria-label={`Move ${tech} right`}
                    className="p-0.5 text-[#6B5B45] hover:text-[#1A1A1A] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingIdx(idx);
                      setEditVal(tech);
                      setEditErr('');
                    }}
                    aria-label={`Edit ${tech}`}
                    className="p-0.5 text-[#6B5B45] hover:text-[#1A1A1A] cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(list.filter((_, i) => i !== idx))}
                    aria-label={`Remove ${tech}`}
                    className="p-0.5 text-[#8B0000] hover:bg-[#8B0000] hover:text-[#FFF8E7] rounded-sm cursor-pointer"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* Optional Explicit Pick from Saved Skills */}
      {savedSkillCandidates.length > 0 && (
        <div className="pt-2 border-t border-[#C9A86A]/45">
          <p className="text-xs font-medium text-[#6B5B45] mb-1.5">
            Select from your saved Skills (click to add):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {savedSkillCandidates.map((skillName) => {
              const alreadyAdded = hasTechCaseInsensitive(skillName);
              return (
                <button
                  key={skillName}
                  type="button"
                  onClick={() => handleAddFromSaved(skillName)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm text-xs border transition-colors cursor-pointer ${
                    alreadyAdded
                      ? 'bg-[#E8D5A8] border-[#C9A86A] text-[#6B5B45]'
                      : 'bg-[#FFF8E7] border-[#C9A86A]/80 text-[#1A1A1A] hover:bg-[#E8D5A8]'
                  }`}
                >
                  <Plus
                    className={`w-3 h-3 ${
                      alreadyAdded ? 'text-[#6B5B45]' : 'text-[#8B0000]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{skillName}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
