import { Page, View, Text, Image, Link } from '@react-pdf/renderer';
import { validateOptionalUrl } from '../../../utils/validation';
import {
  pdfSharedStyles,
  extractPdfPersonalInfo,
  extractPdfIntroduction,
  resolvePdfTokens,
  PDFSectionHeader,
  PDFWorkExperienceSection,
  PDFSkillsSection,
  PDFEducationSection,
  PDFProjectsSection,
  PDFCertificationsSection,
  PDFLanguagesSection,
} from './PDFSharedSections';

/**
 * PDF Template 5 – Executive Professional
 * Formal hierarchy honoring customizable fonts, spacing, alignment, rules, and bullets.
 */
export default function ExecutiveProfessionalPDF({ resume, grayscalePhoto }) {
  const pi = extractPdfPersonalInfo(resume);
  const intro = extractPdfIntroduction(resume);
  const tokens = resolvePdfTokens(resume, 'executive-professional');
  const photoSrc = pi.showPhoto && grayscalePhoto ? grayscalePhoto : null;
  const isCentered = tokens.headerAlignment === 'center';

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
      <View style={{ paddingBottom: 4 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: isCentered ? 'center' : 'space-between',
            gap: 12,
          }}
        >
          <View style={{ flex: 1, alignItems: isCentered ? 'center' : 'flex-start' }}>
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
              <Text
                style={{
                  fontFamily: tokens.bodyFontBold,
                  fontSize: 10,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                  marginTop: 2,
                  textAlign: tokens.headerAlignment,
                }}
              >
                {pi.professionalTitle}
              </Text>
            ) : null}
          </View>
          {photoSrc ? (
            <Image
              src={photoSrc}
              style={{
                width: tokens.photoPt,
                height: Math.round(tokens.photoPt * 1.22),
                borderRadius: tokens.photoRadiusPt,
                objectFit: 'cover',
                borderWidth: 1,
                borderColor: '#000000',
              }}
            />
          ) : null}
        </View>

        <View
          style={{
            borderTopWidth: 1.8,
            borderBottomWidth: 0.8,
            borderColor: '#000000',
            height: 3.5,
            marginTop: 5,
            marginBottom: 4,
          }}
        />

        {pi.contactParts.length > 0 ? (
          <Text style={{ fontSize: tokens.metaSizePt, textAlign: tokens.headerAlignment }}>
            {pi.contactParts.join('  |  ')}
          </Text>
        ) : null}
        {pi.links.length > 0 ? (
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: isCentered ? 'center' : 'flex-start',
              gap: 6,
              marginTop: 2,
            }}
          >
            {pi.links.map((lk, idx) => (
              <Text key={lk.label} style={{ fontSize: tokens.metaSizePt }}>
                {idx > 0 ? ' | ' : ''}
                {lk.label}:{' '}
                {!validateOptionalUrl(lk.url) ? (
                  <Link src={lk.url} style={[pdfSharedStyles.linkText, { fontSize: tokens.metaSizePt }]}>
                    {lk.url}
                  </Link>
                ) : (
                  lk.url
                )}
              </Text>
            ))}
          </View>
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

      <PDFWorkExperienceSection resume={resume} heading="Professional Experience" tokens={tokens} />
      <PDFSkillsSection resume={resume} heading="Core Competencies & Skills" tokens={tokens} />
      <PDFEducationSection resume={resume} tokens={tokens} />
      <PDFProjectsSection resume={resume} heading="Key Projects" tokens={tokens} />
      <PDFCertificationsSection resume={resume} tokens={tokens} />
      <PDFLanguagesSection resume={resume} tokens={tokens} />
    </Page>
  );
}
