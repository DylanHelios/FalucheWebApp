"""Idempotently load the reviewed seed into Neo4j without touching legacy nodes."""

import json
import os
import time
from pathlib import Path

from neo4j import GraphDatabase

SEED = Path(__file__).resolve().parent / "seed"


def load_rows(filename: str) -> list[dict]:
    return json.loads((SEED / filename).read_text(encoding="utf-8"))


def import_rows(driver, label: str, rows: list[dict]) -> None:
    if not rows:
        raise ValueError(f"Refusing to import an empty {label} seed")
    ids = [row["id"] for row in rows]
    if len(ids) != len(set(ids)):
        raise ValueError(f"Duplicate IDs in {label}")
    with driver.session() as session:
        session.run(f"CREATE CONSTRAINT {label.lower()}_id IF NOT EXISTS FOR (n:{label}) REQUIRE n.id IS UNIQUE").consume()
        session.run(
            f"UNWIND $rows AS row MERGE (n:{label} {{id: row.id}}) SET n = row, n.managed_by = 'faluche-seed'",
            rows=rows,
        ).consume()
        session.run(
            f"MATCH (n:{label} {{managed_by: 'faluche-seed'}}) WHERE NOT n.id IN $ids DETACH DELETE n",
            ids=ids,
        ).consume()
        count = session.run(f"MATCH (n:{label} {{managed_by: 'faluche-seed'}}) RETURN count(n) AS count").single()["count"]
    if count != len(rows):
        raise RuntimeError(f"{label}: expected {len(rows)} rows, got {count}")
    print(f"{label}: {count} entries")


def main() -> None:
    uri = os.getenv("NEO4J_URI", "bolt://localhost:7687")
    user = os.getenv("NEO4J_USER", "neo4j")
    password = os.environ["NEO4J_PASSWORD"]
    driver = GraphDatabase.driver(uri, auth=(user, password))
    try:
        for attempt in range(60):
            try:
                driver.verify_connectivity()
                break
            except Exception:
                if attempt == 59:
                    raise
                time.sleep(2)
        import_rows(driver, "CatalogueItem", load_rows("catalog.json"))
        import_rows(driver, "LocalRule", load_rows("dijon.json"))
    finally:
        driver.close()


if __name__ == "__main__":
    main()
