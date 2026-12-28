import type { AiReport, Resume, Skill } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const MAX_UPLOAD_MB = 10;

export interface Health {
  ollama_online: boolean;
  model_ready: boolean;
  model: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new Error("The backend is not running. Start it and try again.");
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(typeof body?.detail === "string" ? body.detail : "Something went wrong. Try again.");
  }
  return response.json();
}

export const getHealth = () => request<Health>("/api/health");
export const getSkills = () => request<Skill[]>("/api/skills");

export async function readResume(file: File): Promise<Resume> {
  // Check the extension, because some systems report no MIME type for PDFs.
  if (!file.name.toLowerCase().endsWith(".pdf")) throw new Error("Only PDF files are supported.");
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) throw new Error(`The PDF is larger than ${MAX_UPLOAD_MB} MB.`);
  const body = new FormData();
  body.append("resume", file);
  return request<Resume>("/api/resumes", { method: "POST", body });
}

export const writeAiReport = (input: {
  resume_text: string;
  job_description: string;
  matched_skills: string[];
  missing_skills: string[];
}) =>
  request<AiReport>("/api/assess", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
