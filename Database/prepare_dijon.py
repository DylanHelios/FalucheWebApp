"""Transcribe the numbered Dijon rules and their reviewed English summaries.

The PDF is the French source. This generator requires pdftotext; the committed JSON
is used at runtime, so the application itself does not need a PDF dependency.
"""

import json
import re
import subprocess
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PDF = ROOT / "Particularités Dijon.pdf"
OUT = ROOT / "Database" / "seed" / "dijon.json"

GROUPS = {
    "Particularités Générales": "General particularities",
    "Sciences Techniques": "Technical sciences",
    "IUT": "IUT",
    "Corpo Bio": "Biology student association",
    "Corpo Droit et AES": "Law and AES student association",
    "ADD": "Dijon Law Association (ADD)",
    "Pharma": "Pharmacy",
    "Sciences Humaines, Lettres et Langues": "Humanities, literature and languages",
    "Médecine": "Medicine",
    "Sciences Économique et Gestion": "Economics and management",
    "Sage Femmes": "Midwifery",
    "STAPS": "Sports studies",
    "Ecole de commerce": "Business school",
}

# These list qualifiers disambiguate restarted printed numbering. Apart from
# Corpo Bio, they are editorial landmarks, not headings printed in the PDF.
SECTIONS = {
    "Corpo Bio": (7, ("particularités officielles", "official particularities"),
                  ("particularités non officielles", "unofficial particularities")),
    "Sciences Humaines, Lettres et Langues": (14, ("première liste", "first list"),
                                            ("seconde liste, insignes", "second list, badges")),
    "Médecine": (9, ("première liste", "first list"),
                 ("seconde liste, insignes", "second list, badges")),
}
NOTES = {
    "Sciences Techniques": ("note complémentaire", "supplementary note"),
    "IUT": ("note introductive", "introductory note"),
    "Pharma": ("note non officielle", "unofficial note"),
}


def reference_fields(group: str, number: int, position: int | None = None) -> dict:
    """Preserve the canonical FR locator and create explicit display translations."""
    section_fr = section_en = None
    if number and group in SECTIONS:
        if position is None:
            raise ValueError(f"Missing list position for {group}")
        boundary, first, second = SECTIONS[group]
        section_fr, section_en = first if position <= boundary else second
    ending_fr, ending_en = (f"règle {number}", f"rule {number}") if number else NOTES[group]
    return {
        "source_article": f"{group}, règle {number}" if number else f"{group}, note complémentaire",
        "source_article_fr": ", ".join(filter(None, (group, section_fr, ending_fr))),
        "source_article_en": ", ".join(filter(None, (GROUPS[group], section_en, ending_en))),
        "source_section_fr": section_fr,
        "source_section_en": section_en,
    }

