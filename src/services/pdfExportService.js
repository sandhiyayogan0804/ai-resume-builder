import { createElement } from 'react';
import { pdf } from '@react-pdf/renderer';
import ResumePDFDocument from '../components/resume/ResumePDFDocument';
import {
  DEFAULT_TEMPLATE_ID,
  getPdfTemplateDefinition,
  isPdfTemplateSupported,
} from '../data/pdfTemplateRegistry';
import { extractVisibleResumeCorpus } from '../utils/keywordMatching';

const EXPORT_HISTORY_KEY = 'ai_resume_builder_export_history_v1';
const MAX_HISTORY_RECORDS = 25;

// WinAnsi safe subset + standard typography punctuation supported by built-in Type-1 Helvetica / Times
const UNSUPPORTED_WINANSI_REGEX =
  /[^\x09\x0A\x0D\x20-\xFF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u20AC]/;

/**
 * Checks whether user-entered text contains non-WinAnsi characters (e.g., non-Latin scripts)
 * so the UI can warn about built-in PDF font limitations without altering user text.
 */
export function detectUnsupportedPdfCharacters(resume) {
  const pi = resume?.personalInformation || {};
  const { corpusText } = extractVisibleResumeCorpus(resume);
  const fullText = [
    pi.fullName,
    pi.professionalTitle,
    pi.email,
    pi.phone,
    pi.city,
    pi.state,
    pi.country,
    corpusText,
  ]
    .filter(Boolean)
    .join('\n');

  if (UNSUPPORTED_WINANSI_REGEX.test(fullText)) {
    return (
      'Some non-Latin or special Unicode characters detected in your resume may not render inside standard built-in PDF fonts (Helvetica / Times-Roman). Use Browser Print / Save as PDF if any character appears missing.'
    );
  }
  return '';
}

/**
 * Converts a user-uploaded JPG/PNG Data URL into pure grayscale in the browser
 * via HTML5 Canvas without distorting aspect ratio or modifying the stored resume.
 */
export function convertImageToGrayscaleDataUrl(sourceUrl) {
  if (
    typeof sourceUrl !== 'string' ||
    !/^data:image\/(jpeg|jpg|png);base64,/i.test(sourceUrl.trim())
  ) {
    return Promise.resolve({
      ok: false,
      dataUrl: null,
      warning:
        'Profile photo format could not be processed for PDF export and was excluded (your saved photo was preserved).',
    });
  }

  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve({ ok: true, dataUrl: sourceUrl, warning: '' });
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          resolve({
            ok: false,
            dataUrl: null,
            warning:
              'Profile photo dimensions were invalid for PDF export and the image was excluded.',
          });
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ ok: true, dataUrl: sourceUrl, warning: '' });
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
          const gray = Math.round(
            0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
          );
          data[i] = gray;
          data[i + 1] = gray;
          data[i + 2] = gray;
        }
        ctx.putImageData(imageData, 0, 0);
        const grayUrl = canvas.toDataURL('image/jpeg', 0.9);
        resolve({ ok: true, dataUrl: grayUrl, warning: '' });
      } catch {
        resolve({
          ok: false,
          dataUrl: null,
          warning:
            'Profile photo grayscale conversion failed and the photo was excluded from this PDF (saved photo remains intact).',
        });
      }
    };
    img.onerror = () => {
      resolve({
        ok: false,
        dataUrl: null,
        warning:
          'Profile photo could not be loaded for PDF export and was excluded.',
      });
    };
    img.src = sourceUrl;
  });
}

/**
 * Counts actual pages present in generated PDF binary bytes (`/Type /Page` entries).
 */
export function extractPdfPageCountFromBytes(bytes) {
  if (!bytes || bytes.length === 0) return null;
  try {
    let text = '';
    const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    for (let i = 0; i < view.length; i += 1) {
      text += String.fromCharCode(view[i]);
    }
    const matches = text.match(/\/Type\s*\/Page\b(?!s)/g);
    return matches && matches.length > 0 ? matches.length : null;
  } catch {
    return null;
  }
}

/**
 * Generates an actual text-based A4 PDF Blob locally in the browser using @react-pdf/renderer.
 */
