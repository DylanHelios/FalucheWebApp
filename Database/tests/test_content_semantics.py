"""Guard the reviewed code-137 conditions and Dijon translation caveats.

Assertions concern actual published JSON so regenerating from a stale 136 TXT
cannot silently restore removed positions, omit award conditions or quiz conflicts.
"""

import json
import unittest
from pathlib import Path

from Database.prepare_catalog import embleme_rows, insigne_rows

SEED = Path(__file__).resolve().parents[1] / "seed"


class ContentSemanticsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.catalog = {row["id"]: row for row in json.loads((SEED / "catalog.json").read_text())}
        cls.dijon = {row["id"]: row for row in json.loads((SEED / "dijon.json").read_text())}

    def test_curriculum_bee_has_no_invented_position(self):
        bee = self.catalog["insigne-circulaire-abeille"]
        self.assertIsNone(bee["placement_fr"])
        self.assertIsNone(bee["placement_en"])
        self.assertEqual(bee["source_article"], "VII")
        self.assertIn("exemplaire", bee["meaning_fr"])

    def test_conflicts_are_not_published_as_unqualified_current_rules(self):
        references = {
            "autodecerne-epi-de-ble": "§1.b.d",
            "autodecerne-pendu": "§3",
            "autodecerne-sphinx": "§3",
            "autodecerne-ciseaux": "§1.a.d",
            "autodecerne-bacchus-troue": "§1.b.a",
            "gm-parapluie-ouvert": "§1.a.h",
            "gm-parapluie-ferme": "§1.a.h",
        }
        for suffix, section in references.items():
            with self.subTest(insigne=suffix):
                row = self.catalog[f"insigne-{suffix}"]
                self.assertEqual(row["source_status"], "conflict")
                self.assertIn(section, row["source_article"])
                self.assertIn("annexe 4", row["source_article"])

    def test_restrictions_and_award_procedures_are_bilingual(self):
        conditions = {
            "bacchus": ("retirable", "removed", "§1.a.b"),
            "singe": ("tout autre insigne", "any other badge", "§1.b.b"),
            "sou-troue": ("sans condamnation", "without a conviction", "§1.a.j"),
            "volant": ("Retiré", "Removed", "§1.a.k"),
            "clef-de-sol": ("5 à 10", "5 to 10", "§1.c.a"),
            "mammouth": ("au moins 5 villes", "at least 5 cities", "§1.c.b"),
            "abeille": ("travail exceptionnel", "exceptional work", "§1.c.e"),
        }
        for suffix, (fr, en, section) in conditions.items():
            with self.subTest(insigne=suffix):
                row = self.catalog[f"insigne-gm-{suffix}"]
                self.assertIn(fr, row["award_fr"])
                self.assertIn(en, row["award_en"])
                self.assertIn(section, row["source_article"])
        bee = self.catalog["insigne-gm-abeille"]
        self.assertIn("président", bee["award_fr"])
        self.assertIn("president", bee["award_en"])
        self.assertIn("sobre", self.catalog["insigne-gm-volant"]["meaning_fr"])
        self.assertIn("sober", self.catalog["insigne-gm-volant"]["meaning_en"])
        self.assertIn("Empêche", self.catalog["insigne-gm-singe"]["award_fr"])
        self.assertIn("Retournable", self.catalog["insigne-gm-bacchus"]["award_fr"])
        self.assertIn("turned upside down", self.catalog["insigne-gm-bacchus"]["award_en"])
        self.assertIn("sous le regard", self.catalog["insigne-gm-clef-de-sol"]["award_fr"])
        self.assertIn("by another Mammoth", self.catalog["insigne-gm-mammouth"]["award_en"])

    def test_annex_four_award_conditions_cover_cross_partner_and_potager(self):
        expected = {
            "insigne-gm-anneaux-olympiques": "§1.a.a",
            "insigne-gm-bouteille-de-bordeaux": "§1.a.c",
            "insigne-gm-bouteille-de-champagne": "§1.b.a",
            "insigne-gm-coq": "§1.a.e",
            "insigne-gm-cor-de-chasse": "§1.a.f",
            "insigne-gm-entonnoir": "§1.b.c",
            "insigne-gm-fourchette-sur-ruban-bleu": "§1.c.c",
            "insigne-gm-hache": "§1.c.d",
            "insigne-gm-pachyderme": "§1.a.g",
            "insigne-gm-poule": "§1.a.i",
            "insigne-partenaire-epee": "§2",
            "insigne-partenaire-fleche": "§2",
            "insigne-partenaire-lime": "§2",
            "insigne-partenaire-pensee": "§2",
            "insigne-potager-carotte": "§1.d",
            "insigne-potager-navet": "§1.d",
            "insigne-potager-poireau": "§1.d",
            "insigne-potager-betterave": "§1.d",
        }
        for identifier, section in expected.items():
            with self.subTest(insigne=identifier):
                row = self.catalog[identifier]
                self.assertTrue(row["award_fr"] and row["award_en"])
                self.assertIn(section, row["source_article"])
        tortue = self.catalog["insigne-gm-tortue"]
        self.assertIn("ne précise pas", tortue["award_fr"])
        self.assertIn("specifies no", tortue["award_en"])

    def test_historical_insignia_are_distinct_and_iconography_keeps_its_source(self):
        historical = [row for row in self.catalog.values() if row["category"] == "historique"]
        self.assertEqual(len(historical), 13)
        self.assertTrue(all(row["source_status"] == "historical" and "annexe 4 §3" in row["source_article"] for row in historical))
        self.assertIn("Chouette", {row["name_fr"] for row in historical})
        for identifier, motif in {
            "insigne-autodecerne-bacchus-troue": "Gambrinus",
            "insigne-gm-bacchus": "Gambrinus",
            "insigne-autodecerne-chameau-a-l-endroit": "dromadaire",
            "insigne-autodecerne-chameau-a-l-envers": "dromadaire",
            "insigne-region-cigogne": "flamant rose",
            "embleme-geographie": "planisphère",
            "embleme-histoire": "Athéna",
        }.items():
            with self.subTest(illustration=identifier):
                row = self.catalog[identifier]
                self.assertIn(motif, row["iconography_fr"])
                self.assertTrue(row["iconography_en"] and row["iconography_source"])
        self.assertIn("sans distinguer explicitement", self.catalog["insigne-autodecerne-bacchus-troue"]["iconography_fr"])

    def test_catalogue_generator_reproduces_published_seed(self):
        published = json.loads((SEED / "catalog.json").read_text(encoding="utf-8"))
        self.assertEqual(insigne_rows() + embleme_rows(), published)

    def test_carrot_is_equivalent_and_sabot_reuses_existing_image(self):
        carrot = self.catalog["insigne-potager-carotte"]
        self.assertIn("Rapport sexuel", carrot["meaning_fr"])
        self.assertIn("Sexual intercourse", carrot["meaning_en"])
        self.assertEqual(carrot["source_article"], "XII / annexe 4 §1.d")
        sabot = self.catalog["insigne-autodecerne-sabot"]
        self.assertEqual(sabot["image_path"], "Insigne/Insigne Régionaux/Sabot.png")
        self.assertTrue((SEED.parent / "images" / sabot["image_path"]).is_file())

    def test_vpe_crous_display_name_matches_code_137_and_keeps_stable_id(self):
        identifier = "insigne-elu-etoile-doree-sur-moivre-rouge"
        row = self.catalog[identifier]
        generated = {entry["id"]: entry for entry in insigne_rows()}[identifier]

        self.assertEqual(row["name_fr"], "Étoile dorée sur ruban rouge")
        self.assertEqual(row["name_en"], "Gold star on red ribbon")
        self.assertEqual(row["source_article"], "X §4")
        self.assertEqual(row["source_status"], "current")
        self.assertEqual(generated, row)

    def test_bachelor_emblem_preserves_the_rncp_scope_and_stable_id(self):
        identifier = "embleme-bachelor"
        row = self.catalog[identifier]
        generated = {entry["id"]: entry for entry in embleme_rows()}[identifier]

        self.assertEqual(row["discipline_fr"], "Bachelor (au RNCP)")
        self.assertEqual(row["discipline_en"], "RNCP-listed bachelor’s degree")
        self.assertEqual(row["source_article"], "VI–VII")
        self.assertEqual(row["source_status"], "current")
        self.assertEqual(generated, row)

    def test_dut_emblem_is_flagged_without_claiming_code_137_removed_it(self):
        identifier = "embleme-dut"
        row = self.catalog[identifier]
        generated = {entry["id"]: entry for entry in embleme_rows()}[identifier]

        self.assertEqual(row["source_status"], "review")
        self.assertEqual(row["source_article"], "VI p.2 / VII §2 pp.3–5 / VII §3 p.6")
        self.assertEqual(row["source_page"], None)
        self.assertEqual(row["name_en"], "Letters DUT")
        self.assertIn("ne précise pas d’emblème DUT", row["meaning_fr"])
        self.assertIn("does not specify a DUT emblem", row["meaning_en"])
        self.assertEqual(generated, row)

    def test_dijon_laboratory_emblem_translation_names_a_flask(self):
        row = self.dijon["dijon-sciences-humaines-lettres-et-langues-22"]

        self.assertIn("Ballon et Cornue", row["text_fr"])
        self.assertTrue(row["text_en"].startswith("Flask and retort:"))
        self.assertEqual((row["source_page"], row["number"], row["source_status"]), (4, 8, "local"))

    def test_cursus_letters_match_code_137_case_without_reusing_uppercase_art(self):
        generated = {entry["id"]: entry for entry in insigne_rows()}
        expected = {
            "insigne-circulaire-e": ("« e »", "Letter e", "En remplacement de l'étoile correspondante"),
            "insigne-circulaire-a": ("« a »", "Letter a", "Sous l'étoile de l'année correspondante"),
        }

        for identifier, (name_fr, name_en, placement) in expected.items():
            with self.subTest(id=identifier):
                row = self.catalog[identifier]
                self.assertEqual(row["name_fr"], name_fr)
                self.assertEqual(row["name_en"], name_en)
                self.assertEqual(row["placement_fr"], placement)
                self.assertIsNone(row["image_path"])
                self.assertEqual((row["source_article"], row["source_page"]), ("VII §3", 6))
                self.assertEqual(row["source_status"], "current")
                self.assertEqual(generated[identifier], row)

    def test_dijon_translates_conditions_and_marks_uncertain_notes(self):
        conditions = {
            "dijon-medecine-6": ("move the cross to the left", "choose whether"),
            "dijon-corpo-droit-et-aes-6": ("word for word", "motivation question"),
            "dijon-medecine-25": ("before midnight", "overbearing or annoying"),
            "dijon-pharma-6": ("buying back", "other faluchards"),
        }
        for identifier, phrases in conditions.items():
            with self.subTest(particularity=identifier):
                row = self.dijon[identifier]
                for phrase in phrases:
                    self.assertIn(phrase, row["text_en"])
                self.assertIn("règle", row["source_article"])
                self.assertEqual(row["source_scope"], "dijon")
        for number in (32, 33):
            row = self.dijon[f"dijon-sciences-humaines-lettres-et-langues-{number}"]
            self.assertEqual(row["source_status"], "review")
            self.assertIn("uncertain", row["text_en"])

    def test_dijon_iut_ps_is_outside_rule_seven_and_introductory_note(self):
        row = self.dijon["dijon-iut-7"]
        self.assertEqual(row["text_fr"], "Génie Mécanique et Productique (GMP) : Liseré marron et les lettres IUT + marteau et maillet")
        self.assertEqual(row["text_en"], "Mechanical and production engineering (GMP): brown trim, the letters IUT, a hammer and a mallet.")
        for identifier in ("dijon-iut-7", "dijon-iut-extra"):
            text = self.dijon[identifier]["text_fr"]
            self.assertNotIn("PS", text)
            self.assertNotIn("vous demandera pas", text)
            self.assertNotIn("connaître toutes les couleurs", text)
        self.assertEqual(row["source_page"], 1)
        self.assertEqual(row["number"], 7)
        self.assertEqual(row["source_status"], "local")
        self.assertEqual(self.dijon["dijon-iut-extra"]["number"], 0)

    def test_dijon_pharma_horse_is_only_in_its_unofficial_note(self):
        row = self.dijon["dijon-pharma-6"]
        self.assertEqual(row["text_fr"], "Pas de surnom de fin de baptême, le surnom peut être mis après demande auprès du GM et rachat des lettres auprès des autres faluchards qui les ont sur leur circulaire.")
        self.assertEqual(row["text_en"], "No nickname is awarded at the end of baptism; a nickname may be added after a request to the GM and buying back the letters from other faluchards who wear them on their circular ribbon.")
        horse_rows = [rule for rule in self.dijon.values() if rule["group_fr"] == "Pharma" and "cheval" in rule["text_fr"].lower()]
        self.assertEqual([rule["id"] for rule in horse_rows], ["dijon-pharma-extra"])
        self.assertEqual(horse_rows[0]["source_status"], "unofficial")
        self.assertEqual(horse_rows[0]["source_page"], 3)
        self.assertEqual(row["number"], 6)
        self.assertEqual(row["source_page"], 3)
        self.assertEqual(row["source_status"], "local")

    def test_dijon_scissors_reprimand_the_sewer_not_the_recipient(self):
        row = self.dijon["dijon-particularites-generales-4"]
        self.assertEqual(row["text_en"], "Scissors are a reprimand awarded to a faluchard who did not sew the ribbons onto their faluche or who sewed someone else's faluche.")
        self.assertIn("cousu celle de quelqu’un d’autre", row["text_fr"])
        self.assertNotIn("had another person sew", row["text_en"])
        self.assertEqual((row["number"], row["source_page"], row["source_status"]), (4, 1, "local"))

    def test_dijon_pharma_abandoned_programmes_do_not_mean_completed_programmes(self):
        row = self.dijon["dijon-pharma-2"]
        self.assertEqual(row["text_en"], "Discontinued or abandoned programmes are placed at the back of the faluche, because the past is behind us.")
        self.assertIn("arrêté ou abandonnée", row["text_fr"])
        self.assertIn("car le passé est derrière nous", row["text_fr"])
        self.assertNotIn("completed", row["text_en"])
        self.assertEqual((row["number"], row["source_page"], row["source_status"]), (2, 3, "local"))

    def test_dijon_sh2l_codum_includes_reading_of_the_faluche(self):
        row = self.dijon["dijon-sciences-humaines-lettres-et-langues-8"]
        self.assertEqual(row["text_en"], "The codum is checked when the crosses are passed; however, some questions are asked at baptism, along with a reading of the faluche.")
        self.assertIn("ainsi qu’une lecture de Faluche", row["text_fr"])
        self.assertEqual((row["number"], row["source_page"], row["source_status"]), (8, 4, "local"))

    def test_dijon_medical_cherub_requires_cross_holders_approval_then_turns(self):
        row = self.dijon["dijon-medecine-11"]
        self.assertEqual(row["text_en"], "Cherub: still a child, must prove themselves. No other badges may be received until the cross holders give their approval; the cherub is then turned upside down.")
        self.assertIn("les croix n’auront pas donner leur accord", row["text_fr"])
        self.assertIn("le chérubin sera alors retourné", row["text_fr"])
        self.assertNotIn("newcomer", row["text_en"])
        self.assertEqual((row["number"], row["source_page"], row["source_status"]), (2, 5, "local"))

    def test_dijon_medical_zero_is_drunkenness_while_sh2l_zero_is_vomiting(self):
        medical = self.dijon["dijon-medecine-25"]
        sh2l = self.dijon["dijon-sciences-humaines-lettres-et-langues-34"]
        self.assertEqual(medical["text_en"], "Zero: alcohol-related reprimand for getting drunk before midnight or being overbearing or annoying while intoxicated.")
        self.assertIn("cuite avant minuit", medical["text_fr"])
        self.assertNotIn("vomit", medical["text_en"])
        self.assertIn("vomit avant minuit", sh2l["text_fr"])
        self.assertEqual(sh2l["text_en"], "Zero: vomited before midnight.")
        self.assertEqual((medical["number"], medical["source_page"], medical["source_status"]), (16, 5, "local"))

    def test_dijon_c02_normative_positions_conditions_colours_and_awarders(self):
        # C02's eleven rows, keyed by stable ID rather than printed rule number:
        # the latter restarts for the badge lists in SH2L and Medicine.
        cases = {
            "dijon-particularites-generales-3": (
                "Province emblem: a taste-vin, worn as a badge or hanging at the back of the faluche, and a snail on the Burgundy province ribbon.",
                ("pendant à l’arrière de la faluche", "ruban de province de la Bourgogne"), 3, 1, "local"),
            "dijon-corpo-bio-6": (
                "The elected representative's ribbon bears one badge per year of the mandate and is sewn in a “queue de rat” arrangement, all the way to the back of the faluche.",
                ("un insigne par année de mandat", "queue de rat", "jusqu'au bout de l’occipital"), 6, 1, "official"),
            "dijon-corpo-bio-9": (
                "Unofficial: sewing follows association membership, without bends; the source adds “before the 105th, like their code”.",
                ("pas de coude", "avant le 105 comme leur code"), 2, 2, "unofficial"),
            "dijon-corpo-droit-et-aes-3": (
                "The Corpo Droit ribbon is centred from front to back: from the front to the middle of the skull for an active member; from front to back, with a break in the middle, for a board member.",
                ("milieu du crâne : membre actif", "césure au milieu", "membre du bureau"), 3, 3, "local"),
            "dijon-corpo-droit-et-aes-8": (
                "AES: green satin, less dark than STAPS green and lighter than the national green satin.",
                ("moins foncé que celui des STAPS", "plus clair que le satin vert natio"), 8, 3, "local"),
            "dijon-sciences-humaines-lettres-et-langues-3": (
                "History: helmeted Athena on satin described in the source as “jaune pisseux” (urine-yellow).",
                ("Athéna casquée", "jaune pisseux"), 3, 4, "local"),
            "dijon-sciences-humaines-lettres-et-langues-30": (
                "Bull: prolific lover, on a pink ribbon for a girl and a blue ribbon for a boy, as stated in the source.",
                ("ruban rose pour une fille", "bleu pour un garçon"), 16, 4, "local"),
            "dijon-sciences-humaines-lettres-et-langues-31": (
                "Funnel: upside down, unfashionable; upright, water drinker (imposed).",
                ("à l’envers : Ringard", "à l’endroit : Buveur.se d’eau (imposé)"), 17, 4, "local"),
            "dijon-medecine-8": (
                "No scythe: the source explains that every good medical student has already witnessed a death during a shift.",
                ("Pas de faux", "passage de vie à trépas lors d’une garde"), 8, 5, "local"),
            "dijon-medecine-16": (
                "Star and lightning bolt upside down: hatred of electricity.",
                ("à l’envers", "Haine de l'électricité"), 7, 5, "local"),
            "dijon-sciences-economique-et-gestion-2": (
                "The moon and sun are not awarded automatically at the end of a mandate, but only for a “highly honourable” mandate; they are awarded by the GM or GC to their predecessor.",
                ("pas automatiquement", "très honorable", "décerné par le GM ou GC à son prédécesseur"), 2, 5, "local"),
        }
        self.assertEqual(len(cases), 11)
        for identifier, (english, french_phrases, number, page, status) in cases.items():
            with self.subTest(id=identifier):
                row = self.dijon[identifier]
                self.assertEqual(row["text_en"], english)
                for phrase in french_phrases:
                    self.assertIn(phrase, row["text_fr"])
                self.assertEqual((row["number"], row["source_page"], row["source_status"]), (number, page, status))
                self.assertEqual(row["source_scope"], "dijon")
                self.assertEqual(row["source_edition"], "15/10/2025")
                self.assertNotRegex(row["text_en"], r"#[0-9a-fA-F]{3,8}\b")

    def test_dijon_medical_no_scythe_keeps_the_separate_crossed_scythes_rule(self):
        absence = self.dijon["dijon-medecine-8"]
        crossed = self.dijon["dijon-medecine-22"]
        self.assertTrue(absence["text_en"].startswith("No scythe: the source explains"))
        self.assertIn("Faux croisée", crossed["text_fr"])
        self.assertEqual(crossed["text_en"], "Crossed scythes: car accident with a hospitalised passenger and positive alcohol test.")
        self.assertEqual((crossed["number"], crossed["source_page"], crossed["source_status"]), (13, 5, "local"))

    def test_dijon_c02_six_motifs_remain_local_document_claims(self):
        cases = {
            "dijon-particularites-generales-1": (
                "Velvet ribbons except for the elected representative's ribbon. At the 101st anniversary of the faluche, Dijon hosted the États généraux de la faluche; according to the legend, the event was so successful that the weaving towns decided to give Dijon velvet ribbons.",
                ("sauf ruban d’élu", "états généraux", "selon la légende", "villes tisserandes"), 1, 1, "local"),
            "dijon-pharma-1": (
                "No lining: the faluche is not a handbag.",
                ("Pas de doublure", "la faluche n’est pas un sac à main"), 1, 3, "local"),
            "dijon-pharma-3": (
                "The pig is always upright because, according to the source, there is no hazing in pharmacy.",
                ("Cochon toujours à l’endroit", "car il n’y a pas de bizutage en pharma"), 3, 3, "local"),
            "dijon-medecine-5": (
                "The CEMD ribbon is purple satin in tribute to Corpo Bio, which hosted them in its premises for several years.",
                ("satin violet", "hommage à la corpo bio", "pendant plusieurs années"), 5, 5, "local"),
            "dijon-medecine-21": (
                "The pig is always upside down because, according to the source, everyone is integrated.",
                ("cochon est toujours à l’envers", "car tout le monde est intégrée"), 12, 5, "local"),
            "dijon-sage-femmes-3": (
                "The cross ribbon uses the colours of midwifery and of the cities that first inducted the cross holders; the source names Montpellier and any other city that inducted them.",
                ("villes qui les ont intronisé pour la première fois", "Montpellier et autre ville"), 3, 6, "review"),
        }
        self.assertEqual(len(cases), 6)
        for identifier, (english, french_phrases, number, page, status) in cases.items():
            with self.subTest(id=identifier):
                row = self.dijon[identifier]
                self.assertEqual(row["text_en"], english)
                for phrase in french_phrases:
                    self.assertIn(phrase, row["text_fr"])
                self.assertEqual((row["number"], row["source_page"], row["source_status"]), (number, page, status))
                self.assertEqual(row["source_document"], "Particularités Dijon")
                self.assertEqual(row["source_scope"], "dijon")
                self.assertEqual(row["source_edition"], "15/10/2025")

    def test_dijon_pig_orientation_motifs_do_not_merge_pharmacy_and_medicine(self):
        pharma = self.dijon["dijon-pharma-3"]["text_en"]
        medicine = self.dijon["dijon-medecine-21"]["text_en"]
        self.assertIn("always upright", pharma)
        self.assertNotIn("upside down", pharma)
        self.assertIn("no hazing in pharmacy", pharma)
        self.assertIn("always upside down", medicine)
        self.assertIn("everyone is integrated", medicine)
        self.assertNotIn("no hazing", medicine)
        self.assertIn("according to the source", pharma)
        self.assertIn("according to the source", medicine)

    def test_dijon_corpo_droit_timing_is_uncertain_and_french_source_is_preserved(self):
        row = self.dijon["dijon-corpo-droit-et-aes-6"]
        self.assertEqual(row["text_en"], "The source describes a faluchage stage before baptism, mentions one year as a newcomer followed by one year contributing to Corpo Droit, but leaves the relationship between these timings unclear. During a meal, applicants recite one or more code articles word for word and answer a motivation question; the remaining assessment takes place at baptism.")
        self.assertEqual(row["text_fr"], "Il passe par une “étape” faluchage avant le baptême ou après une année en tout que nouveau puis 1 an à contribuer à la corpo droit, les impétrants peuvent se faire faluché lors d’un repas ou ils devront notamment réciter 1 ou plusieurs articles du code par coeur au mot près et à une question de motivation. Pour le baptême ce sera le reste.")
        self.assertEqual((row["source_status"], row["source_page"], row["number"]), ("review", 3, 6))
        self.assertEqual(row["source_article"], "Corpo Droit et AES, règle 6")
        self.assertEqual(row["source_scope"], "dijon")
        self.assertEqual(row["source_edition"], "15/10/2025")
        self.assertNotIn("after a year as a newcomer and a year", row["text_en"])
        self.assertNotIn("two years", row["text_en"])

    def test_dijon_corpo_droit_review_keeps_other_editorial_reserves(self):
        review_ids = {identifier for identifier, row in self.dijon.items() if row["source_status"] == "review"}
        expected = {"dijon-corpo-droit-et-aes-6"}
        expected.update(f"dijon-sciences-humaines-lettres-et-langues-{number}" for number in (11, 12, 32, 33))
        expected.update(f"dijon-sage-femmes-{number}" for number in range(1, 8))
        self.assertEqual(review_ids, expected)
        inactive_ids = {identifier for identifier, row in self.dijon.items() if row["source_status"] == "inactive"}
        self.assertEqual(inactive_ids, {"dijon-staps-1", "dijon-staps-2", "dijon-ecole-de-commerce-1"})

    def test_dijon_sh2l_inspe_irtess_keep_quoted_uninterpreted_source_labels(self):
        cases = (
            (11, "Lettres INSPE sur satin gris armure", "“Lettres INSPE”: satin described as “gris armure” in the source."),
            (12, "Lettres IRTESS sur satin jaune", "“Lettres IRTESS”: yellow satin."),
        )
        for number, french, english in cases:
            row = self.dijon[f"dijon-sciences-humaines-lettres-et-langues-{number}"]
            with self.subTest(id=row["id"]):
                self.assertEqual(row["text_fr"], french)
                self.assertEqual(row["text_en"], english)
                self.assertTrue(row["text_en"].startswith("“Lettres "))
                self.assertNotIn("letters", row["text_en"].casefold())
                self.assertEqual((row["source_status"], row["source_page"], row["number"]), ("review", 4, number))
                self.assertEqual(row["source_section_en"], "first list")
                self.assertEqual(row["source_scope"], "dijon")
                self.assertEqual(row["source_edition"], "15/10/2025")

    def test_dijon_sh2l_scout_royalist_line_remains_unnamed(self):
        row = self.dijon["dijon-sciences-humaines-lettres-et-langues-27"]
        self.assertEqual(row["text_fr"], "Sur partie perso à l’envers : SCOUT, à l'endroit : Royaliste")
        self.assertEqual(row["text_en"], "Upside down on the personal area: Scout; upright: royalist.")
        self.assertNotIn("fleur", row["text_fr"].casefold())
        self.assertNotIn("fleur", row["text_en"].casefold())
        self.assertNotIn("lily", row["text_en"].casefold())
        self.assertEqual((row["number"], row["source_page"], row["source_status"]), (13, 4, "local"))
        self.assertEqual(row["source_section_en"], "second list, badges")

    def test_dijon_sh2l_moon_sun_keep_documentary_uncertainty(self):
        cases = ((32, 18, "Moon: retired GC, according to an uncertain note in the source.", "j’imagine"),
                 (33, 19, "Sun: retired GM, according to an uncertain note in the source.", "pareil"))
        for suffix, number, english, caveat in cases:
            row = self.dijon[f"dijon-sciences-humaines-lettres-et-langues-{suffix}"]
            with self.subTest(id=row["id"]):
                self.assertEqual(row["text_en"], english)
                self.assertIn(caveat, row["text_fr"])
                self.assertEqual((row["number"], row["source_page"], row["source_status"]), (number, 4, "review"))
                self.assertEqual(row["source_section_en"], "second list, badges")


if __name__ == "__main__":
    unittest.main()
