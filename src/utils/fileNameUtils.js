/**
 * PDF File Name sanitization and default naming utilities (Module 13).
 * Preserves Unicode letters/numbers cleanly, removes unsafe filesystem
 * characters, avoids duplicate .pdf extensions, and never exposes phone/email.
 */

const MAX_BASE_NAME_LENGTH = 90;

export function sanitizePdfFileName(rawName, fallbackBase = 'Resume') {
  const safeFallback =
    typeof fallbackBase === 'string' && fallbackBase.trim()
      ? fallbackBase.trim()
      : 'Resume';

  let value = typeof rawName === 'string' ? rawName.trim() : '';

  // Remove trailing .pdf extensions repeatedly (case-insensitive)
  value = value.replace(/(\.pdf)+$/gi, '').trim();

  // Strip OS-unsafe characters: < > : " / \ | ? * and control chars
  value = value.replace(/[<>:"/\\|?*\x00-\x1F\x7F]/g, '');

  // Collapse repeated whitespace into single underscores for clean filenames
  value = value.replace(/\s+/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '');

  if (!value) {
    value = safeFallback
      .replace(/(\.pdf)+$/gi, '')
      .replace(/[<>:"/\\|?*\x00-\x1F\x7F]/g, '')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  if (!value) {
    value = 'Resume';
  }

  if (value.length > MAX_BASE_NAME_LENGTH) {
    value = value.slice(0, MAX_BASE_NAME_LENGTH).replace(/_+$/g, '') || 'Resume';
  }

  return `${value}.pdf`;
}

/**
 * Generates a clean default PDF filename from the user's actual Full Name or Resume Title,
 * without including email addresses or phone numbers.
 */
export function buildDefaultPdfFileName(resume) {
  const fullName = (resume?.personalInformation?.fullName || '').trim();
  if (fullName) {
    return sanitizePdfFileName(`${fullName} Resume`, 'Resume');
  }

  const title = (resume?.title || '').trim();
  if (title) {
    const endsWithResume = /\bresume\b/i.test(title);
    return sanitizePdfFileName(endsWithResume ? title : `${title} Resume`, 'Resume');
  }

  return 'Resume.pdf';
}
