import { View, Text, Link, StyleSheet } from '@react-pdf/renderer';
import {
  formatYearMonthLabel,
  validateOptionalUrl,
} from '../../../utils/validation';
import { formatEducationGrade } from '../templates/TemplateSections';
import {
  resolveResumeStyles,
  formatSectionHeadingLabel,
  getBulletMarker,
} from '../../../utils/resumeStyleResolver';

export function resolvePdfTokens(resume, templateId) {
  return resolveResumeStyles({
    customization: resume?.customization,
    templateId,
    personalInformation: resume?.personalInformation,
  }).pdf;
}

export const pdfSharedStyles = StyleSheet.create({
  page: {
    size: 'A4',
    backgroundColor: '#FFFFFF',
    color: '#000000',
    paddingTop: '15mm',
    paddingBottom: '15mm',
    paddingLeft: '15mm',
    paddingRight: '15mm',
    fontSize: 10,
    lineHeight: 1.4,
  },
  sectionWrap: {
    marginTop: 10,
  },
  sectionHeadingBase: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    color: '#000000',
  },
  ruleSolid: {
    borderBottomWidth: 1,
    borderBottomColor: '#000000',
    marginTop: 2,
    marginBottom: 5,
  },
  ruleThin: {
    borderBottomWidth: 0.6,
    borderBottomColor: '#444444',
    marginTop: 2,
    marginBottom: 4,
  },
  entryWrap: {
    marginBottom: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
  },
  bold: {
    fontWeight: 'bold',
    color: '#000000',
  },
  bodyText: {
    fontSize: 9.5,
    color: '#000000',
    lineHeight: 1.38,
  },
  metaText: {
    fontSize: 9,
    color: '#000000',
    marginTop: 1.5,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 1.5,
    paddingLeft: 4,
  },
  bulletSymbol: {
    width: 10,
    fontSize: 9.5,
    color: '#000000',
  },
  bulletText: {
    flex: 1,
    fontSize: 9.5,
    color: '#000000',
    lineHeight: 1.36,
  },
  linkText: {
    fontSize: 9,
    color: '#000000',
    textDecoration: 'underline',
  },
  plainUrlText: {
    fontSize: 9,
    color: '#000000',
  },
});

export function extractPdfPersonalInfo(resume) {
  const pi = resume?.personalInformation || {};
  const fullName = (pi.fullName || '').trim();
  const professionalTitle = (pi.professionalTitle || '').trim();
  const email = (pi.email || '').trim();
  const phone = (pi.phone || '').trim();
  const location = [pi.city, pi.state, pi.country]
    .map((v) => (v || '').trim())
    .filter(Boolean)
    .join(', ');
  const links = [
    pi.linkedin?.trim() ? { label: 'LinkedIn', url: pi.linkedin.trim() } : null,
    pi.github?.trim() ? { label: 'GitHub', url: pi.github.trim() } : null,
    pi.portfolio?.trim() ? { label: 'Portfolio', url: pi.portfolio.trim() } : null,
  ].filter(Boolean);

  return {
    fullName,
    professionalTitle,
    email,
    phone,
    location,
    contactParts: [email, phone, location].filter(Boolean),
    links,
    showPhoto: Boolean(pi.includePhoto && pi.profilePhoto),
    profilePhoto: pi.profilePhoto || null,
  };
}

export function extractPdfIntroduction(resume) {
  const type = resume?.selectedIntroductionType || 'Professional Summary';
  if (type === 'None') return null;

  const isObjective = type === 'Career Objective';
  const text = (
    (isObjective ? resume?.careerObjective : resume?.professionalSummary) || ''
  ).trim();
  if (!text) return null;

  return {
    heading: isObjective ? 'Career Objective' : 'Professional Summary',
    text,
  };
}

function isSafeHttpUrl(url) {
  return Boolean(url && !validateOptionalUrl(url));
}

export function PDFLinkOrPlain({ url, label, plainTextOnly = false, tokens = null }) {
  const cleanUrl = (url || '').trim();
  if (!cleanUrl) return null;
  const boldFontFamily = tokens?.bodyFontBold;
  const fontSize = tokens?.metaSizePt || 9;

  return (
    <Text style={[pdfSharedStyles.metaText, { fontSize }]}>
      {label ? (
        <Text style={[pdfSharedStyles.bold, boldFontFamily ? { fontFamily: boldFontFamily } : null]}>
          {label}:{' '}
        </Text>
      ) : null}
      {!plainTextOnly && isSafeHttpUrl(cleanUrl) ? (
        <Link src={cleanUrl} style={[pdfSharedStyles.linkText, { fontSize }]}>
          {cleanUrl}
        </Link>
      ) : (
        <Text style={[pdfSharedStyles.plainUrlText, { fontSize }]}>{cleanUrl}</Text>
      )}
    </Text>
  );
}

