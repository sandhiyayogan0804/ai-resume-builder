import { useMemo, useCallback } from 'react';
import {
  applyPresetToCustomization,
  createDefaultCustomization,
  validateAndNormalizeCustomization,
} from '../utils/customizationValidation';
import { resolveResumeStyles } from '../utils/resumeStyleResolver';

/**
 * Provides controlled helpers for editing `resume.customization` safely,
 * computing resolved HTML/PDF tokens, and resetting cleanly without touching
 * `selectedTemplateId` or user content.
 */
export function useResumeCustomization({
  customization,
  templateId,
  personalInformation,
  onChangeCustomization,
}) {
  const validation = useMemo(
    () => validateAndNormalizeCustomization(customization),
    [customization]
  );

  const resolved = useMemo(
    () =>
      resolveResumeStyles({
        customization: validation.customization,
        templateId,
        personalInformation,
      }),
    [validation.customization, templateId, personalInformation]
  );

  const applyPreset = useCallback(
    (presetId) => {
      const next = applyPresetToCustomization(
        validation.customization,
        presetId
      );
      onChangeCustomization?.(next);
    },
    [validation.customization, onChangeCustomization]
  );

  const updateSection = useCallback(
    (groupKey, patch) => {
      const current = validation.customization;
      const merged =
        groupKey === 'marginsMm'
          ? {
              ...current,
              presetId: 'template-default',
              layout: {
                ...current.layout,
                marginsMm: {
                  ...current.layout.marginsMm,
                  ...patch,
                },
              },
            }
          : {
              ...current,
              presetId:
                current.presetId === 'template-default'
                  ? 'template-default'
                  : current.presetId,
              [groupKey]: {
                ...current[groupKey],
                ...patch,
              },
            };

      const next = validateAndNormalizeCustomization(merged).customization;
      onChangeCustomization?.(next);
    },
    [validation.customization, onChangeCustomization]
  );

  const resetCustomization = useCallback(() => {
    onChangeCustomization?.(createDefaultCustomization());
  }, [onChangeCustomization]);

  return {
    customization: validation.customization,
    isCustomized: validation.isCustomized,
    warnings: resolved.conflictWarnings,
    resolved,
    applyPreset,
    updateSection,
    resetCustomization,
  };
}
