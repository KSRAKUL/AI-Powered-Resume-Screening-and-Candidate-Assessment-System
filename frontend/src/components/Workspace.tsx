"use client";

import { useEffect, useMemo, useState, type DragEvent } from "react";
import { getSkills, readResume } from "@/lib/api";
import { rankCandidates, roleRequirements } from "@/lib/skills";
import type { Candidate, Role, Skill } from "@/lib/types";
import {
  EMPTY_WORKSPACE,
  fetchSampleResumes,
  loadWorkspace,
  SAMPLE_ROLE,
  saveWorkspace,
  type Workspace as WorkspaceData,
} from "@/lib/workspace";
import Button from "./Button";
import ReviewBoard from "./ReviewBoard";
import RoleSetup from "./RoleSetup";

interface Notice {
  lines: string[];
  isError: boolean;
  /** Set when the last action can be undone. */
  previous?: WorkspaceData;
}

const messageOf = (cause: unknown) => (cause instanceof Error ? cause.message : "Something went wrong. Try again.");

export default function Workspace() {
  const [workspace, setWorkspace] = useState(loadWorkspace);
  const [screen, setScreen] = useState<"role" | "review">(workspace.candidates.length > 0 ? "review" : "role");
  const [dictionary, setDictionary] = useState<Skill[] | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  // PDFs stay in memory only, so they can be opened until the page is reloaded.
  const [pdfUrls, setPdfUrls] = useState<Record<string, string>>({});
  const [isSaved, setIsSaved] = useState(true);

  const { role, candidates } = workspace;

  useEffect(() => {
    let active = true;
    getSkills()
      .then((skills) => {
        if (!active) return;
        setDictionary(skills);
        setBackendError(null);
      })
      .catch((cause) => active && setBackendError(messageOf(cause)));
    return () => {
      active = false;
    };
  }, [loadAttempt]);

  useEffect(() => {
    const timer = setTimeout(() => setIsSaved(saveWorkspace(workspace)), 300);
    return () => clearTimeout(timer);
  }, [workspace]);

  const requirements = useMemo(() => roleRequirements(role, dictionary ?? []), [role, dictionary]);
  const ranked = useMemo(
    () => rankCandidates(candidates, requirements, dictionary ?? []),
    [candidates, requirements, dictionary],
  );

  const setRole = (next: Role) => setWorkspace((current) => ({ ...current, role: next }));

  const addFiles = async (files: File[]) => {
    if (files.length === 0 || progress !== null) return;
    setNotice(null);
    const knownTexts = new Set(candidates.map((candidate) => candidate.text));
    const problems: string[] = [];

    for (const [index, file] of files.entries()) {
      setProgress(`Reading ${index + 1} of ${files.length}`);
      try {
        const resume = await readResume(file);
        if (knownTexts.has(resume.text)) {
          problems.push(`${file.name}: already added.`);
          continue;
        }
        knownTexts.add(resume.text);
        const candidate: Candidate = { ...resume, id: crypto.randomUUID(), status: "new", notes: "", aiReport: null };
        setPdfUrls((current) => ({ ...current, [candidate.id]: URL.createObjectURL(file) }));
        setWorkspace((current) => ({ ...current, candidates: [...current.candidates, candidate] }));
      } catch (cause) {
        problems.push(`${file.name}: ${messageOf(cause)}`);
      }
    }
    setProgress(null);
    if (problems.length > 0) setNotice({ lines: problems, isError: true });
  };

  const loadSample = async () => {
    setRole(SAMPLE_ROLE);
    setScreen("review");
    try {
      await addFiles(await fetchSampleResumes());
    } catch (cause) {
      setNotice({ lines: [messageOf(cause)], isError: true });
    }
  };

  const updateCandidate = (id: string, changes: Partial<Candidate>) =>
    setWorkspace((current) => ({
      ...current,
      candidates: current.candidates.map((candidate) => (candidate.id === id ? { ...candidate, ...changes } : candidate)),
    }));

  const removeCandidate = (id: string) => {
    const name = candidates.find((candidate) => candidate.id === id)?.name;
    setNotice({ lines: [`${name} was removed.`], isError: false, previous: workspace });
    setWorkspace({ ...workspace, candidates: candidates.filter((candidate) => candidate.id !== id) });
  };

  const startNewRole = () => {
    setNotice({ lines: ["Started a new role. The previous role and its candidates were cleared."], isError: false, previous: workspace });
    setWorkspace(EMPTY_WORKSPACE);
    setScreen("role");
  };

  const undo = (previous: WorkspaceData) => {
    setWorkspace(previous);
    setNotice(null);
    if (previous.candidates.length > 0) setScreen("review");
  };

  const acceptsDrops = screen === "review";
  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    if (acceptsDrops) addFiles([...event.dataTransfer.files]);
  };

  const hasWork = role.title !== "" || role.description !== "" || candidates.length > 0;

  return (
    <div
      className={`relative isolate flex min-h-dvh flex-col ${screen === "review" ? "lg:h-dvh" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        if (acceptsDrops && event.dataTransfer.types.includes("Files")) setIsDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
      }}
      onDrop={handleDrop}
    >
      <div aria-hidden className={`band absolute inset-x-0 top-0 -z-10 ${screen === "review" ? "h-72 sm:h-56" : "h-96 sm:h-72"}`} />
      <header className="text-white">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="font-display text-xl font-semibold tracking-tight">
            HireSense<span className="text-[#8ff5e6]"> AI</span>
          </p>
          {hasWork && (
            <Button variant="onBand" disabled={progress !== null} onClick={startNewRole}>
              New role
            </Button>
          )}
        </div>
      </header>

      {backendError && (
        <Banner isError>
          <p className="flex-1">{backendError}</p>
          <Button onClick={() => setLoadAttempt((attempt) => attempt + 1)}>Try again</Button>
        </Banner>
      )}
      {!isSaved && (
        <Banner isError>
          <p>This browser&apos;s storage is full or blocked, so recent changes will be lost on reload. Export a CSV to keep them.</p>
        </Banner>
      )}
      {notice && (
        <Banner isError={notice.isError}>
          <ul className="flex-1">
            {notice.lines.map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </ul>
          {notice.previous && <Button onClick={() => notice.previous && undo(notice.previous)}>Undo</Button>}
          <Button variant="quiet" onClick={() => setNotice(null)}>
            Dismiss
          </Button>
        </Banner>
      )}

      {screen === "role" ? (
        <RoleSetup
          role={role}
          requirements={requirements}
          dictionary={dictionary ?? []}
          candidateCount={candidates.length}
          onChange={setRole}
          onDone={() => setScreen("review")}
          onLoadSample={loadSample}
        />
      ) : (
        <ReviewBoard
          role={role}
          requirements={requirements}
          dictionary={dictionary ?? []}
          candidates={ranked}
          pdfUrls={pdfUrls}
          progress={progress}
          onFiles={addFiles}
          onEditRole={() => setScreen("role")}
          onUpdate={updateCandidate}
          onRemove={removeCandidate}
        />
      )}

      {isDragging && (
        <div className="pointer-events-none fixed inset-3 z-50 flex items-center justify-center rounded-2xl border-4 border-dashed border-accent bg-accent-soft/90">
          <p className="font-display text-3xl font-semibold text-accent">Drop to add resumes</p>
        </div>
      )}
    </div>
  );
}

function Banner({ isError, children }: { isError: boolean; children: React.ReactNode }) {
  return (
    <div role={isError ? "alert" : "status"} className={isError ? "bg-bad-soft text-bad" : "bg-accent-soft"}>
      <div className="mx-auto flex max-w-[90rem] items-center gap-3 px-4 py-2.5 text-sm sm:px-6">{children}</div>
    </div>
  );
}
