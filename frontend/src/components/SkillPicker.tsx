"use client";

import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { MUST_HAVE_WEIGHT } from "@/lib/skills";
import type { Requirement, Role, Skill, SkillLevel } from "@/lib/types";
import Button from "./Button";

interface SkillPickerProps {
  role: Role;
  requirements: Requirement[];
  dictionary: Skill[];
  onChange: (role: Role) => void;
}

const LEVELS: { value: SkillLevel; label: string }[] = [
  { value: "must", label: "Must have" },
  { value: "nice", label: "Nice to have" },
];

export default function SkillPicker({ role, requirements, dictionary, onChange }: SkillPickerProps) {
  const [draft, setDraft] = useState("");

  const setLevel = (name: string, level: SkillLevel | "off") =>
    onChange({
      ...role,
      overrides: { ...role.overrides, [name]: level },
      custom: level === "off" ? role.custom.filter((skill) => skill !== name) : role.custom,
    });

  const addSkills = (event: FormEvent) => {
    event.preventDefault();
    const names = draft
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean)
      // Use the dictionary's name when it knows the spelling.
      .map((name) => {
        const known = dictionary.find((skill) =>
          skill.spellings.some((spelling) => spelling.toLowerCase() === name.toLowerCase()),
        );
        return known?.name ?? name;
      });
    const overrides = { ...role.overrides };
    for (const name of names) if (overrides[name] === "off") delete overrides[name];
    onChange({ ...role, overrides, custom: [...new Set([...role.custom, ...names])] });
    setDraft("");
  };

  return (
    <div className="flex flex-col gap-4">
      {requirements.length > 0 ? (
        <ul className="flex flex-col gap-1.5">
          {requirements.map(({ name, level }) => (
            <li key={name} className={`flex items-center gap-2 rounded-lg border-l-4 bg-surface py-1.5 pr-1.5 pl-3 ${
                level === "must" ? "border-accent" : "border-aqua"
              }`}>
              <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
              <span className="flex rounded-md bg-page p-0.5 text-xs font-medium">
                {LEVELS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={level === option.value}
                    onClick={() => setLevel(name, option.value)}
                    className={`rounded px-2 py-1 ${
                      level !== option.value ? "text-muted hover:text-ink" : level === "must" ? "bg-accent text-white" : "bg-aqua text-white"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </span>
              <button
                type="button"
                aria-label={`Remove ${name}`}
                onClick={() => setLevel(name, "off")}
                className="rounded p-1 text-muted hover:bg-bad-soft hover:text-bad"
              >
                <X aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-dashed border-accent/50 bg-surface/60 px-4 py-8 text-center text-sm text-muted">
          Skills appear here as you paste the job description. You can also add them yourself.
        </p>
      )}

      <form onSubmit={addSkills} className="flex gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-label="Add a skill"
          placeholder="Add any skill, e.g. Figma"
          className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm placeholder:text-muted"
        />
        <Button type="submit" disabled={!draft.trim()}>
          <Plus aria-hidden className="size-4" /> Add
        </Button>
      </form>
      <p className="text-sm text-muted">A must-have counts {MUST_HAVE_WEIGHT} times as much in the match score.</p>
    </div>
  );
}
