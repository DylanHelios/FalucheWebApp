"""Manual integration recipe, ONLY for an empty, isolated disposable server.

Not discovered by unittest. See Database/README.md for explicit opt-in.
This script never creates/drops a database and leaves its fixtures for inspection.
"""

import ipaddress
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

DATABASE = "faluche-integration-test"
MANAGED = "faluche-seed"
SEEDS = {"CatalogueItem": "catalog.json", "LocalRule": "dijon.json"}


def configuration(environ):
    """Fail before driver construction; production environment vars are ignored."""
    if environ.get("FALUCHE_NEO4J_TEST") != "1":
        raise ValueError("Refused: set FALUCHE_NEO4J_TEST=1 only for a disposable server")
    if environ.get("FALUCHE_NEO4J_TEST_DB") != DATABASE:
        raise ValueError(f"Refused: FALUCHE_NEO4J_TEST_DB must be {DATABASE}")
    uri = environ.get("FALUCHE_NEO4J_TEST_URI", "")
    parsed = urlsplit(uri)
    try:
        loopback = ipaddress.ip_address(parsed.hostname or "").is_loopback
        port = parsed.port
    except ValueError:
        loopback, port = False, None
    if (
        parsed.scheme != "bolt" or not loopback or not port
        or parsed.username or parsed.password or parsed.path
        or parsed.query or parsed.fragment
    ):
        raise ValueError("Refused: explicit numeric loopback bolt URI with port required")
    user = environ.get("FALUCHE_NEO4J_TEST_USER", "")
    password = environ.get("FALUCHE_NEO4J_TEST_PASSWORD", "")
    if not user or not password:
        raise ValueError("Refused: dedicated test user and password required")
    return uri, user, password


class DedicatedDriver:
    """Make every importer session select the dedicated database explicitly."""

    def __init__(self, driver):
        self.driver = driver
        self.session_calls = 0

    def session(self):
        self.session_calls += 1
        return self.driver.session(database=DATABASE)


def ensure(condition, message):
    # Assertions must survive python -O as well.
    if not condition:
        raise RuntimeError(message)


def managed_snapshot(driver):
    with driver.session() as session:
        return {
            (record["label"], record["id"]): {
                "element_id": record["element_id"], "properties": record["properties"]
            }
            for record in session.run(
                "MATCH (n {managed_by: $managed}) "
                "UNWIND labels(n) AS label "
                "RETURN label, n.id AS id, elementId(n) AS element_id, properties(n) AS properties",
                managed=MANAGED,
            )
        }


def run_recipe(driver, import_rows, rows_by_label):
    # No write, even a constraint, until emptiness and selected DB are confirmed.
    with driver.session() as session:
        actual = session.run("CALL db.info() YIELD name RETURN name").single()["name"]
        ensure(actual == DATABASE, f"Refused: selected database is {actual!r}")
        count = session.run("MATCH (n) RETURN count(n) AS count").single()["count"]
        ensure(count == 0, "Refused: database already contains nodes; use a fresh server")

    expected = {}
    for label, rows in rows_by_label.items():
        ensure(bool(rows), f"Refused: empty {label} seed")
        for row in rows:
            key = (label, row["id"])
            ensure(key not in expected, f"Duplicate seed ID: {key}")
            expected[key] = {key: value for key, value in row.items() if value is not None}
            expected[key]["managed_by"] = MANAGED

    def import_both():
        for label, rows in rows_by_label.items():
            import_rows(driver, label, rows)

    def check_seed(snapshot):
        ensure(set(snapshot) == set(expected), "Managed label/ID set differs from seed")
        for key, value in snapshot.items():
            ensure(value["properties"] == expected[key], f"Properties differ for {key}")

    import_both()
    first = managed_snapshot(driver)
    check_seed(first)
    import_both()
    second = managed_snapshot(driver)
    check_seed(second)
    ensure(second == first, "Second import changed node IDs or properties")

    legacy_expected = {}
    with driver.session() as session:
        for label, rows in rows_by_label.items():
            fixture_id = f"__integration_legacy_{label}"
            stale_id = f"__integration_obsolete_{label}"
            ensure((label, fixture_id) not in expected, "Legacy fixture ID collides with seed")
            ensure((label, stale_id) not in expected, "Stale fixture ID collides with seed")
            legacy_expected[(label, fixture_id)] = {"id": fixture_id, "legacy": True, "note": "keep"}
            session.run(
                f"MATCH (n:{label} {{id: $id}}) SET n.name_fr = 'stale', n.obsolete_property = true",
                id=rows[0]["id"],
            ).consume()
            session.run(
                f"CREATE (n:{label} {{id: $id, managed_by: $managed}})",
                id=stale_id, managed=MANAGED,
            ).consume()
            session.run(
                f"CREATE (n:{label} {{id: $id, legacy: true, note: 'keep'}})", id=fixture_id,
            ).consume()
        session.run(
            "MATCH (a:CatalogueItem {id: '__integration_legacy_CatalogueItem'}), "
            "(b:LocalRule {id: '__integration_legacy_LocalRule'}) CREATE (a)-[:LEGACY_TEST]->(b)"
        ).consume()

    import_both()
    reconciled = managed_snapshot(driver)
    check_seed(reconciled)
    ensure(reconciled == first, "Reconciliation failed to preserve seeded nodes and properties")
    with driver.session() as session:
        for (label, fixture_id), properties in legacy_expected.items():
            actual = session.run(
                f"MATCH (n:{label} {{id: $id}}) RETURN properties(n) AS properties", id=fixture_id,
            ).single()
            ensure(actual and actual["properties"] == properties, "Legacy node changed")
        relation_count = session.run(
            "MATCH ()-[r:LEGACY_TEST]->() RETURN count(r) AS count"
        ).single()["count"]
        ensure(relation_count == 1, "Legacy relationship changed")
        count = session.run("MATCH (n) RETURN count(n) AS count").single()["count"]
        ensure(count == len(expected) + len(legacy_expected), "Unexpected nodes remain")

    for label in rows_by_label:
        calls = driver.session_calls
        try:
            import_rows(driver, label, [])
        except ValueError:
            pass
        else:
            raise RuntimeError(f"Empty {label} seed was accepted")
        ensure(driver.session_calls == calls, "Empty seed opened a database session")
    ensure(managed_snapshot(driver) == reconciled, "Empty seed altered data")
    return {
        "database": DATABASE,
        "seed_counts": {label: len(rows) for label, rows in rows_by_label.items()},
        "checks": ["real properties", "stable IDs", "second import", "reconciliation",
                   "legacy nodes and relation", "empty seed refused before session"],
        "fixtures_left_for_inspection": True,
    }


def main():
    # Validate opt-in before importing even the network driver.
    uri, user, password = configuration(os.environ)
    from import_catalog import GraphDatabase, import_rows, load_rows

    rows = {label: load_rows(filename) for label, filename in SEEDS.items()}
    with GraphDatabase.driver(uri, auth=(user, password), connection_timeout=5) as raw:
        report = run_recipe(DedicatedDriver(raw), import_rows, rows)
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, RuntimeError) as error:
        sys.exit(str(error))