export async function generateResumePdf({
  resumeData,
  selectedTemplateId,
}) {
  const effectiveTplId = selectedTemplateId || DEFAULT_TEMPLATE_ID;
  if (!isPdfTemplateSupported(selectedTemplateId)) {
    return {
      ok: false,
      error: `Selected template "${selectedTemplateId}" is not supported for direct PDF generation. Switch templates or use Browser Print / Save as PDF.`,
    };
  }

  const tplDef = getPdfTemplateDefinition(effectiveTplId);
  if (!tplDef) {
    return {
      ok: false,
      error: 'Unable to resolve PDF template configuration.',
    };
  }

  const warnings = [];
  if (tplDef.exportLimitationNote) {
    warnings.push(tplDef.exportLimitationNote);
  }

  const unicodeWarning = detectUnsupportedPdfCharacters(resumeData);
  if (unicodeWarning) {
    warnings.push(unicodeWarning);
  }

  let grayscalePhoto = null;
  if (
    tplDef.supportsPhoto &&
    resumeData?.personalInformation?.includePhoto &&
    resumeData?.personalInformation?.profilePhoto
  ) {
    const imgRes = await convertImageToGrayscaleDataUrl(
      resumeData.personalInformation.profilePhoto
    );
    if (imgRes.ok && imgRes.dataUrl) {
      grayscalePhoto = imgRes.dataUrl;
    } else if (imgRes.warning) {
      warnings.push(imgRes.warning);
    }
  }

  try {
    const docElement = createElement(ResumePDFDocument, {
      resume: resumeData,
      templateId: tplDef.id,
      grayscalePhoto,
    });

    const blob = await pdf(docElement).toBlob();
    if (!blob || blob.size <= 0) {
      return {
        ok: false,
        error: 'Generated PDF document was empty. Please retry or use Browser Print / Save as PDF.',
      };
    }

    const buffer = await blob.arrayBuffer();
    const pageCount = extractPdfPageCountFromBytes(new Uint8Array(buffer));

    return {
      ok: true,
      blob,
      fileSizeBytes: blob.size,
      pageCount,
      generatedAt: new Date().toISOString(),
      templateId: tplDef.id,
      templateName: tplDef.name,
      warnings,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err?.message ||
        'PDF generation failed in the browser. Retry or use Browser Print / Save as PDF.',
    };
  }
}

// ------------------------------------------------------------------
// Lightweight Local Export History (Metadata only — ZERO PDF binaries)
// ------------------------------------------------------------------

function readHistorySafe() {
  try {
    const raw = localStorage.getItem(EXPORT_HISTORY_KEY);
    if (!raw) return { ok: true, records: [] };
    const parsed = JSON.parse(raw);
    return { ok: true, records: Array.isArray(parsed) ? parsed : [] };
  } catch {
    return { ok: false, records: [] };
  }
}

export function getExportHistoryForResume(userId, resumeId) {
  if (!userId || !resumeId) return [];
  const res = readHistorySafe();
  if (!res.ok) return [];
  return res.records.filter(
    (item) => item.userId === userId && item.resumeId === resumeId
  );
}

export function recordExportHistoryEvent({
  userId,
  resumeId,
  fileName,
  templateId,
  fileSizeBytes,
  pageCount,
  generatedAt,
  downloadInitiatedAt,
  resumeFingerprint,
  exportMethod = 'react-pdf',
}) {
  if (!userId || !resumeId) return { ok: false };
  const res = readHistorySafe();
  const list = res.ok ? res.records : [];
  const entry = {
    id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId,
    resumeId,
    fileName,
    templateId,
    fileSizeBytes,
    pageCount: pageCount ?? null,
    generatedAt,
    downloadInitiatedAt,
    resumeFingerprint,
    exportMethod,
  };
  const next = [entry, ...list].slice(0, MAX_HISTORY_RECORDS);
  try {
    localStorage.setItem(EXPORT_HISTORY_KEY, JSON.stringify(next));
    return { ok: true, entry };
  } catch {
    return { ok: false };
  }
}

export function clearExportHistoryForResume({ userId, resumeId }) {
  if (!userId || !resumeId) return { ok: false };
  const res = readHistorySafe();
  if (!res.ok) return { ok: false };
  const next = res.records.filter(
    (item) => !(item.userId === userId && item.resumeId === resumeId)
  );
  try {
    localStorage.setItem(EXPORT_HISTORY_KEY, JSON.stringify(next));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
