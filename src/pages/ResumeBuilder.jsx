import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Info, ArrowLeft, X, Eye, Gauge, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getResumeForUser,
  saveResumePersonalInformation,
  saveResumeEducation,
  saveResumeWorkExperience,
  saveResumeSkills,
  saveResumeProjects,
  saveResumeCertifications,
  saveResumeIntroductionAndSuggestions,
  saveResumeTemplateSelection,
  saveResumePreviewReview,
  saveResumeATSAnalysis,
  recordResumePdfExport,
  saveResumePdfSectionState,
  saveResumeCustomization,
  markResumeCompletedStatus,
  createEmptyPersonalInformation,
  normalizePersonalInformation,
  createEmptyEducationEntry,
  normalizeEducationList,
  createEmptyWorkExperienceEntry,
  normalizeWorkExperienceList,
  createEmptySkillsData,
  normalizeSkillsData,
  createSkillEntry,
  createLanguageEntry,
  createEmptyProjectEntry,
  normalizeProjectList,
  createEmptyCertificationEntry,
  normalizeCertificationList,
} from '../services/resumeService';
import {
  validatePersonalInformation,
  validateEducationList,
  getEducationSectionStatus,
  validateWorkExperienceList,
  getWorkExperienceSectionStatus,
  validateSkillsSection,
  getSkillsSectionStatus,
  validateProjectList,
  getProjectsSectionStatus,
  validateCertificationList,
  getCertificationsSectionStatus,
  getSummarySectionStatus,
  getAISuggestionsSectionStatus,
  getTemplateSectionStatus,
  getPreviewSectionStatus,
  getResumeReviewSummary,
  getATSSectionStatus,
  getPdfDownloadSectionStatus,
  getCustomizationSectionStatus,
  validateSkillName,
  findDuplicateSkillAcrossCategories,
} from '../utils/validation';
import { computeResumeContentFingerprint } from '../utils/resumeFingerprint';
import {
  createDefaultCustomization,
  validateAndNormalizeCustomization,
} from '../utils/customizationValidation';
import { useWebsitePreferences } from '../hooks/useWebsitePreferences';
import { useResumePagination } from '../hooks/useResumePagination';
import {
  DEFAULT_TEMPLATE_ID,
  isValidTemplateId,
  getTemplateById,
} from '../data/resumeTemplates';
import {
  runLocalATSAnalysis,
  isATSAnalysisOutdated,
} from '../services/atsAnalysisService';
import { useResumeAutoSave } from '../hooks/useResumeAutoSave';
import ResumeBuilderLayout from '../components/resume/ResumeBuilderLayout';
import PersonalInformationForm from '../components/resume/PersonalInformationForm';
import ProfessionalSummaryForm from '../components/resume/ProfessionalSummaryForm';
import EducationForm from '../components/resume/EducationForm';
import WorkExperienceForm from '../components/resume/WorkExperienceForm';
import SkillsForm from '../components/resume/SkillsForm';
import ProjectsForm from '../components/resume/ProjectsForm';
import CertificationsForm from '../components/resume/CertificationsForm';
import AISuggestionPanel from '../components/resume/AISuggestionPanel';
import TemplateSelection from '../components/resume/TemplateSelection';
import ResumeReviewPanel from '../components/resume/ResumeReviewPanel';
import ATSAnalysis from '../components/resume/ATSAnalysis';
import PDFDownload from '../components/resume/PDFDownload';
import ThemeCustomization from '../components/resume/ThemeCustomization';
import LivePreview from '../components/resume/LivePreview';
import ResumePreview from '../components/resume/ResumePreview';
import ConfirmDialog from '../components/common/ConfirmDialog';

const ACTIVE_SECTIONS = [
  'personal',
  'summary',
  'education',
  'experience',
  'skills',
  'projects',
  'certifications',
  'aiSuggestions',
  'template',
  'preview',
  'atsScore',
  'download',
  'theme',
];

/**
 * Resume Builder Page (/dashboard/resumes/:resumeId/edit)
 * Integrates Modules 4–14 (Personal Information, Professional Summary/Objective,
 * Education, Work Experience, Skills, Projects, Certifications, AI Suggestions,
 * Template Selection, Live Preview & Review, ATS Score Analysis, PDF Download,
 * and Theme Customization).
 */
