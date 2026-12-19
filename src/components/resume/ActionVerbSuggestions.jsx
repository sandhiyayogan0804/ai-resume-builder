import { useState } from 'react';
import { Copy, CheckCircle2, AlertCircle } from 'lucide-react';
import { ACTION_VERB_CATEGORIES } from '../../data/actionVerbs';

/**
 * Reusable categorized Action Verb Suggestions panel.
 * Allows users to browse and copy verbs manually without altering meaning.
 */
export default function ActionVerbSuggestions() {
  const [selectedVerb, setSelectedVerb] = useState('');
  const [copyFeedback, setCopyFeedback] = useState(null);

  const handleCopyVerb = async (verb) => {
    setSelectedVerb(verb);
    setCopyFeedback(null);
    try {
      if (!navigator?.clipboard?.writeText) {
        setCopyFeedback({
          ok: false,
          text: `Selected "${verb}". Clipboard API unavailable; copy manually.`,
        });
        return;
      }
      await navigator.clipboard.writeText(verb);
      setCopyFeedback({
        ok: true,
        text: `Copied "${verb}" to clipboard.`,
      });
    } catch {
      setCopyFeedback({
        ok: false,
        text: `Selected "${verb}". Unable to write to clipboard.`,
      });
    }
  };

  return (
    <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4">
      <div>
        <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]">
          Action Verb Suggestions
        </h3>
        <p className="text-xs text-[#6B5B45] mt-0.5">
          Click any verb to copy it for your Work Experience or Project bullets.
          Choose only verbs that accurately reflect your actual role (do not use
          management verbs for purely supporting tasks).
        </p>
      </div>

      {copyFeedback && (
        <div
          role={copyFeedback.ok ? 'status' : 'alert'}
          className={`p-2.5 rounded-sm border text-xs font-medium flex items-center gap-1.5 ${
            copyFeedback.ok
              ? 'bg-[#E8D5A8]/60 border-[#C9A86A] text-[#1A1A1A]'
              : 'bg-[#8B0000]/10 border-[#8B0000] text-[#8B0000]'
          }`}
        >
          {copyFeedback.ok ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#8B0000] shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{copyFeedback.text}</span>
        </div>
      )}

      <div className="space-y-4">
        {ACTION_VERB_CATEGORIES.map((group) => (
          <div
            key={group.category}
            className="bg-[#E8D5A8]/30 border border-[#C9A86A]/70 rounded-sm p-3.5"
          >
            <div className="mb-2">
              <h4 className="text-sm font-bold text-[#1A1A1A]">
                {group.category}
              </h4>
              <p className="text-xs text-[#6B5B45]">{group.description}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {group.verbs.map((verb) => (
                <button
                  key={verb}
                  type="button"
                  onClick={() => handleCopyVerb(verb)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedVerb === verb
                      ? 'bg-[#8B0000] text-[#FFF8E7] border-[#C9A86A]'
                      : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]'
                  }`}
                >
                  <span>{verb}</span>
                  <Copy
                    className={`w-3 h-3 ${
                      selectedVerb === verb ? 'text-[#C9A86A]' : 'text-[#8B0000]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
