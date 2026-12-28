"use client";

import { ArrowRight } from "lucide-react";
import type { Requirement, Role, Skill } from "@/lib/types";
import Button from "./Button";
import SkillPicker from "./SkillPicker";

interface RoleSetupProps {
  role: Role;
  requirements: Requirement[];
  dictionary: Skill[];
  candidateCount: number;
  onChange: (role: Role) => void;
  onDone: () => void;
  onLoadSample: () => void;
}

export default function RoleSetup({
  role,
  requirements,
  dictionary,
  candidateCount,
  onChange,
  onDone,
  onLoadSample,
}: RoleSetupProps) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-balance text-white sm:text-5xl">
            Who are you hiring?
          </h1>
          <p className="mt-3 text-lg text-white">Describe the role once, then rank as many resumes as you like against it.</p>
        </div>
        {candidateCount === 0 && !role.description && (
          <Button variant="bandPrimary" onClick={onLoadSample}>Try it with a sample role and 4 resumes</Button>
        )}
      </div>

      <div className="grid overflow-hidden rounded-2xl bg-surface shadow-xl shadow-ink/15 lg:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Job title
            <input
              value={role.title}
              onChange={(event) => onChange({ ...role, title: event.target.value })}
              placeholder="Backend Engineer"
              className="rounded-lg border border-line bg-white px-3 py-2.5 text-base font-normal placeholder:text-muted"
            />
          </label>
          <label className="flex flex-1 flex-col gap-1.5 text-sm font-medium">
            Job description
            <textarea
              value={role.description}
              onChange={(event) => onChange({ ...role, description: event.target.value })}
              placeholder="Paste the full job description. Required and nice-to-have skills are picked out for you."
              className="min-h-80 flex-1 resize-y rounded-lg border border-line bg-white px-3 py-2.5 text-base leading-relaxed font-normal placeholder:text-muted"
            />
          </label>
        </div>

        <div className="flex flex-col gap-4 border-t border-line bg-linear-to-b from-accent-soft to-aqua-soft p-5 sm:p-6 lg:border-t-0 lg:border-l">
          <h2 className="font-semibold">
            Skills to screen for{" "}
            {requirements.length > 0 && <span className="ml-1 rounded-full bg-accent px-2 py-0.5 text-sm text-white">{requirements.length}</span>}
          </h2>
          <SkillPicker role={role} requirements={requirements} dictionary={dictionary} onChange={onChange} />
          <Button
            variant="primary"
            disabled={requirements.length === 0}
            onClick={onDone}
            className="mt-auto w-full py-3 text-base"
          >
            {candidateCount > 0 ? "Back to candidates" : "Continue to resumes"}
            <ArrowRight aria-hidden className="size-4" />
          </Button>
        </div>
      </div>
    </main>
  );
}
