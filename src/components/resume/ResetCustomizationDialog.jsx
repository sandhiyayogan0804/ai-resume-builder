import ConfirmDialog from '../common/ConfirmDialog';

/**
 * Confirmation dialog before restoring all customization overrides to Template Default.
 * Explicitly reassures users that resume content and selected template remain intact.
 */
export default function ResetCustomizationDialog({
  open,
  templateName,
  onConfirm,
  onCancel,
}) {
  return (
    <ConfirmDialog
      open={open}
      title="Reset Resume Customization?"
      message={`Restore all typography, spacing, margin, alignment, divider, bullet, and photo frame settings back to "${templateName}" defaults? Your resume content and selected template will NOT be changed or deleted.`}
      confirmLabel="Reset to Default"
      cancelLabel="Keep Customization"
      confirmVariant="primary"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
