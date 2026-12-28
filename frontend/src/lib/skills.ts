import type {
  Candidate,
  RankedCandidate,
  Requirement,
  Role,
  Skill,
  SkillLevel,
  SkillMatch,
} from "./types";

/** A must-have counts this many times as much as a nice-to-have. */
export const MUST_HAVE_WEIGHT = 3;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Matches whole words only, so "Java" is not found inside "JavaScript". */
export function skillPattern(spellings: string[], flags = "i"): RegExp {
  const alternatives = spellings
    // "Power BI" also matches "PowerBI", and "Scikit-learn" matches "scikit learn".
    .map((spelling) => spelling.trim().split(/[\s-]+/).map(escapeRegExp).join("[\\s-]*"))
    .sort((a, b) => b.length - a.length)
    .join("|");
  return new RegExp(`(?<![a-z0-9])(?:${alternatives})(?![a-z0-9+#])`, flags);
}

const NICE_TO_HAVE = /nice[\s-]to[\s-]have|preferred|bonus|desirable|good to have|is a plus|are a plus|optional/i;

/** Finds the skills a job description names, and whether each is a must-have. */
export function detectRequirements(description: string, dictionary: Skill[]): Requirement[] {
  const names = new Set(dictionary.map((skill) => skill.name));
  const patterns = dictionary.map((skill) => ({
    name: skill.name,
    // "PostgreSQL" proves SQL in a resume, but a job asking for it should not list both.
    pattern: skillPattern(skill.spellings.filter((s) => s === skill.name || !names.has(s))),
  }));

  const levels = new Map<string, SkillLevel>();
  let sectionLevel: SkillLevel = "must";
  for (const line of description.split(/\r?\n/)) {
    const text = line.trim();
    if (!text) continue;
    const saysNice = NICE_TO_HAVE.test(text);
    const isHeading = text.endsWith(":") || (saysNice && text.split(/\s+/).length <= 4);
    if (isHeading) sectionLevel = saysNice ? "nice" : "must";

    const level = saysNice ? "nice" : sectionLevel;
    for (const { name, pattern } of patterns) {
      if (pattern.test(text) && levels.get(name) !== "must") levels.set(name, level);
    }
  }
  return [...levels].map(([name, level]) => ({ name, level }));
}

/** The detected skills with the user's changes applied, must-haves first. */
export function roleRequirements(role: Role, dictionary: Skill[]): Requirement[] {
  const detected = detectRequirements(role.description, dictionary);
  const custom = role.custom
    .filter((name) => !detected.some((skill) => skill.name === name))
    .map((name): Requirement => ({ name, level: "must" }));

  const requirements: Requirement[] = [];
  for (const skill of [...detected, ...custom]) {
    const level = role.overrides[skill.name] ?? skill.level;
    if (level !== "off") requirements.push({ name: skill.name, level });
  }
  return requirements.sort((a, b) => Number(b.level === "must") - Number(a.level === "must"));
}

export function matchSkills(text: string, requirements: Requirement[], dictionary: Skill[]): SkillMatch[] {
  return requirements.map((requirement) => {
    const spellings = dictionary.find((skill) => skill.name === requirement.name)?.spellings;
    const found = skillPattern(spellings ?? [requirement.name]).exec(text);
    return { ...requirement, evidence: found && bestEvidence(text, spellings ?? [requirement.name]) };
  });
}

/** Prefers a sentence about using the skill over a bare list of skills. */
function bestEvidence(text: string, spellings: string[]): string {
  const pattern = skillPattern(spellings);
  const lines = text.split(/\r?\n/).filter((line) => pattern.test(line));
  const commas = (line: string) => line.split(",").length;
  const line = lines.find((candidate) => commas(candidate) <= 3 && candidate.length > 30) ?? lines[0];
  return (line ?? pattern.exec(text)?.[0] ?? "").replace(/^[\s\-•*]+/, "").trim();
}

export function scoreMatches(matches: SkillMatch[]): number | null {
  const weight = (match: SkillMatch) => (match.level === "must" ? MUST_HAVE_WEIGHT : 1);
  const total = matches.reduce((sum, match) => sum + weight(match), 0);
  const earned = matches.reduce((sum, match) => sum + (match.evidence !== null ? weight(match) : 0), 0);
  return total === 0 ? null : Math.round((100 * earned) / total);
}

export function rankCandidates(
  candidates: Candidate[],
  requirements: Requirement[],
  dictionary: Skill[],
): RankedCandidate[] {
  return candidates
    .map((candidate) => {
      const matches = matchSkills(candidate.text, requirements, dictionary);
      return { ...candidate, matches, score: scoreMatches(matches) };
    })
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || (b.years ?? 0) - (a.years ?? 0));
}

export const missingMustHaves = (matches: SkillMatch[]) =>
  matches.filter((match) => match.level === "must" && match.evidence === null);
