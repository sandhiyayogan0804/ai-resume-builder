import { getPdfTemplateDefinition } from '../../data/pdfTemplateRegistry';

/**
 * Resolves and renders the corresponding @react-pdf/renderer Page template
 * strictly for supported template definitions.
 */
export default function PDFTemplateRenderer({
  resume,
  templateId,
  grayscalePhoto,
}) {
  const def = getPdfTemplateDefinition(templateId);
  if (!def || !def.pdfComponent) {
    return null;
  }
  const PDFPageComponent = def.pdfComponent;
  return (
    <PDFPageComponent resume={resume} grayscalePhoto={grayscalePhoto} />
  );
}
