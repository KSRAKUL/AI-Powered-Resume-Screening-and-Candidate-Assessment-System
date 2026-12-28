import assert from "node:assert/strict";
import { test } from "node:test";
import { toCsv } from "./export.ts";
import { detectRequirements, matchSkills, roleRequirements, scoreMatches, skillPattern } from "./skills.ts";
import type { RankedCandidate, Skill } from "./types.ts";

const dictionary: Skill[] = [
  ["Java"], ["JavaScript"], ["C++", "CPP"], ["Scikit-learn"], ["Power BI"],
  ["SQL", "PostgreSQL"], ["PostgreSQL"], ["Docker"], ["Kubernetes", "K8s"],
].map((spellings) => ({ name: spellings[0], spellings }));

const names = (text: string) => detectRequirements(text, dictionary).map((skill) => skill.name);

test("matches whole words only", () => {
  assert.deepEqual(names("JavaScript"), ["JavaScript"]);
});

test("matches symbols and alternative spellings", () => {
  assert.deepEqual(names("C++, scikit learn, PowerBI, k8s."), ["C++", "Scikit-learn", "Power BI", "Kubernetes"]);
});

test("a job asking for PostgreSQL does not also list SQL, but it proves SQL in a resume", () => {
  assert.deepEqual(names("PostgreSQL"), ["PostgreSQL"]);
  assert.equal(matchSkills("PostgreSQL", [{ name: "SQL", level: "must" }], dictionary)[0].evidence, "PostgreSQL");
});

test("reads nice-to-have lines and sections", () => {
  const found = detectRequirements("Must have:\n- Java\nNice to have:\n- Docker\nRequirements:\n- C++\nK8s is a plus", dictionary);
  assert.deepEqual(Object.fromEntries(found.map((s) => [s.name, s.level])), {
    Java: "must", Docker: "nice", "C++": "must", Kubernetes: "nice",
  });
});

test("applies the user's changes", () => {
  const role = { title: "", description: "Java, Docker", overrides: { Java: "off", Docker: "nice" } as const, custom: ["Fortran"] };
  assert.deepEqual(roleRequirements(role, dictionary), [
    { name: "Fortran", level: "must" },
    { name: "Docker", level: "nice" },
  ]);
});

test("weights must-haves three to one", () => {
  const matches = matchSkills("Java", [{ name: "Java", level: "must" }, { name: "Docker", level: "nice" }], dictionary);
  assert.equal(scoreMatches(matches), 75);
  assert.equal(scoreMatches([]), null);
});

test("custom skills with special characters are safe", () => {
  assert.ok(skillPattern(["(a.b)*"]).test("uses (a.b)* daily"));
});

test("CSV quotes text and neutralises formulas", () => {
  const candidate = {
    name: '=HYPERLINK("x")', email: null, phone: null, years: 3, score: 50, matches: [],
    status: "new", notes: "a, b", filename: "x.pdf",
  } as unknown as RankedCandidate;
  const row = toCsv([candidate]).split("\r\n")[1];
  assert.ok(row.includes(`"'=HYPERLINK(""x"")"`));
  assert.ok(row.includes('"a, b"'));
});