# English summaries are aligned to each numbered rule, in the PDF's order.
EN = {
    "Particularités Générales": [
        "Velvet ribbons except for the elected representative's ribbon. At the 101st anniversary of the faluche, Dijon hosted the États généraux de la faluche; according to the legend, the event was so successful that the weaving towns decided to give Dijon velvet ribbons.",
        "No pachyderm badge is awarded; the Dijon crest is considered sufficient.",
        "Province emblem: a taste-vin, worn as a badge or hanging at the back of the faluche, and a snail on the Burgundy province ribbon.",
        "Scissors are a reprimand awarded to a faluchard who did not sew the ribbons onto their faluche or who sewed someone else's faluche.",
        "There are two science communities: Corpo Bio and Technical Sciences with IUT.",
        "There are two law communities: Corpo Droit and the Dijon Law Association (ADD).",
        "Seahorse: slept with a goddaughter or godfather.",
        "Whale: slept with a godson or godmother.",
        "Fox: sexual encounter within the faluchard family.",
    ],
    "IUT": [
        "Computer science: purple trim and the letters IUT iq.",
        "Multimedia and internet professions: blue trim and IUT mmi.",
        "Business and administration management: orange trim and IUT gea.",
        "Administrative and commercial management: salmon trim and IUT gaco.",
        "Biological engineering: green trim and IUT bio.",
        "Information and communication: yellow trim and IUT info com.",
        "Mechanical and production engineering (GMP): brown trim, the letters IUT, a hammer and a mallet.",
    ],
    "Corpo Bio": [
        "The GC wears no cross but a pointed purple satin ribbon with large GC letters in crossed oak and laurel palms.",
        "Territorial and national federation ribbons run front to back for administrators, otherwise only halfway.",
        "No discipline initials appear in the crossed oak and laurel palms.",
        "The potager is not used.",
        "Crosses always remain on the right.",
        "The elected representative's ribbon bears one badge per year of the mandate and is sewn in a “queue de rat” arrangement, all the way to the back of the faluche.",
        "The GM chooses their successor and GC or GCs.",
        "Unofficial: the Corpo Bio ribbon is centred from front to back.",
        "Unofficial: sewing follows association membership, without bends; the source adds “before the 105th, like their code”.",
    ],
    "Corpo Droit et AES": [
        "There is no GC.",
        "Sewing follows association membership, without bends.",
        "The Corpo Droit ribbon is centred from front to back: from the front to the middle of the skull for an active member; from front to back, with a break in the middle, for a board member.",
        "The elected ribbon bears one badge per mandate year.",
        "GMs retain their position for life but move the cross to the other side.",
        "The source describes a faluchage stage before baptism, mentions one year as a newcomer followed by one year contributing to Corpo Droit, but leaves the relationship between these timings unclear. During a meal, applicants recite one or more code articles word for word and answer a motivation question; the remaining assessment takes place at baptism.",
        "There is no baptism bottle.",
        "AES: green satin, less dark than STAPS green and lighter than the national green satin.",
        "The bee sits on purple trim.",
        "Stars are placed at the end of the academic year.",
        "Only the elected ribbon, cross and taste-vin may hang from the faluche.",
        "Prospective members may ask for godparents only within Corpo Droit.",
    ],
    "ADD": [
        "Applicants must know La Bourguignonne, the Jurists' anthem and ten other bawdy songs.",
        "Only the cross, elected ribbon and reasonable adoption ribbons may hang from the faluche.",
        "Sewing follows association membership without bends; the ADD ribbon is centred.",
        "The elected ribbon hangs only at the back of the faluche.",
        "Seahorse: slept with someone from their faluchard family.",
        "The codum is validated when the cross is passed, before baptism.",
        "The GM chooses their successor.",
    ],
    "Pharma": [
        "No lining: the faluche is not a handbag.",
        "Discontinued or abandoned programmes are placed at the back of the faluche, because the past is behind us.",
        "The pig is always upright because, according to the source, there is no hazing in pharmacy.",
        "The group states that it does not follow the national code.",
        "There is no palm at the end of a cycle.",
        "No nickname is awarded at the end of baptism; a nickname may be added after a request to the GM and buying back the letters from other faluchards who wear them on their circular ribbon.",
    ],
    "Sciences Humaines, Lettres et Langues": [
        "Psychology: satin one-third purple and two-thirds yellow.",
        "Sociology: satin half purple and half yellow.",
        "History: helmeted Athena on satin described in the source as “jaune pisseux” (urine-yellow).",
        "Geography: satin half purple and half yellow.",
        "Art history and archaeology: sphinx head on yellow satin.",
        "LEA: open book and quill, large LEA letters and sphinx head.",
        "LLCE: large LLCE letters with open book and quills.",
        "The codum is checked when the crosses are passed; however, some questions are asked at baptism, along with a reading of the faluche.",
        "The potager is not recognised.",
        "Food studies: crossed fork and ear of wheat on purple satin.",
        "“Lettres INSPE”: satin described as “gris armure” in the source.",
        "“Lettres IRTESS”: yellow satin.",
        "Notarial school: sword and scales on black and red satin.",
        "An awarded-badge area is located at the front right.",
        "Bee: meticulous person.", "Eagle: love of aviation.", "Anchor: love of the sea.",
        "Sailboat: love of sailing.", "Camera: love of photography.",
        "Football: love of team sports.", "Racket: love of individual sports.",
        "Flask and retort: at least one year as a laboratory worker.",
        "Squirrel: business founder.", "Snail: slow person.",
        "Broken horseshoe on black trim: unlucky person.",
        "Fleur-de-lys on a city ribbon: royal city.",
        "Upside down on the personal area: Scout; upright: royalist.",
        "Grizzly bear: bad temper.", "Taste-vin on the personal area: wine connoisseur.",
        "Bull: prolific lover, on a pink ribbon for a girl and a blue ribbon for a boy, as stated in the source.",
        "Funnel: upside down, unfashionable; upright, water drinker (imposed).",
        "Moon: retired GC, according to an uncertain note in the source.",
        "Sun: retired GM, according to an uncertain note in the source.",
        "Zero: vomited before midnight.",
        "Champagne bottle on the province ribbon: person from Champagne.",
    ],
    "Médecine": [
        "The circular ribbon is burgundy velvet rather than red.",
        "Sewing is chiral and association-based.",
        "A nickname is not awarded at baptism but may be received later.",
        "Everyone wears the CEMD ribbon; only board members add the letters.",
        "The CEMD ribbon is purple satin in tribute to Corpo Bio, which hosted them in its premises for several years.",
        "The Grand Bourreau handles applicants' drinks and sanction potion; at the end of the mandate they may choose whether to move the cross to the left.",
        "The active cross is on the right and moves to the left when the mandate passes.",
        "No scythe: the source explains that every good medical student has already witnessed a death during a shift.",
        "No diploma palm; it is replaced by a skull on crossed femurs.",
        "Pigeon: uncouth person.",
        "Cherub: still a child, must prove themselves. No other badges may be received until the cross holders give their approval; the cherub is then turned upside down.",
        "Teddy bear under a star on the circular ribbon: shift in a children's hospital.",
        "Star on the personal area: exceptional deed.",
        "Sparrowhawk on the personal area: opportunist.",
        "Star and lightning bolt upright: love of technology, computing and electricity.",
        "Star and lightning bolt upside down: hatred of electricity.",
        "Broom on an association ribbon: end-of-evening cleaner.",
        "Upside-down broom on the personal area: end-of-evening mess.",
        "Seahorse: slept with a godparent or godchild.",
        "Bordeaux bottle: a year of certified drunken episodes.",
        "The pig is always upside down because, according to the source, everyone is integrated.",
        "Crossed scythes: car accident with a hospitalised passenger and positive alcohol test.",
        "Mussel: strong body odour.", "Taste-vin: wine connoisseur.",
        "Zero: alcohol-related reprimand for getting drunk before midnight or being overbearing or annoying while intoxicated.", "Football: love of team sports.",
    ],
    "Sciences Économique et Gestion": [
        "A squirrel replaces Mercury's caduceus on orange satin as the discipline emblem.",
        "The moon and sun are not awarded automatically at the end of a mandate, but only for a “highly honourable” mandate; they are awarded by the GM or GC to their predecessor.",
        "The GC wears a pointed orange satin ribbon with large GC letters.",
        "The GM awards the taste-vin one year after baptism as a sign of independence.",
        "Bacchus, treble clef and bat are not awarded.",
        "The cross never changes sides because the role is considered lifelong.",
    ],
    "Sage Femmes": [
        "Midwives' anthem.", "Braid associated with Montpellier, Nîmes and Saint-Étienne.",
        "The cross ribbon uses the colours of midwifery and of the cities that first inducted the cross holders; the source names Montpellier and any other city that inducted them.",
        "Upside-down comedy mask: drama queen.",
        "Upside-down anchor: protection, referring to an intrauterine device.",
        "Snake: sharp tongue.", "Whip: interest in sadomasochism.",
    ],
    "STAPS": [
        "An additional baptism exercise is called the Sportum.",
        "The GM decides where their successor wears the cross.",
    ],
    "Ecole de commerce": [
        "Applicants offer a godparent braid to their godparents.",
    ],
}


