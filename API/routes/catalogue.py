import os
from pathlib import Path

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import FileResponse
from neo4j.exceptions import ConfigurationError, Neo4jError, ServiceUnavailable

from database.dbNeo4J import neo4jDB
from models import CatalogueEntry, DijonEntry

router = APIRouter(prefix="/api", tags=["Catalogue"])

INSIGNE_CATEGORIES = {
    "autodecerne": "autodecerne",
    "autodecerné": "autodecerne",
    "circulaire": "circulaire",
    "croix": "gm",
    "gm": "gm",
    "partenaire": "partenaire",
    "elu": "elu",
    "ruban d'élu": "elu",
    "region": "region",
    "régional": "region",
    "potager": "potager",
    "historique": "historique",
}
MATERIALS = {"satin": "satin", "velour": "velours", "velours": "velours", "variable": "variable"}
IMAGE_ROOT = Path(os.getenv("FALUCHE_IMAGE_ROOT", Path(__file__).resolve().parents[2] / "Database" / "images")).resolve()


def _query(query: str, params: dict | None = None) -> list[dict]:
    try:
        return neo4jDB.run_query(query, params)
    except (ConfigurationError, ValueError) as exc:
        raise HTTPException(status_code=503, detail="Configuration de la base de données invalide") from exc
    except (Neo4jError, ServiceUnavailable, OSError) as exc:
        raise HTTPException(status_code=503, detail="Base de données indisponible") from exc


def _source(row: dict, lang: str = "fr") -> dict:
    return {
        "document": row["source_document"],
        "edition": row["source_edition"],
        "article": row.get(f"source_article_{lang}", row.get("source_article")),
        "articleOriginal": row.get("source_article") if row["source_scope"] == "dijon" else None,
        "page": row.get("source_page"),
        "scope": row["source_scope"],
        "status": row.get("source_status", "current"),
    }


def _catalogue(kind: str, lang: str, category: str | None = None) -> list[dict]:
    rows = _query(
        """MATCH (n:CatalogueItem {kind: $kind})
           WHERE $category IS NULL OR n.category = $category
           RETURN properties(n) AS item ORDER BY n.category, n.name_fr""",
        {"kind": kind, "category": category},
    )
    result = []
    for record in rows:
        item = record["item"]
        result.append({
            "id": item["id"],
            "name": item[f"name_{lang}"],
            "meaning": item.get(f"meaning_{lang}"),
            "category": item["category"],
            "discipline": item.get(f"discipline_{lang}"),
            "material": item.get("material"),
            "colors": item.get(f"colors_{lang}", []),
            "placement": item.get(f"placement_{lang}"),
            "award": item.get(f"award_{lang}"),
            "iconography": item.get(f"iconography_{lang}"),
            "iconographySource": item.get("iconography_source"),
            "imageUrl": f"/api/images/{item['id']}" if item.get("image_path") else None,
            "source": _source(item, lang),
        })
    return result


@router.get("/insignes", response_model=list[CatalogueEntry])
def get_insignes(lang: str = Query("fr", pattern="^(fr|en)$")) -> list[dict]:
    return _catalogue("insigne", lang)


@router.get("/insignes/{category}", response_model=list[CatalogueEntry])
def get_insignes_category(category: str, lang: str = Query("fr", pattern="^(fr|en)$")) -> list[dict]:
    canonical = INSIGNE_CATEGORIES.get(category.casefold())
    if canonical is None:
        raise HTTPException(status_code=404, detail="Catégorie inconnue")
    return _catalogue("insigne", lang, canonical)


@router.get("/emblemes", response_model=list[CatalogueEntry])
def get_emblemes(lang: str = Query("fr", pattern="^(fr|en)$")) -> list[dict]:
    return _catalogue("embleme", lang)


@router.get("/emblemes/{material}", response_model=list[CatalogueEntry])
def get_emblemes_material(material: str, lang: str = Query("fr", pattern="^(fr|en)$")) -> list[dict]:
    canonical = MATERIALS.get(material.casefold())
    if canonical is None:
        raise HTTPException(status_code=404, detail="Matière inconnue")
    return _catalogue("embleme", lang, canonical)


@router.get("/dijon", response_model=list[DijonEntry])
def get_dijon(lang: str = Query("fr", pattern="^(fr|en)$")) -> list[dict]:
    rows = _query("MATCH (n:LocalRule {city: 'Dijon'}) RETURN properties(n) AS item ORDER BY n.sort_order")
    return [{
        "id": (item := record["item"])["id"],
        "group": item[f"group_{lang}"],
        "text": item[f"text_{lang}"],
        "source": _source(item, lang),
    } for record in rows]


@router.get("/images/{item_id}")
def get_image(item_id: str):
    rows = _query("MATCH (n:CatalogueItem {id: $id}) RETURN n.image_path AS path LIMIT 1", {"id": item_id})
    if not rows or not rows[0]["path"]:
        raise HTTPException(status_code=404, detail="Image absente")
    path = (IMAGE_ROOT / rows[0]["path"]).resolve()
    if not path.is_relative_to(IMAGE_ROOT) or not path.is_file():
        raise HTTPException(status_code=404, detail="Image absente")
    return FileResponse(path)
