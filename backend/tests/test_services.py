"""Run from the backend folder: python -m unittest"""

import io
import unittest
from unittest.mock import Mock, patch

import requests

import config
from services import assessment
from services.pdf import UnreadablePdfError, extract_text
from services.profile import read_profile
from services.skills import load_skills


class SkillFileTests(unittest.TestCase):
    def test_reads_spellings_and_skips_comments(self):
        skills = load_skills(config.SKILLS_FILE)
        self.assertEqual(skills["Kubernetes"], ["Kubernetes", "K8s"])
        self.assertFalse(any(name.startswith("#") for name in skills))


class PdfTests(unittest.TestCase):
    def test_rejects_a_file_that_is_not_a_pdf(self):
        with self.assertRaises(UnreadablePdfError):
            extract_text(io.BytesIO(b"junk"))


class ProfileTests(unittest.TestCase):
    def test_reads_contact_details(self):
        text = "PRIYA NAIR\nBackend Engineer\npriya@example.com | +1 (555) 010-0142\n6+ years of backend experience, 2016 - 2022"
        profile = read_profile(text, "x.pdf")
        self.assertEqual(
            (profile.name, profile.email, profile.phone, profile.years),
            ("Priya Nair", "priya@example.com", "+1 (555) 010-0142", 6),
        )

    def test_falls_back_to_the_file_name(self):
        profile = read_profile("Curriculum Vitae\nSkills: SQL, 2019 - 2023", "sam_lee-resume.pdf")
        self.assertEqual(
            (profile.name, profile.email, profile.phone, profile.years),
            ("Sam Lee", None, None, None),
        )


class ReportTests(unittest.TestCase):
    def test_reads_score_formats(self):
        for text, expected in [
            ("## Candidate Score\n8.5/10 - Good", 8.5),
            ("## Candidate Score\n**7/10** - Good", 7.0),
            ("## Candidate Score:\n[6]/10 - Fair", 6.0),
            ("## Candidate Score\n12/10", 10.0),
            ("No rating", None),
        ]:
            with self.subTest(text=text):
                self.assertEqual(assessment.parse_score(text), expected)

    def test_reads_category(self):
        report = "## Fit Classification\n**Strong Fit (Plug-and-Play)**\n\n## Candidate Summary\nx"
        self.assertEqual(assessment.parse_category(report), assessment.STRONG_FIT)

    def test_ignores_a_repeated_list_of_options(self):
        report = "## Fit Classification\n" + "\n".join(assessment.CATEGORIES)
        self.assertIsNone(assessment.parse_category(report))

    def test_explains_why_the_model_is_unavailable(self):
        for post, message in [
            ({"side_effect": requests.ConnectionError}, "not running"),
            ({"side_effect": requests.Timeout}, "too long"),
            ({"return_value": Mock(status_code=404)}, "ollama pull"),
        ]:
            with self.subTest(message=message), patch.object(assessment.requests, "post", **post):
                with self.assertRaisesRegex(assessment.ModelUnavailableError, message):
                    assessment.assess("resume", "job", [], [])


if __name__ == "__main__":
    unittest.main()
