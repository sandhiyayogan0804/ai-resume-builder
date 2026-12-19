import ATSCategoryCard from './ATSCategoryCard';

/**
 * Displays category-by-category score breakdown cards and confirms exact formula alignment.
 */
export default function ATSScoreBreakdown({
  categoryScores = [],
  earnedPoints = 0,
  applicableMaximumPoints = 0,
}) {
  if (!Array.isArray(categoryScores) || categoryScores.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="ats-breakdown-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="ats-breakdown-heading"
          className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A]"
        >
          Category-Wise Score Breakdown
        </h2>
        <span className="text-xs font-medium text-[#6B5B45]">
          Total: {earnedPoints} / {applicableMaximumPoints} applicable points
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categoryScores.map((cat) => (
          <ATSCategoryCard key={cat.key} category={cat} />
        ))}
      </div>
    </section>
  );
}
