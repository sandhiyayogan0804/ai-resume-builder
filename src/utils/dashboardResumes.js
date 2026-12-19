/**
 * Dashboard Resume Aggregation, Filtering, Searching, and Sorting Utilities
 * Pure deterministic calculations directly from saved Local Storage resume records.
 */

export function computeDashboardSummary(resumes) {
  const list = Array.isArray(resumes) ? resumes : [];
  const totalCount = list.length;
  const completedCount = list.filter((r) => r?.status === 'Completed').length;
  const draftCount = totalCount - completedCount;

  // Find latest valid analyzed ATS score by updatedAt order
  const sortedByUpdated = [...list].sort(
    (a, b) => new Date(b?.updatedAt || 0) - new Date(a?.updatedAt || 0)
  );
  const latestWithAts = sortedByUpdated.find(
    (r) => typeof r?.atsScore === 'number' && Number.isFinite(r.atsScore)
  );

  const latestAtsScore = latestWithAts ? latestWithAts.atsScore : null;
  const latestAtsResumeTitle = latestWithAts ? latestWithAts.title || '' : '';

  return {
    totalCount,
    completedCount,
    draftCount,
    latestAtsScore,
    latestAtsResumeTitle,
    latestAtsLabel:
      latestAtsScore !== null ? `${Math.round(latestAtsScore)} / 100` : 'Not analyzed',
  };
}

export function filterAndSortResumes(
  resumes,
  { searchQuery = '', statusFilter = 'All', sortBy = 'recently_updated' } = {}
) {
  const list = Array.isArray(resumes) ? resumes : [];
  const query = typeof searchQuery === 'string' ? searchQuery.trim().toLowerCase() : '';

  const filtered = list.filter((resume) => {
    if (!resume) return false;
    const status = resume.status || 'Draft';
    if (statusFilter === 'Draft' && status !== 'Draft') return false;
    if (statusFilter === 'Completed' && status !== 'Completed') return false;

    if (query) {
      const title = (resume.title || '').toLowerCase();
      if (!title.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'name') {
      return (a.title || '').localeCompare(b.title || '', undefined, {
        sensitivity: 'base',
      });
    }
    const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
    if (sortBy === 'oldest') {
      return timeA - timeB;
    }
    return timeB - timeA; // 'recently_updated'
  });

  return sorted;
}
