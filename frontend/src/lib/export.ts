import { missingMustHaves } from "./skills.ts";
import { STATUS_LABELS, type RankedCandidate } from "./types.ts";

function csvCell(value: string | number | null): string {
  let text = String(value ?? "");
  // Stops a spreadsheet from running resume text as a formula.
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function toCsv(candidates: RankedCandidate[]): string {
  const header = [
    "Rank", "Name", "Match %", "Status", "Years of experience", "Email", "Phone",
    "Skills found", "Skills missing", "Must-haves missing", "Notes", "File",
  ];
  const rows = candidates.map((candidate, index) => [
    index + 1,
    candidate.name,
    candidate.score,
    STATUS_LABELS[candidate.status],
    candidate.years,
    candidate.email,
    candidate.phone,
    candidate.matches.filter((m) => m.evidence !== null).map((m) => m.name).join("; "),
    candidate.matches.filter((m) => m.evidence === null).map((m) => m.name).join("; "),
    missingMustHaves(candidate.matches).length,
    candidate.notes,
    candidate.filename,
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

export function downloadCsv(candidates: RankedCandidate[], roleTitle: string) {
  // The byte order mark makes Excel read accented names correctly.
  const blob = new Blob(["\ufeff", toCsv(candidates)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${roleTitle.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() || "role"}-candidates.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
