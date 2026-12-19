import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Debounced auto-save hook that tracks real save states:
 * 'idle' | 'unsaved' | 'saving' | 'saved' | 'error'
 *
 * Avoids duplicate Local Storage writes by comparing serialized snapshots,
 * preserves in-memory data on failure, and warns before unload if unsaved changes remain.
 */
export function useResumeAutoSave({
  data,
  initialSnapshot,
  enabled = true,
  delayMs = 900,
  onSave,
  extractSavedSnapshot,
}) {
  const [saveState, setSaveState] = useState(() =>
    initialSnapshot !== null && initialSnapshot !== undefined ? 'saved' : 'idle'
  );
  const [saveError, setSaveError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState(null);

  const lastSavedJsonRef = useRef(
    initialSnapshot !== null && initialSnapshot !== undefined
      ? JSON.stringify(initialSnapshot)
      : ''
  );
  const timerRef = useRef(null);
  const isMountedRef = useRef(true);
  const latestDataRef = useRef(data);

  latestDataRef.current = data;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  /**
   * Re-synchronizes baseline snapshot when loading a resume or switching sections.
   */
  const resetBaseline = useCallback((snapshot) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const hasSnap = snapshot !== null && snapshot !== undefined;
    lastSavedJsonRef.current = hasSnap ? JSON.stringify(snapshot) : '';
    setSaveState(hasSnap ? 'saved' : 'idle');
    setSaveError('');
  }, []);

  const executeSave = useCallback(
    async (payload, options = {}) => {
      if (!enabled || !onSave) return { ok: false, error: 'Saving disabled.' };

      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      const serialized = JSON.stringify(payload);
      if (!options.force && serialized === lastSavedJsonRef.current) {
        setSaveState('saved');
        return { ok: true, skipped: true };
      }

      setSaveState('saving');
      setSaveError('');

      const result = await onSave(payload, options);

      if (!isMountedRef.current) return result;

      if (result?.ok) {
        const snapshot = extractSavedSnapshot
          ? extractSavedSnapshot(result.resume, payload)
          : payload;
        lastSavedJsonRef.current = JSON.stringify(snapshot);
        setSaveState('saved');
        setSaveError('');
        setLastSavedAt(new Date());
      } else {
        setSaveState('error');
        setSaveError(
          result?.error || 'Unable to save draft to Local Storage.'
        );
      }

      return result;
    },
    [enabled, onSave, extractSavedSnapshot]
  );

  // Trigger debounced auto-save when data diverges from last persisted snapshot
  useEffect(() => {
    if (!enabled) return undefined;

    const currentJson = JSON.stringify(data);
    if (currentJson === lastSavedJsonRef.current) {
      return undefined;
    }

    setSaveState('unsaved');
    setSaveError('');

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      executeSave(latestDataRef.current);
    }, delayMs);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [data, enabled, delayMs, executeSave]);

  const hasUnsavedChanges =
    enabled &&
    (saveState === 'unsaved' || saveState === 'saving' || saveState === 'error');

  // Warn user before closing/reloading tab with unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return undefined;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const saveNow = useCallback(
    (options = {}) => executeSave(latestDataRef.current, options),
    [executeSave]
  );

  return {
    saveState,
    saveError,
    lastSavedAt,
    hasUnsavedChanges,
    saveNow,
    resetBaseline,
  };
}
