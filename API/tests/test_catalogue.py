"""Route contract checks with a simulated Neo4j result set."""

import json
import asyncio
import os
import sys
import tempfile
import types
import unittest
from pathlib import Path
from urllib.parse import urlencode
from unittest.mock import patch

from fastapi import HTTPException

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

# The application only calls the driver when a request reaches the database. These
# contract tests inject rows and run in environments without a Neo4j installation.
try:
    import neo4j  # noqa: F401
except ImportError:
    fake_neo4j = types.ModuleType("neo4j")
    fake_exceptions = types.ModuleType("neo4j.exceptions")
    fake_exceptions.Neo4jError = type("Neo4jError", (Exception,), {})
    fake_exceptions.ServiceUnavailable = type("ServiceUnavailable", (Exception,), {})
    fake_exceptions.ConfigurationError = type("ConfigurationError", (Exception,), {})
    fake_neo4j.GraphDatabase = types.SimpleNamespace(driver=lambda *args, **kwargs: None)
    sys.modules["neo4j"] = fake_neo4j
    sys.modules["neo4j.exceptions"] = fake_exceptions

from routes import catalogue  # noqa: E402
from models import CatalogueEntry, DijonEntry  # noqa: E402
from main import app  # noqa: E402
from database.ConnectionNeo4J import ConnectionNeo4j  # noqa: E402


def asgi_get(path: str, query: dict | None = None) -> tuple[int, object]:
    """Issue one in-process HTTP request through FastAPI's ASGI interface."""
    query_string = urlencode(query or {}).encode("ascii")
    path_bytes = path.encode("ascii")
    scope = {
        "type": "http", "asgi": {"version": "3.0", "spec_version": "2.3"},
        "http_version": "1.1", "method": "GET", "scheme": "http",
        "path": path, "raw_path": path_bytes, "query_string": query_string,
        "root_path": "", "headers": [], "client": ("testclient", 123),
        "server": ("testserver", 80),
    }
    messages = []
    request_sent = False

    async def receive():
        nonlocal request_sent
        if request_sent:
            return {"type": "http.disconnect"}
        request_sent = True
        return {"type": "http.request", "body": b"", "more_body": False}

    async def send(message):
        messages.append(message)

    # This sandbox cannot start Python worker threads (asyncio.to_thread also
    # blocks here). Keep FastAPI's ASGI routing, validation and serialization,
    # while calling the mocked synchronous endpoint inline.
    async def run_endpoint_inline(sync_callable, *args, **kwargs):
        return sync_callable(*args, **kwargs)

    with patch("fastapi.routing.run_in_threadpool", new=run_endpoint_inline):
        asyncio.run(app(scope, receive, send))
    response = next(message for message in messages if message["type"] == "http.response.start")
    body = b"".join(message.get("body", b"") for message in messages if message["type"] == "http.response.body")
    return response["status"], json.loads(body) if body else None


ITEM = {
    "id": "insigne-autodecerne-bacchus-troue", "kind": "insigne",
    "category": "autodecerne", "name_fr": "Bacchus troué",
    "name_en": "Pierced Bacchus", "meaning_fr": "Abstème",
    "meaning_en": "Abstainer", "image_path": None,
    "source_document": "Code national de la Faluche",
    "source_edition": "137e anniversaire (2025)",
    "source_scope": "national", "source_status": "current",
    "source_article": "VIII",
}