export function PDFSectionRule({ dividerStyle = 'solid', thicknessPt = 1 }) {
  if (dividerStyle === 'none') {
    return <View style={{ height: 3 }} />;
  }
  if (dividerStyle === 'double') {
    return (
      <View
        style={{
          borderBottomWidth: Math.max(1.2, thicknessPt),
          borderBottomColor: '#000000',
          paddingBottom: 1.5,
          marginTop: 2,
          marginBottom: 5,
        }}
      >
        <View style={{ borderBottomWidth: 0.75, borderBottomColor: '#000000' }} />
      </View>
    );
  }
  if (dividerStyle === 'dashed') {
    return (
      <View
        style={{
          borderBottomWidth: thicknessPt,
          borderBottomColor: '#000000',
          borderBottomStyle: 'dashed',
          marginTop: 2,
          marginBottom: 5,
        }}
      />
    );
  }
  if (dividerStyle === 'thin') {
    return <View style={pdfSharedStyles.ruleThin} />;
  }
  return (
    <View
      style={{
        borderBottomWidth: thicknessPt,
        borderBottomColor: '#000000',
        marginTop: 2,
        marginBottom: 5,
      }}
    />
  );
}

/**
 * Renders section heading kept together with enough space ahead (`minPresenceAhead`)
 * so PDF page breaks never strand a heading at the bottom of a page.
 */
export function PDFSectionHeader({ heading, thinRule = false, boldFont, tokens = null }) {
  const headingCase = tokens?.headingCase || 'uppercase';
  const displayHeading = formatSectionHeadingLabel(heading, headingCase);
  const resolvedHeadingFont = tokens
    ? tokens.headingWeight === 'normal'
      ? tokens.headingFont
      : tokens.headingFontBold
    : boldFont;
  const dividerStyle = tokens?.dividerStyle || (thinRule ? 'thin' : 'solid');
  const thicknessPt = tokens?.dividerThicknessPt || 1;

  return (
    <View wrap={false} minPresenceAhead={48}>
      <Text
        style={[
          pdfSharedStyles.sectionHeadingBase,
          tokens
            ? {
                fontSize: tokens.headingSizePt,
                textAlign: tokens.headingAlignment,
                textTransform: headingCase === 'uppercase' ? 'uppercase' : 'none',
              }
            : null,
          resolvedHeadingFont ? { fontFamily: resolvedHeadingFont } : null,
        ]}
      >
        {displayHeading}
      </Text>
      <PDFSectionRule dividerStyle={dividerStyle} thicknessPt={thicknessPt} />
    </View>
  );
}

