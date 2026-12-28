import { Check, Minus } from "lucide-react";
import type { RankedCandidate, Requirement } from "@/lib/types";
import { ScoreRing } from "./Score";

interface CompareTableProps {
  candidates: RankedCandidate[];
  requirements: Requirement[];
  onSelect: (id: string) => void;
}

export default function CompareTable({ candidates, requirements, onSelect }: CompareTableProps) {
  if (candidates.length === 0) {
    return <p className="p-6 text-sm text-muted">No candidate matches this filter.</p>;
  }

  return (
    <div className="h-full overflow-auto">
      <table className="border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            <th scope="col" className="sticky top-0 left-0 z-20 min-w-36 border-r border-b border-line bg-sunken p-4 text-left align-bottom font-semibold sm:min-w-52">
              Skill
            </th>
            {candidates.map((candidate) => (
              <th key={candidate.id} scope="col" className="sticky top-0 z-10 w-36 min-w-32 border-b border-line bg-sunken p-3 align-bottom font-medium">
                <ScoreRing score={candidate.score} className="mx-auto flex! size-14 text-sm" />
                <button type="button" onClick={() => onSelect(candidate.id)} className="mt-2 text-accent hover:underline">
                  {candidate.name}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {requirements.map((requirement, row) => (
            <tr key={requirement.name}>
              <th scope="row" className="sticky left-0 z-10 border-r border-b border-line bg-surface px-4 py-3 text-left font-medium">
                {requirement.name}
                {requirement.level === "nice" && <span className="block text-xs font-normal text-muted">Nice to have</span>}
              </th>
              {candidates.map((candidate) => {
                const evidence = candidate.matches[row].evidence;
                return (
                  <td
                    key={candidate.id}
                    title={evidence ?? undefined}
                    className={`border-b border-surface px-3 py-3 text-center ${evidence !== null ? "bg-good-soft text-good" : "bg-surface text-muted"}`}
                  >
                    {evidence !== null ? (
                      <Check aria-label="Found" className="mx-auto size-4" strokeWidth={3} />
                    ) : (
                      <Minus aria-label="Not found" className="mx-auto size-4" />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
