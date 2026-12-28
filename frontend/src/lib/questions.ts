import type { SkillMatch } from "./types";

export interface Question {
  skill: string;
  kind: "gap" | "depth";
  text: string;
}

const GAP_QUESTIONS = [
  (skill: string) => `Your resume doesn't mention ${skill}. Have you used it, or something close to it?`,
  (skill: string) => `This role uses ${skill}. How would you get productive with it in your first month?`,
  (skill: string) => `Tell me about a time you had to learn a tool like ${skill} for a project. How did you go about it?`,
];

const DEPTH_QUESTIONS = [
  (skill: string) => `Describe the hardest problem you solved with ${skill}. What did you try first?`,
  (skill: string) => `What would you do differently in your last project that used ${skill}?`,
  (skill: string) => `How did you decide that ${skill} was the right choice, and what were the trade-offs?`,
];

/** Gaps first, must-haves before nice-to-haves. */
export function suggestQuestions(matches: SkillMatch[]): Question[] {
  const gaps = matches.filter((match) => match.evidence === null).slice(0, 4);
  const strengths = matches.filter((match) => match.evidence !== null).slice(0, 4);
  return [
    ...gaps.map(({ name }, i): Question => ({ skill: name, kind: "gap", text: GAP_QUESTIONS[i % 3](name) })),
    ...strengths.map(({ name }, i): Question => ({ skill: name, kind: "depth", text: DEPTH_QUESTIONS[i % 3](name) })),
  ];
}
