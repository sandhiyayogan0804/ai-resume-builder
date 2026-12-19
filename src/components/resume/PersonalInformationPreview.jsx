import '../../styles/resumeDocument.css';

/**
 * Pure black-on-white Personal Information preview component for the live
 * resume document. Never renders website theme colors, empty optional fields,
 * or fictional placeholder sections.
 */
export default function PersonalInformationPreview({ personalInformation }) {
  const data = personalInformation || {};

  const fullName = (data.fullName || '').trim();
  const professionalTitle = (data.professionalTitle || '').trim();
  const email = (data.email || '').trim();
  const phone = (data.phone || '').trim();
  const city = (data.city || '').trim();
  const state = (data.state || '').trim();
  const country = (data.country || '').trim();
  const linkedin = (data.linkedin || '').trim();
  const github = (data.github || '').trim();
  const portfolio = (data.portfolio || '').trim();

  const locationText = [city, state, country].filter(Boolean).join(', ');
  const contactItems = [email, phone, locationText].filter(Boolean);
  const profileLinks = [
    linkedin ? { label: 'LinkedIn', value: linkedin } : null,
    github ? { label: 'GitHub', value: github } : null,
    portfolio ? { label: 'Portfolio', value: portfolio } : null,
  ].filter(Boolean);

  const showPhoto = Boolean(data.includePhoto && data.profilePhoto);
  const hasAnyContent =
    Boolean(fullName) ||
    Boolean(professionalTitle) ||
    contactItems.length > 0 ||
    profileLinks.length > 0 ||
    showPhoto;

  return (
    <header className="pb-4 border-b border-black">
      {!hasAnyContent ? (
        <div className="py-6 text-center">
          <p className="text-sm font-bold">Your Name</p>
          <p className="text-xs mt-1">
            Start typing in the Personal Information form to see your resume
            header update in real time.
          </p>
        </div>
      ) : (
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {fullName && (
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight uppercase break-words leading-tight">
                {fullName}
              </h2>
            )}

            {professionalTitle && (
              <p className="text-xs sm:text-sm font-semibold mt-1 break-words">
                {professionalTitle}
              </p>
            )}

            {contactItems.length > 0 && (
              <p className="text-[11px] sm:text-xs mt-2 break-words leading-relaxed">
                {contactItems.join('  |  ')}
              </p>
            )}

            {profileLinks.length > 0 && (
              <div className="mt-1.5 space-y-0.5 text-[11px] leading-snug">
                {profileLinks.map((item) => (
                  <p key={item.label} className="break-all">
                    <span className="font-bold">{item.label}:</span> {item.value}
                  </p>
                ))}
              </div>
            )}
          </div>

          {showPhoto && (
            <div className="shrink-0">
              <img
                src={data.profilePhoto}
                alt={`${fullName || 'Applicant'} grayscale portrait`}
                className="w-16 h-20 sm:w-20 sm:h-24 resume-photo-grayscale"
              />
            </div>
          )}
        </div>
      )}
    </header>
  );
}
