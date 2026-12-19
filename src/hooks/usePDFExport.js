import { useState, useRef, useEffect, useCallback } from 'react';
import {
  generateResumePdf,
  recordExportHistoryEvent,
} from '../services/pdfExportService';
import { sanitizePdfFileName } from '../utils/fileNameUtils';

/**
 * Orchestrates local client-side PDF generation, Object URL lifecycle cleanup,
 * duplicate click guarding, actual status reporting, and metadata persistence.
 *
 * States: 'ready' | 'validating' | 'generating' | 'pdf_ready' | 'download_initiated' | 'error'
 */
export function usePDFExport({
  userId,
  resumeId,
  resumeFingerprint,
  isTemplateValid,
  onPersistBeforeExport,
  onRecordExportMetadata,
}) {
  const [status, setStatus] = useState('ready');
  const [errorMessage, setErrorMessage] = useState('');
  const [statusDetail, setStatusDetail] = useState('');
  const [limitationWarnings, setLimitationWarnings] = useState([]);
  const [generatedPdf, setGeneratedPdf] = useState(null);
  const [storageWarning, setStorageWarning] = useState('');

  const objectUrlRef = useRef(null);
  const inFlightRef = useRef(false);

  const revokeCurrentUrl = useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }, []);

  // Cleanup temporary Object URLs on unmount
  useEffect(() => () => revokeCurrentUrl(), [revokeCurrentUrl]);

  // Invalidate temporary generated PDF preview when resume content/template changes
  useEffect(() => {
    if (
      generatedPdf &&
      generatedPdf.resumeFingerprint &&
      generatedPdf.resumeFingerprint !== resumeFingerprint
    ) {
      revokeCurrentUrl();
      setGeneratedPdf(null);
      setStatus('ready');
      setStatusDetail('');
    }
  }, [resumeFingerprint, generatedPdf, revokeCurrentUrl]);

  const generateAndDownload = useCallback(
    async ({ resumeSnapshot, selectedTemplateId, rawFileName, validationResult, triggerDownload = true }) => {
      if (inFlightRef.current) return { ok: false, duplicateBlocked: true };

      inFlightRef.current = true;
      setErrorMessage('');
      setStorageWarning('');
      setLimitationWarnings([]);
      setStatus('validating');
      setStatusDetail('Validating resume before export...');

      try {
        if (!validationResult?.canExport) {
          setStatus('error');
          setErrorMessage(
            validationResult?.blockingError ||
              'Resume cannot be exported because it contains no visible content.'
          );
          return { ok: false };
        }

        if (!isTemplateValid && selectedTemplateId) {
          setStatus('error');
          setErrorMessage(
            `The selected template (${selectedTemplateId}) is unavailable for PDF generation. Switch templates or use Browser Print / Save as PDF.`
          );
          return { ok: false };
        }

        // Persist pending in-memory changes safely before export if handler supplied
        if (typeof onPersistBeforeExport === 'function') {
          const saveRes = await onPersistBeforeExport();
          if (saveRes && !saveRes.ok) {
            setStorageWarning(
              saveRes.error ||
                'Draft changes could not be saved to Local Storage, exporting current in-memory resume.'
            );
          }
        }

        setStatus('generating');
        setStatusDetail('Generating A4 black-and-white PDF document...');

        const genRes = await generateResumePdf({
          resumeData: resumeSnapshot,
          selectedTemplateId,
        });

        if (!genRes.ok) {
          setStatus('error');
          setErrorMessage(genRes.error || 'Unable to generate PDF document.');
          setStatusDetail('');
          return { ok: false };
        }

        const safeFileName = sanitizePdfFileName(rawFileName, resumeSnapshot?.title || 'Resume');

        revokeCurrentUrl();
        const nextUrl = URL.createObjectURL(genRes.blob);
        objectUrlRef.current = nextUrl;

        const nowDownload = triggerDownload ? new Date().toISOString() : null;

        const meta = {
          fileName: safeFileName,
          templateId: genRes.templateId,
          templateName: genRes.templateName,
          fileSizeBytes: genRes.fileSizeBytes,
          pageCount: genRes.pageCount,
          generatedAt: genRes.generatedAt,
          downloadInitiatedAt: nowDownload,
          resumeFingerprint,
          objectUrl: nextUrl,
        };

        setGeneratedPdf(meta);
        setLimitationWarnings(genRes.warnings || []);

        if (triggerDownload) {
          const link = document.createElement('a');
          link.href = nextUrl;
          link.download = safeFileName;
          link.rel = 'noopener';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          setStatus('download_initiated');
          setStatusDetail(
            'Your PDF has been generated and download initiated by your browser.'
          );
        } else {
          setStatus('pdf_ready');
          setStatusDetail('Your PDF has been generated.');
        }

        recordExportHistoryEvent({
          userId,
          resumeId,
          fileName: safeFileName,
          templateId: genRes.templateId,
          fileSizeBytes: genRes.fileSizeBytes,
          pageCount: genRes.pageCount,
          generatedAt: genRes.generatedAt,
          downloadInitiatedAt: nowDownload,
          resumeFingerprint,
          exportMethod: 'react-pdf',
        });

        if (typeof onRecordExportMetadata === 'function') {
          await onRecordExportMetadata(meta);
        }

        return { ok: true, meta };
      } catch (err) {
        setStatus('error');
        setErrorMessage(
          err?.message || 'Unexpected error during PDF generation.'
        );
        setStatusDetail('');
        return { ok: false };
      } finally {
        inFlightRef.current = false;
      }
    },
    [
      userId,
      resumeId,
      resumeFingerprint,
      isTemplateValid,
      onPersistBeforeExport,
      onRecordExportMetadata,
      revokeCurrentUrl,
    ]
  );

  return {
    status,
    errorMessage,
    statusDetail,
    limitationWarnings,
    storageWarning,
    generatedPdf,
    isGenerating: status === 'validating' || status === 'generating',
    generateAndDownload,
  };
}