export function PDFEducationSection({
  resume,
  heading = 'Education',
  thinRule = false,
  boldFont,
  tokens = null,
}) {
  if (resume?.skippedSections?.education) return null;
  const list = Array.isArray(resume?.education) ? resume.education : [];
  const items = list.filter(
    (e) =>
      e &&
      ((e.institutionName || '').trim() ||
        (e.qualification || '').trim() ||
        (e.customQualification || '').trim() ||
        (e.fieldOfStudy || '').trim())
  );
  if (items.length === 0) return null;

  const activeBoldFont = tokens?.bodyFontBold || boldFont;
  const bodyStyle = tokens
    ? { fontSize: tokens.bodySizePt, lineHeight: tokens.lineHeight, textAlign: tokens.bodyAlignment }
    : {};
  const metaStyle = tokens
    ? { fontSize: tokens.metaSizePt, textAlign: tokens.bodyAlignment }
    : {};
  const bulletStyle = tokens?.bulletStyle || 'disc';

  return (
    <View style={[pdfSharedStyles.sectionWrap, tokens ? { marginTop: tokens.sectionSpacingPt } : null]}>
      <PDFSectionHeader heading={heading} thinRule={thinRule} boldFont={activeBoldFont} tokens={tokens} />
      {items.map((entry, idx) => {
        const qual =
          entry.qualification === 'Other'
            ? (entry.customQualification || '').trim()
            : (entry.qualification || '').trim();
        const field = (entry.fieldOfStudy || '').trim();
        const titleLine = qual && field ? `${qual} in ${field}` : qual || field;
        const start = (entry.startYear || '').trim();
        const endPart = entry.currentlyStudying
          ? entry.expectedGraduationYear?.trim()
            ? `Expected ${entry.expectedGraduationYear.trim()}`
            : 'Present'
          : (entry.endYear || '').trim();
        const duration =
          start && endPart ? `${start} - ${endPart}` : start || endPart;

        const meta = [
          entry.institutionName?.trim(),
          entry.universityOrBoard?.trim(),
          entry.location?.trim(),
        ]
          .filter(Boolean)
          .join(' | ');
        const grade = formatEducationGrade(entry);
        const lines = (entry.achievements || '')
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);

        return (
          <View
            key={entry.id || `edu-${idx}`}
            style={[pdfSharedStyles.entryWrap, tokens ? { marginBottom: tokens.entrySpacingPt } : null]}
            wrap={false}
          >
            <View style={pdfSharedStyles.rowBetween}>
              <Text style={[pdfSharedStyles.bodyText, bodyStyle, pdfSharedStyles.bold, activeBoldFont ? { fontFamily: activeBoldFont } : null]}>
                {titleLine || entry.institutionName?.trim()}
              </Text>
              {duration ? <Text style={[pdfSharedStyles.bodyText, bodyStyle]}>{duration}</Text> : null}
            </View>
            {titleLine && meta ? <Text style={[pdfSharedStyles.metaText, metaStyle]}>{meta}</Text> : null}
            {grade ? <Text style={[pdfSharedStyles.metaText, metaStyle]}>{grade}</Text> : null}
            {lines.map((l, i) => (
              <View key={i} style={pdfSharedStyles.bulletRow}>
                <Text
                  style={[
                    pdfSharedStyles.bulletSymbol,
                    tokens ? { fontSize: tokens.bodySizePt, width: bulletStyle === 'numbered' ? 14 : 10 } : null,
                  ]}
                >
                  {getBulletMarker(bulletStyle, i)}
                </Text>
                <Text style={[pdfSharedStyles.bulletText, bodyStyle]}>{l}</Text>
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

export function PDFWorkExperienceSection({
  resume,
  heading = 'Work Experience',
  thinRule = false,
  boldFont,
  tokens = null,
}) {
  if (resume?.skippedSections?.workExperience) return null;
  const list = Array.isArray(resume?.workExperience) ? resume.workExperience : [];
  const items = list.filter(
    (e) =>
      e &&
      ((e.companyName || '').trim() ||
        (e.jobTitle || '').trim() ||
        (e.responsibilities || []).some((r) => r?.trim()))
  );
  if (items.length === 0) return null;

  const activeBoldFont = tokens?.bodyFontBold || boldFont;
  const bodyStyle = tokens
    ? { fontSize: tokens.bodySizePt, lineHeight: tokens.lineHeight, textAlign: tokens.bodyAlignment }
    : {};
  const metaStyle = tokens
    ? { fontSize: tokens.metaSizePt, textAlign: tokens.bodyAlignment }
    : {};
  const bulletStyle = tokens?.bulletStyle || 'disc';

  return (
    <View style={[pdfSharedStyles.sectionWrap, tokens ? { marginTop: tokens.sectionSpacingPt } : null]}>
      <PDFSectionHeader heading={heading} thinRule={thinRule} boldFont={activeBoldFont} tokens={tokens} />
      {items.map((entry, idx) => {
        const empType =
          entry.employmentType === 'Other'
            ? (entry.customEmploymentType || '').trim()
            : (entry.employmentType || '').trim();
        const jobTitle = (entry.jobTitle || '').trim();
        const roleLine =
          jobTitle && empType ? `${jobTitle} (${empType})` : jobTitle || empType;
        const start = formatYearMonthLabel(entry.startDate);
        const end = entry.currentlyWorking
          ? 'Present'
          : formatYearMonthLabel(entry.endDate);
        const duration = start && end ? `${start} - ${end}` : start || end;
        const meta = [
          entry.companyName?.trim(),
          entry.department?.trim(),
          entry.location?.trim(),
          entry.workMode?.trim(),
        ]
          .filter(Boolean)
          .join(' | ');
        const bullets = [
          ...(entry.responsibilities || []),
          ...(entry.achievements || []),
        ]
          .map((b) => (typeof b === 'string' ? b.trim() : ''))
          .filter(Boolean);

        // Allow long multi-bullet entries (>6 bullets) to split naturally across pages
        const allowSplit = bullets.length > 6;

        return (
          <View
            key={entry.id || `exp-${idx}`}
            style={[pdfSharedStyles.entryWrap, tokens ? { marginBottom: tokens.entrySpacingPt } : null]}
            wrap={allowSplit}
          >
            <View wrap={false} minPresenceAhead={allowSplit ? 36 : undefined}>
              <View style={pdfSharedStyles.rowBetween}>
                <Text style={[pdfSharedStyles.bodyText, bodyStyle, pdfSharedStyles.bold, activeBoldFont ? { fontFamily: activeBoldFont } : null]}>
                  {roleLine || entry.companyName?.trim()}
                </Text>
                {duration ? <Text style={[pdfSharedStyles.bodyText, bodyStyle]}>{duration}</Text> : null}
              </View>
              {roleLine && meta ? <Text style={[pdfSharedStyles.metaText, metaStyle]}>{meta}</Text> : null}
            </View>
            {bullets.map((b, i) => (
              <View key={i} style={pdfSharedStyles.bulletRow} wrap={false}>
                <Text
                  style={[
                    pdfSharedStyles.bulletSymbol,
                    tokens ? { fontSize: tokens.bodySizePt, width: bulletStyle === 'numbered' ? 14 : 10 } : null,
                  ]}
                >
                  {getBulletMarker(bulletStyle, i)}
                </Text>
                <Text style={[pdfSharedStyles.bulletText, bodyStyle]}>{b}</Text>
              </View>
            ))}
            {entry.technologies?.trim() ? (
              <Text style={[pdfSharedStyles.metaText, metaStyle]}>
                <Text style={[pdfSharedStyles.bold, activeBoldFont ? { fontFamily: activeBoldFont } : null]}>
                  Technologies / Tools:{' '}
                </Text>
                {entry.technologies.trim()}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

export function PDFSkillsSection({
  resume,
  heading = 'Skills',
  thinRule = false,
  boldFont,
  tokens = null,
}) {
  if (resume?.skippedSections?.skills) return null;
  const skills = resume?.skills || {};
  const showProf = Boolean(skills.showProficiency);
  const activeBoldFont = tokens?.bodyFontBold || boldFont;
  const bodyStyle = tokens
    ? { fontSize: tokens.bodySizePt, lineHeight: tokens.lineHeight, textAlign: tokens.bodyAlignment }
    : {};

  const cats = [
    { key: 'technicalSkills', label: 'Technical Skills', hasProf: true },
    { key: 'softSkills', label: 'Soft Skills', hasProf: false },
    { key: 'toolsAndTechnologies', label: 'Tools & Technologies', hasProf: true },
  ];

  const rows = cats
    .map((c) => {
      const list = Array.isArray(skills[c.key]) ? skills[c.key] : [];
      const text = list
        .map((item) => {
          const n = (item?.name || '').trim();
          if (!n) return '';
          if (
            showProf &&
            c.hasProf &&
            item.proficiency &&
            item.proficiency !== 'Not Specified'
          ) {
            return `${n} (${item.proficiency})`;
          }
          return n;
        })
        .filter(Boolean)
        .join(', ');
      return { key: c.key, label: c.label, text };
    })
    .filter((r) => r.text.length > 0);

  if (rows.length === 0) return null;

  return (
    <View style={[pdfSharedStyles.sectionWrap, tokens ? { marginTop: tokens.sectionSpacingPt } : null]}>
      <PDFSectionHeader heading={heading} thinRule={thinRule} boldFont={activeBoldFont} tokens={tokens} />
      {rows.map((r) => (
        <Text key={r.key} style={[pdfSharedStyles.bodyText, bodyStyle, { marginBottom: 2 }]}>
          <Text style={[pdfSharedStyles.bold, activeBoldFont ? { fontFamily: activeBoldFont } : null]}>
            {r.label}:{' '}
          </Text>
          {r.text}
        </Text>
      ))}
    </View>
  );
}

export function PDFLanguagesSection({
  resume,
  heading = 'Languages',
  thinRule = false,
  boldFont,
  tokens = null,
}) {
  if (resume?.skippedSections?.skills) return null;
  const list = Array.isArray(resume?.skills?.languages)
    ? resume.skills.languages.filter((l) => l?.name?.trim())
    : [];
  if (list.length === 0) return null;

  const activeBoldFont = tokens?.bodyFontBold || boldFont;
  const bodyStyle = tokens
    ? { fontSize: tokens.bodySizePt, lineHeight: tokens.lineHeight, textAlign: tokens.bodyAlignment }
    : {};

  return (
    <View style={[pdfSharedStyles.sectionWrap, tokens ? { marginTop: tokens.sectionSpacingPt } : null]} wrap={false}>
      <PDFSectionHeader heading={heading} thinRule={thinRule} boldFont={activeBoldFont} tokens={tokens} />
      {list.map((l, idx) => {
        const hasProf = l.proficiency && l.proficiency !== 'Not Specified';
        return (
          <Text key={l.id || `lang-${idx}`} style={[pdfSharedStyles.bodyText, bodyStyle]}>
            {hasProf ? `${l.name.trim()} - ${l.proficiency}` : l.name.trim()}
          </Text>
        );
      })}
    </View>
  );
}

export function PDFProjectsSection({
  resume,
  heading = 'Projects',
  thinRule = false,
  plainTextOnly = false,
  boldFont,
  tokens = null,
}) {
  if (resume?.skippedSections?.projects) return null;
  const list = Array.isArray(resume?.projects) ? resume.projects : [];
  const items = list.filter(
    (p) =>
      p &&
      ((p.title || '').trim() ||
        (p.description || '').trim() ||
        (p.technologies || []).length > 0)
  );
  if (items.length === 0) return null;

  const activeBoldFont = tokens?.bodyFontBold || boldFont;
  const bodyStyle = tokens
    ? { fontSize: tokens.bodySizePt, lineHeight: tokens.lineHeight, textAlign: tokens.bodyAlignment }
    : {};
  const metaStyle = tokens
    ? { fontSize: tokens.metaSizePt, textAlign: tokens.bodyAlignment }
    : {};
  const bulletStyle = tokens?.bulletStyle || 'disc';

  return (
    <View style={[pdfSharedStyles.sectionWrap, tokens ? { marginTop: tokens.sectionSpacingPt } : null]}>
      <PDFSectionHeader heading={heading} thinRule={thinRule} boldFont={activeBoldFont} tokens={tokens} />
      {items.map((p, idx) => {
        const type =
          p.projectType === 'Other'
            ? (p.customProjectType || '').trim()
            : (p.projectType || '').trim();
        const start = formatYearMonthLabel(p.startDate);
        const duration =
          p.status === 'In Progress'
            ? start
              ? `${start} - Present`
              : ''
            : (() => {
                const end = formatYearMonthLabel(p.endDate);
                if (start && end) return `${start} - ${end}`;
                return start || end;
              })();
        const meta = [type, p.role?.trim()].filter(Boolean).join(' | ');
        const techs = Array.isArray(p.technologies)
          ? p.technologies.map((t) => t.trim()).filter(Boolean)
          : [];
        const bullets = [
          ...(p.keyFeatures || []),
          ...(p.contributions || []),
          ...(p.achievements || []),
        ]
          .map((b) => (typeof b === 'string' ? b.trim() : ''))
          .filter(Boolean);

        const allowSplit = bullets.length > 5 || (p.description || '').length > 400;

        return (
          <View
            key={p.id || `prj-${idx}`}
            style={[pdfSharedStyles.entryWrap, tokens ? { marginBottom: tokens.entrySpacingPt } : null]}
            wrap={allowSplit}
          >
            <View wrap={false} minPresenceAhead={allowSplit ? 36 : undefined}>
              <View style={pdfSharedStyles.rowBetween}>
                <Text style={[pdfSharedStyles.bodyText, bodyStyle, pdfSharedStyles.bold, activeBoldFont ? { fontFamily: activeBoldFont } : null]}>
                  {p.title?.trim()}
                </Text>
                {duration ? <Text style={[pdfSharedStyles.bodyText, bodyStyle]}>{duration}</Text> : null}
              </View>
              {meta ? <Text style={[pdfSharedStyles.metaText, metaStyle]}>{meta}</Text> : null}
              {techs.length > 0 ? (
                <Text style={[pdfSharedStyles.metaText, metaStyle]}>
                  <Text style={[pdfSharedStyles.bold, activeBoldFont ? { fontFamily: activeBoldFont } : null]}>
                    Technologies:{' '}
                  </Text>
                  {techs.join(', ')}
                </Text>
              ) : null}
            </View>
            {p.description?.trim() ? (
              <Text style={[pdfSharedStyles.bodyText, bodyStyle, { marginTop: 2 }]}>
                {p.description.trim()}
              </Text>
            ) : null}
            {bullets.map((b, i) => (
              <View key={i} style={pdfSharedStyles.bulletRow} wrap={false}>
                <Text
                  style={[
                    pdfSharedStyles.bulletSymbol,
                    tokens ? { fontSize: tokens.bodySizePt, width: bulletStyle === 'numbered' ? 14 : 10 } : null,
                  ]}
                >
                  {getBulletMarker(bulletStyle, i)}
                </Text>
                <Text style={[pdfSharedStyles.bulletText, bodyStyle]}>{b}</Text>
              </View>
            ))}
            {p.githubUrl?.trim() ? (
              <PDFLinkOrPlain url={p.githubUrl} label="GitHub" plainTextOnly={plainTextOnly} tokens={tokens} />
            ) : null}
            {p.liveUrl?.trim() ? (
              <PDFLinkOrPlain url={p.liveUrl} label="Live URL" plainTextOnly={plainTextOnly} tokens={tokens} />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

export function PDFCertificationsSection({
  resume,
  heading = 'Certifications',
  thinRule = false,
  plainTextOnly = false,
  boldFont,
  tokens = null,
}) {
  if (resume?.skippedSections?.certifications) return null;
  const list = Array.isArray(resume?.certifications) ? resume.certifications : [];
  const items = list.filter(
    (c) => c && ((c.name || '').trim() || (c.issuingOrganization || '').trim())
  );
  if (items.length === 0) return null;

  const activeBoldFont = tokens?.bodyFontBold || boldFont;
  const bodyStyle = tokens
    ? { fontSize: tokens.bodySizePt, lineHeight: tokens.lineHeight, textAlign: tokens.bodyAlignment }
    : {};
  const metaStyle = tokens
    ? { fontSize: tokens.metaSizePt, textAlign: tokens.bodyAlignment }
    : {};

  return (
    <View style={[pdfSharedStyles.sectionWrap, tokens ? { marginTop: tokens.sectionSpacingPt } : null]}>
      <PDFSectionHeader heading={heading} thinRule={thinRule} boldFont={activeBoldFont} tokens={tokens} />
      {items.map((c, idx) => {
        const issue = formatYearMonthLabel(c.issueDate);
        const dateText = c.doesNotExpire
          ? issue
            ? `Issued ${issue} | No Expiration`
            : 'No Expiration'
          : (() => {
              const exp = formatYearMonthLabel(c.expirationDate);
              if (issue && exp) return `Issued ${issue} | Expires ${exp}`;
              if (issue) return `Issued ${issue}`;
              if (exp) return `Expires ${exp}`;
              return '';
            })();

        return (
          <View
            key={c.id || `cert-${idx}`}
            style={[pdfSharedStyles.entryWrap, tokens ? { marginBottom: tokens.entrySpacingPt } : null]}
            wrap={false}
          >
            <View style={pdfSharedStyles.rowBetween}>
              <Text style={[pdfSharedStyles.bodyText, bodyStyle, pdfSharedStyles.bold, activeBoldFont ? { fontFamily: activeBoldFont } : null]}>
                {c.name?.trim()}
              </Text>
              {dateText ? <Text style={[pdfSharedStyles.bodyText, bodyStyle]}>{dateText}</Text> : null}
            </View>
            {c.issuingOrganization?.trim() ? (
              <Text style={[pdfSharedStyles.metaText, metaStyle]}>{c.issuingOrganization.trim()}</Text>
            ) : null}
            {c.showCredentialId && c.credentialId?.trim() ? (
              <Text style={[pdfSharedStyles.metaText, metaStyle]}>
                <Text style={[pdfSharedStyles.bold, activeBoldFont ? { fontFamily: activeBoldFont } : null]}>
                  Credential ID:{' '}
                </Text>
                {c.credentialId.trim()}
              </Text>
            ) : null}
            {c.credentialUrl?.trim() ? (
              <PDFLinkOrPlain
                url={c.credentialUrl}
                label="Credential URL"
                plainTextOnly={plainTextOnly}
                tokens={tokens}
              />
            ) : null}
            {c.description?.trim() ? (
              <Text style={[pdfSharedStyles.bodyText, bodyStyle, { marginTop: 2 }]}>
                {c.description.trim()}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
