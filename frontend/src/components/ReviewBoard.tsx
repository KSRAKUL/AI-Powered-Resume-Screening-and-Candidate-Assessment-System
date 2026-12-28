"use client";

import { useState } from "react";
import { Download, Pencil, Search } from "lucide-react";
import { downloadCsv } from "@/lib/export";
import {
  STATUS_LABELS,
  type Candidate,
  type CandidateStatus,
  type RankedCandidate,
  type Requirement,
  type Role,
  type Skill,
} from "@/lib/types";
import Button from "./Button";
import CandidateDetail from "./CandidateDetail";
import CandidateList from "./CandidateList";
import CompareTable from "./CompareTable";
import FileButton from "./FileButton";

type StatusFilter = CandidateStatus | "all";
const FILTERS: StatusFilter[] = ["all", "new", "shortlist", "maybe", "reject"];
const FILTER_STYLES: Record<StatusFilter, string> = {
  all: "bg-accent-soft text-accent-strong",
  new: "bg-aqua-soft text-[#075f70]",
  shortlist: "bg-good-soft text-good",
  maybe: "bg-warn-soft text-warn",
  reject: "bg-bad-soft text-bad",
};

interface ReviewBoardProps {
  role: Role;
  requirements: Requirement[];
  dictionary: Skill[];
  candidates: RankedCandidate[];
  pdfUrls: Record<string, string>;
  /** For example "Reading 2 of 5", or null when idle. */
  progress: string | null;
  onFiles: (files: File[]) => void;
  onEditRole: () => void;
  onUpdate: (id: string, changes: Partial<Candidate>) => void;
  onRemove: (id: string) => void;
}

export default function ReviewBoard({
  role,
  requirements,
  dictionary,
  candidates,
  pdfUrls,
  progress,
  onFiles,
  onEditRole,
  onUpdate,
  onRemove,
}: ReviewBoardProps) {
  const [view, setView] = useState<"list" | "compare">("list");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const query = search.trim().toLowerCase();
  const visible = candidates.filter(
    (candidate) =>
      (filter === "all" || candidate.status === filter) &&
      (!query || `${candidate.name}\n${candidate.text}`.toLowerCase().includes(query)),
  );
  // Wide screens always show someone; small screens show the list until one is picked.
  const picked = candidates.find((candidate) => candidate.id === selectedId);
  const shown = picked ?? visible[0];

  const openCandidate = (id: string) => {
    setSelectedId(id);
    setView("list");
  };

  return (
    <main className="mx-auto flex w-full max-w-[90rem] min-h-0 flex-1 flex-col gap-4 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
          <h1 className="font-display text-2xl font-semibold tracking-tight wrap-anywhere text-white sm:text-3xl">{role.title || "Untitled role"}</h1>
          <button type="button" onClick={onEditRole} className="flex items-center gap-1.5 text-sm text-white hover:underline">
            {requirements.filter((r) => r.level === "must").length} must-haves,{" "}
            {requirements.filter((r) => r.level === "nice").length} nice-to-haves
            <Pencil aria-hidden className="size-3.5" />
            <span className="sr-only">Edit role</span>
          </button>
        </div>
        <div className="flex gap-2">
          <Button variant="onBand" disabled={visible.length === 0} onClick={() => downloadCsv(visible, role.title)}>
            <Download aria-hidden className="size-4" /> Export CSV
          </Button>
          {candidates.length > 0 && (
            <FileButton variant="bandPrimary" label={progress ?? "Add resumes"} disabled={progress !== null} onFiles={onFiles} />
          )}
        </div>
      </div>

      {candidates.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-accent/40 bg-surface px-6 shadow-xl shadow-ink/15 py-20 text-center">
          <h2 className="font-display text-2xl font-semibold">Drop resumes anywhere on this page</h2>
          <p className="max-w-[50ch] text-muted">
            Add one or a whole folder of PDFs, up to 10 MB each. They are read on this computer and ranked as they arrive.
          </p>
          <FileButton label={progress ?? "Choose PDFs"} disabled={progress !== null} onFiles={onFiles} />
        </div>
      ) : (
        <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-surface shadow-xl shadow-ink/15">
          <div className="flex flex-wrap items-center gap-3 border-b border-line bg-sunken px-4 py-3">
            <div className="flex rounded-lg bg-page p-1 text-sm font-medium">
              {(["list", "compare"] as const).map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={view === name}
                  onClick={() => setView(name)}
                  className={`rounded-md px-3 py-1.5 ${view === name ? "bg-accent text-white" : "text-muted hover:text-ink"}`}
                >
                  {name === "list" ? "Ranking" : "Compare skills"}
                </button>
              ))}
            </div>
            <label className="flex min-w-44 flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3 sm:max-w-64">
              <Search aria-hidden className="size-4 shrink-0 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search names and resumes"
                placeholder="Search names and resumes"
                className="w-full bg-transparent py-2 text-sm placeholder:text-muted focus-visible:outline-none"
              />
            </label>
            <div role="group" aria-label="Filter by decision" className="flex flex-wrap gap-1.5">
              {FILTERS.map((status) => {
                const count = status === "all" ? candidates.length : candidates.filter((c) => c.status === status).length;
                return (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={filter === status}
                    onClick={() => setFilter(status)}
                    className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                      filter === status ? "bg-ink text-white" : FILTER_STYLES[status]
                    }`}
                  >
                    {status === "all" ? "All" : STATUS_LABELS[status]} <span className="tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {view === "compare" ? (
            <div className="min-h-0 flex-1">
              <CompareTable candidates={visible} requirements={requirements} onSelect={openCandidate} />
            </div>
          ) : (
            <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[23rem_minmax(0,1fr)]">
              <div className={`min-h-0 border-line lg:block lg:overflow-y-auto lg:border-r ${picked ? "hidden" : ""}`}>
                <CandidateList candidates={visible} selectedId={shown?.id ?? null} onSelect={setSelectedId} />
              </div>
              <div className={`min-h-0 lg:block ${picked ? "" : "hidden"}`}>
                {shown && (
                  <CandidateDetail
                    key={shown.id}
                    candidate={shown}
                    dictionary={dictionary}
                    jobDescription={role.description}
                    pdfUrl={pdfUrls[shown.id]}
                    onUpdate={onUpdate}
                    onRemove={onRemove}
                    onBack={() => setSelectedId(null)}
                  />
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
