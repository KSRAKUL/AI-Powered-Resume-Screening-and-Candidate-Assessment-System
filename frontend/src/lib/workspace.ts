import type { Candidate, Role } from "./types";

export interface Workspace {
  role: Role;
  candidates: Candidate[];
}

const STORAGE_KEY = "hiresense-workspace";

export const EMPTY_WORKSPACE: Workspace = {
  role: { title: "", description: "", overrides: {}, custom: [] },
  candidates: [],
};

/** Work is kept in this browser, so a refresh does not lose it. */
export function loadWorkspace(): Workspace {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved?.role && Array.isArray(saved.candidates)) return saved;
  } catch {
    // Unreadable data is treated as no data.
  }
  return EMPTY_WORKSPACE;
}

export function saveWorkspace(workspace: Workspace): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    return true;
  } catch {
    return false;
  }
}

export const SAMPLE_ROLE: Role = {
  title: "Backend Engineer",
  description: `We are looking for a Backend Engineer to build the services behind our ordering platform.

Requirements:
- 4+ years of experience building production services
- Strong Python, with FastAPI or Django
- PostgreSQL and REST API design
- Docker and AWS
- Git and CI/CD

Nice to have:
- Kubernetes
- Terraform
- Redis or Kafka`,
  overrides: {},
  custom: [],
};

export async function fetchSampleResumes(): Promise<File[]> {
  const names = ["maya-fernandes", "daniel-okoro", "elena-petrova", "jonas-weber"];
  return Promise.all(
    names.map(async (name) => {
      const response = await fetch(`/samples/${name}.pdf`);
      if (!response.ok) throw new Error("The sample resumes could not be loaded.");
      return new File([await response.blob()], `${name}.pdf`, { type: "application/pdf" });
    }),
  );
}
