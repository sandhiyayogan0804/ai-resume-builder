import { useState, useMemo } from 'react';
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
  isValidTemplateId,
} from '../../data/resumeTemplates';
import { useResumeCustomization } from '../../hooks/useResumeCustomization';
import { usePDFExport } from '../../hooks/usePDFExport';
import { computeResumeContentFingerprint } from '../../utils/resumeFingerprint';
import { validateResumeForPdfExport } from '../../utils/pdfValidation';
import { buildDefaultPdfFileName } from '../../utils/fileNameUtils';
import CustomizationPanel from './CustomizationPanel';
import ResetCustomizationDialog from './ResetCustomizationDialog';

/**
 * Orchestrates Module 14 – Theme Customization workflow, connecting
 * live style controls, safe reset dialog, PDF export with customization tokens,
 * and final resume completion summary.
 */
export default function ThemeCustomization({
  userId,
  resumeId,
  resumeTitle,
  resumeOverallStatus,
  resumeData,
  selectedTemplateId,
  themeSectionStatus,
  themeSkipped,
  hasUnsavedChanges,
  isSaving,
  websitePreferences,
  websitePrefsWarning,
  onChangeCustomization,
  onSaveCustomization,
  onResetCustomization,
  onToggleSkipCustomization,
  onUpdateWebsitePreferences,
  onResetWebsitePreferences,
  onPersistBeforeExport,
  onRecordExportMetadata,
  onFinishResume,
  onPrevious,
  onBackToDashboard,
}) {
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [completionVisible, setCompletionVisible] = useState(false);

  const effectiveTplId =
    selectedTemplateId && isValidTemplateId(selectedTemplateId)
      ? selectedTemplateId
      : DEFAULT_TEMPLATE_ID;
  const tplMeta = getTemplateById(effectiveTplId);
  const isTplValid =
    !selectedTemplateId || isValidTemplateId(selectedTemplateId);

  const customCtrl = useResumeCustomization({
    customization: resumeData?.customization,
    templateId: effectiveTplId,
    personalInformation: resumeData?.personalInformation,
    onChangeCustomization,
  });

  const resumeFingerprint = useMemo(
    () => computeResumeContentFingerprint(resumeData, effectiveTplId),
    [resumeData, effectiveTplId]
  );

  const exportValidation = useMemo(
    () =>
      validateResumeForPdfExport({
        resumeData,
        selectedTemplateId: effectiveTplId,
        isTemplateValid: isTplValid,
        hasUnsavedChanges,
      }),
    [resumeData, effectiveTplId, isTplValid, hasUnsavedChanges]
  );

  const defaultFileName = useMemo(
    () =>
      buildDefaultPdfFileName({
        ...resumeData,
        title: resumeTitle,
      }),
    [resumeData, resumeTitle]
  );

  const pdfExport = usePDFExport({
    userId,
    resumeId,
    resumeFingerprint,
    isTemplateValid: isTplValid,
    onPersistBeforeExport,
    onRecordExportMetadata,
  });

  const handleDownloadCustomizedPdf = async () => {
    await pdfExport.generateAndDownload({
      resumeSnapshot: resumeData,
      selectedTemplateId: effectiveTplId,
      rawFileName: defaultFileName,
      validationResult: exportValidation,
      triggerDownload: true,
    });
  };

  const handleFinishClick = async () => {
    if (exportValidation.hasBlockingErrors || !exportValidation.canExport) {
      return;
    }
    const res = await onFinishResume?.();
    if (res?.ok !== false) {
      setCompletionVisible(true);
    }
  };

  const photoEnabledByUser = Boolean(
    resumeData?.personalInformation?.includePhoto &&
      resumeData?.personalInformation?.profilePhoto
  );

  return (
    <>
      <CustomizationPanel
        resumeTitle={resumeTitle}
        templateName={tplMeta.name}
        themeSectionStatus={themeSectionStatus}
        themeSkipped={themeSkipped}
        customization={customCtrl.customization}
        isCustomized={customCtrl.isCustomized}
        resolved={customCtrl.resolved}
        warnings={customCtrl.warnings}
        websitePreferences={websitePreferences}
        websitePrefsWarning={websitePrefsWarning}
        hasUnsavedChanges={hasUnsavedChanges}
        isSaving={isSaving}
        isGeneratingPdf={pdfExport.isGenerating}
        pdfStatus={pdfExport.status}
        pdfErrorMessage={pdfExport.errorMessage || pdfExport.storageWarning}
        pdfSuccessUrl={pdfExport.generatedPdf?.url || null}
        pdfFileName={pdfExport.generatedPdf?.fileName || `${defaultFileName}.pdf`}
        validationWarnings={exportValidation.warnings}
        hasBlockingErrors={exportValidation.hasBlockingErrors}
        completionVisible={completionVisible}
        resumeOverallStatus={resumeOverallStatus}
        photoEnabledByUser={photoEnabledByUser}
        onSelectPreset={customCtrl.applyPreset}
        onUpdateSection={customCtrl.updateSection}
        onUpdateWebsitePreferences={onUpdateWebsitePreferences}
        onResetWebsitePreferences={onResetWebsitePreferences}
        onOpenResetDialog={() => setResetDialogOpen(true)}
        onSaveCustomization={onSaveCustomization}
        onToggleSkipCustomization={onToggleSkipCustomization}
        onPrevious={onPrevious}
        onDownloadCustomizedPdf={handleDownloadCustomizedPdf}
        onFinishResume={handleFinishClick}
        onDismissCompletion={() => setCompletionVisible(false)}
        onBackToDashboard={onBackToDashboard}
      />

      <ResetCustomizationDialog
        open={resetDialogOpen}
        templateName={tplMeta.name}
        onConfirm={() => {
          setResetDialogOpen(false);
          onResetCustomization?.();
        }}
        onCancel={() => setResetDialogOpen(false)}
      />
    </>
  );
}