export default function ResumeBuilder({ initialSection = null }) {
  const { resumeId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const websitePrefs = useWebsitePreferences(user?.id);

  const rawSection = searchParams.get('section');
  const activeSection = ACTIVE_SECTIONS.includes(rawSection)
    ? rawSection
    : initialSection && ACTIVE_SECTIONS.includes(initialSection)
      ? initialSection
      : 'personal';

  const [loadState, setLoadState] = useState({
    status: 'loading',
    resume: null,
    error: '',
  });

  // Personal Information State
  const [personalValues, setPersonalValues] = useState(() =>
    createEmptyPersonalInformation()
  );
  const [personalSnapshot, setPersonalSnapshot] = useState(null);
  const [personalErrors, setPersonalErrors] = useState({});

  // Summary / Objective & AI Suggestion Preferences State
  const [professionalSummary, setProfessionalSummary] = useState('');
  const [careerObjective, setCareerObjective] = useState('');
  const [selectedIntroductionType, setSelectedIntroductionType] = useState(
    'Professional Summary'
  );
  const [suggestionPreferences, setSuggestionPreferences] = useState({
    targetJobRole: '',
    careerLevel: 'Not Specified',
    careerGoal: '',
  });
  const [acceptedHistory, setAcceptedHistory] = useState([]);
  const [aiSuggestionsSkipped, setAiSuggestionsSkipped] = useState(false);
  const [aiSuggestionsMarkedCompleted, setAiSuggestionsMarkedCompleted] =
    useState(false);
  const [introSnapshot, setIntroSnapshot] = useState(null);

  // Education State
  const [educationList, setEducationList] = useState([]);
  const [educationSkipped, setEducationSkipped] = useState(false);
  const [educationSnapshot, setEducationSnapshot] = useState(null);
  const [educationErrors, setEducationErrors] = useState({});

  // Work Experience State
  const [workExperienceList, setWorkExperienceList] = useState([]);
  const [workExperienceSkipped, setWorkExperienceSkipped] = useState(false);
  const [workExperienceSnapshot, setWorkExperienceSnapshot] = useState(null);
  const [workExperienceErrors, setWorkExperienceErrors] = useState({});

  // Skills & Languages State
  const [skillsData, setSkillsData] = useState(() => createEmptySkillsData());
  const [skillsSkipped, setSkillsSkipped] = useState(false);
  const [skillsSnapshot, setSkillsSnapshot] = useState(null);
  const [hasPendingInvalidSkillInput, setHasPendingInvalidSkillInput] =
    useState(false);

  // Projects State
  const [projectsList, setProjectsList] = useState([]);
  const [projectsSkipped, setProjectsSkipped] = useState(false);
  const [projectsSnapshot, setProjectsSnapshot] = useState(null);
  const [projectsErrors, setProjectsErrors] = useState({});

  // Certifications State
  const [certificationsList, setCertificationsList] = useState([]);
  const [certificationsSkipped, setCertificationsSkipped] = useState(false);
  const [certificationsSnapshot, setCertificationsSnapshot] = useState(null);
  const [certificationsErrors, setCertificationsErrors] = useState({});

  // Template Selection State
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [templateMarkedCompleted, setTemplateMarkedCompleted] = useState(false);
  const [templateSnapshot, setTemplateSnapshot] = useState(null);

  // Live Preview Review State
  const [previewVisited, setPreviewVisited] = useState(false);
  const [previewMarkedCompleted, setPreviewMarkedCompleted] = useState(false);
  const [previewSnapshot, setPreviewSnapshot] = useState(null);
  const [returnToTarget, setReturnToTarget] = useState('');

  // ATS Score Analysis State (Module 12)
  const [atsAnalysis, setAtsAnalysis] = useState(null);
  const [atsMarkedCompleted, setAtsMarkedCompleted] = useState(false);
  const [atsSkipped, setAtsSkipped] = useState(false);
  const [atsTargetRole, setAtsTargetRole] = useState('');
  const [atsJobDescription, setAtsJobDescription] = useState('');
  const [isAtsAnalyzing, setIsAtsAnalyzing] = useState(false);
  const [atsSnapshot, setAtsSnapshot] = useState(null);

  // PDF Download State (Module 13)
  const [pdfMarkedCompleted, setPdfMarkedCompleted] = useState(false);
  const [pdfSkipped, setPdfSkipped] = useState(false);
  const [pdfSnapshot, setPdfSnapshot] = useState(null);

  // Theme Customization State (Module 14)
  const [customizationValues, setCustomizationValues] = useState(() =>
    createDefaultCustomization()
  );
  const [themeMarkedCompleted, setThemeMarkedCompleted] = useState(false);
  const [themeSkipped, setThemeSkipped] = useState(false);
  const [themeSnapshot, setThemeSnapshot] = useState(null);

  const [feedback, setFeedback] = useState(null);
  const [futureModuleNotice, setFutureModuleNotice] = useState(null);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);

  const modalCloseRef = useRef(null);

  // Load resume record and enforce demo UI ownership check
  useEffect(() => {
    const result = getResumeForUser(resumeId, user?.id);

    if (result.status !== 'ok') {
      setLoadState({
        status: result.status,
        resume: null,
        error: result.error || 'Unable to load resume.',
      });
      return;
    }

    const loadedResume = result.resume;
    const hasSavedPersonalInfo =
      loadedResume.personalInformation &&
      typeof loadedResume.personalInformation === 'object';

    const initialPersonal = hasSavedPersonalInfo
      ? normalizePersonalInformation(loadedResume.personalInformation)
      : createEmptyPersonalInformation({
          fullName: user?.name || '',
          email: user?.email || '',
        });

    const initialSummary = loadedResume.professionalSummary || '';
    const initialObjective = loadedResume.careerObjective || '';
    const initialIntroType =
      loadedResume.selectedIntroductionType || 'Professional Summary';

    // Prefill targetJobRole from Personal Information professionalTitle only if empty
    const savedTargetRole =
      loadedResume.suggestionPreferences?.targetJobRole || '';
    const initialPrefs = {
      targetJobRole: savedTargetRole || initialPersonal.professionalTitle || '',
      careerLevel:
        loadedResume.suggestionPreferences?.careerLevel || 'Not Specified',
      careerGoal: loadedResume.suggestionPreferences?.careerGoal || '',
    };
    const initialHistory = Array.isArray(loadedResume.acceptedSuggestionHistory)
      ? loadedResume.acceptedSuggestionHistory
      : [];
    const initialAiSkipped = Boolean(
      loadedResume.skippedSections?.aiSuggestions
    );
    const initialAiCompleted = Boolean(
      loadedResume.completedSections?.aiSuggestions
    );

    const initialEducation = normalizeEducationList(loadedResume.education);
    const initialEduSkipped = Boolean(loadedResume.skippedSections?.education);

    const initialWorkExp = normalizeWorkExperienceList(
      loadedResume.workExperience,
      { keepEmpty: true }
    );
    const initialExpSkipped = Boolean(
      loadedResume.skippedSections?.workExperience
    );

    const initialSkills = normalizeSkillsData(loadedResume.skills);
    const initialSkillsSkipped = Boolean(loadedResume.skippedSections?.skills);

    const initialProjects = normalizeProjectList(loadedResume.projects, {
      keepEmptyBullets: true,
    });
    const initialProjectsSkipped = Boolean(
      loadedResume.skippedSections?.projects
    );

    const initialCerts = normalizeCertificationList(
      loadedResume.certifications
    );
    const initialCertsSkipped = Boolean(
      loadedResume.skippedSections?.certifications
    );

    const rawSavedTemplateId = loadedResume.selectedTemplateId ?? null;
    const hasValidSavedTemplate =
      Boolean(rawSavedTemplateId) && isValidTemplateId(rawSavedTemplateId);
    const initialTemplateId = hasValidSavedTemplate ? rawSavedTemplateId : null;
    const initialTemplateCompleted = Boolean(
      loadedResume.completedSections?.template && hasValidSavedTemplate
    );

    setLoadState({ status: 'ok', resume: loadedResume, error: '' });

    setPersonalValues(initialPersonal);
    setPersonalSnapshot(hasSavedPersonalInfo ? initialPersonal : null);
    setPersonalErrors({});

    setProfessionalSummary(initialSummary);
    setCareerObjective(initialObjective);
    setSelectedIntroductionType(initialIntroType);
    setSuggestionPreferences(initialPrefs);
    setAcceptedHistory(initialHistory);
    setAiSuggestionsSkipped(initialAiSkipped);
    setAiSuggestionsMarkedCompleted(initialAiCompleted);
    setIntroSnapshot({
      professionalSummary: initialSummary,
      careerObjective: initialObjective,
      selectedIntroductionType: initialIntroType,
      suggestionPreferences: initialPrefs,
      aiSuggestionsSkipped: initialAiSkipped,
    });

    setEducationList(initialEducation);
    setEducationSkipped(initialEduSkipped);
    setEducationSnapshot({
      education: initialEducation,
      skipped: initialEduSkipped,
    });
    setEducationErrors({});

    setWorkExperienceList(initialWorkExp);
    setWorkExperienceSkipped(initialExpSkipped);
    setWorkExperienceSnapshot({
      workExperience: initialWorkExp,
      skipped: initialExpSkipped,
    });
    setWorkExperienceErrors({});

    setSkillsData(initialSkills);
    setSkillsSkipped(initialSkillsSkipped);
    setSkillsSnapshot({
      skills: initialSkills,
      skipped: initialSkillsSkipped,
    });
    setHasPendingInvalidSkillInput(false);

    setProjectsList(initialProjects);
    setProjectsSkipped(initialProjectsSkipped);
    setProjectsSnapshot({
      projects: initialProjects,
      skipped: initialProjectsSkipped,
    });
    setProjectsErrors({});

    setCertificationsList(initialCerts);
    setCertificationsSkipped(initialCertsSkipped);
    setCertificationsSnapshot({
      certifications: initialCerts,
      skipped: initialCertsSkipped,
    });
    setCertificationsErrors({});

    setSelectedTemplateId(initialTemplateId);
    setTemplateMarkedCompleted(initialTemplateCompleted);
    setTemplateSnapshot({ selectedTemplateId: initialTemplateId });

    const initPreviewVisited = Boolean(
      loadedResume.previewVisited || loadedResume.completedSections?.preview
    );
    const initPreviewCompleted = Boolean(loadedResume.completedSections?.preview);
    setPreviewVisited(initPreviewVisited);
    setPreviewMarkedCompleted(initPreviewCompleted);
    setPreviewSnapshot({
      previewCompleted: initPreviewCompleted,
      previewVisited: initPreviewVisited,
    });
    setReturnToTarget('');

    const initAtsAnalysis = loadedResume.atsAnalysis || null;
    const initAtsCompleted = Boolean(loadedResume.completedSections?.atsAnalysis);
    const initAtsSkipped = Boolean(loadedResume.skippedSections?.atsAnalysis);
    setAtsAnalysis(initAtsAnalysis);
    setAtsMarkedCompleted(initAtsCompleted);
    setAtsSkipped(initAtsSkipped);
    setAtsTargetRole(
      initAtsAnalysis?.targetJobRole ||
        initialPrefs.targetJobRole ||
        initialPersonal.professionalTitle ||
        ''
    );
    setAtsJobDescription('');
    setIsAtsAnalyzing(false);
    setAtsSnapshot({
      atsAnalysis: initAtsAnalysis,
      atsSkipped: initAtsSkipped,
      atsCompleted: initAtsCompleted,
    });

    const initPdfCompleted = Boolean(loadedResume.completedSections?.pdfDownload);
    const initPdfSkipped = Boolean(loadedResume.skippedSections?.pdfDownload);
    setPdfMarkedCompleted(initPdfCompleted);
    setPdfSkipped(initPdfSkipped);
    setPdfSnapshot({
      pdfSkipped: initPdfSkipped,
      pdfCompleted: initPdfCompleted,
    });

    const initCustom = validateAndNormalizeCustomization(
      loadedResume.customization
    ).customization;
    const initThemeCompleted = Boolean(loadedResume.completedSections?.theme);
    const initThemeSkipped = Boolean(loadedResume.skippedSections?.theme);
    setCustomizationValues(initCustom);
    setThemeMarkedCompleted(initThemeCompleted);
    setThemeSkipped(initThemeSkipped);
    setThemeSnapshot({
      customization: initCustom,
      themeCompleted: initThemeCompleted,
      themeSkipped: initThemeSkipped,
    });

    setFeedback(
      rawSavedTemplateId && !hasValidSavedTemplate
        ? {
            type: 'error',
            text: 'Previously saved template could not be found. Preview defaulted to Classic Professional.',
          }
        : null
    );
  }, [resumeId, user?.id, user?.name, user?.email]);

  // Mark preview as visited when the user enters ?section=preview without marking it Completed
  useEffect(() => {
    if (
      activeSection === 'preview' &&
      loadState.status === 'ok' &&
      loadState.resume &&
      !previewVisited &&
      user?.id
    ) {
      setPreviewVisited(true);
      const res = saveResumePreviewReview({
        resumeId: loadState.resume.id,
        userId: user.id,
        previewCompleted: previewMarkedCompleted,
        previewVisited: true,
      });
      if (res.ok) {
        setLoadState((prev) => ({ ...prev, resume: res.resume }));
        const snap = {
          previewCompleted: Boolean(res.resume.completedSections?.preview),
          previewVisited: true,
        };
        setPreviewSnapshot(snap);
        resetBaseline(snap);
      }
    }
  }, [activeSection, loadState.status, loadState.resume?.id, previewVisited, previewMarkedCompleted, user?.id]);

  const activeData = useMemo(() => {
    if (activeSection === 'education') {
      return { education: educationList, skipped: educationSkipped };
    }
    if (activeSection === 'experience') {
      return {
        workExperience: workExperienceList,
        skipped: workExperienceSkipped,
      };
    }
    if (activeSection === 'skills') {
      return { skills: skillsData, skipped: skillsSkipped };
    }
    if (activeSection === 'projects') {
      return { projects: projectsList, skipped: projectsSkipped };
    }
    if (activeSection === 'certifications') {
      return {
        certifications: certificationsList,
        skipped: certificationsSkipped,
      };
    }
    if (activeSection === 'summary' || activeSection === 'aiSuggestions') {
      return {
        professionalSummary,
        careerObjective,
        selectedIntroductionType,
        suggestionPreferences,
        aiSuggestionsSkipped,
      };
    }
    if (activeSection === 'template') {
      return { selectedTemplateId };
    }
    if (activeSection === 'preview') {
      return {
        previewCompleted: previewMarkedCompleted,
        previewVisited,
      };
    }
    if (activeSection === 'atsScore') {
      return {
        atsAnalysis,
        atsSkipped,
        atsCompleted: atsMarkedCompleted,
      };
    }
    if (activeSection === 'download') {
      return {
        pdfSkipped,
        pdfCompleted: pdfMarkedCompleted,
      };
    }
    if (activeSection === 'theme') {
      return {
        customization: customizationValues,
        themeCompleted: themeMarkedCompleted,
        themeSkipped,
      };
    }
    return personalValues;
  }, [
    activeSection,
    educationList,
    educationSkipped,
    workExperienceList,
    workExperienceSkipped,
    skillsData,
    skillsSkipped,
    projectsList,
    projectsSkipped,
    certificationsList,
    certificationsSkipped,
    professionalSummary,
    careerObjective,
    selectedIntroductionType,
    suggestionPreferences,
    aiSuggestionsSkipped,
    selectedTemplateId,
    previewMarkedCompleted,
    previewVisited,
    atsAnalysis,
    atsSkipped,
    atsMarkedCompleted,
    pdfSkipped,
    pdfMarkedCompleted,
    customizationValues,
    themeMarkedCompleted,
    themeSkipped,
    personalValues,
  ]);

  const activeInitialSnapshot =
    activeSection === 'education'
      ? educationSnapshot
      : activeSection === 'experience'
        ? workExperienceSnapshot
        : activeSection === 'skills'
          ? skillsSnapshot
          : activeSection === 'projects'
            ? projectsSnapshot
            : activeSection === 'certifications'
              ? certificationsSnapshot
              : activeSection === 'summary' ||
                  activeSection === 'aiSuggestions'
                ? introSnapshot
                : activeSection === 'template'
                  ? templateSnapshot
                  : activeSection === 'preview'
                    ? previewSnapshot
                    : activeSection === 'atsScore'
                      ? atsSnapshot
                      : activeSection === 'download'
                        ? pdfSnapshot
                        : activeSection === 'theme'
                          ? themeSnapshot
                          : personalSnapshot;

  const handlePersistActiveSection = useCallback(
    (payload, options = {}) => {
      if (!loadState.resume) {
        return { ok: false, error: 'Resume record is not loaded.' };
      }

      if (activeSection === 'education') {
        const list = Array.isArray(payload?.education) ? payload.education : [];
        const skipped = Boolean(payload?.skipped);
        const computedCompleted =
          !skipped &&
          getEducationSectionStatus({ education: list, isSkipped: skipped }) ===
            'Completed';

        const saveResult = saveResumeEducation({
          resumeId: loadState.resume.id,
          userId: user.id,
          education: list,
          educationCompleted:
            typeof options.educationCompleted === 'boolean'
              ? options.educationCompleted
              : computedCompleted,
          educationSkipped: skipped,
        });

        if (saveResult.ok) {
          setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
          setEducationSnapshot({
            education: saveResult.resume.education,
            skipped: Boolean(saveResult.resume.skippedSections?.education),
          });
        }
        return saveResult;
      }

      if (activeSection === 'experience') {
        const list = Array.isArray(payload?.workExperience)
          ? payload.workExperience
          : [];
        const skipped = Boolean(payload?.skipped);
        const computedCompleted =
          !skipped &&
          getWorkExperienceSectionStatus({
            workExperience: list,
            isSkipped: skipped,
          }) === 'Completed';

        const saveResult = saveResumeWorkExperience({
          resumeId: loadState.resume.id,
          userId: user.id,
          workExperience: list,
          workExperienceCompleted:
            typeof options.workExperienceCompleted === 'boolean'
              ? options.workExperienceCompleted
              : computedCompleted,
          workExperienceSkipped: skipped,
          keepEmptyBullets:
            typeof options.keepEmptyBullets === 'boolean'
              ? options.keepEmptyBullets
              : true,
        });

        if (saveResult.ok) {
          setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
          setWorkExperienceSnapshot({
            workExperience: saveResult.resume.workExperience,
            skipped: Boolean(saveResult.resume.skippedSections?.workExperience),
          });
        }
        return saveResult;
      }

      if (activeSection === 'skills') {
        const nextSkills = payload?.skills || createEmptySkillsData();
        const skipped = Boolean(payload?.skipped);
        const computedCompleted =
          !skipped &&
          getSkillsSectionStatus({
            skills: nextSkills,
            isSkipped: skipped,
          }) === 'Completed';

        const saveResult = saveResumeSkills({
          resumeId: loadState.resume.id,
          userId: user.id,
          skills: nextSkills,
          skillsCompleted:
            typeof options.skillsCompleted === 'boolean'
              ? options.skillsCompleted
              : computedCompleted,
          skillsSkipped: skipped,
        });

        if (saveResult.ok) {
          setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
          setSkillsSnapshot({
            skills: saveResult.resume.skills,
            skipped: Boolean(saveResult.resume.skippedSections?.skills),
          });
        }
        return saveResult;
      }

      if (activeSection === 'projects') {
        const list = Array.isArray(payload?.projects) ? payload.projects : [];
        const skipped = Boolean(payload?.skipped);
        const computedCompleted =
          !skipped &&
          getProjectsSectionStatus({ projects: list, isSkipped: skipped }) ===
            'Completed';

        const saveResult = saveResumeProjects({
          resumeId: loadState.resume.id,
          userId: user.id,
          projects: list,
          projectsCompleted:
            typeof options.projectsCompleted === 'boolean'
              ? options.projectsCompleted
              : computedCompleted,
          projectsSkipped: skipped,
          keepEmptyBullets:
            typeof options.keepEmptyBullets === 'boolean'
              ? options.keepEmptyBullets
              : true,
        });

        if (saveResult.ok) {
          setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
          setProjectsSnapshot({
            projects: saveResult.resume.projects,
            skipped: Boolean(saveResult.resume.skippedSections?.projects),
          });
        }
        return saveResult;
      }

      if (activeSection === 'certifications') {
        const list = Array.isArray(payload?.certifications)
          ? payload.certifications
          : [];
        const skipped = Boolean(payload?.skipped);
        const computedCompleted =
          !skipped &&
          getCertificationsSectionStatus({
            certifications: list,
            isSkipped: skipped,
          }) === 'Completed';

        const saveResult = saveResumeCertifications({
          resumeId: loadState.resume.id,
          userId: user.id,
          certifications: list,
          certificationsCompleted:
            typeof options.certificationsCompleted === 'boolean'
              ? options.certificationsCompleted
              : computedCompleted,
          certificationsSkipped: skipped,
        });

        if (saveResult.ok) {
          setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
          setCertificationsSnapshot({
            certifications: saveResult.resume.certifications,
            skipped: Boolean(saveResult.resume.skippedSections?.certifications),
          });
        }
        return saveResult;
      }

      if (activeSection === 'summary' || activeSection === 'aiSuggestions') {
        const introStatus = getSummarySectionStatus({
          selectedIntroductionType: payload?.selectedIntroductionType,
          professionalSummary: payload?.professionalSummary,
          careerObjective: payload?.careerObjective,
        });

        const saveResult = saveResumeIntroductionAndSuggestions({
          resumeId: loadState.resume.id,
          userId: user.id,
          professionalSummary: payload?.professionalSummary,
          careerObjective: payload?.careerObjective,
          selectedIntroductionType: payload?.selectedIntroductionType,
          suggestionPreferences: payload?.suggestionPreferences,
          acceptedSuggestionHistory: acceptedHistory,
          summaryCompleted: introStatus === 'Completed',
          aiSuggestionsCompleted:
            typeof options.aiSuggestionsCompleted === 'boolean'
              ? options.aiSuggestionsCompleted
              : aiSuggestionsMarkedCompleted,
          aiSuggestionsSkipped: Boolean(payload?.aiSuggestionsSkipped),
        });

        if (saveResult.ok) {
          setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
          setIntroSnapshot({
            professionalSummary: saveResult.resume.professionalSummary,
            careerObjective: saveResult.resume.careerObjective,
            selectedIntroductionType: saveResult.resume.selectedIntroductionType,
            suggestionPreferences: saveResult.resume.suggestionPreferences,
            aiSuggestionsSkipped: Boolean(
              saveResult.resume.skippedSections?.aiSuggestions
            ),
          });
        }
        return saveResult;
      }

      if (activeSection === 'template') {
        const tplId = payload?.selectedTemplateId ?? null;
        const isValid = Boolean(tplId && isValidTemplateId(tplId));
        const saveResult = saveResumeTemplateSelection({
          resumeId: loadState.resume.id,
          userId: user.id,
          selectedTemplateId: isValid ? tplId : null,
          templateCompleted:
            typeof options.templateCompleted === 'boolean'
              ? options.templateCompleted
              : isValid,
        });

        if (saveResult.ok) {
          setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
          setTemplateSnapshot({
            selectedTemplateId: saveResult.resume.selectedTemplateId ?? null,
          });
          setTemplateMarkedCompleted(
            Boolean(saveResult.resume.completedSections?.template)
          );
          setPreviewMarkedCompleted(false);
        }
        return saveResult;
      }

      if (activeSection === 'preview') {
        const saveResult = saveResumePreviewReview({
          resumeId: loadState.resume.id,
          userId: user.id,
          previewCompleted:
            typeof options.previewCompleted === 'boolean'
              ? options.previewCompleted
              : previewMarkedCompleted,
          previewVisited: true,
        });
        if (saveResult.ok) {
          setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
          const completed = Boolean(saveResult.resume.completedSections?.preview);
          setPreviewMarkedCompleted(completed);
          setPreviewVisited(true);
          setPreviewSnapshot({ previewCompleted: completed, previewVisited: true });
        }
        return saveResult;
      }

      if (activeSection === 'atsScore') {
        const saveResult = saveResumeATSAnalysis({
          resumeId: loadState.resume.id,
          userId: user.id,
          atsAnalysis: payload?.atsAnalysis ?? atsAnalysis,
          atsCompleted:
            typeof options.atsCompleted === 'boolean'
              ? options.atsCompleted
              : Boolean(payload?.atsCompleted),
          atsSkipped:
            typeof options.atsSkipped === 'boolean'
              ? options.atsSkipped
              : Boolean(payload?.atsSkipped),
        });
        if (saveResult.ok) {
          setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
          setAtsSnapshot({
            atsAnalysis: saveResult.resume.atsAnalysis,
            atsSkipped: Boolean(saveResult.resume.skippedSections?.atsAnalysis),
            atsCompleted: Boolean(saveResult.resume.completedSections?.atsAnalysis),
          });
        }
        return saveResult;
      }

      if (activeSection === 'download') {
        const saveResult = saveResumePdfSectionState({
          resumeId: loadState.resume.id,
          userId: user.id,
          pdfCompleted:
            typeof options.pdfCompleted === 'boolean'
              ? options.pdfCompleted
              : Boolean(payload?.pdfCompleted),
          pdfSkipped:
            typeof options.pdfSkipped === 'boolean'
              ? options.pdfSkipped
              : Boolean(payload?.pdfSkipped),
        });
        if (saveResult.ok) {
          setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
          setPdfSnapshot({
            pdfSkipped: Boolean(saveResult.resume.skippedSections?.pdfDownload),
            pdfCompleted: Boolean(saveResult.resume.completedSections?.pdfDownload),
          });
        }
        return saveResult;
      }

      if (activeSection === 'theme') {
        const saveResult = saveResumeCustomization({
          resumeId: loadState.resume.id,
          userId: user.id,
          customization: payload?.customization || customizationValues,
          themeCompleted:
            typeof options.themeCompleted === 'boolean'
              ? options.themeCompleted
              : Boolean(payload?.themeCompleted),
          themeSkipped:
            typeof options.themeSkipped === 'boolean'
              ? options.themeSkipped
              : Boolean(payload?.themeSkipped),
        });
        if (saveResult.ok) {
          setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
          setThemeSnapshot({
            customization: saveResult.resume.customization,
            themeCompleted: Boolean(saveResult.resume.completedSections?.theme),
            themeSkipped: Boolean(saveResult.resume.skippedSections?.theme),
          });
        }
        return saveResult;
      }

      const saveResult = saveResumePersonalInformation({
        resumeId: loadState.resume.id,
        userId: user.id,
        personalInformation: payload,
        markPersonalInfoCompleted: options.markPersonalInfoCompleted,
      });

      if (saveResult.ok) {
        setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
        setPersonalSnapshot(saveResult.resume.personalInformation);
        setPreviewMarkedCompleted(false);
      }
      return saveResult;
    },
    [
      activeSection,
      loadState.resume,
      user?.id,
      acceptedHistory,
      aiSuggestionsMarkedCompleted,
      previewMarkedCompleted,
    ]
  );

  const extractSavedSnapshot = useCallback(
    (savedResume, fallbackPayload) => {
      if (activeSection === 'education') {
        if (!savedResume) return fallbackPayload;
        return {
          education: savedResume.education,
          skipped: Boolean(savedResume.skippedSections?.education),
        };
      }
      if (activeSection === 'experience') {
        if (!savedResume) return fallbackPayload;
        return {
          workExperience: savedResume.workExperience,
          skipped: Boolean(savedResume.skippedSections?.workExperience),
        };
      }
      if (activeSection === 'skills') {
        if (!savedResume) return fallbackPayload;
        return {
          skills: savedResume.skills,
          skipped: Boolean(savedResume.skippedSections?.skills),
        };
      }
      if (activeSection === 'projects') {
        if (!savedResume) return fallbackPayload;
        return {
          projects: savedResume.projects,
          skipped: Boolean(savedResume.skippedSections?.projects),
        };
      }
      if (activeSection === 'certifications') {
        if (!savedResume) return fallbackPayload;
        return {
          certifications: savedResume.certifications,
          skipped: Boolean(savedResume.skippedSections?.certifications),
        };
      }
      if (activeSection === 'summary' || activeSection === 'aiSuggestions') {
        if (!savedResume) return fallbackPayload;
        return {
          professionalSummary: savedResume.professionalSummary,
          careerObjective: savedResume.careerObjective,
          selectedIntroductionType: savedResume.selectedIntroductionType,
          suggestionPreferences: savedResume.suggestionPreferences,
          aiSuggestionsSkipped: Boolean(
            savedResume.skippedSections?.aiSuggestions
          ),
        };
      }
      if (activeSection === 'template') {
        if (!savedResume) return fallbackPayload;
        return {
          selectedTemplateId: savedResume.selectedTemplateId ?? null,
        };
      }
      if (activeSection === 'preview') {
        if (!savedResume) return fallbackPayload;
        return {
          previewCompleted: Boolean(savedResume.completedSections?.preview),
          previewVisited: Boolean(savedResume.previewVisited),
        };
      }
      if (activeSection === 'atsScore') {
        if (!savedResume) return fallbackPayload;
        return {
          atsAnalysis: savedResume.atsAnalysis || null,
          atsSkipped: Boolean(savedResume.skippedSections?.atsAnalysis),
          atsCompleted: Boolean(savedResume.completedSections?.atsAnalysis),
        };
      }
      if (activeSection === 'download') {
        if (!savedResume) return fallbackPayload;
        return {
          pdfSkipped: Boolean(savedResume.skippedSections?.pdfDownload),
          pdfCompleted: Boolean(savedResume.completedSections?.pdfDownload),
        };
      }
      if (activeSection === 'theme') {
        if (!savedResume) return fallbackPayload;
        return {
          customization: savedResume.customization || createDefaultCustomization(),
          themeCompleted: Boolean(savedResume.completedSections?.theme),
          themeSkipped: Boolean(savedResume.skippedSections?.theme),
        };
      }
      return savedResume?.personalInformation ?? fallbackPayload;
    },
    [activeSection]
  );

  const {
    saveState,
    saveError,
    lastSavedAt,
    hasUnsavedChanges,
    saveNow,
    resetBaseline,
  } = useResumeAutoSave({
    data: activeData,
    initialSnapshot: activeInitialSnapshot,
    enabled: loadState.status === 'ok',
    delayMs: 900,
    onSave: handlePersistActiveSection,
    extractSavedSnapshot,
  });

  // Escape key handler for future module notice dialog
  useEffect(() => {
    if (!futureModuleNotice) return undefined;
    modalCloseRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setFutureModuleNotice(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [futureModuleNotice]);

  const getSectionBaselineSnapshot = (sectionId) => {
    if (sectionId === 'education') {
      return { education: educationList, skipped: educationSkipped };
    }
    if (sectionId === 'experience') {
      return {
        workExperience: workExperienceList,
        skipped: workExperienceSkipped,
      };
    }
    if (sectionId === 'skills') {
      return { skills: skillsData, skipped: skillsSkipped };
    }
    if (sectionId === 'projects') {
      return { projects: projectsList, skipped: projectsSkipped };
    }
    if (sectionId === 'certifications') {
      return {
        certifications: certificationsList,
        skipped: certificationsSkipped,
      };
    }
    if (sectionId === 'summary' || sectionId === 'aiSuggestions') {
      return {
        professionalSummary,
        careerObjective,
        selectedIntroductionType,
        suggestionPreferences,
        aiSuggestionsSkipped,
      };
    }
    if (sectionId === 'template') {
      return { selectedTemplateId };
    }
    if (sectionId === 'preview') {
      return {
        previewCompleted: previewMarkedCompleted,
        previewVisited,
      };
    }
    if (sectionId === 'atsScore') {
      return {
        atsAnalysis,
        atsSkipped,
        atsCompleted: atsMarkedCompleted,
      };
    }
    if (sectionId === 'download') {
      return {
        pdfSkipped,
        pdfCompleted: pdfMarkedCompleted,
      };
    }
    return personalSnapshot;
  };

  // Switch cleanly between implemented sections while flushing pending save
  const switchSection = async (targetSection, { returnTarget = '' } = {}) => {
    if (targetSection === activeSection) return;

    if (hasUnsavedChanges) {
      await saveNow({ force: true });
    }

    setFeedback(null);
    setReturnToTarget(
      returnTarget && targetSection !== returnTarget ? returnTarget : ''
    );
    resetBaseline(getSectionBaselineSnapshot(targetSection));
    setSearchParams({ section: targetSection });
  };

  // --- Personal Information Handlers ---
  const handlePersonalFieldChange = (field, value) => {
    setPersonalValues((prev) => ({ ...prev, [field]: value }));
    if (personalErrors[field]) {
      setPersonalErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (feedback) setFeedback(null);
  };

  const handlePersonalSaveDraft = async () => {
    setFeedback(null);
    const result = await saveNow({ force: true });
    if (result?.ok) {
      setFeedback({
        type: 'success',
        text: 'Personal information draft saved successfully.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save draft to Local Storage.',
      });
    }
  };

  const handlePersonalSaveAndContinue = async () => {
    setFeedback(null);
    const validation = validatePersonalInformation(personalValues);
    setPersonalErrors(validation.errors);

    if (!validation.isValid) {
      setFeedback({
        type: 'error',
        text: 'Please resolve the highlighted required or invalid fields before continuing.',
      });
      return;
    }

    const trimmedValues = normalizePersonalInformation(personalValues);
    setPersonalValues(trimmedValues);

    const result = await saveNow({
      force: true,
      markPersonalInfoCompleted: true,
    });

    if (!result?.ok) {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save personal information.',
      });
      return;
    }

    resetBaseline(getSectionBaselineSnapshot('education'));
    setSearchParams({ section: 'education' });
  };

  // --- Education Handlers ---
  const handleAddEducation = () => {
    const newEntry = createEmptyEducationEntry();
    setEducationSkipped(false);
    setEducationList((prev) => [...prev, newEntry]);
    if (feedback) setFeedback(null);
    return newEntry.id;
  };

  const handleUpdateEducation = (entryId, patch) => {
    setEducationList((prev) =>
      prev.map((item) => (item.id === entryId ? { ...item, ...patch } : item))
    );
    if (educationErrors[entryId]) {
      setEducationErrors((prev) => {
        const nextForEntry = { ...prev[entryId] };
        Object.keys(patch).forEach((key) => {
          delete nextForEntry[key];
        });
        return { ...prev, [entryId]: nextForEntry };
      });
    }
    if (feedback) setFeedback(null);
  };

  const handleDeleteEducation = (entryId) => {
    setEducationList((prev) => prev.filter((item) => item.id !== entryId));
    setEducationErrors((prev) => {
      const next = { ...prev };
      delete next[entryId];
      return next;
    });
    if (feedback) setFeedback(null);
  };

  const handleMoveEducation = (fromIdx, toIdx) => {
    setEducationList((prev) => {
      if (
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= prev.length ||
        toIdx >= prev.length
      ) {
        return prev;
      }
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const handleToggleSkipEducation = (nextSkipped) => {
    setEducationSkipped(nextSkipped);
    setEducationErrors({});
    if (feedback) setFeedback(null);
  };

  const handleEducationSaveDraft = async () => {
    setFeedback(null);
    const result = await saveNow({ force: true });
    if (result?.ok) {
      setFeedback({
        type: 'success',
        text: 'Education draft saved successfully.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save education draft to Local Storage.',
      });
    }
  };

  const handleEducationSaveAndContinue = async () => {
    setFeedback(null);

    if (!educationSkipped) {
      if (educationList.length === 0) {
        setFeedback({
          type: 'error',
          text: 'Please add at least one education qualification or select "Skip Education Section" to continue.',
        });
        return;
      }

      const validation = validateEducationList(educationList);
      setEducationErrors(validation.entryErrors);

      if (!validation.isValid) {
        setFeedback({
          type: 'error',
          text: 'Please fix the highlighted validation errors in your education entries before continuing.',
        });
        return;
      }
    }

    const result = await saveNow({
      force: true,
      educationCompleted: !educationSkipped,
    });

    if (!result?.ok) {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save education details.',
      });
      return;
    }

    resetBaseline(getSectionBaselineSnapshot('experience'));
    setSearchParams({ section: 'experience' });
  };

  // --- Work Experience Handlers ---
  const handleAddWorkExperience = () => {
    const newEntry = createEmptyWorkExperienceEntry();
    setWorkExperienceSkipped(false);
    setWorkExperienceList((prev) => [...prev, newEntry]);
    if (feedback) setFeedback(null);
    return newEntry.id;
  };

  const handleUpdateWorkExperience = (entryId, patch) => {
    setWorkExperienceList((prev) =>
      prev.map((item) => (item.id === entryId ? { ...item, ...patch } : item))
    );
    if (workExperienceErrors[entryId]) {
      setWorkExperienceErrors((prev) => {
        const nextForEntry = { ...prev[entryId] };
        Object.keys(patch).forEach((key) => {
          delete nextForEntry[key];
        });
        return { ...prev, [entryId]: nextForEntry };
      });
    }
    if (feedback) setFeedback(null);
  };

  const handleDeleteWorkExperience = (entryId) => {
    setWorkExperienceList((prev) => prev.filter((item) => item.id !== entryId));
    setWorkExperienceErrors((prev) => {
      const next = { ...prev };
      delete next[entryId];
      return next;
    });
    if (feedback) setFeedback(null);
  };

  const handleMoveWorkExperience = (fromIdx, toIdx) => {
    setWorkExperienceList((prev) => {
      if (
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= prev.length ||
        toIdx >= prev.length
      ) {
        return prev;
      }
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const handleToggleSkipWorkExperience = (nextSkipped) => {
    setWorkExperienceSkipped(nextSkipped);
    setWorkExperienceErrors({});
    if (feedback) setFeedback(null);
  };

  const handleWorkExperienceSaveDraft = async () => {
    setFeedback(null);
    const result = await saveNow({ force: true, keepEmptyBullets: true });
    if (result?.ok) {
      setFeedback({
        type: 'success',
        text: 'Work experience draft saved successfully.',
      });
    } else {
      setFeedback({
        type: 'error',
        text:
          result?.error ||
          'Unable to save work experience draft to Local Storage.',
      });
    }
  };

  const handleWorkExperienceSaveAndContinue = async () => {
    setFeedback(null);

    if (!workExperienceSkipped) {
      if (workExperienceList.length === 0) {
        setFeedback({
          type: 'error',
          text: 'Please add at least one work experience entry or select "I am a fresher / I do not have work experience." to continue.',
        });
        return;
      }

      const validation = validateWorkExperienceList(workExperienceList);
      setWorkExperienceErrors(validation.entryErrors);

      if (!validation.isValid) {
        setFeedback({
          type: 'error',
          text: 'Please fix the highlighted validation errors in your work experience entries before continuing.',
        });
        return;
      }
    }

    const cleanedList = normalizeWorkExperienceList(workExperienceList, {
      keepEmpty: false,
    });
    setWorkExperienceList(cleanedList);

    const result = await saveNow({
      force: true,
      workExperienceCompleted: !workExperienceSkipped,
      keepEmptyBullets: false,
    });

    if (!result?.ok) {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save work experience details.',
      });
      return;
    }

    resetBaseline(getSectionBaselineSnapshot('skills'));
    setSearchParams({ section: 'skills' });
  };

  // --- Skills & Languages Handlers ---
  const handleAddSkills = (categoryKey, itemsToAdd) => {
    const includeProf = categoryKey !== 'softSkills';
    const created = itemsToAdd.map((item) =>
      createSkillEntry({
        name: item.name,
        proficiency: item.proficiency,
        includeProficiency: includeProf,
      })
    );
    setSkillsSkipped(false);
    setSkillsData((prev) => ({
      ...prev,
      [categoryKey]: [...(prev[categoryKey] || []), ...created],
    }));
    if (feedback) setFeedback(null);
  };

  const handleAddMultipleByCategory = (grouped) => {
    setSkillsSkipped(false);
    setSkillsData((prev) => ({
      ...prev,
      technicalSkills: [
        ...prev.technicalSkills,
        ...(grouped.technicalSkills || []).map((item) =>
          createSkillEntry({ ...item, includeProficiency: true })
        ),
      ],
      softSkills: [
        ...prev.softSkills,
        ...(grouped.softSkills || []).map((item) =>
          createSkillEntry({ ...item, includeProficiency: false })
        ),
      ],
      toolsAndTechnologies: [
        ...prev.toolsAndTechnologies,
        ...(grouped.toolsAndTechnologies || []).map((item) =>
          createSkillEntry({ ...item, includeProficiency: true })
        ),
      ],
    }));
    if (feedback) setFeedback(null);
  };

  const handleUpdateSkill = (categoryKey, skillId, patch) => {
    setSkillsData((prev) => ({
      ...prev,
      [categoryKey]: (prev[categoryKey] || []).map((item) =>
        item.id === skillId ? { ...item, ...patch } : item
      ),
    }));
    if (feedback) setFeedback(null);
  };

  const handleMoveSkillCategory = (
    skillId,
    fromCategory,
    toCategory,
    overrides = {}
  ) => {
    setSkillsData((prev) => {
      const sourceList = prev[fromCategory] || [];
      const found = sourceList.find((item) => item.id === skillId);
      if (!found) return prev;

      const updatedItem = {
        id: found.id,
        name: overrides.name ?? found.name,
      };
      if (toCategory !== 'softSkills') {
        updatedItem.proficiency =
          overrides.proficiency ?? found.proficiency ?? 'Not Specified';
      }

      return {
        ...prev,
        [fromCategory]: sourceList.filter((item) => item.id !== skillId),
        [toCategory]: [...(prev[toCategory] || []), updatedItem],
      };
    });
    if (feedback) setFeedback(null);
  };

  const handleRemoveSkill = (categoryKey, skillId) => {
    setSkillsData((prev) => ({
      ...prev,
      [categoryKey]: (prev[categoryKey] || []).filter(
        (item) => item.id !== skillId
      ),
    }));
    if (feedback) setFeedback(null);
  };

  const handleReorderSkill = (categoryKey, fromIdx, toIdx) => {
    setSkillsData((prev) => {
      const list = [...(prev[categoryKey] || [])];
      if (
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= list.length ||
        toIdx >= list.length
      ) {
        return prev;
      }
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return { ...prev, [categoryKey]: list };
    });
  };

  const handleClearSkillCategory = (categoryKey) => {
    setSkillsData((prev) => ({ ...prev, [categoryKey]: [] }));
    if (feedback) setFeedback(null);
  };

  const handleToggleShowProficiency = (checked) => {
    setSkillsData((prev) => ({ ...prev, showProficiency: checked }));
  };

  const handleAddLanguage = ({ name, proficiency }) => {
    const newLang = createLanguageEntry({ name, proficiency });
    setSkillsSkipped(false);
    setSkillsData((prev) => ({
      ...prev,
      languages: [...(prev.languages || []), newLang],
    }));
    if (feedback) setFeedback(null);
  };

  const handleUpdateLanguage = (langId, patch) => {
    setSkillsData((prev) => ({
      ...prev,
      languages: (prev.languages || []).map((item) =>
        item.id === langId ? { ...item, ...patch } : item
      ),
    }));
    if (feedback) setFeedback(null);
  };

  const handleRemoveLanguage = (langId) => {
    setSkillsData((prev) => ({
      ...prev,
      languages: (prev.languages || []).filter((item) => item.id !== langId),
    }));
    if (feedback) setFeedback(null);
  };

  const handleReorderLanguage = (fromIdx, toIdx) => {
    setSkillsData((prev) => {
      const list = [...(prev.languages || [])];
      if (
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= list.length ||
        toIdx >= list.length
      ) {
        return prev;
      }
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return { ...prev, languages: list };
    });
  };

  const handleToggleSkipSkills = (nextSkipped) => {
    setSkillsSkipped(nextSkipped);
    setHasPendingInvalidSkillInput(false);
    if (feedback) setFeedback(null);
  };

  const handleSkillsSaveDraft = async () => {
    setFeedback(null);
    const result = await saveNow({ force: true });
    if (result?.ok) {
      setFeedback({
        type: 'success',
        text: 'Skills draft saved successfully.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save skills draft to Local Storage.',
      });
    }
  };

  const handleSkillsSaveAndContinue = async () => {
    setFeedback(null);

    if (!skillsSkipped) {
      if (hasPendingInvalidSkillInput) {
        setFeedback({
          type: 'error',
          text: 'Please resolve or clear the invalid skill/language input before continuing.',
        });
        return;
      }

      const validation = validateSkillsSection(skillsData);
      if (!validation.isValid) {
        setFeedback({
          type: 'error',
          text:
            validation.errors[0] ||
            'Please fix invalid skill or language entries.',
        });
        return;
      }

      const totalEntries =
        skillsData.technicalSkills.length +
        skillsData.softSkills.length +
        skillsData.toolsAndTechnologies.length +
        skillsData.languages.length;

      if (totalEntries === 0) {
        setFeedback({
          type: 'error',
          text: 'Please add at least one skill or language, or select "Skip Skills Section" to continue.',
        });
        return;
      }
    }

    const result = await saveNow({
      force: true,
      skillsCompleted: !skillsSkipped,
    });

    if (!result?.ok) {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save skills details.',
      });
      return;
    }

    resetBaseline(getSectionBaselineSnapshot('projects'));
    setSearchParams({ section: 'projects' });
  };

  // --- Projects Handlers ---
  const handleAddProject = () => {
    const newEntry = createEmptyProjectEntry();
    setProjectsSkipped(false);
    setProjectsList((prev) => [...prev, newEntry]);
    if (feedback) setFeedback(null);
    return newEntry.id;
  };

  const handleUpdateProject = (entryId, patch) => {
    setProjectsList((prev) =>
      prev.map((item) => (item.id === entryId ? { ...item, ...patch } : item))
    );
    if (projectsErrors[entryId]) {
      setProjectsErrors((prev) => {
        const nextForEntry = { ...prev[entryId] };
        Object.keys(patch).forEach((key) => {
          delete nextForEntry[key];
        });
        return { ...prev, [entryId]: nextForEntry };
      });
    }
    if (feedback) setFeedback(null);
  };

  const handleDeleteProject = (entryId) => {
    setProjectsList((prev) => prev.filter((item) => item.id !== entryId));
    setProjectsErrors((prev) => {
      const next = { ...prev };
      delete next[entryId];
      return next;
    });
    if (feedback) setFeedback(null);
  };

  const handleMoveProject = (fromIdx, toIdx) => {
    setProjectsList((prev) => {
      if (
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= prev.length ||
        toIdx >= prev.length
      ) {
        return prev;
      }
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const handleToggleSkipProjects = (nextSkipped) => {
    setProjectsSkipped(nextSkipped);
    setProjectsErrors({});
    if (feedback) setFeedback(null);
  };

  const handleProjectsSaveDraft = async () => {
    setFeedback(null);
    const result = await saveNow({ force: true, keepEmptyBullets: true });
    if (result?.ok) {
      setFeedback({
        type: 'success',
        text: 'Projects draft saved successfully.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save projects draft to Local Storage.',
      });
    }
  };

  const handleProjectsSaveAndContinue = async () => {
    setFeedback(null);

    if (!projectsSkipped) {
      if (projectsList.length === 0) {
        setFeedback({
          type: 'error',
          text: 'Please add at least one project or select "I do not have projects to include." to continue.',
        });
        return;
      }

      const validation = validateProjectList(projectsList);
      setProjectsErrors(validation.entryErrors);

      if (!validation.isValid) {
        setFeedback({
          type: 'error',
          text: 'Please fix the highlighted validation errors in your projects before continuing.',
        });
        return;
      }
    }

    const cleanedProjects = normalizeProjectList(projectsList, {
      keepEmptyBullets: false,
    });
    setProjectsList(cleanedProjects);

    const result = await saveNow({
      force: true,
      projectsCompleted: !projectsSkipped,
      keepEmptyBullets: false,
    });

    if (!result?.ok) {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save projects.',
      });
      return;
    }

    resetBaseline(getSectionBaselineSnapshot('certifications'));
    setSearchParams({ section: 'certifications' });
  };

  // --- Certifications Handlers ---
  const handleAddCertification = () => {
    const newEntry = createEmptyCertificationEntry();
    setCertificationsSkipped(false);
    setCertificationsList((prev) => [...prev, newEntry]);
    if (feedback) setFeedback(null);
    return newEntry.id;
  };

  const handleUpdateCertification = (entryId, patch) => {
    setCertificationsList((prev) =>
      prev.map((item) => (item.id === entryId ? { ...item, ...patch } : item))
    );
    if (certificationsErrors[entryId]) {
      setCertificationsErrors((prev) => {
        const nextForEntry = { ...prev[entryId] };
        Object.keys(patch).forEach((key) => {
          delete nextForEntry[key];
        });
        return { ...prev, [entryId]: nextForEntry };
      });
    }
    if (feedback) setFeedback(null);
  };

  const handleDeleteCertification = (entryId) => {
    setCertificationsList((prev) => prev.filter((item) => item.id !== entryId));
    setCertificationsErrors((prev) => {
      const next = { ...prev };
      delete next[entryId];
      return next;
    });
    if (feedback) setFeedback(null);
  };

  const handleMoveCertification = (fromIdx, toIdx) => {
    setCertificationsList((prev) => {
      if (
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= prev.length ||
        toIdx >= prev.length
      ) {
        return prev;
      }
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const handleToggleSkipCertifications = (nextSkipped) => {
    setCertificationsSkipped(nextSkipped);
    setCertificationsErrors({});
    if (feedback) setFeedback(null);
  };

  const handleCertificationsSaveDraft = async () => {
    setFeedback(null);
    const result = await saveNow({ force: true });
    if (result?.ok) {
      setFeedback({
        type: 'success',
        text: 'Certifications draft saved successfully.',
      });
    } else {
      setFeedback({
        type: 'error',
        text:
          result?.error ||
          'Unable to save certifications draft to Local Storage.',
      });
    }
  };

  const handleCertificationsSaveAndContinue = async () => {
    setFeedback(null);

    if (!certificationsSkipped) {
      if (certificationsList.length === 0) {
        setFeedback({
          type: 'error',
          text: 'Please add at least one certification or select "I do not have certifications to include." to continue.',
        });
        return;
      }

      const validation = validateCertificationList(certificationsList);
      setCertificationsErrors(validation.entryErrors);

      if (!validation.isValid) {
        setFeedback({
          type: 'error',
          text: 'Please fix the highlighted validation errors in your certifications before continuing.',
        });
        return;
      }
    }

    const result = await saveNow({
      force: true,
      certificationsCompleted: !certificationsSkipped,
    });

    if (!result?.ok) {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save certifications.',
      });
      return;
    }

    // Navigate directly to AI Suggestions on the same resume ID
    resetBaseline(getSectionBaselineSnapshot('aiSuggestions'));
    setSearchParams({ section: 'aiSuggestions' });
  };

  // --- Module 9: AI Suggestions, Summary & Objective Handlers ---
  const getTargetCurrentValue = useCallback(
    (card) => {
      if (!card) return undefined;
      if (card.targetSection === 'summary') return professionalSummary;
      if (card.targetSection === 'objective') return careerObjective;
      if (card.targetSection === 'workExperience') {
        const exp = workExperienceList.find((e) => e.id === card.targetEntryId);
        return exp?.[card.targetField]?.[card.targetIndex];
      }
      if (card.targetSection === 'projects') {
        const prj = projectsList.find((p) => p.id === card.targetEntryId);
        if (!prj) return undefined;
        if (card.targetField === 'description') return prj.description;
        return prj?.[card.targetField]?.[card.targetIndex];
      }
      return undefined;
    },
    [professionalSummary, careerObjective, workExperienceList, projectsList]
  );

  const handleAcceptSuggestion = (card, finalText) => {
    setFeedback(null);

    let nextSummary = professionalSummary;
    let nextObjective = careerObjective;
    let nextIntroType = selectedIntroductionType;
    let nextWorkExp = workExperienceList;
    let nextProjects = projectsList;

    if (card.targetSection === 'summary') {
      nextSummary = finalText;
      nextIntroType = 'Professional Summary';
      setProfessionalSummary(nextSummary);
      setSelectedIntroductionType(nextIntroType);
    } else if (card.targetSection === 'objective') {
      nextObjective = finalText;
      nextIntroType = 'Career Objective';
      setCareerObjective(nextObjective);
      setSelectedIntroductionType(nextIntroType);
    } else if (card.targetSection === 'workExperience') {
      nextWorkExp = workExperienceList.map((exp) => {
        if (exp.id !== card.targetEntryId) return exp;
        const arr = Array.isArray(exp[card.targetField])
          ? [...exp[card.targetField]]
          : [];
        arr[card.targetIndex] = finalText;
        return { ...exp, [card.targetField]: arr };
      });
      setWorkExperienceList(nextWorkExp);
    } else if (card.targetSection === 'projects') {
      nextProjects = projectsList.map((prj) => {
        if (prj.id !== card.targetEntryId) return prj;
        if (card.targetField === 'description') {
          return { ...prj, description: finalText };
        }
        const arr = Array.isArray(prj[card.targetField])
          ? [...prj[card.targetField]]
          : [];
        arr[card.targetIndex] = finalText;
        return { ...prj, [card.targetField]: arr };
      });
      setProjectsList(nextProjects);
    }

    const historyRecord = {
      id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      resumeId: loadState.resume.id,
      suggestionCategory: card.category,
      targetSection: card.targetSection,
      targetEntryId: card.targetEntryId || null,
      targetField: card.targetField,
      targetIndex: card.targetIndex ?? null,
      originalContent: card.originalContent ?? '',
      acceptedContent: finalText,
      acceptedAt: new Date().toISOString(),
    };

    const nextHistory = [...acceptedHistory, historyRecord].slice(-25);
    setAcceptedHistory(nextHistory);

    const introStatus = getSummarySectionStatus({
      selectedIntroductionType: nextIntroType,
      professionalSummary: nextSummary,
      careerObjective: nextObjective,
    });

    const saveResult = saveResumeIntroductionAndSuggestions({
      resumeId: loadState.resume.id,
      userId: user.id,
      professionalSummary: nextSummary,
      careerObjective: nextObjective,
      selectedIntroductionType: nextIntroType,
      suggestionPreferences,
      acceptedSuggestionHistory: nextHistory,
      workExperience: nextWorkExp,
      projects: nextProjects,
      summaryCompleted: introStatus === 'Completed',
      aiSuggestionsSkipped: false,
    });

    if (saveResult.ok) {
      setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
      setAiSuggestionsSkipped(false);
      resetBaseline({
        professionalSummary: saveResult.resume.professionalSummary,
        careerObjective: saveResult.resume.careerObjective,
        selectedIntroductionType: saveResult.resume.selectedIntroductionType,
        suggestionPreferences: saveResult.resume.suggestionPreferences,
        aiSuggestionsSkipped: false,
      });
      setFeedback({
        type: 'success',
        text: `Accepted suggestion for ${card.sourceSection} and saved to your draft.`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: saveResult.error || 'Unable to persist accepted suggestion.',
      });
    }
  };

  const handleUndoLastSuggestion = () => {
    if (acceptedHistory.length === 0) return;
    setFeedback(null);

    const latest = acceptedHistory[acceptedHistory.length - 1];
    const remainingHistory = acceptedHistory.slice(0, -1);

    let nextSummary = professionalSummary;
    let nextObjective = careerObjective;
    let nextWorkExp = workExperienceList;
    let nextProjects = projectsList;

    if (latest.targetSection === 'summary') {
      nextSummary = latest.originalContent ?? '';
      setProfessionalSummary(nextSummary);
    } else if (latest.targetSection === 'objective') {
      nextObjective = latest.originalContent ?? '';
      setCareerObjective(nextObjective);
    } else if (latest.targetSection === 'workExperience') {
      nextWorkExp = workExperienceList.map((exp) => {
        if (exp.id !== latest.targetEntryId) return exp;
        const arr = Array.isArray(exp[latest.targetField])
          ? [...exp[latest.targetField]]
          : [];
        if (
          typeof latest.targetIndex === 'number' &&
          latest.targetIndex < arr.length
        ) {
          arr[latest.targetIndex] = latest.originalContent ?? '';
        }
        return { ...exp, [latest.targetField]: arr };
      });
      setWorkExperienceList(nextWorkExp);
    } else if (latest.targetSection === 'projects') {
      nextProjects = projectsList.map((prj) => {
        if (prj.id !== latest.targetEntryId) return prj;
        if (latest.targetField === 'description') {
          return { ...prj, description: latest.originalContent ?? '' };
        }
        const arr = Array.isArray(prj[latest.targetField])
          ? [...prj[latest.targetField]]
          : [];
        if (
          typeof latest.targetIndex === 'number' &&
          latest.targetIndex < arr.length
        ) {
          arr[latest.targetIndex] = latest.originalContent ?? '';
        }
        return { ...prj, [latest.targetField]: arr };
      });
      setProjectsList(nextProjects);
    }

    setAcceptedHistory(remainingHistory);

    const introStatus = getSummarySectionStatus({
      selectedIntroductionType,
      professionalSummary: nextSummary,
      careerObjective: nextObjective,
    });

    const saveResult = saveResumeIntroductionAndSuggestions({
      resumeId: loadState.resume.id,
      userId: user.id,
      professionalSummary: nextSummary,
      careerObjective: nextObjective,
      selectedIntroductionType,
      suggestionPreferences,
      acceptedSuggestionHistory: remainingHistory,
      workExperience: nextWorkExp,
      projects: nextProjects,
      summaryCompleted: introStatus === 'Completed',
      aiSuggestionsSkipped,
    });

    if (saveResult.ok) {
      setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
      resetBaseline({
        professionalSummary: saveResult.resume.professionalSummary,
        careerObjective: saveResult.resume.careerObjective,
        selectedIntroductionType: saveResult.resume.selectedIntroductionType,
        suggestionPreferences: saveResult.resume.suggestionPreferences,
        aiSuggestionsSkipped,
      });
      setFeedback({
        type: 'success',
        text: `Restored previous content for ${latest.suggestionCategory}.`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: saveResult.error || 'Unable to persist undo change.',
      });
    }
  };

  const handleAddConfirmedSkillsFromAssistant = (items) => {
    const nextSkills = {
      ...skillsData,
      technicalSkills: [...(skillsData.technicalSkills || [])],
      softSkills: [...(skillsData.softSkills || [])],
      toolsAndTechnologies: [...(skillsData.toolsAndTechnologies || [])],
    };

    let added = 0;
    for (const item of items) {
      const name = (item?.name || '').trim();
      if (!name) continue;
      if (findDuplicateSkillAcrossCategories(nextSkills, name)) continue;
      const cat = item.category || 'technicalSkills';
      nextSkills[cat].push(
        createSkillEntry({
          name,
          proficiency: 'Not Specified',
          includeProficiency: cat !== 'softSkills',
        })
      );
      added += 1;
    }

    if (added === 0) return;

    setSkillsSkipped(false);
    setSkillsData(nextSkills);

    const saveResult = saveResumeIntroductionAndSuggestions({
      resumeId: loadState.resume.id,
      userId: user.id,
      professionalSummary,
      careerObjective,
      selectedIntroductionType,
      suggestionPreferences,
      acceptedSuggestionHistory: acceptedHistory,
      skills: nextSkills,
      aiSuggestionsSkipped,
    });

    if (saveResult.ok) {
      setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
      setSkillsSnapshot({ skills: saveResult.resume.skills, skipped: false });
    }
  };

  const handleIntroSaveDraft = async () => {
    setFeedback(null);
    const result = await saveNow({ force: true });
    if (result?.ok) {
      setFeedback({
        type: 'success',
        text: 'Draft saved successfully.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save draft to Local Storage.',
      });
    }
  };

  const handleAiSuggestionsSaveAndContinue = async () => {
    setFeedback(null);
    const completed = !aiSuggestionsSkipped;
    setAiSuggestionsMarkedCompleted(completed);

    const result = await saveNow({
      force: true,
      aiSuggestionsCompleted: completed,
    });

    if (!result?.ok) {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save AI suggestions progress.',
      });
      return;
    }

    resetBaseline(getSectionBaselineSnapshot('template'));
    setSearchParams({ section: 'template' });
  };

  // --- Template Selection Handlers ---
  const handleSelectTemplate = async (tplId) => {
    if (!loadState.resume) return;
    setFeedback(null);

    if (!isValidTemplateId(tplId)) {
      setFeedback({
        type: 'error',
        text: 'Selected template is unavailable or invalid.',
      });
      return;
    }

    setSelectedTemplateId(tplId);
    setTemplateMarkedCompleted(true);

    const saveResult = saveResumeTemplateSelection({
      resumeId: loadState.resume.id,
      userId: user.id,
      selectedTemplateId: tplId,
      templateCompleted: true,
    });

    if (!saveResult.ok) {
      setFeedback({
        type: 'error',
        text: saveResult.error || 'Unable to save selected template.',
      });
      return;
    }

    setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
    const snap = { selectedTemplateId: tplId };
    setTemplateSnapshot(snap);
    setPreviewMarkedCompleted(false);
    resetBaseline(snap);

    const tplMeta = getTemplateById(tplId);
    setFeedback({
      type: 'success',
      text: `${tplMeta.name} template applied and saved.`,
    });
  };

  const handleRestoreDefaultTemplate = () => {
    handleSelectTemplate(DEFAULT_TEMPLATE_ID);
  };

  const handleTemplateSaveDraft = async () => {
    setFeedback(null);
    const result = await saveNow({
      force: true,
      templateCompleted: Boolean(
        selectedTemplateId && isValidTemplateId(selectedTemplateId)
      ),
    });
    if (result?.ok) {
      setFeedback({
        type: 'success',
        text: 'Template selection draft saved successfully.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: result?.error || 'Unable to save template selection.',
      });
    }
  };

  const handleTemplateSaveAndContinue = async () => {
    setFeedback(null);
    const effectiveId =
      selectedTemplateId && isValidTemplateId(selectedTemplateId)
        ? selectedTemplateId
        : DEFAULT_TEMPLATE_ID;

    setSelectedTemplateId(effectiveId);
    setTemplateMarkedCompleted(true);

    const saveResult = saveResumeTemplateSelection({
      resumeId: loadState.resume.id,
      userId: user.id,
      selectedTemplateId: effectiveId,
      templateCompleted: true,
    });

    if (!saveResult.ok) {
      setFeedback({
        type: 'error',
        text: saveResult.error || 'Unable to save template selection.',
      });
      return;
    }

    setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
    const snap = { selectedTemplateId: effectiveId };
    setTemplateSnapshot(snap);
    setPreviewMarkedCompleted(false);
    setPreviewVisited(true);
    setPreviewSnapshot({ previewCompleted: false, previewVisited: true });
    resetBaseline({ previewCompleted: false, previewVisited: true });
    setSearchParams({ section: 'preview' });
  };

  // --- Live Preview Review Handlers (Module 11) ---
  const handlePreviewSaveDraft = async () => {
    setFeedback(null);
    const saveResult = saveResumePreviewReview({
      resumeId: loadState.resume.id,
      userId: user.id,
      previewCompleted: previewMarkedCompleted,
      previewVisited: true,
    });
    if (!saveResult.ok) {
      setFeedback({
        type: 'error',
        text: saveResult.error || 'Unable to save resume review draft.',
      });
      return;
    }
    setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
    const snap = {
      previewCompleted: Boolean(saveResult.resume.completedSections?.preview),
      previewVisited: true,
    };
    setPreviewSnapshot(snap);
    resetBaseline(snap);
    setFeedback({
      type: 'success',
      text: 'Resume draft and review state saved successfully.',
    });
  };

  const handlePreviewConfirmComplete = async () => {
    setFeedback(null);
    const isTplValid =
      !selectedTemplateId || isValidTemplateId(selectedTemplateId);
    const validationSummary = getResumeReviewSummary(liveResumeSnapshot, {
      selectedTemplateId,
      isTemplateValid: isTplValid,
      hasUnsavedChanges: false,
    });

    if (validationSummary.hasBlockingErrors) {
      setFeedback({
        type: 'error',
        text:
          validationSummary.warnings[0]?.message ||
          'Please resolve required validation notices before marking the review completed.',
      });
      return;
    }

    const saveResult = saveResumePreviewReview({
      resumeId: loadState.resume.id,
      userId: user.id,
      previewCompleted: true,
      previewVisited: true,
    });

    if (!saveResult.ok) {
      setFeedback({
        type: 'error',
        text: saveResult.error || 'Unable to save review completion.',
      });
      return;
    }

    setLoadState((prev) => ({ ...prev, resume: saveResult.resume }));
    setPreviewMarkedCompleted(true);
    setPreviewVisited(true);
    const snap = { previewCompleted: true, previewVisited: true };
    setPreviewSnapshot(snap);
    resetBaseline({ atsAnalysis, atsSkipped, atsCompleted: atsMarkedCompleted });
    setSearchParams({ section: 'atsScore' });
  };

  // --- ATS Analysis Handlers (Module 12) ---
  const handleRunATSAnalysis = async () => {
    if (!loadState.resume || isAtsAnalyzing) return;
    setFeedback(null);
    setIsAtsAnalyzing(true);

    try {
      const effectiveTplId =
        selectedTemplateId && isValidTemplateId(selectedTemplateId)
          ? selectedTemplateId
          : DEFAULT_TEMPLATE_ID;
      const tplMeta = getTemplateById(effectiveTplId);

      const result = runLocalATSAnalysis({
        resumeData: liveResumeSnapshot,
        templateMeta: tplMeta,
        targetJobRole: atsTargetRole,
        jobDescription: atsJobDescription,
      });

      setAtsAnalysis(result);
      setAtsSkipped(false);
      setAtsMarkedCompleted(false);

      const saveRes = saveResumeATSAnalysis({
        resumeId: loadState.resume.id,
        userId: user.id,
        atsAnalysis: result,
        atsCompleted: false,
        atsSkipped: false,
      });

      if (saveRes.ok) {
        setLoadState((prev) => ({ ...prev, resume: saveRes.resume }));
        const nextSnap = {
          atsAnalysis: saveRes.resume.atsAnalysis,
          atsSkipped: false,
          atsCompleted: false,
        };
        setAtsSnapshot(nextSnap);
        resetBaseline(nextSnap);
      } else {
        setFeedback({
          type: 'error',
          text:
            saveRes.error ||
            'Analysis completed in memory, but unable to persist to Local Storage.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Unable to analyze resume. Please check your entries and try again.',
      });
    } finally {
      setIsAtsAnalyzing(false);
    }
  };

  const handleConfirmAddSkillFromATS = async (skillName) => {
    const clean = typeof skillName === 'string' ? skillName.trim() : '';
    const err = validateSkillName(clean);
    if (err) return { ok: false, error: err };

    const dup = findDuplicateSkillAcrossCategories(skillsData, clean);
    if (dup) {
      return {
        ok: false,
        error: `"${clean}" is already listed under ${dup.categoryLabel}.`,
      };
    }

    const newSkill = createSkillEntry({
      name: clean,
      proficiency: 'Not Specified',
    });
    const nextSkills = {
      ...skillsData,
      technicalSkills: [...(skillsData.technicalSkills || []), newSkill],
    };

    setSkillsData(nextSkills);
    setSkillsSkipped(false);

    const saveRes = saveResumeSkills({
      resumeId: loadState.resume.id,
      userId: user.id,
      skills: nextSkills,
      skillsCompleted:
        getSkillsSectionStatus({ skills: nextSkills, isSkipped: false }) ===
        'Completed',
      skillsSkipped: false,
    });

    if (!saveRes.ok) {
      return {
        ok: false,
        error: saveRes.error || 'Unable to save added skill.',
      };
    }

    setLoadState((prev) => ({ ...prev, resume: saveRes.resume }));
    setSkillsSnapshot({ skills: saveRes.resume.skills, skipped: false });
    return { ok: true };
  };

  const handleAtsToggleSkip = async (skipVal) => {
    setFeedback(null);
    setAtsSkipped(skipVal);
    if (skipVal) {
      setAtsMarkedCompleted(false);
    }
    const saveRes = saveResumeATSAnalysis({
      resumeId: loadState.resume.id,
      userId: user.id,
      atsAnalysis,
      atsCompleted: false,
      atsSkipped: skipVal,
    });
    if (saveRes.ok) {
      setLoadState((prev) => ({ ...prev, resume: saveRes.resume }));
      const nextSnap = {
        atsAnalysis: saveRes.resume.atsAnalysis,
        atsSkipped: skipVal,
        atsCompleted: false,
      };
      setAtsSnapshot(nextSnap);
      resetBaseline(nextSnap);
    }
  };

  const handleAtsSaveDraft = async () => {
    setFeedback(null);
    const saveRes = saveResumeATSAnalysis({
      resumeId: loadState.resume.id,
      userId: user.id,
      atsAnalysis,
      atsCompleted: atsMarkedCompleted,
      atsSkipped,
    });
    if (!saveRes.ok) {
      setFeedback({
        type: 'error',
        text: saveRes.error || 'Unable to save ATS analysis draft.',
      });
      return;
    }
    setLoadState((prev) => ({ ...prev, resume: saveRes.resume }));
    const nextSnap = {
      atsAnalysis: saveRes.resume.atsAnalysis,
      atsSkipped: Boolean(saveRes.resume.skippedSections?.atsAnalysis),
      atsCompleted: Boolean(saveRes.resume.completedSections?.atsAnalysis),
    };
    setAtsSnapshot(nextSnap);
    resetBaseline(nextSnap);
    setFeedback({
      type: 'success',
      text: 'ATS analysis draft saved successfully.',
    });
  };

  const handleAtsSaveAndContinue = async () => {
    setFeedback(null);
    const canMarkCompleted = !atsSkipped && Boolean(atsAnalysis) && !isATSOutdated;
    const completed = canMarkCompleted;

    const saveRes = saveResumeATSAnalysis({
      resumeId: loadState.resume.id,
      userId: user.id,
      atsAnalysis,
      atsCompleted: completed,
      atsSkipped,
    });

    if (!saveRes.ok) {
      setFeedback({
        type: 'error',
        text: saveRes.error || 'Unable to save ATS analysis state.',
      });
      return;
    }

    setLoadState((prev) => ({ ...prev, resume: saveRes.resume }));
    setAtsMarkedCompleted(completed);
    const nextSnap = {
      atsAnalysis: saveRes.resume.atsAnalysis,
      atsSkipped,
      atsCompleted: completed,
    };
    setAtsSnapshot(nextSnap);
    resetBaseline({ pdfSkipped, pdfCompleted: pdfMarkedCompleted });
    setSearchParams({ section: 'download' });
  };

  // --- PDF Download Handlers (Module 13) ---
  const handleRecordPdfExport = (meta) => {
    if (!loadState.resume) return;
    const res = recordResumePdfExport({
      resumeId: loadState.resume.id,
      userId: user.id,
      exportMeta: meta,
    });
    if (res.ok) {
      setLoadState((prev) => ({ ...prev, resume: res.resume }));
      setPdfSkipped(false);
    }
  };

  const handleConfirmPdfCompleted = () => {
    if (!loadState.resume) return;
    setFeedback(null);
    const res = saveResumePdfSectionState({
      resumeId: loadState.resume.id,
      userId: user.id,
      pdfCompleted: true,
      pdfSkipped: false,
    });
    if (res.ok) {
      setLoadState((prev) => ({ ...prev, resume: res.resume }));
      setPdfMarkedCompleted(true);
      setPdfSkipped(false);
      const nextSnap = { pdfSkipped: false, pdfCompleted: true };
      setPdfSnapshot(nextSnap);
      resetBaseline(nextSnap);
      setFeedback({
        type: 'success',
        text: 'PDF Download step confirmed and marked Completed.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || 'Unable to save PDF completion.',
      });
    }
  };

  const handleFinishResume = () => {
    if (!loadState.resume) return;
    setFeedback(null);
    const isTplValid =
      !selectedTemplateId || isValidTemplateId(selectedTemplateId);
    if (previewReviewValidation.hasBlockingErrors || !isTplValid) {
      setFeedback({
        type: 'error',
        text:
          previewReviewValidation.warnings[0]?.message ||
          'Resolve required Personal Information or template issues before finalizing.',
      });
      return { ok: false };
    }

    const res = markResumeCompletedStatus({
      resumeId: loadState.resume.id,
      userId: user.id,
      completed: true,
    });
    if (!res.ok) {
      setFeedback({
        type: 'error',
        text: res.error || 'Unable to mark resume as Completed.',
      });
      return { ok: false };
    }

    setLoadState((prev) => ({ ...prev, resume: res.resume }));
    setFeedback({
      type: 'success',
      text: 'Resume validated, saved, and marked Completed.',
    });
    return { ok: true };
  };

  const handlePdfToggleSkip = (skipVal) => {
    if (!loadState.resume) return;
    setFeedback(null);
    setPdfSkipped(skipVal);
    if (skipVal) setPdfMarkedCompleted(false);
    const res = saveResumePdfSectionState({
      resumeId: loadState.resume.id,
      userId: user.id,
      pdfCompleted: false,
      pdfSkipped: skipVal,
    });
    if (res.ok) {
      setLoadState((prev) => ({ ...prev, resume: res.resume }));
      const nextSnap = { pdfSkipped: skipVal, pdfCompleted: false };
      setPdfSnapshot(nextSnap);
      resetBaseline(nextSnap);
      setFeedback({
        type: 'success',
        text: 'PDF export skipped for now. Opening Theme Customization...',
      });
      switchSection('theme');
    }
  };

  const handlePdfSaveDraft = () => {
    if (!loadState.resume) return;
    setFeedback(null);
    const res = saveResumePdfSectionState({
      resumeId: loadState.resume.id,
      userId: user.id,
      pdfCompleted: pdfMarkedCompleted,
      pdfSkipped,
    });
    if (res.ok) {
      setLoadState((prev) => ({ ...prev, resume: res.resume }));
      const nextSnap = { pdfSkipped, pdfCompleted: pdfMarkedCompleted };
      setPdfSnapshot(nextSnap);
      resetBaseline(nextSnap);
      setFeedback({
        type: 'success',
        text: 'PDF export preferences and draft saved successfully.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || 'Unable to save draft.',
      });
    }
  };

  const handleBackToDashboard = async () => {
    if (!hasUnsavedChanges) {
      navigate('/dashboard');
      return;
    }

    const result = await saveNow({ force: true });
    if (result?.ok) {
      navigate('/dashboard');
      return;
    }

    setLeaveConfirmOpen(true);
  };

  const summaryStatus = getSummarySectionStatus({
    selectedIntroductionType,
    professionalSummary,
    careerObjective,
  });

  const educationStatus = getEducationSectionStatus({
    education: educationList,
    isSkipped: educationSkipped,
  });

  const workExperienceStatus = getWorkExperienceSectionStatus({
    workExperience: workExperienceList,
    isSkipped: workExperienceSkipped,
  });

  const skillsStatus = getSkillsSectionStatus({
    skills: skillsData,
    isSkipped: skillsSkipped,
    hasPendingInvalidInput: hasPendingInvalidSkillInput,
  });

  const baseProjectsStatus = getProjectsSectionStatus({
    projects: projectsList,
    isSkipped: projectsSkipped,
  });
  const projectsStatus =
    activeSection === 'projects' &&
    hasUnsavedChanges &&
    baseProjectsStatus === 'Completed'
      ? 'In Progress'
      : baseProjectsStatus;

  const baseCertificationsStatus = getCertificationsSectionStatus({
    certifications: certificationsList,
    isSkipped: certificationsSkipped,
  });
  const certificationsStatus =
    activeSection === 'certifications' &&
    hasUnsavedChanges &&
    baseCertificationsStatus === 'Completed'
      ? 'In Progress'
      : baseCertificationsStatus;

  const aiSuggestionsStatus = getAISuggestionsSectionStatus({
    isSkipped: aiSuggestionsSkipped,
    hasUnsavedChanges: activeSection === 'aiSuggestions' && hasUnsavedChanges,
    isMarkedCompleted: aiSuggestionsMarkedCompleted,
    hasAcceptedOrIntro:
      acceptedHistory.length > 0 ||
      Boolean(professionalSummary?.trim()) ||
      Boolean(careerObjective?.trim()),
  });

  const templateStatus = getTemplateSectionStatus({
    selectedTemplateId,
    isMarkedCompleted: templateMarkedCompleted,
    hasUnsavedChanges: activeSection === 'template' && hasUnsavedChanges,
  });

  const liveResumeSnapshot = useMemo(
    () => ({
      id: loadState.resume?.id || '',
      status: loadState.resume?.status || 'Draft',
      selectedTemplateId,
      selectedIntroductionType,
      personalInformation: personalValues,
      professionalSummary,
      careerObjective,
      education: educationList,
      workExperience: workExperienceList,
      skills: skillsData,
      projects: projectsList,
      certifications: certificationsList,
      customization: customizationValues,
      skippedSections: {
        education: educationSkipped,
        workExperience: workExperienceSkipped,
        skills: skillsSkipped,
        projects: projectsSkipped,
        certifications: certificationsSkipped,
      },
    }),
    [
      loadState.resume?.id,
      loadState.resume?.status,
      selectedTemplateId,
      selectedIntroductionType,
      personalValues,
      professionalSummary,
      careerObjective,
      educationList,
      workExperienceList,
      skillsData,
      projectsList,
      certificationsList,
      customizationValues,
      educationSkipped,
      workExperienceSkipped,
      skillsSkipped,
      projectsSkipped,
      certificationsSkipped,
    ]
  );

  const previewReviewValidation = useMemo(
    () =>
      getResumeReviewSummary(liveResumeSnapshot, {
        selectedTemplateId,
        isTemplateValid:
          !selectedTemplateId || isValidTemplateId(selectedTemplateId),
        hasUnsavedChanges: activeSection !== 'preview' && hasUnsavedChanges,
      }),
    [liveResumeSnapshot, selectedTemplateId, activeSection, hasUnsavedChanges]
  );

  const previewStatus = getPreviewSectionStatus({
    isMarkedCompleted:
      previewMarkedCompleted &&
      !Boolean(activeSection !== 'preview' && hasUnsavedChanges),
    hasVisitedPreview: previewVisited || activeSection === 'preview',
    hasBlockingErrors: previewReviewValidation.hasBlockingErrors,
    hasUnsavedChanges: activeSection !== 'preview' && hasUnsavedChanges,
  });

  const isATSOutdated = useMemo(
    () =>
      isATSAnalysisOutdated(atsAnalysis, {
        resumeData: liveResumeSnapshot,
        selectedTemplateId,
        jobDescription: atsJobDescription,
        targetJobRole: atsTargetRole,
      }),
    [atsAnalysis, liveResumeSnapshot, selectedTemplateId, atsJobDescription, atsTargetRole]
  );

  const atsStatus = getATSSectionStatus({
    isSkipped: atsSkipped,
    isMarkedCompleted: atsMarkedCompleted,
    hasAnalysis: Boolean(atsAnalysis),
    isOutdated: isATSOutdated,
    isAnalyzing: isAtsAnalyzing,
  });

  const effectivePreviewTplId =
    selectedTemplateId && isValidTemplateId(selectedTemplateId)
      ? selectedTemplateId
      : DEFAULT_TEMPLATE_ID;

  const pdfPaginationMeta = useResumePagination({
    resume: liveResumeSnapshot,
    templateId: effectivePreviewTplId,
  });

  const currentExportFingerprint = useMemo(
    () =>
      computeResumeContentFingerprint(liveResumeSnapshot, effectivePreviewTplId),
    [liveResumeSnapshot, effectivePreviewTplId]
  );

  const isExportOutdated = Boolean(
    loadState.resume?.lastExportedResumeFingerprint &&
      loadState.resume.lastExportedResumeFingerprint !== currentExportFingerprint
  );

  const pdfStatus = getPdfDownloadSectionStatus({
    isSkipped: pdfSkipped,
    isMarkedCompleted: pdfMarkedCompleted,
    hasGeneratedPdf: Boolean(loadState.resume?.lastPdfGeneratedAt),
    isExportOutdated,
  });

  const isResumeCustomized = useMemo(
    () => validateAndNormalizeCustomization(customizationValues).isCustomized,
    [customizationValues]
  );

  const themeStatus = getCustomizationSectionStatus({
    isSkipped: themeSkipped,
    isMarkedCompleted: themeMarkedCompleted,
    isCustomized: isResumeCustomized,
    hasUnsavedChanges: activeSection === 'theme' && hasUnsavedChanges,
  });

  // Error view for missing, invalid, or unauthorized resume IDs
  if (loadState.status !== 'ok') {
    if (loadState.status === 'loading') {
      return (
        <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center p-6">
          <p className="text-sm font-medium text-[#6B5B45]">
            Loading resume draft...
          </p>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm shadow-lg overflow-hidden">
          <div className="bg-[#8B0000] px-6 py-4 border-b border-[#C9A86A] flex items-center gap-2.5 text-[#FFF8E7]">
            <AlertCircle className="w-5 h-5 text-[#C9A86A]" aria-hidden="true" />
            <h1 className="font-[family-name:var(--font-heading)] text-lg font-bold">
              {loadState.status === 'forbidden'
                ? 'Access Restricted in Demo Workspace'
                : 'Resume Not Found'}
            </h1>
          </div>

          <div className="p-6">
            <p className="text-sm text-[#1A1A1A] leading-relaxed mb-3">
              {loadState.error}
            </p>
            {loadState.status === 'forbidden' && (
              <p className="text-xs text-[#6B5B45] leading-relaxed mb-5">
                Demo workspace isolation prevents opening drafts created under
                another demo account. Note that client-side checks are for UI
                separation only and do not provide server-side authorization.
              </p>
            )}
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm px-5 py-2.5 rounded-sm border border-[#C9A86A]/70 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
              <span>Back to Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isProjectsOrCerts =
    activeSection === 'projects' || activeSection === 'certifications';

  return (
    <>
      <ResumeBuilderLayout
        resumeTitle={loadState.resume.title}
        resumeStatus={loadState.resume.status || 'Draft'}
        activeSection={activeSection}
        saveState={saveState}
        saveError={saveError}
        lastSavedAt={lastSavedAt}
        isPersonalInfoCompleted={Boolean(
          loadState.resume.completedSections?.personalInformation
        )}
        summaryStatus={summaryStatus}
        educationStatus={educationStatus}
        workExperienceStatus={workExperienceStatus}
        skillsStatus={skillsStatus}
        projectsStatus={projectsStatus}
        certificationsStatus={certificationsStatus}
        aiSuggestionsStatus={aiSuggestionsStatus}
        templateStatus={templateStatus}
        previewStatus={previewStatus}
        atsStatus={atsStatus}
        pdfStatus={pdfStatus}
        themeStatus={themeStatus}
        websiteAppearanceClasses={websitePrefs.rootClasses}
        onSelectSection={switchSection}
        onSelectFutureSection={(sectionLabel) =>
          setFutureModuleNotice(sectionLabel)
        }
        onBackToDashboard={handleBackToDashboard}
        formSlot={
          <div className="space-y-4">
            {feedback && (
              <div
                role={feedback.type === 'error' ? 'alert' : 'status'}
                className={`p-4 rounded-sm border flex items-start justify-between gap-3 text-sm ${
                  feedback.type === 'error'
                    ? 'bg-[#8B0000]/10 border-[#8B0000] text-[#8B0000]'
                    : 'bg-[#E8D5A8]/65 border-[#C9A86A] text-[#1A1A1A]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {feedback.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5 text-[#8B0000]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{feedback.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  aria-label="Dismiss message"
                  className="text-current opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {saveState === 'error' && saveError && !feedback && (
              <div
                role="alert"
                className="p-4 rounded-sm border border-[#8B0000] bg-[#8B0000]/10 text-sm text-[#8B0000] flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{saveError}</span>
              </div>
            )}

            {returnToTarget && activeSection !== returnToTarget && (
              <div className="p-3 rounded-sm bg-[#E8D5A8]/80 border border-[#C9A86A] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#1A1A1A]">
                  {returnToTarget === 'atsScore'
                    ? 'Editing from ATS Analysis. Reanalyze after saving to update your readiness score.'
                    : returnToTarget === 'download'
                      ? 'Editing before PDF Export. Return to Download PDF when ready.'
                      : 'Editing from Resume Review. Changes appear in real time in your preview.'}
                </span>
                <button
                  type="button"
                  onClick={() => switchSection(returnToTarget)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold cursor-pointer"
                >
                  {returnToTarget === 'atsScore' ? (
                    <>
                      <Gauge className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
                      <span>Return to ATS Analysis</span>
                    </>
                  ) : returnToTarget === 'download' ? (
                    <>
                      <Download className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
                      <span>Return to PDF Download</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
                      <span>Return to Live Preview</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {activeSection === 'download' ? (
              <PDFDownload
                userId={user?.id}
                resumeId={loadState.resume.id}
                resumeTitle={loadState.resume.title}
                resumeOverallStatus={loadState.resume.status || 'Draft'}
                resumeData={liveResumeSnapshot}
                selectedTemplateId={selectedTemplateId}
                lastExportedResumeFingerprint={
                  loadState.resume.lastExportedResumeFingerprint
                }
                pdfSectionStatus={pdfStatus}
                atsAnalysis={atsAnalysis}
                isAtsOutdated={isATSOutdated}
                hasUnsavedChanges={hasUnsavedChanges}
                previewPageCount={pdfPaginationMeta.totalPages}
                previewMode={pdfPaginationMeta.previewMode}
                onPersistBeforeExport={() =>
                  hasUnsavedChanges ? saveNow({ force: true }) : { ok: true }
                }
                onRecordExportMetadata={handleRecordPdfExport}
                onConfirmPdfCompleted={handleConfirmPdfCompleted}
                onFinishResume={handleFinishResume}
                onToggleSkipPdf={handlePdfToggleSkip}
                onPrevious={() => switchSection('atsScore')}
                onEditResume={(secId) =>
                  switchSection(secId, { returnTarget: 'download' })
                }
                onChangeTemplate={() =>
                  switchSection('template', { returnTarget: 'download' })
                }
                onReviewAts={() =>
                  switchSection('atsScore', { returnTarget: 'download' })
                }
                onSaveDraft={handlePdfSaveDraft}
                onContinueNextModule={() => {
                  handlePdfSaveDraft();
                  switchSection('theme');
                }}
                onBackToDashboard={handleBackToDashboard}
                isSaving={saveState === 'saving'}
              />
            ) : activeSection === 'theme' ? (
              <ThemeCustomization
                userId={user?.id}
                resumeId={loadState.resume.id}
                resumeTitle={loadState.resume.title}
                resumeOverallStatus={loadState.resume.status || 'Draft'}
                resumeData={liveResumeSnapshot}
                selectedTemplateId={selectedTemplateId}
                themeSectionStatus={themeStatus}
                themeSkipped={themeSkipped}
                hasUnsavedChanges={hasUnsavedChanges}
                isSaving={saveState === 'saving'}
                websitePreferences={websitePrefs.preferences}
                websitePrefsWarning={websitePrefs.storageWarning}
                onChangeCustomization={(nextCustom) => {
                  setFeedback(null);
                  setThemeSkipped(false);
                  setCustomizationValues(nextCustom);
                }}
                onSaveCustomization={() => {
                  setFeedback(null);
                  setThemeMarkedCompleted(true);
                  setThemeSkipped(false);
                  const res = saveResumeCustomization({
                    resumeId: loadState.resume.id,
                    userId: user.id,
                    customization: customizationValues,
                    themeCompleted: true,
                    themeSkipped: false,
                  });
                  if (res.ok) {
                    setLoadState((prev) => ({ ...prev, resume: res.resume }));
                    const nextSnap = {
                      customization: res.resume.customization,
                      themeCompleted: true,
                      themeSkipped: false,
                    };
                    setThemeSnapshot(nextSnap);
                    resetBaseline(nextSnap);
                    setFeedback({
                      type: 'success',
                      text: 'Resume customization saved successfully.',
                    });
                  } else {
                    setFeedback({
                      type: 'error',
                      text: res.error || 'Unable to save customization.',
                    });
                  }
                }}
                onResetCustomization={() => {
                  const defCustom = createDefaultCustomization();
                  setCustomizationValues(defCustom);
                  setThemeMarkedCompleted(false);
                  setThemeSkipped(false);
                  const res = saveResumeCustomization({
                    resumeId: loadState.resume.id,
                    userId: user.id,
                    customization: defCustom,
                    themeCompleted: false,
                    themeSkipped: false,
                  });
                  if (res.ok) {
                    setLoadState((prev) => ({ ...prev, resume: res.resume }));
                    const nextSnap = {
                      customization: defCustom,
                      themeCompleted: false,
                      themeSkipped: false,
                    };
                    setThemeSnapshot(nextSnap);
                    resetBaseline(nextSnap);
                    setFeedback({
                      type: 'success',
                      text: 'Customization reset to selected template default.',
                    });
                  }
                }}
                onToggleSkipCustomization={(skipVal) => {
                  setThemeSkipped(skipVal);
                  if (skipVal) setThemeMarkedCompleted(false);
                  const res = saveResumeCustomization({
                    resumeId: loadState.resume.id,
                    userId: user.id,
                    customization: customizationValues,
                    themeCompleted: false,
                    themeSkipped: skipVal,
                  });
                  if (res.ok) {
                    setLoadState((prev) => ({ ...prev, resume: res.resume }));
                    const nextSnap = {
                      customization: res.resume.customization,
                      themeCompleted: false,
                      themeSkipped: skipVal,
                    };
                    setThemeSnapshot(nextSnap);
                    resetBaseline(nextSnap);
                    setFeedback({
                      type: 'success',
                      text: skipVal
                        ? 'Theme Customization skipped — using template defaults cleanly.'
                        : 'Theme Customization re-enabled.',
                    });
                  }
                }}
                onUpdateWebsitePreferences={websitePrefs.updatePreferences}
                onResetWebsitePreferences={websitePrefs.resetPreferences}
                onPersistBeforeExport={() =>
                  hasUnsavedChanges ? saveNow({ force: true }) : { ok: true }
                }
                onRecordExportMetadata={handleRecordPdfExport}
                onFinishResume={() => {
                  const res = handleFinishResume();
                  return res;
                }}
                onPrevious={() => switchSection('download')}
                onBackToDashboard={handleBackToDashboard}
              />
            ) : activeSection === 'atsScore' ? (
              <ATSAnalysis
                analysis={atsAnalysis}
                isOutdated={isATSOutdated}
                isAnalyzing={isAtsAnalyzing}
                isSkipped={atsSkipped}
                atsStatus={atsStatus}
                targetJobRole={atsTargetRole}
                jobDescription={atsJobDescription}
                onChangeTargetRole={setAtsTargetRole}
                onChangeJobDescription={setAtsJobDescription}
                onAnalyze={handleRunATSAnalysis}
                onEditSection={(secId) =>
                  switchSection(secId, { returnTarget: 'atsScore' })
                }
                onOpenAiSuggestions={() =>
                  switchSection('aiSuggestions', { returnTarget: 'atsScore' })
                }
                onConfirmAddSkill={handleConfirmAddSkillFromATS}
                onToggleSkip={handleAtsToggleSkip}
                onPrevious={() => switchSection('preview')}
                onSaveDraft={handleAtsSaveDraft}
                onSaveAndContinue={handleAtsSaveAndContinue}
                onBackToDashboard={handleBackToDashboard}
                isSaving={saveState === 'saving'}
                jdNoticeForSavedRun={
                  atsAnalysis?.hasJobDescription && !atsJobDescription.trim()
                    ? 'Previous saved score included a pasted job description (not stored permanently for privacy). Paste it again before clicking Reanalyze Resume for job-specific matching.'
                    : ''
                }
              />
            ) : activeSection === 'preview' ? (
              <ResumeReviewPanel
                resumeTitle={loadState.resume.title}
                resumeData={liveResumeSnapshot}
                selectedTemplateId={selectedTemplateId}
                hasUnsavedChanges={hasUnsavedChanges}
                sectionStatuses={{
                  personal: loadState.resume.completedSections?.personalInformation
                    ? 'Completed'
                    : personalValues.fullName?.trim() ||
                        personalValues.email?.trim() ||
                        personalValues.phone?.trim()
                      ? 'In Progress'
                      : 'Not Started',
                  summary: summaryStatus,
                  education: educationStatus,
                  workExperience: workExperienceStatus,
                  skills: skillsStatus,
                  projects: projectsStatus,
                  certifications: certificationsStatus,
                  aiSuggestions: aiSuggestionsStatus,
                  template: templateStatus,
                }}
                previewStatus={previewStatus}
                onEditSection={(secId) =>
                  switchSection(secId, { returnTarget: 'preview' })
                }
                onChangeTemplate={() =>
                  switchSection('template', { returnTarget: 'preview' })
                }
                onMarkReviewComplete={handlePreviewConfirmComplete}
                onPrevious={() => switchSection('template')}
                onSaveDraft={handlePreviewSaveDraft}
                onSaveAndContinue={handlePreviewConfirmComplete}
                onBackToDashboard={handleBackToDashboard}
                isSaving={saveState === 'saving'}
              />
            ) : activeSection === 'template' ? (
              <TemplateSelection
                resumeData={{
                  personalInformation: personalValues,
                  selectedIntroductionType,
                  professionalSummary,
                  careerObjective,
                  education: educationList,
                  educationSkipped,
                  workExperience: workExperienceList,
                  workExperienceSkipped,
                  skills: skillsData,
                  skillsSkipped,
                  projects: projectsList,
                  projectsSkipped,
                  certifications: certificationsList,
                  certificationsSkipped,
                }}
                selectedTemplateId={selectedTemplateId}
                templateStatus={templateStatus}
                onSelectTemplate={handleSelectTemplate}
                onRestoreDefault={handleRestoreDefaultTemplate}
                onPrevious={() => switchSection('aiSuggestions')}
                onSaveDraft={handleTemplateSaveDraft}
                onSaveAndContinue={handleTemplateSaveAndContinue}
                onBackToDashboard={handleBackToDashboard}
                isSaving={saveState === 'saving'}
              />
            ) : activeSection === 'aiSuggestions' ? (
              <AISuggestionPanel
                resumeSnapshot={liveResumeSnapshot}
                selectedIntroductionType={selectedIntroductionType}
                professionalSummary={professionalSummary}
                careerObjective={careerObjective}
                preferences={suggestionPreferences}
                acceptedHistory={acceptedHistory}
                isSkipped={aiSuggestionsSkipped}
                isMarkedCompleted={aiSuggestionsMarkedCompleted}
                hasUnsavedChanges={hasUnsavedChanges}
                onChangeIntroductionType={setSelectedIntroductionType}
                onChangeSummary={setProfessionalSummary}
                onChangeObjective={setCareerObjective}
                onChangePreferences={(patch) =>
                  setSuggestionPreferences((prev) => ({ ...prev, ...patch }))
                }
                onAcceptSuggestion={handleAcceptSuggestion}
                onUndoLastSuggestion={handleUndoLastSuggestion}
                onAddConfirmedSkills={handleAddConfirmedSkillsFromAssistant}
                onToggleSkip={(next) => {
                  setAiSuggestionsSkipped(next);
                  if (feedback) setFeedback(null);
                }}
                onPrevious={() => switchSection('certifications')}
                onSaveDraft={handleIntroSaveDraft}
                onSaveAndContinue={handleAiSuggestionsSaveAndContinue}
                onBackToDashboard={handleBackToDashboard}
                isSaving={saveState === 'saving'}
                getTargetCurrentValue={getTargetCurrentValue}
              />
            ) : activeSection === 'summary' ? (
              <ProfessionalSummaryForm
                standalone={true}
                selectedIntroductionType={selectedIntroductionType}
                professionalSummary={professionalSummary}
                onChangeIntroductionType={setSelectedIntroductionType}
                onChangeSummary={setProfessionalSummary}
                onGenerateSuggestions={() => switchSection('aiSuggestions')}
                onPrevious={() => switchSection('personal')}
                onSaveDraft={handleIntroSaveDraft}
                onSaveAndContinue={async () => {
                  await saveNow({ force: true });
                  switchSection('aiSuggestions');
                }}
                onBackToDashboard={handleBackToDashboard}
                isSaving={saveState === 'saving'}
              />
            ) : isProjectsOrCerts ? (
              <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-5 sm:p-7 shadow-sm space-y-6">
                <div className="pb-4 border-b border-[#C9A86A]">
                  <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45] mb-1">
                    Step 5 of Resume Builder
                  </p>
                  <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-1.5">
                    Projects &amp; Certifications
                  </h1>
                  <p className="text-sm text-[#6B5B45]">
                    Showcase your practical experience, academic projects and
                    professional certifications.
                  </p>

                  <div
                    role="tablist"
                    aria-label="Projects and Certifications"
                    className="grid grid-cols-2 gap-2 mt-5 p-1 bg-[#E8D5A8]/60 border border-[#C9A86A] rounded-sm"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeSection === 'projects'}
                      onClick={() => switchSection('projects')}
                      className={`py-2.5 px-3 text-xs sm:text-sm font-semibold rounded-sm transition-colors cursor-pointer ${
                        activeSection === 'projects'
                          ? 'bg-[#8B0000] text-[#FFF8E7]'
                          : 'text-[#1A1A1A] hover:bg-[#FFF8E7]/70'
                      }`}
                    >
                      Projects ({projectsStatus})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeSection === 'certifications'}
                      onClick={() => switchSection('certifications')}
                      className={`py-2.5 px-3 text-xs sm:text-sm font-semibold rounded-sm transition-colors cursor-pointer ${
                        activeSection === 'certifications'
                          ? 'bg-[#8B0000] text-[#FFF8E7]'
                          : 'text-[#1A1A1A] hover:bg-[#FFF8E7]/70'
                      }`}
                    >
                      Certifications ({certificationsStatus})
                    </button>
                  </div>
                </div>

                {activeSection === 'projects' ? (
                  <ProjectsForm
                    entries={projectsList}
                    isSkipped={projectsSkipped}
                    entryErrors={projectsErrors}
                    savedSkills={skillsData}
                    onAddEntry={handleAddProject}
                    onUpdateEntry={handleUpdateProject}
                    onDeleteEntry={handleDeleteProject}
                    onMoveEntry={handleMoveProject}
                    onToggleSkip={handleToggleSkipProjects}
                    onPrevious={() => switchSection('skills')}
                    onSaveDraft={handleProjectsSaveDraft}
                    onSaveAndContinue={handleProjectsSaveAndContinue}
                    onBackToDashboard={handleBackToDashboard}
                    isSaving={saveState === 'saving'}
                  />
                ) : (
                  <CertificationsForm
                    entries={certificationsList}
                    isSkipped={certificationsSkipped}
                    entryErrors={certificationsErrors}
                    onAddEntry={handleAddCertification}
                    onUpdateEntry={handleUpdateCertification}
                    onDeleteEntry={handleDeleteCertification}
                    onMoveEntry={handleMoveCertification}
                    onToggleSkip={handleToggleSkipCertifications}
                    onPrevious={() => switchSection('projects')}
                    onSaveDraft={handleCertificationsSaveDraft}
                    onSaveAndContinue={handleCertificationsSaveAndContinue}
                    onBackToDashboard={handleBackToDashboard}
                    isSaving={saveState === 'saving'}
                  />
                )}
              </div>
            ) : activeSection === 'skills' ? (
              <SkillsForm
                skills={skillsData}
                isSkipped={skillsSkipped}
                hasPendingInvalidInput={hasPendingInvalidSkillInput}
                onPendingInvalidChange={setHasPendingInvalidSkillInput}
                onAddSkills={handleAddSkills}
                onAddMultipleByCategory={handleAddMultipleByCategory}
                onUpdateSkill={handleUpdateSkill}
                onMoveCategory={handleMoveSkillCategory}
                onRemoveSkill={handleRemoveSkill}
                onReorderSkill={handleReorderSkill}
                onClearCategory={handleClearSkillCategory}
                onToggleShowProficiency={handleToggleShowProficiency}
                onAddLanguage={handleAddLanguage}
                onUpdateLanguage={handleUpdateLanguage}
                onRemoveLanguage={handleRemoveLanguage}
                onReorderLanguage={handleReorderLanguage}
                onToggleSkip={handleToggleSkipSkills}
                onPrevious={() => switchSection('experience')}
                onSaveDraft={handleSkillsSaveDraft}
                onSaveAndContinue={handleSkillsSaveAndContinue}
                onBackToDashboard={handleBackToDashboard}
                isSaving={saveState === 'saving'}
              />
            ) : activeSection === 'experience' ? (
              <WorkExperienceForm
                entries={workExperienceList}
                isSkipped={workExperienceSkipped}
                entryErrors={workExperienceErrors}
                onAddEntry={handleAddWorkExperience}
                onUpdateEntry={handleUpdateWorkExperience}
                onDeleteEntry={handleDeleteWorkExperience}
                onMoveEntry={handleMoveWorkExperience}
                onToggleSkip={handleToggleSkipWorkExperience}
                onPrevious={() => switchSection('education')}
                onSaveDraft={handleWorkExperienceSaveDraft}
                onSaveAndContinue={handleWorkExperienceSaveAndContinue}
                onBackToDashboard={handleBackToDashboard}
                isSaving={saveState === 'saving'}
              />
            ) : activeSection === 'education' ? (
              <EducationForm
                entries={educationList}
                isSkipped={educationSkipped}
                entryErrors={educationErrors}
                onAddEntry={handleAddEducation}
                onUpdateEntry={handleUpdateEducation}
                onDeleteEntry={handleDeleteEducation}
                onMoveEntry={handleMoveEducation}
                onToggleSkip={handleToggleSkipEducation}
                onPrevious={() => switchSection('personal')}
                onSaveDraft={handleEducationSaveDraft}
                onSaveAndContinue={handleEducationSaveAndContinue}
                onBackToDashboard={handleBackToDashboard}
                isSaving={saveState === 'saving'}
              />
            ) : (
              <PersonalInformationForm
                values={personalValues}
                errors={personalErrors}
                onFieldChange={handlePersonalFieldChange}
                onSaveDraft={handlePersonalSaveDraft}
                onSaveAndContinue={handlePersonalSaveAndContinue}
                onBackToDashboard={handleBackToDashboard}
                isSaving={saveState === 'saving'}
              />
            )}
          </div>
        }
        previewSlot={
          activeSection === 'preview' ||
          activeSection === 'atsScore' ||
          activeSection === 'download' ||
          activeSection === 'theme' ? (
            <LivePreview
              resumeData={liveResumeSnapshot}
              selectedTemplateId={selectedTemplateId}
              onEditPersonal={() =>
                switchSection('personal', { returnTarget: activeSection })
              }
            />
          ) : (
            <ResumePreview
              personalInformation={personalValues}
              selectedIntroductionType={selectedIntroductionType}
              professionalSummary={professionalSummary}
              careerObjective={careerObjective}
              education={educationList}
              educationSkipped={educationSkipped}
              workExperience={workExperienceList}
              workExperienceSkipped={workExperienceSkipped}
              skills={skillsData}
              skillsSkipped={skillsSkipped}
              projects={projectsList}
              projectsSkipped={projectsSkipped}
              certifications={certificationsList}
              certificationsSkipped={certificationsSkipped}
              selectedTemplateId={selectedTemplateId || DEFAULT_TEMPLATE_ID}
              customization={customizationValues}
            />
          )
        }
      />

      {/* Future Module Section Dialog */}
      {futureModuleNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="future-section-title"
          onClick={() => setFutureModuleNotice(null)}
        >
          <div
            className="w-full max-w-md bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#8B0000] px-6 py-4 flex items-center justify-between border-b border-[#C9A86A]">
              <div className="flex items-center gap-2 text-[#FFF8E7]">
                <Info className="w-5 h-5 text-[#C9A86A]" aria-hidden="true" />
                <h2
                  id="future-section-title"
                  className="font-[family-name:var(--font-heading)] text-lg font-bold"
                >
                  {futureModuleNotice}
                </h2>
              </div>
              <button
                ref={modalCloseRef}
                type="button"
                onClick={() => setFutureModuleNotice(null)}
                aria-label="Close notice"
                className="text-[#C9A86A] hover:text-[#FFF8E7] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm text-[#1A1A1A] leading-relaxed mb-2">
                Coming in a future module.
              </p>
              <p className="text-xs text-[#6B5B45] leading-relaxed mb-6">
                The <span className="font-semibold text-[#1A1A1A]">{futureModuleNotice}</span>{' '}
                section is not part of the currently implemented modules and will
                be introduced in an upcoming module.
              </p>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setFutureModuleNotice(null)}
                  className="bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm px-5 py-2 rounded-sm border border-[#C9A86A]/60 cursor-pointer"
                >
                  Got It
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved Changes Leave Confirmation Dialog */}
      <ConfirmDialog
        open={leaveConfirmOpen}
        title="Unsaved Changes Remaining"
        message={
          saveError || 'Your latest changes could not be saved to Local Storage.'
        }
        details="If you return to the Dashboard now, any unsaved edits in memory will be lost."
        confirmLabel="Leave Without Saving"
        cancelLabel="Stay on Page"
        onCancel={() => setLeaveConfirmOpen(false)}
        onConfirm={() => {
          setLeaveConfirmOpen(false);
          navigate('/dashboard');
        }}
      />
    </>
  );
}
