import {
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  Trash2,
  Edit3,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  MONTH_OPTIONS,
  formatYearMonthLabel,
  validateCertificationEntry,
  getCertificationExpirationStatus,
} from '../../utils/validation';

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 text-xs font-medium text-[#8B0000] flex items-center gap-1"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

function splitYearMonth(value) {
  const raw = typeof value === 'string' ? value : '';
  const parts = raw.split('-');
  return {
    year: parts[0] || '',
    month: parts[1] || '',
  };
}

function combineYearMonth(year, month) {
  const y = (year || '').replace(/\D/g, '').slice(0, 4);
  const m = month || '';
  if (!y && !m) return '';
  return `${y}-${m}`;
}

/**
 * Single collapsible Certification card supporting required & optional fields,
 * "This certification does not expire" toggle, optional Credential ID visibility,
 * date-based expiration status display (Expired / Not Expired / No Expiration /
 * Expiration Not Specified), reordering, and delete confirmation trigger.
 */
export default function CertificationEntry({
  entry,
  index,
  totalCount,
  expanded,
  errors,
  onToggleExpand,
  onUpdate,
  onMoveUp,
  onMoveDown,
  onRequestDelete,
}) {
  const validation = validateCertificationEntry(entry);
  const expirationStatus = getCertificationExpirationStatus(entry);

  const nameLabel = (entry.name || '').trim() || `Certification ${index + 1}`;
  const orgLabel = (entry.issuingOrganization || '').trim();
  const issueLabel = formatYearMonthLabel(entry.issueDate);
  const expLabel = !entry.doesNotExpire
    ? formatYearMonthLabel(entry.expirationDate)
    : '';

  const issueParts = splitYearMonth(entry.issueDate);
  const expParts = splitYearMonth(entry.expirationDate);

  const inputBase =
    'w-full px-3.5 py-2 text-sm bg-white border rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none transition-colors disabled:bg-[#E8D5A8]/35 disabled:text-[#6B5B45] disabled:cursor-not-allowed';

  const getInputClass = (fieldName) =>
    `${inputBase} ${
      errors?.[fieldName]
        ? 'border-[#8B0000] focus:border-[#8B0000]'
        : 'border-[#C9A86A] focus:border-[#8B0000]'
    }`;

  return (
    <article className="bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm shadow-sm overflow-hidden">
      {/* Card Header */}
      <div className="bg-[#E8D5A8]/55 px-4 sm:px-5 py-3.5 border-b border-[#C9A86A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          className="flex-1 text-left min-w-0 flex items-start gap-2.5 cursor-pointer group"
        >
          <span className="mt-0.5 text-[#8B0000] shrink-0">
            {expanded ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-bold text-[#1A1A1A] break-words group-hover:text-[#8B0000] transition-colors">
                {nameLabel}
              </h3>

              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-sm border ${
                  expirationStatus === 'Expired'
                    ? 'bg-[#8B0000]/10 border-[#8B0000] text-[#8B0000]'
                    : 'bg-[#FFF8E7] border-[#C9A86A] text-[#6B5B45]'
                }`}
              >
                {expirationStatus}
              </span>

              {validation.isValid ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#8B0000]">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  Valid
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#6B5B45]">
                  Draft
                </span>
              )}
            </div>

            <p className="text-xs text-[#6B5B45] mt-0.5 break-words">
              <span>{orgLabel || 'Issuing organization not specified'}</span>
              {issueLabel && <span> &bull; Issued: {issueLabel}</span>}
              {expLabel && <span> &bull; Expires: {expLabel}</span>}
            </p>
          </div>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            aria-label={`Move ${nameLabel} up`}
            title="Move Up"
            className="p-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === totalCount - 1}
            aria-label={`Move ${nameLabel} down`}
            title="Move Down"
            className="p-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? `Collapse ${nameLabel}` : `Edit ${nameLabel}`}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
            <span>{expanded ? 'Collapse' : 'Edit'}</span>
          </button>
          <button
            type="button"
            onClick={onRequestDelete}
            aria-label={`Delete ${nameLabel}`}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-xs font-semibold text-[#FFF8E7] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        </div>
      </div>

      {/* Expanded Editable Body */}
      {expanded && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* Required Certification Name & Issuing Organization */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor={`crt-name-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Certification Name{' '}
                <span className="text-[#8B0000]" aria-hidden="true">*</span>
              </label>
              <input
                id={`crt-name-${entry.id}`}
                type="text"
                required
                value={entry.name}
                onChange={(e) => onUpdate({ name: e.target.value })}
                placeholder="e.g., AWS Certified Cloud Practitioner"
                aria-invalid={Boolean(errors?.name)}
                className={getInputClass('name')}
              />
              <FieldError
                id={`crt-name-err-${entry.id}`}
                message={errors?.name}
              />
            </div>

            <div>
              <label
                htmlFor={`crt-org-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Issuing Organization{' '}
                <span className="text-[#8B0000]" aria-hidden="true">*</span>
              </label>
              <input
                id={`crt-org-${entry.id}`}
                type="text"
                required
                value={entry.issuingOrganization}
                onChange={(e) =>
                  onUpdate({ issuingOrganization: e.target.value })
                }
                placeholder="e.g., Amazon Web Services / Coursera / NPTEL"
                aria-invalid={Boolean(errors?.issuingOrganization)}
                className={getInputClass('issuingOrganization')}
              />
              <FieldError
                id={`crt-org-err-${entry.id}`}
                message={errors?.issuingOrganization}
              />
            </div>
          </div>

          {/* Dates & Does Not Expire */}
          <div className="pt-3 border-t border-[#C9A86A]/50 space-y-3">
            <div className="flex items-center gap-2.5">
              <input
                id={`crt-noExpire-${entry.id}`}
                type="checkbox"
                checked={Boolean(entry.doesNotExpire)}
                onChange={(e) =>
                  onUpdate({ doesNotExpire: e.target.checked })
                }
                className="w-4 h-4 accent-[#8B0000] cursor-pointer"
              />
              <label
                htmlFor={`crt-noExpire-${entry.id}`}
                className="text-sm font-medium text-[#1A1A1A] cursor-pointer"
              >
                This certification does not expire
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                  Issue Month &amp; Year{' '}
                  <span className="text-xs font-normal text-[#6B5B45]">
                    (Optional)
                  </span>
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Issue month"
                    value={issueParts.month}
                    onChange={(e) =>
                      onUpdate({
                        issueDate: combineYearMonth(
                          issueParts.year,
                          e.target.value
                        ),
                      })
                    }
                    className={getInputClass('issueDate')}
                  >
                    <option value="">Month</option>
                    {MONTH_OPTIONS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    aria-label="Issue year"
                    value={issueParts.year}
                    onChange={(e) =>
                      onUpdate({
                        issueDate: combineYearMonth(
                          e.target.value,
                          issueParts.month
                        ),
                      })
                    }
                    placeholder="YYYY"
                    className={getInputClass('issueDate')}
                  />
                </div>
                <FieldError
                  id={`crt-issueDate-err-${entry.id}`}
                  message={errors?.issueDate}
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                  Expiration Month &amp; Year{' '}
                  <span className="text-xs font-normal text-[#6B5B45]">
                    {entry.doesNotExpire ? '(No Expiration)' : '(Optional)'}
                  </span>
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Expiration month"
                    disabled={Boolean(entry.doesNotExpire)}
                    value={entry.doesNotExpire ? '' : expParts.month}
                    onChange={(e) =>
                      onUpdate({
                        expirationDate: combineYearMonth(
                          expParts.year,
                          e.target.value
                        ),
                      })
                    }
                    className={getInputClass('expirationDate')}
                  >
                    <option value="">
                      {entry.doesNotExpire ? 'No Expiration' : 'Month'}
                    </option>
                    {MONTH_OPTIONS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    aria-label="Expiration year"
                    disabled={Boolean(entry.doesNotExpire)}
                    value={entry.doesNotExpire ? '' : expParts.year}
                    onChange={(e) =>
                      onUpdate({
                        expirationDate: combineYearMonth(
                          e.target.value,
                          expParts.month
                        ),
                      })
                    }
                    placeholder={entry.doesNotExpire ? 'No Expiration' : 'YYYY'}
                    className={getInputClass('expirationDate')}
                  />
                </div>
                <FieldError
                  id={`crt-expDate-err-${entry.id}`}
                  message={errors?.expirationDate}
                />
              </div>
            </div>

            <p className="text-xs text-[#6B5B45]">
              Date-based expiration status:{' '}
              <span className="font-semibold text-[#1A1A1A]">
                {expirationStatus}
              </span>
            </p>
          </div>

          {/* Credential ID & Credential URL */}
          <div className="pt-3 border-t border-[#C9A86A]/50 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor={`crt-credId-${entry.id}`}
                  className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
                >
                  Credential ID{' '}
                  <span className="text-xs font-normal text-[#6B5B45]">
                    (Optional)
                  </span>
                </label>
                <input
                  id={`crt-credId-${entry.id}`}
                  type="text"
                  value={entry.credentialId}
                  onChange={(e) => onUpdate({ credentialId: e.target.value })}
                  placeholder="e.g., CERT-2025-8492A"
                  className={getInputClass('credentialId')}
                />
              </div>

              <div>
                <label
                  htmlFor={`crt-credUrl-${entry.id}`}
                  className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
                >
                  Credential URL{' '}
                  <span className="text-xs font-normal text-[#6B5B45]">
                    (Optional)
                  </span>
                </label>
                <input
                  id={`crt-credUrl-${entry.id}`}
                  type="url"
                  value={entry.credentialUrl}
                  onChange={(e) => onUpdate({ credentialUrl: e.target.value })}
                  placeholder="https://credentials.example.com/verify/..."
                  aria-invalid={Boolean(errors?.credentialUrl)}
                  className={getInputClass('credentialUrl')}
                />
                <FieldError
                  id={`crt-credUrl-err-${entry.id}`}
                  message={errors?.credentialUrl}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor={`crt-showCredId-${entry.id}`}
                className="text-xs sm:text-sm font-medium text-[#1A1A1A] cursor-pointer"
              >
                Show Credential ID in Resume{' '}
                <span className="text-xs font-normal text-[#6B5B45]">
                  (hidden from resume preview by default)
                </span>
              </label>
              <input
                id={`crt-showCredId-${entry.id}`}
                type="checkbox"
                checked={Boolean(entry.showCredentialId)}
                disabled={!entry.credentialId?.trim()}
                onChange={(e) =>
                  onUpdate({ showCredentialId: e.target.checked })
                }
                className="w-4 h-4 accent-[#8B0000] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              />
            </div>
          </div>

          {/* Description */}
          <div className="pt-3 border-t border-[#C9A86A]/50">
            <label
              htmlFor={`crt-desc-${entry.id}`}
              className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
            >
              Certification Description{' '}
              <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
            </label>
            <textarea
              id={`crt-desc-${entry.id}`}
              rows={2}
              value={entry.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
              placeholder="Optional summary of topics covered or skills assessed..."
              className={getInputClass('description')}
            />
          </div>
        </div>
      )}
    </article>
  );
}
