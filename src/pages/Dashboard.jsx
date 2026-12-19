import { useState, useEffect, useRef } from 'react';
import {
  Link,
  useNavigate,
  useLocation,
  useSearchParams,
} from 'react-router-dom';
import {
  FileText,
  Plus,
  Edit3,
  LogOut,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  LayoutTemplate,
  Pencil,
  Copy,
  Trash2,
  X,
  Eye,
  Gauge,
  Download,
  Palette,
  Search,
} from 'lucide-react';
import {
  computeDashboardSummary,
  filterAndSortResumes,
} from '../utils/dashboardResumes';
import { isATSAnalysisOutdated } from '../services/atsAnalysisService';
import { useAuth } from '../context/AuthContext';
import { useWebsitePreferences } from '../hooks/useWebsitePreferences';
import {
  createResumeDraft,
  getUserResumes,
  renameResumeDraft,
  duplicateResumeDraft,
  deleteResumeDraft,
} from '../services/resumeService';
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
  isValidTemplateId,
} from '../data/resumeTemplates';
import ResumeTemplateRenderer from '../components/resume/ResumeTemplateRenderer';
import ConfirmDialog from '../components/common/ConfirmDialog';

/**
 * Dashboard workspace integrating Modules 3–10:
 * - Creating resume drafts (with optional intended template selection)
 * - Live monochrome template thumbnails, Rename, Duplicate (preserving template ID), Delete
 * - Launching Resume Builder, AI Resume Assistant, and Resume Templates Gallery
 */
