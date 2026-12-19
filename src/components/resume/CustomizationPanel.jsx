import { useState } from 'react';
import {
  Palette,
  Type,
  SlidersHorizontal,
  Minus,
  Monitor,
  Save,
  RotateCcw,
  ArrowLeft,
  Download,
  CheckCircle2,
  SkipForward,
  AlertCircle,
  Info,
  ShieldCheck,
} from 'lucide-react';
import StylePresetSelector from './StylePresetSelector';
import TypographySettings from './TypographySettings';
import AlignmentSettings from './AlignmentSettings';
import SpacingSettings from './SpacingSettings';
import PageMarginSettings from './PageMarginSettings';
import DividerSettings from './DividerSettings';
import BulletStyleSettings from './BulletStyleSettings';
import ProfilePhotoSettings from './ProfilePhotoSettings';
import WebsiteAppearanceSettings from '../settings/WebsiteAppearanceSettings';
import ResumeCompletion from './ResumeCompletion';

const CUSTOMIZATION_TABS = [
  { id: 'presets', label: 'Style Presets', icon: Palette },
  { id: 'typography', label: 'Typography', icon: Type },
  { id: 'layout', label: 'Layout & Spacing', icon: SlidersHorizontal },
  { id: 'dividers', label: 'Headings & Dividers', icon: Minus },
  { id: 'website', label: 'Website Appearance', icon: Monitor },
];

/**
 * Center Section – Customize Your Resume Panel (Module 14)
 * Strictly enforces pure #000000/#FFFFFF resume output (no color pickers)
 * while organizing customization settings into accessible Vintage Luxury tabs.
 */