def slug(value: str) -> str:
    ascii_value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", ascii_value).strip("-")


def extract() -> list[dict]:
    content = subprocess.check_output(["pdftotext", "-layout", str(PDF), "-"], text=True)
    result = []
    group = None
    status = "local"
    current = None

    def flush():
        nonlocal current
        if current:
            current["text_fr"] = re.sub(r"\s+", " ", current["text_fr"]).strip()
            result.append(current)
            current = None

    for page, body in enumerate(content.split("\f")[:-1], 1):
        for raw in body.splitlines():
            line = raw.strip().replace("\u200b", "")
            if not line:
                continue
            if line in GROUPS:
                flush()
                group = line
                status = "review" if group == "Sage Femmes" else "inactive" if group in {"STAPS", "Ecole de commerce"} else "local"
                continue
            if line.startswith("Particu officielle"):
                flush(); status = "official"; continue
            if line.startswith("Particu non officielle"):
                flush(); status = "unofficial"; continue
            # An unnumbered paragraph ends the preceding numbered rule. Its
            # wrapped continuation must never be appended to that rule. The IUT
            # PS is outside the introduction/rules, and the Pharma unofficial
            # horse note is published once by the existing extra below.
            if line.startswith(("PS :", "Non officiel", "A revoir")):
                flush()
                continue
            match = re.match(r"^(\d+)\.\s*(.*)", line)
            if match and group in EN:
                flush()
                current = {"group_fr": group, "group_en": GROUPS[group], "number": int(match.group(1)),
                           "text_fr": match.group(2), "source_page": page, "source_status": status}
            elif current and group in EN:
                current["text_fr"] += " " + line
        flush()

    by_group = {name: [] for name in EN}
    for row in result:
        by_group[row["group_fr"]].append(row)
    for group_name, rows in by_group.items():
        if len(rows) != len(EN[group_name]):
            raise ValueError(f"{group_name}: {len(rows)} French rules versus {len(EN[group_name])} translations")
        for i, row in enumerate(rows, 1):
            if (group_name == "Sciences Humaines, Lettres et Langues" and i in {11, 12, 32, 33}) or (group_name == "Corpo Droit et AES" and i == 6):
                row["source_status"] = "review"
            row.update({
                "id": f"dijon-{slug(group_name)}-{i}",
                "city": "Dijon", "text_en": EN[group_name][i - 1],
                "source_document": "Particularités Dijon", "source_edition": "15/10/2025",
                "source_scope": "dijon", "sort_order": result.index(row),
                **reference_fields(group_name, row["number"], i),
            })
    extras = [
        ("Sciences Techniques", "Pas de particularité.", "No particularity is listed.", 1, "local"),
        ("IUT", "Le circulaire de satin blanc porte un liseré de satin aux couleurs de la discipline étudiée à Dijon, les lettres IUT et les initiales de la discipline (sauf GMP).", "The white satin circular ribbon has a trim in the studied discipline's colour, the letters IUT and the discipline's initials (except GMP).", 1, "local"),
        ("Pharma", "Tête de cheval sur la partie personnelle : amour de l'équitation.", "Horse's head on the personal area: love of horse riding.", 3, "unofficial"),
    ]
    for group_name, fr, en, page, rule_status in extras:
        result.append({
            "id": f"dijon-{slug(group_name)}-extra",
            "city": "Dijon", "group_fr": group_name, "group_en": GROUPS[group_name],
            "number": 0, "text_fr": fr, "text_en": en,
            "source_page": page, "source_status": rule_status,
            "source_document": "Particularités Dijon", "source_edition": "15/10/2025",
            "source_scope": "dijon", "sort_order": len(result),
            **reference_fields(group_name, 0),
        })
    group_order = {name: position for position, name in enumerate(GROUPS)}
    result.sort(key=lambda row: (group_order[row["group_fr"]], row["sort_order"] if row["number"] else -1))
    for position, row in enumerate(result):
        row["sort_order"] = position
    return result


if __name__ == "__main__":
    rows = extract()
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(rows)} Dijon rules to {OUT}")
