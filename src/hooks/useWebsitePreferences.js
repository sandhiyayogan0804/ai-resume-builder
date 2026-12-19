import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  DEFAULT_WEBSITE_PREFERENCES,
  validateWebsitePreferences,
} from '../utils/customizationValidation';
import {
  getWebsitePreferences,
  saveWebsitePreferences,
} from '../services/resumeService';

/**
 * Manages independent website appearance preferences per authenticated demo user.
 * Never affects resume document styles, ATS scores, or exported PDFs.
 */
export function useWebsitePreferences(userId) {
  const [preferences, setPreferences] = useState(() => ({
    ...DEFAULT_WEBSITE_PREFERENCES,
  }));
  const [storageWarning, setStorageWarning] = useState('');

  useEffect(() => {
    if (!userId) {
      setPreferences({ ...DEFAULT_WEBSITE_PREFERENCES });
      return;
    }
    const res = getWebsitePreferences(userId);
    setPreferences(res.preferences || { ...DEFAULT_WEBSITE_PREFERENCES });
    if (!res.ok && res.error) {
      setStorageWarning(res.error);
    } else {
      setStorageWarning('');
    }
  }, [userId]);

  const updatePreferences = useCallback(
    (updater) => {
      setStorageWarning('');
      setPreferences((prev) => {
        const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
        const normalized = validateWebsitePreferences({ ...prev, ...nextRaw });
        if (userId) {
          const saveRes = saveWebsitePreferences(userId, normalized);
          if (!saveRes.ok && saveRes.error) {
            setStorageWarning(saveRes.error);
          }
        }
        return normalized;
      });
    },
    [userId]
  );

  const resetPreferences = useCallback(() => {
    updatePreferences({ ...DEFAULT_WEBSITE_PREFERENCES });
  }, [updatePreferences]);

  const rootClasses = useMemo(() => {
    const classes = [];
    if (preferences.density === 'compact') classes.push('ui-density-compact');
    if (preferences.textSize === 'small') classes.push('ui-text-small');
    if (preferences.textSize === 'large') classes.push('ui-text-large');
    if (preferences.reducedMotion) classes.push('ui-reduced-motion');
    return classes.join(' ');
  }, [preferences]);

  return {
    preferences,
    updatePreferences,
    resetPreferences,
    rootClasses,
    storageWarning,
  };
}
