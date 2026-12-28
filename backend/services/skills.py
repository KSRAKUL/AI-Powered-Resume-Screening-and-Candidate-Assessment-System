"""The skills dictionary. Matching happens in the browser (frontend/src/lib/skills.ts)."""

from pathlib import Path


def load_skills(path: Path) -> dict[str, list[str]]:
    """Read the skills file into {skill name: accepted spellings}."""
    skills: dict[str, list[str]] = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        spellings = [part.strip() for part in line.split("|") if part.strip()]
        skills[spellings[0]] = spellings
    return skills
