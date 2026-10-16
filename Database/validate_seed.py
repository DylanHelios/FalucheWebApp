"""Validate the published, versioned catalogue before importing it."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SEED = ROOT / "seed"
ALLOWED_CATEGORIES = {
    "insigne": {"autodecerne", "circulaire", "gm", "partenaire", "elu", "region", "potager", "historique"},
    "embleme": {"satin", "velours", "variable"},
}


def validate() -> tuple[int, int]:
    catalogue = json.loads((SEED / "catalog.json").read_text(encoding="utf-8"))
    dijon = json.loads((SEED / "dijon.json").read_text(encoding="utf-8"))
    seen = set()
    dijon_references = set()
    for row in catalogue:
        if row["id"] in seen:
            raise ValueError(f"Duplicate ID: {row['id']}")
        seen.add(row["id"])
        if row["category"] not in ALLOWED_CATEGORIES[row["kind"]]:
            raise ValueError(f"Invalid category: {row['id']}")
        for field in ("name_fr", "name_en", "source_document", "source_edition", "source_article"):
            if not row.get(field):
                raise ValueError(f"Missing {field}: {row['id']}")
        if row.get("meaning_fr") and not row.get("meaning_en"):
            raise ValueError(f"Missing English meaning: {row['id']}")
        if row.get("placement_fr") and not row.get("placement_en"):
            raise ValueError(f"Missing English placement: {row['id']}")
        if row.get("award_fr") and not row.get("award_en"):
            raise ValueError(f"Missing English award: {row['id']}")
        if bool(row.get("iconography_fr")) != bool(row.get("iconography_en")) or bool(row.get("iconography_fr")) != bool(row.get("iconography_source")):
            raise ValueError(f"Incomplete iconography note: {row['id']}")
        if row.get("image_path") and not (ROOT / "images" / row["image_path"]).is_file():
            raise ValueError(f"Missing image: {row['id']}")
        if row["source_scope"] != "national" or "137" not in row["source_edition"]:
            raise ValueError(f"Invalid national source: {row['id']}")
        if row["category"] == "historique" and row["source_status"] != "historical":
            raise ValueError(f"Historical badge marked current: {row['id']}")
    for row in dijon:
        if row["id"] in seen:
            raise ValueError(f"Duplicate ID: {row['id']}")
        seen.add(row["id"])
        for field in ("group_fr", "group_en", "text_fr", "text_en", "source_page", "source_article", "source_article_fr", "source_article_en"):
            if not row.get(field):
                raise ValueError(f"Missing {field}: {row['id']}")
        if row["source_scope"] != "dijon" or row["source_edition"] != "15/10/2025":
            raise ValueError(f"Invalid Dijon source: {row['id']}")
        reference = row["source_article_fr"]
        if reference in dijon_references:
            raise ValueError(f"Ambiguous Dijon reference: {row['id']}")
        dijon_references.add(reference)
        for lang in ("fr", "en"):
            if not row[f"source_article_{lang}"].startswith(row[f"group_{lang}"] + ", "):
                raise ValueError(f"Reference/group mismatch: {row['id']}")
        if bool(row.get("source_section_fr")) != bool(row.get("source_section_en")):
            raise ValueError(f"Missing bilingual section: {row['id']}")
        if row["number"]:
            if not row["source_article_fr"].endswith(f"règle {row['number']}") or not row["source_article_en"].endswith(f"rule {row['number']}"):
                raise ValueError(f"Incorrect printed number: {row['id']}")
        elif "rule 0" in row["source_article_en"] or "règle 0" in row["source_article_fr"]:
            raise ValueError(f"Numbered supplementary note: {row['id']}")
    current_names = {(row["category"], row["name_fr"]) for row in catalogue if row["source_status"] == "current"}
    if ("autodecerne", "Chouette") in current_names or ("autodecerne", "Pendu") in current_names:
        raise ValueError("Former or disputed badges marked current")
    return len(catalogue), len(dijon)


if __name__ == "__main__":
    count_catalogue, count_dijon = validate()
    print(f"Validated {count_catalogue} national entries and {count_dijon} Dijon rules")
