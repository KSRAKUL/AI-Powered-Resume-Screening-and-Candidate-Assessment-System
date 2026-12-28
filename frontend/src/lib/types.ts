export type SkillLevel = "must" | "nice";

/** A skill from the backend dictionary, with every spelling that counts as a match. */
export interface Skill {
  name: string;
  spellings: string[];
}

export interface Requirement {
  name: string;
  level: SkillLevel;
}

export interface Role {
  title: string;
  description: string;
  /** The user's changes to the skills detected in the description. */
  overrides: Record<string, SkillLevel | "off">;
  /** Skills the user typed in. */
  custom: string[];
}

export type CandidateStatus = "new" | "shortlist" | "maybe" | "reject";

export interface AiReport {
  score: number | null;
  category: string | null;
  report: string;
}

export interface Resume {
  filename: string;
  name: string;
  email: string | null;
  phone: string | null;
  years: number | null;
  text: string;
}

export interface Candidate extends Resume {
  id: string;
  status: CandidateStatus;
  notes: string;
  aiReport: AiReport | null;
}

export interface SkillMatch extends Requirement {
  /** The line of the resume that mentions the skill, or null when it is missing. */
  evidence: string | null;
}

export interface RankedCandidate extends Candidate {
  matches: SkillMatch[];
  /** 0 to 100, or null when the role has no required skills. */
  score: number | null;
}

export const STATUS_LABELS: Record<CandidateStatus, string> = {
  new: "New",
  shortlist: "Shortlist",
  maybe: "Maybe",
  reject: "Reject",
};
