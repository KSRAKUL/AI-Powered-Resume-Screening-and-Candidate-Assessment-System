"use client";

import { useEffect, useState } from "react";
import { getHealth, writeAiReport, type Health } from "@/lib/api";
import type { AiReport, RankedCandidate } from "@/lib/types";
import AssessmentReport from "./AssessmentReport";
import Button from "./Button";

interface AiReportPanelProps {
  candidate: RankedCandidate;
  jobDescription: string;
  onReport: (id: string, report: AiReport) => void;
}

export default function AiReportPanel({ candidate, jobDescription, onReport }: AiReportPanelProps) {
  const [health, setHealth] = useState<Health | null>(null);
  const [isWriting, setIsWriting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getHealth()
      .then((value) => active && setHealth(value))
      .catch((cause: Error) => active && setError(cause.message));
    return () => {
      active = false;
    };
  }, []);

  const handleWrite = async () => {
    setIsWriting(true);
    setError(null);
    try {
      const names = (found: boolean) =>
        candidate.matches.filter((match) => (match.evidence !== null) === found).map((match) => match.name);
      const report = await writeAiReport({
        resume_text: candidate.text,
        job_description: jobDescription,
        matched_skills: names(true),
        missing_skills: names(false),
      });
      onReport(candidate.id, report);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The report could not be written.");
    } finally {
      setIsWriting(false);
    }
  };

  const report = candidate.aiReport;
  const canWrite = health?.model_ready && jobDescription.trim() !== "";

  return (
    <div className="space-y-5">
      {report ? (
        <>
          <p className="text-lg">
            {report.score !== null && <strong className="font-display font-semibold">{report.score}/10 </strong>}
            {report.category}
          </p>
          <AssessmentReport content={report.report} />
        </>
      ) : (
        <p className="max-w-[60ch] text-muted">
          An optional written assessment from a local AI model. The match score, skills and questions work without it.
        </p>
      )}

      {health && !health.model_ready && (
        <p className="max-w-[60ch] rounded-lg bg-sunken px-4 py-3 text-sm">
          {health.ollama_online ? (
            <>
              To turn it on, install the model with <code className="font-semibold">ollama pull {health.model}</code>.
            </>
          ) : (
            "To turn it on, start Ollama."
          )}
        </p>
      )}
      {health?.model_ready && !jobDescription.trim() && (
        <p className="text-sm text-muted">Add a job description to the role first.</p>
      )}
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      {canWrite && (
        <Button variant={report ? "secondary" : "primary"} disabled={isWriting} onClick={handleWrite}>
          {isWriting ? "Writing, this can take a minute or more…" : report ? "Write again" : "Write AI report"}
        </Button>
      )}
    </div>
  );
}
