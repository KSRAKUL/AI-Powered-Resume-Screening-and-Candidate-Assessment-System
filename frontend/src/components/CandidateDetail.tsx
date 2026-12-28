"use client";

import { useState } from "react";
import { ArrowLeft, Check, Copy, FileText, Trash2, X } from "lucide-react";
import { suggestQuestions } from "@/lib/questions";
import {
  STATUS_LABELS,
  type AiReport,
  type Candidate,
  type CandidateStatus,
  type RankedCandidate,
  type Skill,
} from "@/lib/types";
import AiReportPanel from "./AiReportPanel";
import Button from "./Button";
import ResumeText from "./ResumeText";
import Avatar from "./Avatar";
import { ScoreRing, scoreTier } from "./Score";

const TABS = ["Skills", "Interview questions", "Resume", "AI report"] as const;
type Tab = (typeof TABS)[number];

const DECISIONS: { status: CandidateStatus; active: string }[] = [
  { status: "shortlist", active: "border-good bg-good text-white" },
  { status: "maybe", active: "border-warn bg-warn text-white" },
  { status: "reject", active: "border-bad bg-bad text-white" },
];

interface CandidateDetailProps {
  candidate: RankedCandidate;
  dictionary: Skill[];
  jobDescription: string;
  pdfUrl: string | undefined;
  onUpdate: (id: string, changes: Partial<Candidate>) => void;
  onRemove: (id: string) => void;
  onBack: () => void;
}

export default function CandidateDetail({
  candidate,
  dictionary,
  jobDescription,
  pdfUrl,
  onUpdate,
  onRemove,
  onBack,
}: CandidateDetailProps) {
  const [tab, setTab] = useState<Tab>("Skills");

  return (
    <article className="flex flex-col lg:h-full lg:overflow-y-auto">
      <header className={`flex flex-col gap-4 px-5 pt-5 sm:px-7 sm:pt-6 bg-linear-to-br to-aqua-soft ${scoreTier(candidate.score).tint}`}>
        <Button variant="quiet" onClick={onBack} className="-ml-3 self-start lg:hidden">
          <ArrowLeft aria-hidden className="size-4" /> All candidates
        </Button>
        <div className="flex items-start gap-4">
          <Avatar name={candidate.name} className="hidden size-16 text-2xl sm:inline-flex" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-semibold tracking-tight wrap-anywhere">{candidate.name}</h2>
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              {candidate.email && (
                <a href={`mailto:${candidate.email}`} className="text-accent hover:underline">
                  {candidate.email}
                </a>
              )}
              {candidate.phone && <a href={`tel:${candidate.phone.replace(/[^\d+]/g, "")}`} className="hover:underline">{candidate.phone}</a>}
              <span>{candidate.years === null ? "Experience not stated" : `${candidate.years} years of experience`}</span>
            </p>
          </div>
          <div className="text-center">
            <ScoreRing score={candidate.score} className="size-20 text-xl" />
            <p className="mt-1 text-sm text-muted">match</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DECISIONS.map(({ status, active }) => {
            const isActive = candidate.status === status;
            return (
              <button
                key={status}
                type="button"
                aria-pressed={isActive}
                // Pressing the current decision again clears it.
                onClick={() => onUpdate(candidate.id, { status: isActive ? "new" : status })}
                className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? active : "border-line bg-surface hover:border-accent hover:text-accent"
                }`}
              >
                {STATUS_LABELS[status]}
              </button>
            );
          })}
          <span className="ml-auto flex">
            {pdfUrl && (
              <Button variant="quiet" onClick={() => window.open(pdfUrl, "_blank", "noopener")}>
                <FileText aria-hidden className="size-4" /> Open PDF
              </Button>
            )}
            <Button variant="quiet" aria-label={`Remove ${candidate.name}`} title="Remove candidate" onClick={() => onRemove(candidate.id)}>
              <Trash2 aria-hidden className="size-4" />
            </Button>
          </span>
        </div>

        <nav aria-label="Candidate sections" className="-mx-5 flex gap-5 overflow-x-auto [scrollbar-width:none] border-b border-line px-5 sm:-mx-7 sm:px-7">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              aria-current={tab === name}
              onClick={() => setTab(name)}
              className={`border-b-2 pb-2.5 text-sm font-medium whitespace-nowrap -outline-offset-2! ${
                tab === name ? "border-accent text-accent" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {name}
            </button>
          ))}
        </nav>
      </header>

      <div className="flex-1 px-5 py-5 sm:px-7">
        {tab === "Skills" && <SkillEvidence candidate={candidate} onUpdate={onUpdate} />}
        {tab === "Interview questions" && <Questions candidate={candidate} />}
        {tab === "Resume" && <ResumeText text={candidate.text} matches={candidate.matches} dictionary={dictionary} />}
        {tab === "AI report" && (
          <AiReportPanel
            candidate={candidate}
            jobDescription={jobDescription}
            onReport={(id: string, aiReport: AiReport) => onUpdate(id, { aiReport })}
          />
        )}
      </div>
    </article>
  );
}

function SkillEvidence({ candidate, onUpdate }: Pick<CandidateDetailProps, "candidate" | "onUpdate">) {
  return (
    <div className="space-y-6">
      <ul className="divide-y divide-line">
        {candidate.matches.map((match) => (
          <li key={match.name} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2 py-3 first:pt-0 sm:grid-cols-[1.5rem_11rem_minmax(0,1fr)]">
            {match.evidence !== null ? (
              <Check aria-label="Found" className="mt-0.5 size-4 text-good" strokeWidth={3} />
            ) : (
              <X aria-label="Not found" className="mt-0.5 size-4 text-bad" strokeWidth={3} />
            )}
            <span className="font-medium">
              {match.name}
              {match.level === "nice" && <span className="block text-xs font-normal text-muted">Nice to have</span>}
            </span>
            <span className="col-start-2 text-sm leading-relaxed text-muted sm:col-start-3">
              {match.evidence ?? "Not mentioned in the resume"}
            </span>
          </li>
        ))}
      </ul>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Your notes
        <textarea
          value={candidate.notes}
          onChange={(event) => onUpdate(candidate.id, { notes: event.target.value })}
          placeholder="Saved as you type and included in the export"
          className="min-h-24 resize-y rounded-lg border border-line bg-white px-3 py-2.5 font-normal placeholder:text-muted"
        />
      </label>
    </div>
  );
}

function Questions({ candidate }: { candidate: RankedCandidate }) {
  const [copyLabel, setCopyLabel] = useState("Copy all");
  const questions = suggestQuestions(candidate.matches);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(questions.map((question, i) => `${i + 1}. ${question.text}`).join("\n"));
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Copying was blocked");
    }
    setTimeout(() => setCopyLabel("Copy all"), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted">Based on the skills found and missing in this resume.</p>
        <Button onClick={handleCopy}>
          <Copy aria-hidden className="size-4" /> {copyLabel}
        </Button>
      </div>
      <ol className="divide-y divide-line">
        {questions.map((question) => (
          <li key={question.skill} className="py-3.5">
            <p className="max-w-[65ch] leading-relaxed">{question.text}</p>
            <p className={`mt-1 text-sm font-medium ${question.kind === "gap" ? "text-bad" : "text-good"}`}>
              {question.kind === "gap" ? "Checks a gap" : "Checks depth"}: {question.skill}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
