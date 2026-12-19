import { Document } from '@react-pdf/renderer';
import PDFTemplateRenderer from './PDFTemplateRenderer';

/**
 * Root @react-pdf/renderer Document wrapper setting safe PDF metadata only
 * (never embedding internal IDs, ATS scores, job descriptions, or hidden text).
 */
export default function ResumePDFDocument({
  resume,
  templateId,
  grayscalePhoto = null,
}) {
  const docTitle = (resume?.title || '').trim() || 'Professional Resume';
  const docAuthor = (resume?.personalInformation?.fullName || '').trim() || undefined;

  return (
    <Document
      title={docTitle}
      author={docAuthor}
      subject="Professional Resume"
      creator="AI Resume Builder"
      producer="AI Resume Builder"
    >
      <PDFTemplateRenderer
        resume={resume}
        templateId={templateId}
        grayscalePhoto={grayscalePhoto}
      />
    </Document>
  );
}