export default function CustomizationPanel({
  resumeTitle,
  templateName,
  themeSectionStatus,
  themeSkipped,
  customization,
  isCustomized,
  resolved,
  warnings,
  websitePreferences,
  websitePrefsWarning,
  hasUnsavedChanges,
  isSaving,
  isGeneratingPdf,
  pdfStatus,
  pdfErrorMessage,
  pdfSuccessUrl,
  pdfFileName,
  validationWarnings,
  hasBlockingErrors,
  completionVisible,
  resumeOverallStatus,
  photoEnabledByUser,
  onSelectPreset,
  onUpdateSection,
  onUpdateWebsitePreferences,
  onResetWebsitePreferences,
  onOpenResetDialog,
  onSaveCustomization,
  onToggleSkipCustomization,
  onPrevious,
  onDownloadCustomizedPdf,
  onFinishResume,
  onDismissCompletion,
  onBackToDashboard,
}) {
  const [activeTab, setActiveTab] = useState('presets');

  return (
    <div className="space-y-6 ui-panel-stack">
      {/* Header */}
      <header className="pb-4 border-b border-[#C9A86A]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-semibold text-[#6B5B45]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
            <span>Step 11 of 11 &bull; Theme Customization</span>
          </span>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-sm text-[11px] font-semibold border ${
              themeSectionStatus === 'Completed'
                ? 'bg-[#8B0000] text-[#FFF8E7] border-[#8B0000]'
                : themeSectionStatus === 'Skipped'
                  ? 'bg-[#E8D5A8] text-[#6B5B45] border-[#C9A86A]'
                  : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A]'
            }`}
          >
            {themeSectionStatus}
          </span>
        </div>

        <h1 className="font-playfair text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
          Customize Your Resume
        </h1>
        <p className="text-sm text-[#6B5B45] mt-1 leading-relaxed">
          Personalize your resume layout and typography while maintaining a
          professional black-and-white design.
        </p>

        {/* Active Resume & Strict B&W Indicator */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-sm bg-[#E8D5A8] text-[#1A1A1A] border border-[#C9A86A] font-medium">
            Resume: <strong>{resumeTitle || 'Untitled Resume'}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-sm bg-[#E8D5A8] text-[#1A1A1A] border border-[#C9A86A] font-medium">
            Template: <strong>{templateName}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-sm bg-[#FFF8E7] text-[#6B5B45] border border-[#C9A86A]">
            Pure B&amp;W Output (#000000 on #FFFFFF)
          </span>
        </div>
      </header>

      {/* Completion State Card when Finish Resume clicked */}
      {completionVisible && (
        <ResumeCompletion
          resumeTitle={resumeTitle}
          templateName={templateName}
          resumeOverallStatus={resumeOverallStatus}
          isGeneratingPdf={isGeneratingPdf}
          onDownloadPdf={onDownloadCustomizedPdf}
          onContinueEditing={onDismissCompletion}
          onBackToDashboard={onBackToDashboard}
        />
      )}

      {/* Template Compatibility / Margin Safety Warnings */}
      {Array.isArray(warnings) && warnings.length > 0 && (
        <div
          role="status"
          className="p-3 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/55 space-y-1 text-xs text-[#1A1A1A]"
        >
          <div className="flex items-center gap-1.5 font-semibold text-[#8B0000]">
            <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Template Customization Notes</span>
          </div>
          <ul className="list-disc pl-5 space-y-0.5 text-[#6B5B45]">
            {warnings.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Optional Skip Banner */}
      {themeSkipped && (
        <div className="p-3 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1A1A1A]">
          <span>
            Customization is marked <strong>Skipped</strong> — using template defaults cleanly.
          </span>
          <button
            type="button"
            onClick={() => onToggleSkipCustomization(false)}
            className="font-semibold underline text-[#8B0000] cursor-pointer"
          >
            Re-enable Customization
          </button>
        </div>
      )}

      {/* Accessible Category Tabs */}
      <div
        role="tablist"
        aria-label="Resume Customization Categories"
        className="flex flex-wrap gap-1.5 pb-2 border-b border-[#C9A86A]"
      >
        {CUSTOMIZATION_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-sm border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#8B0000] text-[#FFF8E7] border-[#8B0000]'
                  : 'bg-[#E8D5A8]/55 text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${active ? 'text-[#C9A86A]' : 'text-[#8B0000]'}`}
                aria-hidden="true"
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panel Body */}
      <div role="tabpanel" className="ui-panel-card p-4 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/25 space-y-5">
        {activeTab === 'presets' && (
          <StylePresetSelector
            activePresetId={customization.presetId}
            onSelectPreset={onSelectPreset}
          />
        )}

        {activeTab === 'typography' && (
          <TypographySettings
            typography={customization.typography}
            resolvedHtml={resolved.html}
            onUpdateTypography={(patch) => onUpdateSection('typography', patch)}
          />
        )}

        {activeTab === 'layout' && (
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">
                Page Margins (A4 Portrait)
              </h3>
              <PageMarginSettings
                marginsMm={customization.layout.marginsMm}
                resolvedHtml={resolved.html}
                pageContentWidthMm={resolved.pageContentWidthMm}
                onUpdateMargins={(patch) => onUpdateSection('marginsMm', patch)}
              />
            </div>

            <hr className="border-[#C9A86A]/60" />

            <div>
              <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">
                Spacing &amp; Line Height
              </h3>
              <SpacingSettings
                layout={customization.layout}
                resolvedHtml={resolved.html}
                onUpdateLayout={(patch) => onUpdateSection('layout', patch)}
              />
            </div>

            <hr className="border-[#C9A86A]/60" />

            <div>
              <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">
                Text Alignment
              </h3>
              <AlignmentSettings
                layout={customization.layout}
                supportsAlignmentOverrides={resolved.supportsAlignmentOverrides}
                onUpdateLayout={(patch) => onUpdateSection('layout', patch)}
              />
            </div>
          </div>
        )}

        {activeTab === 'dividers' && (
          <div className="space-y-5">
            <DividerSettings
              dividerStyle={customization.elements.dividerStyle}
              dividerThicknessPx={customization.elements.dividerThicknessPx}
              resolvedHtml={resolved.html}
              onUpdateElements={(patch) => onUpdateSection('elements', patch)}
            />

            <hr className="border-[#C9A86A]/60" />

            <BulletStyleSettings
              bulletStyle={customization.elements.bulletStyle}
              onUpdateElements={(patch) => onUpdateSection('elements', patch)}
            />

            <hr className="border-[#C9A86A]/60" />

            <ProfilePhotoSettings
              photoSettings={customization.photo}
              supportsPhoto={resolved.supportsPhoto}
              photoEnabledByUser={photoEnabledByUser}
              onUpdatePhoto={(patch) => onUpdateSection('photo', patch)}
            />
          </div>
        )}

        {activeTab === 'website' && (
          <WebsiteAppearanceSettings
            preferences={websitePreferences}
            storageWarning={websitePrefsWarning}
            onUpdatePreferences={onUpdateWebsitePreferences}
            onResetPreferences={onResetWebsitePreferences}
          />
        )}
      </div>

      {/* Export / Validation Status Notices */}
      {hasBlockingErrors && Array.isArray(validationWarnings) && validationWarnings.length > 0 && (
        <div
          role="alert"
          className="p-3 rounded-sm border border-[#8B0000] bg-[#8B0000]/10 text-xs text-[#1A1A1A] space-y-1"
        >
          <div className="flex items-center gap-1.5 font-semibold text-[#8B0000]">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Action Needed Before Finalizing Resume</span>
          </div>
          <ul className="list-disc pl-5 space-y-0.5">
            {validationWarnings.map((w) => (
              <li key={w.id}>{w.message}</li>
            ))}
          </ul>
        </div>
      )}

      {pdfErrorMessage && (
        <div
          role="alert"
          className="p-3 rounded-sm border border-[#8B0000] bg-[#8B0000]/10 text-xs text-[#8B0000]"
        >
          {pdfErrorMessage}
        </div>
      )}

      {pdfStatus === 'download_initiated' && pdfSuccessUrl && (
        <div
          role="status"
          className="p-3 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/65 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1A1A1A]"
        >
          <span>
            Customized PDF generated: <strong>{pdfFileName}</strong>
          </span>
          <a
            href={pdfSuccessUrl}
            download={pdfFileName}
            className="font-semibold underline text-[#8B0000]"
          >
            Download Again
          </a>
        </div>
      )}

      {/* Primary Action Controls */}
      <footer className="pt-4 border-t border-[#C9A86A] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onPrevious}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={onOpenResetDialog}
              disabled={!isCustomized}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
              <span>Reset to Default</span>
            </button>

            {!themeSkipped && (
              <button
                type="button"
                onClick={() => onToggleSkipCustomization(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-sm border border-[#C9A86A] bg-transparent text-[#6B5B45] hover:bg-[#E8D5A8]/45 cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Skip Customization</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSaveCustomization}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-sm border border-[#8B0000] bg-[#E8D5A8] text-[#1A1A1A] hover:bg-[#C9A86A]/50 disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
              <span>
                {isSaving
                  ? 'Saving...'
                  : hasUnsavedChanges
                    ? 'Save Customization*'
                    : 'Save Customization'}
              </span>
            </button>

            <button
              type="button"
              onClick={onDownloadCustomizedPdf}
              disabled={isGeneratingPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-sm bg-[#8B0000] text-[#FFF8E7] hover:bg-[#6E0000] disabled:opacity-60 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
              <span>
                {isGeneratingPdf ? 'Generating...' : 'Download Customized PDF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onFinishResume}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-sm border border-[#8B0000] bg-[#1A1A1A] text-[#FFF8E7] hover:bg-[#333333] cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
              <span>Finish Resume</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
