import '../../styles/resumeDocument.css';
import { formatYearMonthLabel, validateOptionalUrl } from '../../utils/validation';

function formatCertificationDates(entry) {
  const issue = formatYearMonthLabel(entry.issueDate);
  if (entry.doesNotExpire) {
    return issue ? `Issued ${issue} | No Expiration` : 'No Expiration';
  }
  const exp = formatYearMonthLabel(entry.expirationDate);
  if (issue && exp) return `Issued ${issue} | Expires ${exp}`;
  if (issue) return `Issued ${issue}`;
  if (exp) return `Expires ${exp}`;
  return '';
}

function isSafeHttpUrl(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) return false;
  return !validateOptionalUrl(trimmed);
}

function hasRenderableFields(entry) {
  return Boolean(
    (entry.name || '').trim() ||
      (entry.issuingOrganization || '').trim() ||
      formatYearMonthLabel(entry.issueDate) ||
      (!entry.doesNotExpire && formatYearMonthLabel(entry.expirationDate)) ||
      entry.doesNotExpire ||
      (entry.showCredentialId && (entry.credentialId || '').trim()) ||
      (entry.credentialUrl || '').trim() ||
      (entry.description || '').trim()
  );
}

/**
 * Pure black-on-white (#000000 on #FFFFFF) CERTIFICATIONS preview section.
 * Hidden when skipped or empty. Never shows verification badges or icons.
 */
export default function CertificationsPreview({ certifications, isSkipped }) {
  if (isSkipped) return null;

  const list = Array.isArray(certifications)
    ? certifications.filter(hasRenderableFields)
    : [];

  if (list.length === 0) return null;

  return (
    <section className="mt-4" aria-label="Certifications Preview">
      <h3 className="resume-section-heading text-xs">Certifications</h3>
      <hr className="resume-rule" />

      <div className="space-y-2.5">
        {list.map((entry) => {
          const name = (entry.name || '').trim();
          const org = (entry.issuingOrganization || '').trim();
          const dateText = formatCertificationDates(entry);
          const credentialId = entry.showCredentialId
            ? (entry.credentialId || '').trim()
            : '';
          const credentialUrl = (entry.credentialUrl || '').trim();
          const description = (entry.description || '').trim();

          return (
            <div key={entry.id} className="text-[11px] leading-snug">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-bold break-words">
                  {name || 'Certification'}
                </span>
                {dateText && (
                  <span className="font-medium shrink-0">{dateText}</span>
                )}
              </div>

              {org && <p className="mt-0.5 break-words">{org}</p>}

              {credentialId && (
                <p className="mt-0.5 break-words">
                  <span className="font-bold">Credential ID:</span>{' '}
                  {credentialId}
                </p>
              )}

              {credentialUrl && (
                <p className="mt-0.5 break-all">
                  <span className="font-bold">Credential URL:</span>{' '}
                  {isSafeHttpUrl(credentialUrl) ? (
                    <a
                      href={credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {credentialUrl}
                    </a>
                  ) : (
                    <span>{credentialUrl}</span>
                  )}
                </p>
              )}

              {description && (
                <p className="mt-0.5 whitespace-pre-line break-words">
                  {description}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
