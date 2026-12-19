import { Save, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import ProfilePhotoUpload from './ProfilePhotoUpload';
import SectionProgress from './SectionProgress';

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 text-xs font-medium text-[#8B0000] flex items-center gap-1"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

/**
 * Centre-column Personal Information form with required & optional fields,
 * inline client-side validation messages, optional profile photo upload,
 * and Save Draft / Save and Continue / Back to Dashboard actions.
 */
export default function PersonalInformationForm({
  values,
  errors,
  onFieldChange,
  onSaveDraft,
  onSaveAndContinue,
  onBackToDashboard,
  isSaving,
}) {
  const inputBaseClass =
    'w-full px-3.5 py-2.5 text-sm bg-white border rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none transition-colors';

  const getInputClass = (fieldName) =>
    `${inputBaseClass} ${
      errors?.[fieldName]
        ? 'border-[#8B0000] focus:border-[#8B0000]'
        : 'border-[#C9A86A] focus:border-[#8B0000]'
    }`;

  return (
    <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-5 sm:p-7 shadow-sm">
      <div className="mb-5 pb-4 border-b border-[#C9A86A]">
        <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45] mb-1">
          Step 1 of Resume Builder
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-1.5">
          Personal Information
        </h1>
        <p className="text-sm text-[#6B5B45]">
          Enter your contact and professional details to get started.
        </p>
      </div>

      <SectionProgress values={values} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSaveAndContinue();
        }}
        className="space-y-6"
        noValidate
      >
        {/* Required Contact Details */}
        <fieldset className="space-y-4">
          <legend className="text-sm font-semibold uppercase tracking-wider text-[#1A1A1A] mb-2">
            Required Details
          </legend>

          <div>
            <label
              htmlFor="pi-fullName"
              className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
            >
              Full Name <span className="text-[#8B0000]" aria-hidden="true">*</span>
            </label>
            <input
              id="pi-fullName"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              value={values.fullName}
              onChange={(e) => onFieldChange('fullName', e.target.value)}
              placeholder="e.g., Ananya Sharma"
              aria-invalid={Boolean(errors?.fullName)}
              aria-describedby={errors?.fullName ? 'pi-fullName-error' : undefined}
              className={getInputClass('fullName')}
            />
            <FieldError id="pi-fullName-error" message={errors?.fullName} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="pi-email"
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Email Address <span className="text-[#8B0000]" aria-hidden="true">*</span>
              </label>
              <input
                id="pi-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={values.email}
                onChange={(e) => onFieldChange('email', e.target.value)}
                placeholder="e.g., ananya@example.com"
                aria-invalid={Boolean(errors?.email)}
                aria-describedby={errors?.email ? 'pi-email-error' : undefined}
                className={getInputClass('email')}
              />
              <FieldError id="pi-email-error" message={errors?.email} />
            </div>

            <div>
              <label
                htmlFor="pi-phone"
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Phone Number <span className="text-[#8B0000]" aria-hidden="true">*</span>
              </label>
              <input
                id="pi-phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                value={values.phone}
                onChange={(e) => onFieldChange('phone', e.target.value)}
                placeholder="e.g., +91 98765 43210 or +1 (555) 234-8910"
                aria-invalid={Boolean(errors?.phone)}
                aria-describedby={errors?.phone ? 'pi-phone-error' : undefined}
                className={getInputClass('phone')}
              />
              <FieldError id="pi-phone-error" message={errors?.phone} />
            </div>
          </div>
        </fieldset>

        {/* Optional Role & Location */}
        <fieldset className="space-y-4 pt-4 border-t border-[#C9A86A]/60">
          <legend className="text-sm font-semibold uppercase tracking-wider text-[#1A1A1A] mb-2">
            Role &amp; Location <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
          </legend>

          <div>
            <label
              htmlFor="pi-professionalTitle"
              className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
            >
              Professional Title or Desired Job Role
            </label>
            <input
              id="pi-professionalTitle"
              name="professionalTitle"
              type="text"
              value={values.professionalTitle}
              onChange={(e) => onFieldChange('professionalTitle', e.target.value)}
              placeholder="e.g., Frontend Developer / Business Analyst"
              className={getInputClass('professionalTitle')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="pi-city"
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                City
              </label>
              <input
                id="pi-city"
                name="city"
                type="text"
                autoComplete="address-level2"
                value={values.city}
                onChange={(e) => onFieldChange('city', e.target.value)}
                placeholder="e.g., Bengaluru"
                className={getInputClass('city')}
              />
            </div>

            <div>
              <label
                htmlFor="pi-state"
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                State
              </label>
              <input
                id="pi-state"
                name="state"
                type="text"
                autoComplete="address-level1"
                value={values.state}
                onChange={(e) => onFieldChange('state', e.target.value)}
                placeholder="e.g., Karnataka"
                className={getInputClass('state')}
              />
            </div>

            <div>
              <label
                htmlFor="pi-country"
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Country
              </label>
              <input
                id="pi-country"
                name="country"
                type="text"
                autoComplete="country-name"
                value={values.country}
                onChange={(e) => onFieldChange('country', e.target.value)}
                placeholder="e.g., India"
                className={getInputClass('country')}
              />
            </div>
          </div>
        </fieldset>

        {/* Optional Online Profiles */}
        <fieldset className="space-y-4 pt-4 border-t border-[#C9A86A]/60">
          <legend className="text-sm font-semibold uppercase tracking-wider text-[#1A1A1A] mb-2">
            Online Profiles <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
          </legend>

          <div>
            <label
              htmlFor="pi-linkedin"
              className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
            >
              LinkedIn Profile URL
            </label>
            <input
              id="pi-linkedin"
              name="linkedin"
              type="url"
              value={values.linkedin}
              onChange={(e) => onFieldChange('linkedin', e.target.value)}
              placeholder="https://www.linkedin.com/in/your-profile"
              aria-invalid={Boolean(errors?.linkedin)}
              aria-describedby={errors?.linkedin ? 'pi-linkedin-error' : undefined}
              className={getInputClass('linkedin')}
            />
            <FieldError id="pi-linkedin-error" message={errors?.linkedin} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="pi-github"
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                GitHub Profile URL
              </label>
              <input
                id="pi-github"
                name="github"
                type="url"
                value={values.github}
                onChange={(e) => onFieldChange('github', e.target.value)}
                placeholder="https://github.com/username"
                aria-invalid={Boolean(errors?.github)}
                aria-describedby={errors?.github ? 'pi-github-error' : undefined}
                className={getInputClass('github')}
              />
              <FieldError id="pi-github-error" message={errors?.github} />
            </div>

            <div>
              <label
                htmlFor="pi-portfolio"
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Portfolio or Personal Website URL
              </label>
              <input
                id="pi-portfolio"
                name="portfolio"
                type="url"
                value={values.portfolio}
                onChange={(e) => onFieldChange('portfolio', e.target.value)}
                placeholder="https://yourwebsite.com"
                aria-invalid={Boolean(errors?.portfolio)}
                aria-describedby={errors?.portfolio ? 'pi-portfolio-error' : undefined}
                className={getInputClass('portfolio')}
              />
              <FieldError id="pi-portfolio-error" message={errors?.portfolio} />
            </div>
          </div>
        </fieldset>

        {/* Optional Profile Photo */}
        <div className="pt-4 border-t border-[#C9A86A]/60">
          <ProfilePhotoUpload
            photoDataUrl={values.profilePhoto}
            includePhoto={values.includePhoto}
            onPhotoChange={(photo) => onFieldChange('profilePhoto', photo)}
            onIncludePhotoChange={(checked) =>
              onFieldChange('includePhoto', checked)
            }
          />
        </div>

        {/* Navigation & Save Action Buttons */}
        <div className="pt-6 border-t-2 border-[#C9A86A] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 hover:bg-[#E8D5A8] text-sm font-medium text-[#1A1A1A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </button>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              disabled={isSaving}
              onClick={onSaveDraft}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm border-2 border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-sm font-semibold text-[#1A1A1A] transition-colors cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
              <span>Save Draft</span>
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-sm border border-[#C9A86A]/70 bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>Save and Continue</span>
              <ArrowRight className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
