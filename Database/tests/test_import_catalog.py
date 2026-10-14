"""Import contract checks against a small in-memory Neo4j stand-in.

The fake understands only the Cypher statements used by ``import_rows``. It
checks the importer’s intended data effects; it is not a Neo4j implementation
and does not validate Cypher parsing, transactions, constraints, or server
behavior.
"""

import re
import sys
import types
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

try:
    import neo4j  # noqa: F401
except ImportError:
    fake_neo4j = types.ModuleType("neo4j")
    fake_neo4j.GraphDatabase = object()
    fake_exceptions = types.ModuleType("neo4j.exceptions")
    fake_exceptions.Neo4jError = type("Neo4jError", (Exception,), {})
    fake_exceptions.ServiceUnavailable = type("ServiceUnavailable", (Exception,), {})
    sys.modules["neo4j"] = fake_neo4j
    sys.modules["neo4j.exceptions"] = fake_exceptions

from import_catalog import import_rows, load_rows  # noqa: E402
from validate_seed import validate  # noqa: E402


class Result:
    def __init__(self, count=0):
        self.count = count

    def consume(self):
        return None

    def single(self):
        return {"count": self.count}


class FakeNeo4jSession:
    """Model only MERGE/SET, managed-node deletion, and managed count queries."""

    def __init__(self, driver):
        self.driver = driver

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False

    def run(self, query, **params):
        self.driver.queries.append(query)
        label_match = re.search(r"\(n:([A-Za-z][A-Za-z0-9_]*)", query)
        if not label_match:
            raise AssertionError(f"Unexpected query in fake Neo4j session: {query}")
        label = label_match.group(1)

        if "CREATE CONSTRAINT" in query:
            self.driver.constraints.add((label, "id"))
            return Result()

        if "UNWIND $rows AS row MERGE" in query:
            for row in params["rows"]:
                key = (label, row["id"])
                # Neo4j's SET n = row replaces the complete property map.
                self.driver.nodes[key] = {**row, "managed_by": "faluche-seed"}
            return Result()

        if "WHERE NOT n.id IN $ids DETACH DELETE n" in query:
            seed_ids = set(params["ids"])
            obsolete = [
                key
                for key, properties in self.driver.nodes.items()
                if key[0] == label
                and properties.get("managed_by") == "faluche-seed"
                and properties.get("id") not in seed_ids
            ]
            for key in obsolete:
                del self.driver.nodes[key]
            return Result()

        if "RETURN count(n) AS count" in query:
            count = sum(
                1
                for (node_label, _), properties in self.driver.nodes.items()
                if node_label == label and properties.get("managed_by") == "faluche-seed"
            )
            return Result(count)

        raise AssertionError(f"Unexpected query in fake Neo4j session: {query}")


class FakeNeo4jDriver:
    def __init__(self, nodes=None):
        # A label + id key models Neo4j's per-label ID uniqueness for this test.
        self.nodes = dict(nodes or {})
        self.constraints = set()
        self.queries = []

    def session(self):
        return FakeNeo4jSession(self)


class ImportTests(unittest.TestCase):
    def test_catalogue_seed_reimport_keeps_all_ids_and_count(self):
        driver = FakeNeo4jDriver()
        rows = load_rows("catalog.json")

        import_rows(driver, "CatalogueItem", rows)
        first_snapshot = {key: value.copy() for key, value in driver.nodes.items()}
        import_rows(driver, "CatalogueItem", rows)

        self.assertEqual(driver.nodes, first_snapshot)
        managed = [
            properties
            for properties in driver.nodes.values()
            if properties.get("managed_by") == "faluche-seed"
        ]
        self.assertEqual(len(managed), len(rows))
        self.assertEqual({row["id"] for row in managed}, {row["id"] for row in rows})

    def test_seed_is_complete_and_import_reconciles_managed_nodes(self):
        catalogue_count, local_count = validate()
        self.assertGreater(catalogue_count, 100)
        self.assertGreater(local_count, 100)

        rows = [
            {"id": "insigne-1", "name_fr": "Insigne relu", "source_status": "verified"},
            {"id": "embleme-1", "name_fr": "Emblème relu", "image_path": None},
        ]
        legacy = {"id": "legacy-1", "name": "Old notebook node", "old_field": "keep", "legacy": True}
        driver = FakeNeo4jDriver(
            {
                ("CatalogueItem", "insigne-1"): {
                    "id": "insigne-1",
                    "name_fr": "Ancien libellé",
                    "removed_field": "must disappear",
                    "managed_by": "faluche-seed",
                },
                ("CatalogueItem", "obsolete-1"): {
                    "id": "obsolete-1",
                    "name_fr": "Retiré du seed",
                    "managed_by": "faluche-seed",
                },
                ("CatalogueItem", "legacy-1"): legacy.copy(),
            }
        )

        import_rows(driver, "CatalogueItem", rows)

        self.assertEqual(driver.nodes[("CatalogueItem", "insigne-1")], {
            **rows[0], "managed_by": "faluche-seed"
        })
        self.assertNotIn(("CatalogueItem", "obsolete-1"), driver.nodes)
        self.assertEqual(driver.nodes[("CatalogueItem", "legacy-1")], legacy)
        self.assertEqual(
            {
                key: value
                for key, value in driver.nodes.items()
                if value.get("managed_by") == "faluche-seed"
            },
            {
                ("CatalogueItem", row["id"]): {**row, "managed_by": "faluche-seed"}
                for row in rows
            },
        )

        first_snapshot = {key: value.copy() for key, value in driver.nodes.items()}
        import_rows(driver, "CatalogueItem", rows)
        self.assertEqual(driver.nodes, first_snapshot)
        self.assertIn(("CatalogueItem", "id"), driver.constraints)

    def test_empty_seed_is_rejected_before_any_database_query(self):
        legacy = {"id": "legacy-1", "name": "Keep", "legacy": True}
        driver = FakeNeo4jDriver(
            {
                ("CatalogueItem", "managed-1"): {
                    "id": "managed-1", "name_fr": "Seed", "managed_by": "faluche-seed"
                },
                ("CatalogueItem", "legacy-1"): legacy.copy(),
            }
        )

        snapshot = {key: value.copy() for key, value in driver.nodes.items()}
        with self.assertRaisesRegex(ValueError, "empty CatalogueItem seed"):
            import_rows(driver, "CatalogueItem", [])

        self.assertEqual(driver.nodes, snapshot)
        self.assertEqual(driver.queries, [])


if __name__ == "__main__":
    unittest.main()
