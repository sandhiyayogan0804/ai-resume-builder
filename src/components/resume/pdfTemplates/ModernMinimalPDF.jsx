import { Page, View, Text, Image, Link } from '@react-pdf/renderer';
import { validateOptionalUrl } from '../../../utils/validation';
import {
  pdfSharedStyles,
  extractPdfPersonalInfo,
  extractPdfIntroduction,
  resolvePdfTokens,
  PDFSectionHeader,
  PDFWorkExperienceSection,
  PDFProjectsSection,
  PDFSkillsSection,
  PDFEducationSection,
  PDFCertificationsSection,
  PDFLanguagesSection,
} from './PDFSharedSections';

/**
 * PDF Template 2 – Modern Minimal
 * Clean single-column sans/serif layout honoring Module 14 style customization.
 */
export default function ModernMinimalPDF({ resume, grayscalePhoto }) {
  const pi = extractPdfPersonalInfo(resume);
  const intro = extractPdfIntroduction(resume);
  const tokens = resolvePdfTokens(resume, 'modern-minimal');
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
      <View
        style={{
          borderBottomWidth: 0.7,
          borderBottomColor: '#444444',
          paddingBottom: 8,
          flexDirection: 'row',
          alignItems: 'flex-start',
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
            <Text style={{ fontSize: 11, marginTop: 2, fontFamily: tokens.bodyFontBold, textAlign: tokens.headerAlignment }}>
              {pi.professionalTitle}
            </Text>
          ) : null}
          {pi.contactParts.length > 0 ? (
            <Text style={{ fontSize: tokens.metaSizePt, marginTop: 4, textAlign: tokens.headerAlignment }}>
              {pi.contactParts.join('  •  ')}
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
                  {idx > 0 ? ' • ' : ''}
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

      {intro ? (
        <View style={[pdfSharedStyles.sectionWrap, { marginTop: tokens.sectionSpacingPt }]}>
          <PDFSectionHeader heading={intro.heading} thinRule={true} tokens={tokens} />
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

      <PDFWorkExperienceSection resume={resume} thinRule={true} tokens={tokens} />
      <PDFProjectsSection resume={resume} thinRule={true} tokens={tokens} />
      <PDFSkillsSection resume={resume} thinRule={true} tokens={tokens} />
      <PDFEducationSection resume={resume} thinRule={true} tokens={tokens} />
      <PDFCertificationsSection resume={resume} thinRule={true} tokens={tokens} />
      <PDFLanguagesSection resume={resume} thinRule={true} tokens={tokens} />
    </Page>
  );
}
