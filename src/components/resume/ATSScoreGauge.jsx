/**
 * Accessible circular SVG score gauge styled strictly for the website UI
 * (Maroon #8B0000, Gold #C9A86A, Cream #FFF8E7 / #E8D5A8) with a clear text equivalent.
 */
export default function ATSScoreGauge({ score, readinessBand, size = 128 }) {
  const hasScore = typeof score === 'number' && !Number.isNaN(score);
  const clamped = hasScore ? Math.min(100, Math.max(0, Math.round(score))) : 0;

  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center shrink-0">
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={
            hasScore
              ? `Estimated resume readiness score: ${clamped} out of 100${readinessBand ? `, ${readinessBand.label}` : ''}`
              : 'Estimated resume readiness score: Not Analyzed'
          }
          className="-rotate-90"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E8D5A8"
            strokeWidth={strokeWidth}
          />
          {hasScore && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={clamped >= 60 ? '#8B0000' : '#C9A86A'}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
          )}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] leading-none">
            {hasScore ? clamped : '—'}
          </span>
          <span className="text-[10px] uppercase tracking-wider font-semibold text-[#6B5B45] mt-1">
            {hasScore ? 'out of 100' : 'Not Analyzed'}
          </span>
        </div>
      </div>

      {hasScore && readinessBand && (
        <span className="mt-2 inline-block text-xs font-semibold px-2.5 py-0.5 rounded-sm bg-[#8B0000] text-[#FFF8E7] border border-[#C9A86A]">
          {readinessBand.label}
        </span>
      )}
    </div>
  );
}
