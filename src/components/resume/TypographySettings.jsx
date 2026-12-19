import FontFamilySelector from './FontFamilySelector';
import FontSizeControls from './FontSizeControls';
import HeadingStyleSettings from './HeadingStyleSettings';

/**
 * Combines resume font family, typographic hierarchy sizes, and heading styling.
 */
export default function TypographySettings({
  typography,
  resolvedHtml,
  onUpdateTypography,
}) {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">Font Families</h3>
        <FontFamilySelector
          bodyFontFamily={typography.bodyFontFamily}
          headingFontFamily={typography.headingFontFamily}
          onChangeBodyFont={(val) => onUpdateTypography({ bodyFontFamily: val })}
          onChangeHeadingFont={(val) =>
            onUpdateTypography({ headingFontFamily: val })
          }
        />
      </div>

      <hr className="border-[#C9A86A]/60" />

      <div>
        <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">Font Sizes</h3>
        <FontSizeControls
          typography={typography}
          resolvedHtml={resolvedHtml}
          onUpdateTypography={onUpdateTypography}
        />
      </div>

      <hr className="border-[#C9A86A]/60" />

      <div>
        <h3 className="text-sm font-semibold text-[#1A1A1A] mb-2">
          Section Heading Typography
        </h3>
        <HeadingStyleSettings
          headingCase={typography.headingCase}
          headingWeight={typography.headingWeight}
          onUpdateTypography={onUpdateTypography}
        />
      </div>
    </div>
  );
}
