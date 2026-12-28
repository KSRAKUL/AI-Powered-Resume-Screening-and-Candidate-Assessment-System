"""Reads contact details and stated experience from resume text."""

import re
from dataclasses import dataclass
from pathlib import PurePath

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
PHONE = re.compile(r"(?<!\d)\+?\(?\d[\d ().-]{7,}\d(?!\d)")
EXPERIENCE = re.compile(
    r"(\d{1,2})\s*\+?\s*(?:years?|yrs?)\b[^\n.]{0,40}?\bexperience"
    r"|experience\s*[:\-–]?\s*(\d{1,2})\s*\+?\s*(?:years?|yrs?)\b",
    re.IGNORECASE,
)
NOT_A_NAME = re.compile(r"resume|résumé|curriculum|vitae|profile|summary|contact|engineer|developer|manager", re.IGNORECASE)


@dataclass
class Profile:
    name: str
    email: str | None
    phone: str | None
    years: int | None


def read_profile(text: str, filename: str) -> Profile:
    email = EMAIL.search(text)
    return Profile(
        name=_find_name(text) or _name_from_filename(filename),
        email=email.group() if email else None,
        phone=_find_phone(text),
        years=_find_years(text),
    )


def _find_name(text: str) -> str | None:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    for line in lines[:3]:
        words = line.split()
        is_wordy = all(re.fullmatch(r"[^\W\d_][\w.'’-]*", word) for word in words)
        if 2 <= len(words) <= 4 and is_wordy and not NOT_A_NAME.search(line):
            return line.title() if line.isupper() else line
    return None


def _name_from_filename(filename: str) -> str:
    stem = re.sub(r"[_\-.]+", " ", PurePath(filename).stem)
    stem = re.sub(r"\b(resume|cv)\b", "", stem, flags=re.IGNORECASE)
    return " ".join(stem.split()).title() or filename


def _find_phone(text: str) -> str | None:
    for match in PHONE.finditer(text):
        if 10 <= len(re.sub(r"\D", "", match.group())) <= 15:
            return match.group().strip()
    return None


def _find_years(text: str) -> int | None:
    years = [int(a or b) for a, b in EXPERIENCE.findall(text)]
    return max(years) if years else None
