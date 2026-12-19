import { Page, View, Text } from '@react-pdf/renderer';
import {
  pdfSharedStyles,
  extractPdfPersonalInfo,
  extractPdfIntroduction,
  resolvePdfTokens,
  PDFSectionHeader,
  PDFSkillsSection,
  PDFWorkExperienceSection,
  PDFProjectsSection,
  PDFEducationSection,
  PDFCertificationsSection,
  PDFLanguagesSection,
} from './PDFSharedSections';

/**
 * PDF Template 3 – ATS-Oriented
 * Plain-text single-column layout strictly omitting profile photos,
 * complex boxes/tables, and decorative links while respecting safe margins & typography.
 */
export default function ATSOrientedPDF({ resume }) {
  const pi = extractPdfPersonalInfo(resume);
  const intro = extractPdfIntroduction(resume);
  const tokens = resolvePdfTokens(resume, 'ats-oriented');

  return (
    <Page
      size="A4"
      style={[
        pdfSharedStyles.page,
        {
          fontFamily: tokens.bodyFont,
          fontSize: tokens.bodySizePt,
          lineHeight: tokens.lineHeight,
          paddingTop: tokens.paddingTop,
          paddingRight: tokens.paddingRight,
          paddingBottom: tokens.paddingBottom,
          paddingLeft: tokens.paddingLeft,
        },
      ]}
    >
      <View
        style={{
          borderBottomWidth: 1,
          borderBottomColor: '#000000',
          paddingBottom: 7,
          alignItems: tokens.headerAlignment === 'center' ? 'center' : 'flex-start',
        }}
      >
        <Text
          style={{
            fontFamily: tokens.headingFontBold,
            fontSize: tokens.nameSizePt,
            textAlign: tokens.headerAlignment,
            color: '#000000',
          }}
        >
          {pi.fullName || 'Your Name'}
        </Text>
        {pi.professionalTitle ? (
          <Text style={{ fontSize: 10.5, marginTop: 2, textAlign: tokens.headerAlignment }}>
            {pi.professionalTitle}
          </Text>
        ) : null}
        {pi.contactParts.length > 0 ? (
          <Text style={{ fontSize: tokens.metaSizePt, marginTop: 3, textAlign: tokens.headerAlignment }}>
            {pi.contactParts.join(' | ')}
          </Text>
        ) : null}
        {pi.links.length > 0 ? (
          <Text style={{ fontSize: tokens.metaSizePt, marginTop: 2, textAlign: tokens.headerAlignment }}>
            {pi.links.map((l) => `${l.label}: ${l.url}`).join(' | ')}
          </Text>
        ) : null}
      </View>

      {intro ? (
        <View style={[pdfSharedStyles.sectionWrap, { marginTop: tokens.sectionSpacingPt }]}>
          <PDFSectionHeader heading={intro.heading} tokens={tokens} />
          <Text
            style={[
              pdfSharedStyles.bodyText,
              {
                fontSize: tokens.bodySizePt,
                lineHeight: tokens.lineHeight,
                textAlign: tokens.bodyAlignment,
              },
            ]}
          >
            {intro.text}
          </Text>
        </View>
      ) : null}

      <PDFSkillsSection resume={resume} tokens={tokens} />
      <PDFWorkExperienceSection resume={resume} heading="Experience" tokens={tokens} />
      <PDFProjectsSection resume={resume} plainTextOnly={true} tokens={tokens} />
      <PDFEducationSection resume={resume} tokens={tokens} />
      <PDFCertificationsSection resume={resume} plainTextOnly={true} tokens={tokens} />
      <PDFLanguagesSection resume={resume} tokens={tokens} />
    </Page>
  );
}