class CatalogueHttpTests(unittest.TestCase):
    def test_dijon_http_returns_all_localized_references_and_original_french(self):
        seed_path = Path(__file__).resolve().parents[2] / "Database" / "seed" / "dijon.json"
        rows = json.loads(seed_path.read_text(encoding="utf-8"))
        for language in ("fr", "en"):
            with self.subTest(language=language), patch.object(catalogue.neo4jDB, "run_query", return_value=[{"item": row} for row in rows]):
                status, response = asgi_get("/api/dijon", {"lang": language})
                self.assertEqual(status, 200)
                self.assertEqual(len(response), 130)
                for original, published in zip(rows, response):
                    self.assertEqual(published["source"]["article"], original[f"source_article_{language}"])
                    self.assertEqual(published["source"]["articleOriginal"], original["source_article"])
                    self.assertEqual(published["source"]["page"], original["source_page"])
                    self.assertEqual(published["source"]["scope"], "dijon")
                    self.assertEqual(published["source"]["edition"], "15/10/2025")
                    self.assertEqual(published["text"], original[f"text_{language}"])
                self.assertEqual(len({item["source"]["article"] for item in response}), 130)

    def test_national_provenance_is_not_replaced_by_local_reference_fields(self):
        for language in ("fr", "en"):
            with patch.object(catalogue.neo4jDB, "run_query", return_value=[{"item": ITEM}]):
                status, response = asgi_get("/api/insignes", {"lang": language})
            self.assertEqual(status, 200)
            self.assertEqual(response[0]["source"]["article"], "VIII")
            self.assertIsNone(response[0]["source"]["articleOriginal"])
            self.assertEqual(response[0]["source"]["scope"], "national")

    def test_asgi_http_validation_routing_and_response_model(self):
        with patch.object(catalogue.neo4jDB, "run_query", return_value=[{"item": ITEM}]) as query:
            status, body = asgi_get("/api/insignes", {"lang": "en"})
        self.assertEqual(status, 200)
        self.assertEqual(body[0]["name"], "Pierced Bacchus")
        self.assertEqual(body[0]["source"]["article"], "VIII")
        self.assertEqual(query.call_count, 1)

        status, body = asgi_get("/api/insignes", {"lang": "xx"})
        self.assertEqual(status, 422)
        self.assertIn("detail", body)

        status, body = asgi_get("/api/insignes/unknown")
        self.assertEqual(status, 404)
        self.assertEqual(body["detail"], "Catégorie inconnue")

    def test_catalogue_is_localized_and_category_is_validated(self):
        with patch.object(catalogue.neo4jDB, "run_query", return_value=[{"item": ITEM}]) as query:
            response = catalogue.get_insignes_category("autodecerne", "en")
        self.assertEqual(response[0]["name"], "Pierced Bacchus")
        self.assertEqual(response[0]["source"]["article"], "VIII")
        self.assertEqual(query.call_args.args[1]["category"], "autodecerne")
        with self.assertRaises(HTTPException) as invalid:
            catalogue.get_insignes_category("inconnue", "fr")
        self.assertEqual(invalid.exception.status_code, 404)

    def test_historical_category_and_iconography_are_exposed_with_provenance(self):
        seed_path = Path(__file__).resolve().parents[2] / "Database" / "seed" / "catalog.json"
        rows = json.loads(seed_path.read_text(encoding="utf-8"))
        historical = next(row for row in rows if row["category"] == "historique")
        camel = next(row for row in rows if row["id"] == "insigne-autodecerne-chameau-a-l-endroit")
        with patch.object(catalogue.neo4jDB, "run_query", return_value=[{"item": historical}]):
            status, response = asgi_get("/api/insignes/historique", {"lang": "fr"})
        self.assertEqual(status, 200)
        self.assertEqual(response[0]["source"]["status"], "historical")
        with patch.object(catalogue.neo4jDB, "run_query", return_value=[{"item": camel}]):
            status, response = asgi_get("/api/insignes/autodecerne", {"lang": "en"})
        self.assertEqual(status, 200)
        self.assertIn("dromedary", response[0]["iconography"])
        self.assertIn("1994", response[0]["iconographySource"])

    def test_empty_result_and_database_failure_are_distinct(self):
        with patch.object(catalogue.neo4jDB, "run_query", return_value=[]):
            self.assertEqual(catalogue.get_emblemes_material("satin", "fr"), [])
        with patch.object(catalogue.neo4jDB, "run_query", side_effect=catalogue.ServiceUnavailable("offline")):
            with self.assertRaises(HTTPException) as failure:
                catalogue.get_emblemes("fr")
        self.assertEqual(failure.exception.status_code, 503)
        self.assertEqual(failure.exception.detail, "Base de données indisponible")

    def test_missing_neo4j_configuration_is_reported_as_service_unavailable(self):
        with patch.object(catalogue.neo4jDB, "run_query", side_effect=ValueError("Configuration Neo4j manquante")):
            with self.assertRaises(HTTPException) as failure:
                catalogue.get_emblemes("fr")
        self.assertEqual(failure.exception.status_code, 503)
        self.assertEqual(failure.exception.detail, "Configuration de la base de données invalide")

    def test_empty_connection_configuration_fails_before_driver_creation(self):
        with patch.dict(os.environ, {"NEO4J_URI": "", "NEO4J_USER": "", "NEO4J_PASSWORD": ""}):
            connection = ConnectionNeo4j()
            with patch("database.ConnectionNeo4J.GraphDatabase.driver") as driver:
                with self.assertRaisesRegex(ValueError, "Configuration Neo4j manquante"):
                    connection.connect()
            driver.assert_not_called()

    def test_invalid_neo4j_uri_is_reported_without_leaking_configuration(self):
        with patch.object(
            catalogue.neo4jDB,
            "run_query",
            side_effect=catalogue.ConfigurationError("invalid bolt://private-user:secret@host"),
        ):
            with self.assertRaises(HTTPException) as failure:
                catalogue.get_insignes("fr")
        self.assertEqual(failure.exception.status_code, 503)
        self.assertEqual(failure.exception.detail, "Configuration de la base de données invalide")
        self.assertNotIn("secret", failure.exception.detail)

    def test_cors_defaults_are_limited_to_local_frontend_origins(self):
        cors = next(middleware for middleware in app.user_middleware if middleware.cls.__name__ == "CORSMiddleware")
        origins = cors.kwargs["allow_origins"]
        self.assertIn("http://127.0.0.1:3000", origins)
        self.assertIn("http://localhost:4173", origins)
        self.assertNotIn("*", origins)

    def test_dijon_scope_and_image_safety(self):
        local = {
            "id": "dijon-general-1", "group_fr": "Particularités Générales",
            "group_en": "General particularities", "text_fr": "Texte",
            "text_en": "Text", "source_document": "Particularités Dijon",
            "source_edition": "15/10/2025", "source_scope": "dijon",
            "source_status": "local", "source_page": 1,
        }
        with patch.object(catalogue.neo4jDB, "run_query", return_value=[{"item": local}]):
            response = catalogue.get_dijon("en")
        self.assertEqual(response[0]["group"], "General particularities")
        with tempfile.TemporaryDirectory() as temp_dir:
            with patch.object(catalogue, "IMAGE_ROOT", Path(temp_dir)), patch.object(
                catalogue.neo4jDB, "run_query", return_value=[{"path": "../outside.png"}]
            ):
                with self.assertRaises(HTTPException) as invalid_image:
                    catalogue.get_image("test")
                self.assertEqual(invalid_image.exception.status_code, 404)

    def test_all_published_seed_rows_match_api_models_in_both_languages(self):
        database_root = Path(__file__).resolve().parents[2] / "Database" / "seed"
        seed = json.loads((database_root / "catalog.json").read_text(encoding="utf-8"))
        local_rules = json.loads((database_root / "dijon.json").read_text(encoding="utf-8"))

        def seeded_query(query, params=None):
            if "LocalRule" in query:
                return [{"item": row} for row in local_rules]
            params = params or {}
            return [
                {"item": row} for row in seed
                if row["kind"] == params["kind"]
                and (params.get("category") is None or row["category"] == params["category"])
            ]

        with patch.object(catalogue.neo4jDB, "run_query", side_effect=seeded_query):
            for language in ("fr", "en"):
                insignes = catalogue.get_insignes(language)
                emblemes = catalogue.get_emblemes(language)
                dijon = catalogue.get_dijon(language)
                self.assertEqual(len(insignes), sum(row["kind"] == "insigne" for row in seed))
                self.assertEqual(len(emblemes), sum(row["kind"] == "embleme" for row in seed))
                self.assertEqual(len(dijon), len(local_rules))
                for row in insignes + emblemes:
                    CatalogueEntry.model_validate(row)
                for row in dijon:
                    DijonEntry.model_validate(row)

                for category in catalogue.INSIGNE_CATEGORIES:
                    rows = catalogue.get_insignes_category(category, language)
                    for row in rows:
                        CatalogueEntry.model_validate(row)
                for material in catalogue.MATERIALS:
                    rows = catalogue.get_emblemes_material(material, language)
                    for row in rows:
                        CatalogueEntry.model_validate(row)


if __name__ == "__main__":
    unittest.main()
