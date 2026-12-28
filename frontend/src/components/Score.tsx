import type { SkillMatch } from "@/lib/types";

const TIERS = {
  none: { text: "text-muted", ring: "stroke-muted", tint: "from-sunken" },
  good: { text: "text-good", ring: "stroke-[#0fae8c]", tint: "from-good-soft" },
  fair: { text: "text-warn", ring: "stroke-[#f0a020]", tint: "from-warn-soft" },
  low: { text: "text-bad", ring: "stroke-[#e8557c]", tint: "from-bad-soft" },
};

export function scoreTier(score: number | null) {
  if (score === null) return TIERS.none;
  if (score >= 75) return TIERS.good;
  return score >= 45 ? TIERS.fair : TIERS.low;
}

/** A ring filled to the match percentage. Set the size and text size with className. */
export function ScoreRing({ score, className = "" }: { score: number | null; className?: string }) {
  const tier = scoreTier(score);
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-white ${className}`}>
      <svg aria-hidden viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90">
        <circle cx="18" cy="18" r="16" fill="none" strokeWidth="3.5" className="stroke-line/60" />
        {score !== null && score > 0 && (
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            strokeWidth="3.5"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${score} 100`}
            className={tier.ring}
          />
        )}
      </svg>
      <span className={`font-display font-semibold tabular-nums ${tier.text}`}>{score === null ? "–" : `${score}%`}</span>
    </span>
  );
}

/** One segment per skill: tall for must-haves, short for nice-to-haves, filled when found. */
export function CoverageBar({ matches }: { matches: SkillMatch[] }) {
  const found = matches.filter((match) => match.evidence !== null).length;
  return (
    <span role="img" aria-label={`${found} of ${matches.length} skills found`} className="flex items-end gap-0.5">
      {matches.map((match) => {
        const isMust = match.level === "must";
        const color = match.evidence === null ? "bg-line" : isMust ? "bg-accent" : "bg-aqua";
        return (
          <span
            key={match.name}
            title={`${match.name}: ${match.evidence !== null ? "found" : "not found"}`}
            className={`min-w-1 flex-1 rounded-xs ${isMust ? "h-2.5" : "h-1.5"} ${color}`}
          />
        );
      })}
    </span>
  );
}
