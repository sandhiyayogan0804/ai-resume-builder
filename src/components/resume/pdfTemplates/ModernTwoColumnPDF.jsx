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
  PDFLanguagesSection,
  PDFCertificationsSection,
} from './PDFSharedSections';

/**
 * PDF Template 6 – Modern Two-Column
 * Pure white (#FFFFFF) in both columns separated by a 1pt solid black divider,
 * applying supported margins, typography, dividers, bullets, and grayscale photo styling.
 */
export default function ModernTwoColumnPDF({ resume, grayscalePhoto }) {
  const pi = extractPdfPersonalInfo(resume);
  const intro = extractPdfIntroduction(resume);
  const tokens = resolvePdfTokens(resume, 'modern-two-column');
  const photoSrc = pi.showPhoto && grayscalePhoto ? grayscalePhoto : null;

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
      {/* Full-width top header */}
      <View
        style={{
          borderBottomWidth: 1.8,
          borderBottomColor: '#000000',
          paddingBottom: 8,
          marginBottom: 8,
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: tokens.headingFontBold,
              fontSize: tokens.nameSizePt,
              textTransform: 'uppercase',
              color: '#000000',
            }}
          >
            {pi.fullName || 'Your Name'}
          </Text>
          {pi.professionalTitle ? (
            <Text style={{ fontFamily: tokens.bodyFontBold, fontSize: 10.5, marginTop: 2 }}>
              {pi.professionalTitle}
            </Text>
          ) : null}
          {pi.contactParts.length > 0 ? (
            <Text style={{ fontSize: tokens.metaSizePt, marginTop: 3 }}>
              {pi.contactParts.join('  |  ')}
            </Text>
          ) : null}
          {pi.links.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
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

      {/* Pure White Two-Column Layout */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14 }}>
        {/* Main Column */}
        <View style={{ width: '59%' }}>
          {intro ? (
            <View style={[pdfSharedStyles.sectionWrap, { marginTop: 0 }]}>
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
        </View>

        {/* Secondary Column with clean vertical divider */}
        <View
          style={{
            width: '41%',
            borderLeftWidth: 0.9,
            borderLeftColor: '#000000',
            paddingLeft: 12,
          }}
        >
          <View style={{ marginTop: -tokens.sectionSpacingPt }}>
            <PDFSkillsSection resume={resume} thinRule={true} tokens={tokens} />
            <PDFLanguagesSection resume={resume} thinRule={true} tokens={tokens} />
            <PDFEducationSection resume={resume} thinRule={true} tokens={tokens} />
            <PDFCertificationsSection resume={resume} thinRule={true} tokens={tokens} />
          </View>
        </View>
      </View>
    </Page>
  );
}
