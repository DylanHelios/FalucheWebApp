"""Dijon PDF locators keep printed numbers and disambiguate restarted lists."""

import json
import unittest
from pathlib import Path
from unittest.mock import patch

from Database.prepare_dijon import extract
from Database import validate_seed

SEED = Path(__file__).resolve().parents[1] / "seed"


class DijonProvenanceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = json.loads((SEED / "dijon.json").read_text(encoding="utf-8"))
        cls.by_id = {row["id"]: row for row in cls.rows}

    def test_every_reference_is_bilingual_unique_and_has_the_printed_number(self):
        self.assertEqual(len(self.rows), 130)
        for lang, ending in (("fr", "règle"), ("en", "rule")):
            references = [row[f"source_article_{lang}"] for row in self.rows]
            self.assertEqual(len(set(references)), 130)
            for row in self.rows:
                with self.subTest(id=row["id"], lang=lang):
                    self.assertTrue(row[f"source_article_{lang}"].startswith(row[f"group_{lang}"] + ", "))
                    self.assertEqual(row["source_scope"], "dijon")
                    self.assertEqual(row["source_edition"], "15/10/2025")
                    self.assertIn(row["source_page"], range(1, 7))
                    if row["number"]:
                        self.assertTrue(row[f"source_article_{lang}"].endswith(f"{ending} {row['number']}"))
                        self.assertEqual(row["source_article"], f"{row['group_fr']}, règle {row['number']}")
                    self.assertNotIn("rule 0", row[f"source_article_{lang}"])
                    if lang == "en":
                        self.assertNotIn("règle", row[f"source_article_{lang}"])

    def test_restarted_lists_use_editorial_qualifiers_not_id_numbers(self):
        cases = [
            ("corpo-bio", 1, 1, "official particularities"),
            ("corpo-bio", 8, 1, "unofficial particularities"),
            ("sciences-humaines-lettres-et-langues", 1, 1, "first list"),
            ("sciences-humaines-lettres-et-langues", 15, 1, "second list, badges"),
            ("sciences-humaines-lettres-et-langues", 32, 18, "second list, badges"),
            ("sciences-humaines-lettres-et-langues", 33, 19, "second list, badges"),
            ("medecine", 1, 1, "first list"),
            ("medecine", 10, 1, "second list, badges"),
        ]
        for group, suffix, printed, section in cases:
            row = self.by_id[f"dijon-{group}-{suffix}"]
            self.assertEqual(row["number"], printed)
            self.assertEqual(row["source_section_en"], section)
            self.assertTrue(row["source_section_fr"])
            self.assertIn(f", {section}, rule {printed}", row["source_article_en"])

    def test_three_unnumbered_notes_are_contextualized(self):
        expected = {
            "dijon-sciences-techniques-extra": ("Technical sciences, supplementary note", "Sciences Techniques, note complémentaire", "local", 1),
            "dijon-iut-extra": ("IUT, introductory note", "IUT, note introductive", "local", 1),
            "dijon-pharma-extra": ("Pharmacy, unofficial note", "Pharma, note non officielle", "unofficial", 3),
        }
        self.assertEqual({row["id"] for row in self.rows if row["number"] == 0}, set(expected))
        for identifier, (en, fr, status, page) in expected.items():
            row = self.by_id[identifier]
            self.assertEqual(row["source_article_en"], en)
            self.assertEqual(row["source_article_fr"], fr)
            self.assertEqual(row["source_status"], status)
            self.assertEqual(row["source_page"], page)
            self.assertIsNone(row["source_section_en"])

    def test_generator_and_published_seed_are_identical(self):
        self.assertEqual(extract(), self.rows)

    def test_validator_rejects_missing_translation_wrong_number_and_duplicate_reference(self):
        catalog = json.loads((SEED / "catalog.json").read_text(encoding="utf-8"))
        changes = (("source_article_en", ""), ("source_article_en", "General particularities, rule 999"),
                   ("source_article_fr", self.rows[1]["source_article_fr"]))
        for field, value in changes:
            bad_rows = [dict(row) for row in self.rows]
            bad_rows[0][field] = value
            with self.subTest(field=field, value=value), patch.object(validate_seed.json, "loads", side_effect=[catalog, bad_rows]):
                with self.assertRaises(ValueError):
                    validate_seed.validate()


if __name__ == "__main__":
    unittest.main()
