import { Page, View, Text, Image, Link } from '@react-pdf/renderer';
import { validateOptionalUrl } from '../../../utils/validation';
import {
  pdfSharedStyles,
  extractPdfPersonalInfo,
  extractPdfIntroduction,
  resolvePdfTokens,
  PDFSectionHeader,
  PDFWorkExperienceSection,
  PDFEducationSection,
  PDFSkillsSection,
  PDFLanguagesSection,
  PDFProjectsSection,
  PDFCertificationsSection,
} from './PDFSharedSections';

/**
 * PDF Template 1 – Classic Professional
 * Traditional single-column serif/sans layout with customizable margins,
 * fonts, spacing, alignment, dividers, and bullets while remaining pure #FFFFFF/#000000.
 */
export default function ClassicProfessionalPDF({ resume, grayscalePhoto }) {
  const pi = extractPdfPersonalInfo(resume);
  const intro = extractPdfIntroduction(resume);
  const tokens = resolvePdfTokens(resume, 'classic-professional');
  const photoSrc = pi.showPhoto && grayscalePhoto ? grayscalePhoto : null;
  const isLeftHeader = tokens.headerAlignment === 'left';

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
          paddingBottom: 8,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: isLeftHeader ? 'space-between' : 'center',
          gap: 12,
        }}
      >
        <View style={{ flex: 1, alignItems: isLeftHeader ? 'flex-start' : 'center' }}>
          <Text
            style={{
              fontFamily: tokens.headingFontBold,
              fontSize: tokens.nameSizePt,
              textTransform: 'uppercase',
              letterSpacing: 1,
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
              {pi.contactParts.join('  |  ')}
            </Text>
          ) : null}
          {pi.links.length > 0 ? (
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: isLeftHeader ? 'flex-start' : 'center',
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

      <PDFWorkExperienceSection resume={resume} tokens={tokens} />
      <PDFEducationSection resume={resume} tokens={tokens} />
      <PDFSkillsSection resume={resume} tokens={tokens} />
      <PDFLanguagesSection resume={resume} tokens={tokens} />
      <PDFProjectsSection resume={resume} tokens={tokens} />
      <PDFCertificationsSection resume={resume} tokens={tokens} />
    </Page>
  );
}
