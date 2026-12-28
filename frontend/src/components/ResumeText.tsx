import { skillPattern } from "@/lib/skills";
import type { SkillMatch, Skill } from "@/lib/types";

interface ResumeTextProps {
  text: string;
  matches: SkillMatch[];
  dictionary: Skill[];
}

/** The resume text with every matched skill highlighted. */
export default function ResumeText({ text, matches, dictionary }: ResumeTextProps) {
  const spellings = matches
    .filter((match) => match.evidence !== null)
    .flatMap((match) => dictionary.find((skill) => skill.name === match.name)?.spellings ?? [match.name]);

  const parts: React.ReactNode[] = [];
  let end = 0;
  if (spellings.length > 0) {
    for (const found of text.matchAll(skillPattern(spellings, "gi"))) {
      parts.push(
        text.slice(end, found.index),
        <mark key={found.index} className="rounded-sm bg-good-soft px-0.5 font-medium text-good">
          {found[0]}
        </mark>,
      );
      end = found.index + found[0].length;
    }
  }
  parts.push(text.slice(end));

  return <p className="max-w-[75ch] leading-relaxed wrap-anywhere whitespace-pre-wrap">{parts}</p>;
}
