import { missingMustHaves } from "@/lib/skills";
import { STATUS_LABELS, type CandidateStatus, type RankedCandidate } from "@/lib/types";
import Avatar from "./Avatar";
import { CoverageBar, ScoreRing } from "./Score";

const STATUS_STYLES: Record<CandidateStatus, string> = {
  new: "",
  shortlist: "bg-good-soft text-good",
  maybe: "bg-warn-soft text-warn",
  reject: "bg-bad-soft text-bad",
};

interface CandidateListProps {
  candidates: RankedCandidate[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function CandidateList({ candidates, selectedId, onSelect }: CandidateListProps) {
  if (candidates.length === 0) {
    return <p className="p-6 text-sm text-muted">No candidate matches this filter.</p>;
  }

  return (
    <ul className="divide-y divide-line">
      {candidates.map((candidate) => {
        const missing = missingMustHaves(candidate.matches).length;
        const isSelected = candidate.id === selectedId;
        return (
          <li key={candidate.id}>
            <button
              type="button"
              aria-current={isSelected}
              onClick={() => onSelect(candidate.id)}
              className={`grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 border-l-4 px-4 py-4 text-left -outline-offset-2! ${
                isSelected ? "border-accent bg-accent-soft" : "border-transparent hover:bg-sunken"
              } ${candidate.status === "reject" ? "opacity-70" : ""}`}
            >
              <Avatar name={candidate.name} className="size-11" />
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <span className="truncate font-semibold">{candidate.name}</span>
                  {candidate.status !== "new" && (
                    <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${STATUS_STYLES[candidate.status]}`}>
                      {STATUS_LABELS[candidate.status]}
                    </span>
                  )}
                </span>
                <span className="block truncate text-sm text-muted">
                  {candidate.years !== null && `${candidate.years} years, `}
                  {missing === 0 ? "has every must-have" : `missing ${missing} must-have${missing > 1 ? "s" : ""}`}
                </span>
              </span>
              <ScoreRing score={candidate.score} className="size-14 text-sm" />
              <span className="col-span-3">
                <CoverageBar matches={candidate.matches} />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
