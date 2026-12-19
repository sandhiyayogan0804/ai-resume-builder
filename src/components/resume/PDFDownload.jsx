import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import '../../styles/resumePrint.css';
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
  isValidTemplateId,
} from '../../data/resumeTemplates';
import { isPdfTemplateSupported } from '../../data/pdfTemplateRegistry';
import { buildDefaultPdfFileName } from '../../utils/fileNameUtils';
import { validateResumeForPdfExport } from '../../utils/pdfValidation';
import { computeResumeContentFingerprint } from '../../utils/resumeFingerprint';
import { usePDFExport } from '../../hooks/usePDFExport';
import {
  getExportHistoryForResume,
  clearExportHistoryForResume,
} from '../../services/pdfExportService';
import ResumeTemplateRenderer from './ResumeTemplateRenderer';
import PDFDownloadPanel from './PDFDownloadPanel';

/**
 * Orchestrates Module 13 PDF export, print-only portal rendering,
 * validation, file naming, and export history for both ResumeBuilder and PDFDownloadPage.
 */
export default function PDFDownload({
  userId,
  resumeId,
  resumeTitle,
  resumeOverallStatus,
  resumeData,
  selectedTemplateId,
  lastExportedResumeFingerprint,
  pdfSectionStatus,
  atsAnalysis,
  isAtsOutdated,
  hasUnsavedChanges,
  previewPageCount,
  previewMode,
  onPersistBeforeExport,
  onRecordExportMetadata,
  onConfirmPdfCompleted,
  onFinishResume,
  onToggleSkipPdf,
  onPrevious,
  onEditResume,
  onChangeTemplate,
  onReviewAts,
  onSaveDraft,
  onContinueNextModule,
  onBackToDashboard,
  isSaving,
}) {
  const effectiveTplId =
    selectedTemplateId && isValidTemplateId(selectedTemplateId)
      ? selectedTemplateId
      : DEFAULT_TEMPLATE_ID;
  const tplMeta = getTemplateById(effectiveTplId);
  const isTplValid =
    !selectedTemplateId || isValidTemplateId(selectedTemplateId);
  const isTplSupported = isPdfTemplateSupported(selectedTemplateId);

  const [fileNameInput, setFileNameInput] = useState(() =>
    buildDefaultPdfFileName({
      ...resumeData,
      title: resumeTitle,
    })
  );
  const [hasCustomFileName, setHasCustomFileName] = useState(false);
  const [exportHistory, setExportHistory] = useState(() =>
    getExportHistoryForResume(userId, resumeId)
  );

  // Refresh default file name when switching resumes unless user typed a custom name
  useEffect(() => {
    setExportHistory(getExportHistoryForResume(userId, resumeId));
  }, [userId, resumeId]);

  useEffect(() => {
    if (!hasCustomFileName) {
      setFileNameInput(
        buildDefaultPdfFileName({
          ...resumeData,
          title: resumeTitle,
        })
      );
    }
  }, [hasCustomFileName, resumeData?.personalInformation?.fullName, resumeTitle]);

  const resumeFingerprint = useMemo(
    () => computeResumeContentFingerprint(resumeData, effectiveTplId),
    [resumeData, effectiveTplId]
  );

  const validationResult = useMemo(
    () =>
      validateResumeForPdfExport({
        resumeData,
        selectedTemplateId,
        isTemplateValid: isTplValid,
        hasUnsavedChanges,
      }),
    [resumeData, selectedTemplateId, isTplValid, hasUnsavedChanges]
  );

  const exportHook = usePDFExport({
    userId,
    resumeId,
    resumeFingerprint,
    isTemplateValid: isTplValid,
    onPersistBeforeExport,
    onRecordExportMetadata: async (meta) => {
      await onRecordExportMetadata?.(meta);
      setExportHistory(getExportHistoryForResume(userId, resumeId));
    },
  });

  // Cleanup print class on afterprint or unmount
  useEffect(() => {
    const cleanup = () => {
      document.body.classList.remove('printing-resume-only');
    };
    window.addEventListener('afterprint', cleanup);
    return () => {
      window.removeEventListener('afterprint', cleanup);
      cleanup();
    };
  }, []);

  const handlePrintResume = () => {
    if (!validationResult.canExport) return;
    document.body.classList.add('printing-resume-only');
    window.print();
    setTimeout(() => {
      document.body.classList.remove('printing-resume-only');
    }, 800);
  };

  const handleClearExportHistory = () => {
    clearExportHistoryForResume({ userId, resumeId });
    setExportHistory([]);
  };

  const isExportOutdated = Boolean(
    lastExportedResumeFingerprint &&
      lastExportedResumeFingerprint !== resumeFingerprint
  );

  const printPortalNode =
    typeof document !== 'undefined'
      ? createPortal(
          <div className="print-resume-portal hidden" aria-hidden="true">
            <ResumeTemplateRenderer
              resume={resumeData}
              templateId={effectiveTplId}
              compact={false}
            />
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <PDFDownloadPanel
        resumeTitle={resumeTitle}
        resumeOverallStatus={resumeOverallStatus}
        selectedTemplateName={tplMeta.name}
        isTemplateSupported={isTplSupported}
        pdfSectionStatus={pdfSectionStatus}
        validationResult={validationResult}
        atsAnalysis={atsAnalysis}
        isAtsOutdated={isAtsOutdated}
        isExportOutdated={isExportOutdated}
        fileNameInput={fileNameInput}
        onChangeFileName={(val) => {
          setHasCustomFileName(true);
          setFileNameInput(val);
        }}
        onResetDefaultFileName={() => {
          setHasCustomFileName(false);
          setFileNameInput(
            buildDefaultPdfFileName({
              ...resumeData,
              title: resumeTitle,
            })
          );
        }}
        previewPageCount={previewPageCount}
        previewMode={previewMode}
        exportState={exportHook}
        onDownloadPdf={() =>
          exportHook.generateAndDownload({
            resumeSnapshot: { ...resumeData, title: resumeTitle },
            selectedTemplateId,
            rawFileName: fileNameInput,
            validationResult,
            triggerDownload: true,
          })
        }
        onPrintResume={handlePrintResume}
        onConfirmPdfCompleted={onConfirmPdfCompleted}
        onFinishResume={onFinishResume}
        onToggleSkipPdf={onToggleSkipPdf}
        onPrevious={onPrevious}
        onEditResume={onEditResume}
        onChangeTemplate={onChangeTemplate}
        onReviewAts={onReviewAts}
        onSaveDraft={onSaveDraft}
        onContinueNextModule={onContinueNextModule}
        onBackToDashboard={onBackToDashboard}
        exportHistory={exportHistory}
        onClearExportHistory={handleClearExportHistory}
        isSaving={isSaving}
      />
      {printPortalNode}
    </>
  );
}
