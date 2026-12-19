import ResumeBuilder from './ResumeBuilder';

/**
 * Dedicated route entrypoint for /dashboard/resumes/:resumeId/customize (Module 14)
 * launching the unified three-section Resume Builder workspace directly on Theme Customization.
 */
export default function ThemeCustomizationPage() {
  return <ResumeBuilder initialSection="theme" />;
}