export default function Dashboard() {
  const { user, logoutDemoUser } = useAuth();
  const websitePrefs = useWebsitePreferences(user?.id);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawIntendedTemplate =
    location.state?.intendedTemplateId || searchParams.get('template') || '';
  const [intendedTemplateId, setIntendedTemplateId] = useState(() =>
    isValidTemplateId(rawIntendedTemplate) ? rawIntendedTemplate : ''
  );

  const [resumes, setResumes] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [actionFeedback, setActionFeedback] = useState(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [createError, setCreateError] = useState('');
  const [selectedAssistantResumeId, setSelectedAssistantResumeId] = useState('');

  // Rename state
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [renameError, setRenameError] = useState('');

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Search, Filter, Sort state (Module 3)
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('recently_updated');

  const draftInputRef = useRef(null);

  const refreshResumes = () => {
    if (!user?.id) return;
    const result = getUserResumes(user.id);
    if (result.ok) {
      setResumes(result.resumes);
      setSelectedAssistantResumeId((prev) =>
        prev && result.resumes.some((r) => r.id === prev)
          ? prev
          : result.resumes[0]?.id || ''
      );
      setLoadError('');
    } else {
      setLoadError(result.error || 'Unable to load resumes.');
    }
  };

  useEffect(() => {
    refreshResumes();
  }, [user?.id]);

  const handleCreateDraft = (event) => {
    event.preventDefault();
    setCreateError('');
    setActionFeedback(null);

    const result = createResumeDraft({
      userId: user.id,
      title: draftTitle,
      selectedTemplateId: intendedTemplateId || null,
    });

    if (!result.ok) {
      setCreateError(result.error);
      return;
    }

    navigate(`/dashboard/resumes/${result.resume.id}/edit`);
  };

  const handleStartRename = (resume) => {
    setRenamingId(resume.id);
    setRenameValue(resume.title);
    setRenameError('');
    setActionFeedback(null);
  };

  const handleSaveRename = (event) => {
    event.preventDefault();
    if (!renamingId) return;

    const result = renameResumeDraft({
      resumeId: renamingId,
      userId: user.id,
      title: renameValue,
    });

    if (!result.ok) {
      setRenameError(result.error || 'Unable to rename resume.');
      return;
    }

    setRenamingId(null);
    setRenameValue('');
    setRenameError('');
    refreshResumes();
    setActionFeedback({
      type: 'success',
      text: `Renamed resume to "${result.resume.title}".`,
    });
  };

  const handleDuplicate = (resume) => {
    setActionFeedback(null);
    const result = duplicateResumeDraft({
      resumeId: resume.id,
      userId: user.id,
    });

    if (!result.ok) {
      setActionFeedback({
        type: 'error',
        text: result.error || 'Unable to duplicate resume.',
      });
      return;
    }

    refreshResumes();
    setActionFeedback({
      type: 'success',
      text: `Created copy "${result.resume.title}".`,
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const targetTitle = deleteTarget.title;
    const result = deleteResumeDraft({
      resumeId: deleteTarget.id,
      userId: user.id,
    });
    setDeleteTarget(null);

    if (!result.ok) {
      setActionFeedback({
        type: 'error',
        text: result.error || 'Unable to delete resume.',
      });
      return;
    }

    refreshResumes();
    setActionFeedback({
      type: 'success',
      text: `Deleted resume "${targetTitle}".`,
    });
  };

  const handleLogout = () => {
    logoutDemoUser();
    navigate('/login', { replace: true });
  };

  return (
    <div className={`min-h-screen flex flex-col bg-[#FFF8E7] text-[#1A1A1A] ${websitePrefs.rootClasses}`}>
      {/* Top Header */}
      <header className="bg-[#8B0000] border-b-2 border-[#C9A86A] shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 text-[#FFF8E7]">
            <span className="flex items-center justify-center w-8 h-8 rounded-sm border border-[#C9A86A] bg-[#680000] text-[#C9A86A]">
              <FileText className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-[family-name:var(--font-heading)] text-lg font-bold">
              AI Resume Builder
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to="/templates"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#C9A86A]/70 text-xs sm:text-sm font-medium text-[#C9A86A] hover:text-[#FFF8E7] hover:bg-[#680000] transition-colors"
            >
              <LayoutTemplate className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Resume Templates</span>
            </Link>

            <div className="hidden md:block text-right">
              <p className="text-sm font-medium text-[#FFF8E7] leading-tight">
                {user?.name}
              </p>
              <p className="text-xs text-[#C9A86A] leading-tight">
                {user?.email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#C9A86A] text-xs sm:text-sm font-medium text-[#FFF8E7] hover:bg-[#680000] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Welcome + Create Draft Banner */}
        <section className="bg-[#E8D5A8] border-2 border-[#C9A86A] rounded-sm p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45] mb-1">
                Resume Workspace
              </p>
              <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
                Welcome Back, {user?.name}
              </h1>
            </div>
            <Link
              to="/templates"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-sm border border-[#8B0000] bg-[#FFF8E7] hover:bg-[#FFF8E7]/80 text-[#8B0000] font-semibold text-xs sm:text-sm transition-colors self-start"
            >
              <LayoutTemplate className="w-4 h-4" aria-hidden="true" />
              <span>Browse Templates</span>
            </Link>
          </div>
          <p className="text-sm text-[#1A1A1A]/85 mb-6 max-w-2xl">
            Create a new resume draft or reopen an existing draft below to edit
            details, refine content with rule-based suggestions, and select a
            clean black-and-white resume template.
          </p>

          {intendedTemplateId && (
            <div className="mb-4 p-3 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] flex items-center justify-between gap-3 text-xs text-[#1A1A1A]">
              <span>
                Selected starter template:{' '}
                <strong>{getTemplateById(intendedTemplateId).name}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setIntendedTemplateId('');
                  if (searchParams.has('template')) {
                    searchParams.delete('template');
                    setSearchParams(searchParams, { replace: true });
                  }
                }}
                aria-label="Clear selected template"
                className="text-[#6B5B45] hover:text-[#8B0000] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <form
            onSubmit={handleCreateDraft}
            className="flex flex-col sm:flex-row items-stretch sm:items-start gap-3 max-w-xl"
            noValidate
          >
            <div className="flex-1">
              <label htmlFor="new-resume-title" className="sr-only">
                New Resume Title
              </label>
              <input
                ref={draftInputRef}
                id="new-resume-title"
                type="text"
                value={draftTitle}
                onChange={(e) => {
                  setDraftTitle(e.target.value);
                  if (createError) setCreateError('');
                }}
                placeholder="Enter resume title (e.g., Software Engineer Resume)"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
              />
              {createError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[#8B0000]">
                  {createError}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm px-6 py-2.5 rounded-sm border border-[#C9A86A]/70 transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
              <span>Create New Resume</span>
            </button>
          </form>
        </section>

        {/* Dashboard Summary Cards (Real Data Only) */}
        {(() => {
          const summary = computeDashboardSummary(resumes);
          const cards = [
            {
              title: 'Total Resumes',
              value: String(summary.totalCount),
              desc:
                summary.totalCount === 0
                  ? 'No resumes created yet'
                  : 'Saved drafts & finalized resumes',
              icon: FileText,
            },
            {
              title: 'Completed Resumes',
              value: String(summary.completedCount),
              desc: 'Validated and finalized resumes',
              icon: CheckCircle2,
            },
            {
              title: 'Draft Resumes',
              value: String(summary.draftCount),
              desc: 'In-progress resume drafts',
              icon: Clock,
            },
            {
              title: 'Latest ATS Score',
              value: summary.latestAtsLabel,
              desc: summary.latestAtsResumeTitle
                ? `From "${summary.latestAtsResumeTitle}"`
                : 'Run ATS Analysis to estimate readiness',
              icon: Gauge,
            },
          ];

          return (
            <section aria-label="Dashboard Summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {cards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm p-4 shadow-sm flex items-start gap-3"
                  >
                    <span className="flex items-center justify-center w-10 h-10 rounded-sm bg-[#E8D5A8] border border-[#C9A86A] text-[#8B0000] shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5B45]">
                        {card.title}
                      </p>
                      <p className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[#1A1A1A] mt-0.5 truncate">
                        {card.value}
                      </p>
                      <p className="text-[11px] text-[#6B5B45] mt-0.5 truncate">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </section>
          );
        })()}

        {/* AI Assistant Quick Launcher (Module 9) */}
        <section
          aria-labelledby="ai-assistant-launcher-heading"
          className="bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-sm bg-[#E8D5A8] border border-[#C9A86A] flex items-center justify-center text-[#8B0000] shrink-0">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="ai-assistant-launcher-heading"
                  className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A]"
                >
                  AI Resume Assistant
                </h2>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-[#E8D5A8] text-[#1A1A1A] border border-[#C9A86A]">
                  Frontend Demo – Rule-Based Suggestions
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#6B5B45] mt-1">
                {resumes.length > 0
                  ? 'Select a resume draft below to review summary, objective, bullet formatting, and keyword suggestions.'
                  : 'Create your first resume draft to unlock rule-based writing and formatting suggestions.'}
              </p>
            </div>
          </div>

          {resumes.length > 0 ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <label htmlFor="assistant-resume-select" className="sr-only">
                Select resume for AI Suggestions
              </label>
              <select
                id="assistant-resume-select"
                value={selectedAssistantResumeId || resumes[0]?.id || ''}
                onChange={(e) => setSelectedAssistantResumeId(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  const targetId = selectedAssistantResumeId || resumes[0]?.id;
                  if (targetId) {
                    navigate(
                      `/dashboard/resumes/${targetId}/edit?section=aiSuggestions`
                    );
                  }
                }}
                className="inline-flex items-center justify-center gap-2 bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm px-5 py-2 rounded-sm border border-[#C9A86A]/70 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
                <span>Open AI Assistant</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetId = selectedAssistantResumeId || resumes[0]?.id;
                  if (targetId) {
                    navigate(`/dashboard/resumes/${targetId}/download`);
                  }
                }}
                className="inline-flex items-center justify-center gap-2 bg-[#FFF8E7] hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold text-sm px-4 py-2 rounded-sm border border-[#C9A86A] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetId = selectedAssistantResumeId || resumes[0]?.id;
                  if (targetId) {
                    navigate(`/dashboard/resumes/${targetId}/ats`);
                  }
                }}
                className="inline-flex items-center justify-center gap-2 bg-[#FFF8E7] hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold text-sm px-4 py-2 rounded-sm border border-[#C9A86A] transition-colors cursor-pointer"
              >
                <Gauge className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
                <span>Check ATS Score</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetId = selectedAssistantResumeId || resumes[0]?.id;
                  if (targetId) {
                    navigate(`/dashboard/resumes/${targetId}/preview`);
                  }
                }}
                className="inline-flex items-center justify-center gap-2 bg-[#FFF8E7] hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold text-sm px-4 py-2 rounded-sm border border-[#C9A86A] transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
                <span>Preview Resume</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => draftInputRef.current?.focus()}
              className="inline-flex items-center justify-center gap-2 bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm px-5 py-2.5 rounded-sm border border-[#C9A86A]/70 transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
              <span>Create Resume</span>
            </button>
          )}
        </section>

        {/* Action Feedback Banner */}
        {actionFeedback && (
          <div
            role={actionFeedback.type === 'error' ? 'alert' : 'status'}
            className={`p-4 rounded-sm border flex items-center justify-between gap-3 text-sm ${
              actionFeedback.type === 'error'
                ? 'bg-[#8B0000]/10 border-[#8B0000] text-[#8B0000]'
                : 'bg-[#E8D5A8]/65 border-[#C9A86A] text-[#1A1A1A]'
            }`}
          >
            <div className="flex items-center gap-2">
              {actionFeedback.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#8B0000]" aria-hidden="true" />
              )}
              <span>{actionFeedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionFeedback(null)}
              aria-label="Dismiss notification"
              className="opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Saved Resume Drafts */}
        <section aria-labelledby="saved-resumes-heading">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
            <h2
              id="saved-resumes-heading"
              className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[#1A1A1A]"
            >
              My Resumes ({resumes.length})
            </h2>

            {resumes.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 sm:flex-initial min-w-[200px]">
                  <Search
                    className="w-4 h-4 text-[#6B5B45] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <label htmlFor="dashboard-search" className="sr-only">
                    Search resumes by title
                  </label>
                  <input
                    id="dashboard-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by title..."
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
                  />
                </div>

                <div className="flex items-center rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/45 p-0.5">
                  {['All', 'Draft', 'Completed'].map((tab) => {
                    const active = statusFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setStatusFilter(tab)}
                        aria-pressed={active}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#8B0000] text-[#FFF8E7]'
                            : 'text-[#1A1A1A] hover:bg-[#E8D5A8]'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label htmlFor="dashboard-sort" className="sr-only">
                    Sort resumes
                  </label>
                  <select
                    id="dashboard-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
                  >
                    <option value="recently_updated">Recently Updated</option>
                    <option value="oldest">Oldest First</option>
                    <option value="name">Name (A–Z)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {loadError && (
            <div
              role="alert"
              className="mb-4 p-4 rounded-sm bg-[#8B0000]/10 border border-[#8B0000] text-sm text-[#8B0000] flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{loadError}</span>
            </div>
          )}

          {resumes.length === 0 ? (
            <div className="bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm p-10 text-center space-y-4">
              <FileText
                className="w-10 h-10 mx-auto text-[#8B0000]"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A] mb-1.5">
                  No Resumes Yet
                </h3>
                <p className="text-sm text-[#6B5B45] max-w-md mx-auto">
                  Enter a title above or explore templates first to start
                  building your resume.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => draftInputRef.current?.focus()}
                  className="inline-flex items-center gap-2 bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm px-5 py-2.5 rounded-sm border border-[#C9A86A]/70 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
                  <span>Create Your First Resume</span>
                </button>
                <Link
                  to="/templates"
                  className="inline-flex items-center gap-2 bg-[#E8D5A8]/65 hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold text-sm px-5 py-2.5 rounded-sm border border-[#C9A86A] transition-colors"
                >
                  <LayoutTemplate className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
                  <span>Explore Templates</span>
                </Link>
              </div>
            </div>
          ) : (() => {
            const visibleResumes = filterAndSortResumes(resumes, {
              searchQuery,
              statusFilter,
              sortBy,
            });

            if (visibleResumes.length === 0) {
              return (
                <div className="bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm p-8 text-center space-y-3">
                  <p className="text-sm font-semibold text-[#1A1A1A]">
                    No matching resumes found.
                  </p>
                  <p className="text-xs text-[#6B5B45]">
                    Adjust your search text or status filter to view saved resumes.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('All');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-sm bg-[#8B0000] text-[#FFF8E7] hover:bg-[#680000] cursor-pointer"
                  >
                    Clear Search &amp; Filters
                  </button>
                </div>
              );
            }

            return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleResumes.map((resume) => {
                const personalDone = Boolean(
                  resume.completedSections?.personalInformation
                );
                const educationDone = Boolean(
                  resume.completedSections?.education
                );
                const educationSkipped = Boolean(
                  resume.skippedSections?.education
                );
                const educationCount = Array.isArray(resume.education)
                  ? resume.education.length
                  : 0;
                const workExpDone = Boolean(
                  resume.completedSections?.workExperience
                );
                const workExpSkipped = Boolean(
                  resume.skippedSections?.workExperience
                );
                const workExpCount = Array.isArray(resume.workExperience)
                  ? resume.workExperience.length
                  : 0;
                const skillsDone = Boolean(resume.completedSections?.skills);
                const skillsSkipped = Boolean(resume.skippedSections?.skills);
                const skillsCount =
                  (resume.skills?.technicalSkills?.length || 0) +
                  (resume.skills?.softSkills?.length || 0) +
                  (resume.skills?.toolsAndTechnologies?.length || 0) +
                  (resume.skills?.languages?.length || 0);
                const projectsDone = Boolean(
                  resume.completedSections?.projects
                );
                const projectsSkipped = Boolean(
                  resume.skippedSections?.projects
                );
                const projectsCount = Array.isArray(resume.projects)
                  ? resume.projects.length
                  : 0;
                const certsDone = Boolean(
                  resume.completedSections?.certifications
                );
                const certsSkipped = Boolean(
                  resume.skippedSections?.certifications
                );
                const certsCount = Array.isArray(resume.certifications)
                  ? resume.certifications.length
                  : 0;
                const aiDone = Boolean(resume.completedSections?.aiSuggestions);
                const aiSkipped = Boolean(resume.skippedSections?.aiSuggestions);
                const templateDone = Boolean(resume.completedSections?.template);
                const previewDone = Boolean(resume.completedSections?.preview);

                const savedAts = resume.atsAnalysis || null;
                const hasSavedAtsScore = typeof savedAts?.overallScore === 'number';
                const atsOutdated = hasSavedAtsScore
                  ? isATSAnalysisOutdated(savedAts, {
                      resumeData: resume,
                      selectedTemplateId: resume.selectedTemplateId,
                    })
                  : false;

                const effectiveTplId =
                  resume.selectedTemplateId &&
                  isValidTemplateId(resume.selectedTemplateId)
                    ? resume.selectedTemplateId
                    : DEFAULT_TEMPLATE_ID;
                const templateMeta = getTemplateById(effectiveTplId);

                const hasRenderableContent = Boolean(
                  resume.personalInformation?.fullName?.trim() ||
                    resume.personalInformation?.email?.trim() ||
                    resume.professionalSummary?.trim() ||
                    resume.careerObjective?.trim() ||
                    educationCount > 0 ||
                    workExpCount > 0 ||
                    skillsCount > 0 ||
                    projectsCount > 0 ||
                    certsCount > 0
                );

                return (
                  <article
                    key={resume.id}
                    className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-5 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div>
                      {/* Pure Black & White Template Thumbnail */}
                      <div className="relative h-[132px] bg-white border border-neutral-300 mb-4 overflow-hidden text-black">
                        {hasRenderableContent ? (
                          <div className="origin-top-left scale-[0.34] w-[294%] pointer-events-none select-none">
                            <ResumeTemplateRenderer
                              resume={resume}
                              templateId={effectiveTplId}
                              compact={true}
                            />
                          </div>
                        ) : (
                          <div className="p-3.5 h-full flex flex-col justify-between">
                            <div>
                              <p className="font-bold text-xs truncate">
                                {resume.title}
                              </p>
                              <p className="text-[10px] mt-1">
                                Layout: {templateMeta.name}
                              </p>
                            </div>
                            <p className="text-[10px] border-t border-black pt-2">
                              Empty draft &mdash; open Resume Builder to enter
                              your details.
                            </p>
                          </div>
                        )}
                      </div>

                      {renamingId === resume.id ? (
                        <form
                          onSubmit={handleSaveRename}
                          className="mb-3 space-y-2"
                        >
                          <label
                            htmlFor={`rename-input-${resume.id}`}
                            className="sr-only"
                          >
                            Rename resume
                          </label>
                          <input
                            id={`rename-input-${resume.id}`}
                            type="text"
                            value={renameValue}
                            onChange={(e) => {
                              setRenameValue(e.target.value);
                              if (renameError) setRenameError('');
                            }}
                            autoFocus
                            className="w-full px-2.5 py-1.5 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
                          />
                          {renameError && (
                            <p className="text-xs text-[#8B0000]">
                              {renameError}
                            </p>
                          )}
                          <div className="flex items-center gap-2">
                            <button
                              type="submit"
                              className="px-3 py-1 rounded-sm bg-[#8B0000] text-[#FFF8E7] text-xs font-semibold cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRenamingId(null);
                                setRenameError('');
                              }}
                              className="px-3 py-1 rounded-sm border border-[#C9A86A] text-xs font-medium text-[#1A1A1A] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A] break-words">
                            {resume.title}
                          </h3>
                          <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#E8D5A8] text-[#1A1A1A] border border-[#C9A86A] shrink-0">
                            {resume.status || 'Draft'}
                          </span>
                        </div>
                      )}

                      <div className="space-y-1 text-xs text-[#6B5B45]">
                        <p className="flex items-center gap-1.5 text-[#1A1A1A]">
                          <LayoutTemplate
                            className="w-3.5 h-3.5 text-[#8B0000] shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            Template:{' '}
                            <strong>
                              {resume.selectedTemplateId
                                ? templateMeta.name
                                : `Default (${templateMeta.name})`}
                            </strong>
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            Updated:{' '}
                            {new Date(resume.updatedAt).toLocaleString()}
                          </span>
                        </p>
                        {personalDone && (
                          <p className="flex items-center gap-1.5 text-[#1A1A1A] font-medium">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#8B0000]"
                              aria-hidden="true"
                            />
                            <span>Personal Information Completed</span>
                          </p>
                        )}
                        {educationDone && (
                          <p className="flex items-center gap-1.5 text-[#1A1A1A] font-medium">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#8B0000]"
                              aria-hidden="true"
                            />
                            <span>
                              Education Completed ({educationCount})
                            </span>
                          </p>
                        )}
                        {!educationDone && educationSkipped && (
                          <p className="text-[#6B5B45]">
                            Education: Skipped
                          </p>
                        )}
                        {workExpDone && (
                          <p className="flex items-center gap-1.5 text-[#1A1A1A] font-medium">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#8B0000]"
                              aria-hidden="true"
                            />
                            <span>
                              Work Experience Completed ({workExpCount})
                            </span>
                          </p>
                        )}
                        {!workExpDone && workExpSkipped && (
                          <p className="text-[#6B5B45]">
                            Work Experience: Skipped (Fresher)
                          </p>
                        )}
                        {skillsDone && (
                          <p className="flex items-center gap-1.5 text-[#1A1A1A] font-medium">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#8B0000]"
                              aria-hidden="true"
                            />
                            <span>Skills Completed ({skillsCount})</span>
                          </p>
                        )}
                        {!skillsDone && skillsSkipped && (
                          <p className="text-[#6B5B45]">Skills: Skipped</p>
                        )}
                        {projectsDone && (
                          <p className="flex items-center gap-1.5 text-[#1A1A1A] font-medium">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#8B0000]"
                              aria-hidden="true"
                            />
                            <span>Projects Completed ({projectsCount})</span>
                          </p>
                        )}
                        {!projectsDone && projectsSkipped && (
                          <p className="text-[#6B5B45]">Projects: Skipped</p>
                        )}
                        {certsDone && (
                          <p className="flex items-center gap-1.5 text-[#1A1A1A] font-medium">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#8B0000]"
                              aria-hidden="true"
                            />
                            <span>
                              Certifications Completed ({certsCount})
                            </span>
                          </p>
                        )}
                        {!certsDone && certsSkipped && (
                          <p className="text-[#6B5B45]">
                            Certifications: Skipped
                          </p>
                        )}
                        {aiDone && (
                          <p className="flex items-center gap-1.5 text-[#1A1A1A] font-medium">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#8B0000]"
                              aria-hidden="true"
                            />
                            <span>AI Suggestions Completed</span>
                          </p>
                        )}
                        {!aiDone && aiSkipped && (
                          <p className="text-[#6B5B45]">
                            AI Suggestions: Skipped
                          </p>
                        )}
                        {templateDone && (
                          <p className="flex items-center gap-1.5 text-[#1A1A1A] font-medium">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#8B0000]"
                              aria-hidden="true"
                            />
                            <span>Template Selected</span>
                          </p>
                        )}
                        {previewDone && (
                          <p className="flex items-center gap-1.5 text-[#1A1A1A] font-medium">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#8B0000]"
                              aria-hidden="true"
                            />
                            <span>Preview Reviewed</span>
                          </p>
                        )}
                        <p className="flex items-center gap-1.5 text-[#1A1A1A]">
                          <Gauge
                            className="w-3.5 h-3.5 text-[#8B0000] shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            {hasSavedAtsScore
                              ? atsOutdated
                                ? 'ATS: Reanalysis Required'
                                : `Estimated ATS Score: ${savedAts.overallScore} / 100`
                              : 'ATS: Not Analyzed'}
                          </span>
                        </p>
                        {resume.lastPdfGeneratedAt && (
                          <p className="flex items-center gap-1.5 text-[#6B5B45]">
                            <Download
                              className="w-3.5 h-3.5 text-[#8B0000] shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              Last PDF:{' '}
                              {new Date(resume.lastPdfGeneratedAt).toLocaleString()}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#C9A86A]/50">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Link
                          to={`/dashboard/resumes/${resume.id}/edit`}
                          className="flex-1 inline-flex items-center justify-center gap-2 bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm py-2 px-3 rounded-sm border border-[#C9A86A]/60 transition-colors"
                        >
                          <Edit3 className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
                          <span>Edit Resume</span>
                        </Link>
                        <Link
                          to={`/dashboard/resumes/${resume.id}/download`}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#E8D5A8]/65 hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold text-xs py-2 px-3 rounded-sm border border-[#C9A86A] transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                          <span>PDF</span>
                        </Link>
                        <Link
                          to={`/dashboard/resumes/${resume.id}/customize`}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#E8D5A8]/65 hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold text-xs py-2 px-3 rounded-sm border border-[#C9A86A] transition-colors"
                        >
                          <Palette className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                          <span>Customize</span>
                        </Link>
                        <Link
                          to={`/dashboard/resumes/${resume.id}/preview`}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#E8D5A8]/65 hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold text-xs py-2 px-3 rounded-sm border border-[#C9A86A] transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                          <span>Preview</span>
                        </Link>
                        <Link
                          to={`/dashboard/resumes/${resume.id}/ats`}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#E8D5A8]/65 hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold text-xs py-2 px-3 rounded-sm border border-[#C9A86A] transition-colors"
                        >
                          <Gauge className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                          <span>ATS Score</span>
                        </Link>
                        <Link
                          to={`/dashboard/resumes/${resume.id}/edit?section=template`}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#E8D5A8]/65 hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold text-xs py-2 px-3 rounded-sm border border-[#C9A86A] transition-colors"
                        >
                          <LayoutTemplate className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                          <span>Template</span>
                        </Link>
                        <Link
                          to={`/dashboard/resumes/${resume.id}/edit?section=aiSuggestions`}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#E8D5A8]/65 hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold text-xs py-2 px-3 rounded-sm border border-[#C9A86A] transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                          <span>AI</span>
                        </Link>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => handleStartRename(resume)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#C9A86A] text-[#1A1A1A] hover:bg-[#E8D5A8]/60 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3 h-3 text-[#6B5B45]" aria-hidden="true" />
                          <span>Rename</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(resume)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#C9A86A] text-[#1A1A1A] hover:bg-[#E8D5A8]/60 transition-colors cursor-pointer"
                        >
                          <Copy className="w-3 h-3 text-[#6B5B45]" aria-hidden="true" />
                          <span>Duplicate</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(resume)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#8B0000]/40 text-[#8B0000] hover:bg-[#8B0000]/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            );
          })()}
        </section>
      </main>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Resume Draft"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"?`
            : ''
        }
        details="This permanently removes the resume draft and all saved sections from Local Storage."
        confirmLabel="Delete Resume"
        cancelLabel="Cancel"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
