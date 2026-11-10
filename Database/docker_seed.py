"""Point d'entrée du service ``db-seed`` (docker compose).

Importe dans Neo4j les données dont l'API a besoin (``seed/catalog.json`` ->
``CatalogueItem`` et ``seed/dijon.json`` -> ``LocalRule``) au premier lancement,
puis s'arrête (code 0) pour laisser démarrer ``fastapi``.

- Idempotent : si la base contient déjà exactement ce seed (même empreinte et
  mêmes comptes), rien n'est réimporté. Si les JSON changent (git pull +
  rebuild), l'import est rejoué automatiquement (MERGE, sans toucher aux
  nœuds historiques).
- FORCE_REIMPORT=true : rejoue l'import même si la base est à jour. Avec
  IMPORT_LEGACY_GRAPH=true, le graphe historique du notebook est aussi
  réinitialisé puis réimporté (ancien comportement, hard reset de toute la base).
- IMPORT_LEGACY_GRAPH=true : importe en plus le graphe historique du notebook
  (``import_data.py``). Désactivé par défaut : l'API ne l'utilise pas.

Variables : NEO4J_URI, NEO4J_USER / NEO4J_USER_DB, NEO4J_PASSWORD / NEO4J_PWD_DB.
"""

import hashlib
import os
import subprocess
import sys
import time
from pathlib import Path

from neo4j import GraphDatabase
from neo4j.exceptions import AuthError, Neo4jError

import import_catalog

HERE = Path(__file__).resolve().parent
META_ID = "faluche-seed"
LABELS = {"CatalogueItem": "catalog.json", "LocalRule": "dijon.json"}


def env_flag(name: str) -> bool:
    return os.getenv(name, "false").strip().lower() in ("1", "true", "yes")


def seed_digest() -> str:
    digest = hashlib.sha256()
    for filename in sorted(LABELS.values()):
        digest.update(filename.encode())
        digest.update((import_catalog.SEED / filename).read_bytes())
    return digest.hexdigest()


def wait_for_neo4j(driver, attempts: int = 120, delay: float = 5.0) -> None:
    """Attend Bolt (un Neo4j qui démarre sur une Pi peut prendre plusieurs minutes)."""
    for attempt in range(1, attempts + 1):
        try:
            driver.verify_connectivity()
            with driver.session() as session:
                session.run("RETURN 1").consume()
            print(f"Neo4j prêt (tentative {attempt})", flush=True)
            return
        except (AuthError, Neo4jError) as exc:
            code = getattr(exc, "code", "") or ""
            if "Security" in code:
                # Inutile de réessayer : ça ne ferait que déclencher le rate-limit d'auth.
                raise SystemExit(
                    "Authentification refusée par Neo4j. Vérifie NEO4J_USER_DB / NEO4J_PWD_DB "
                    "dans .env. Si le volume neo4j_data existe déjà avec un autre mot de passe, "
                    "fais 'docker compose down -v' (supprime les données Neo4j) puis relance."
                ) from exc
            print(f"Neo4j pas encore prêt ({attempt}/{attempts}) : {exc}", flush=True)
        except Exception as exc:  # connexion refusée, DNS, etc.
            print(f"Neo4j pas encore prêt ({attempt}/{attempts}) : {exc}", flush=True)
        time.sleep(delay)
    raise SystemExit("Neo4j n'est pas devenu disponible à temps.")


def already_imported(driver, digest: str) -> bool:
    with driver.session() as session:
        record = session.run(
            "MATCH (m:SeedMeta {id: $id}) RETURN m.digest AS digest", id=META_ID
        ).single()
        if not record or record["digest"] != digest:
            return False
        for label, filename in LABELS.items():
            expected = len(import_catalog.load_rows(filename))
            count = session.run(
                f"MATCH (n:{label} {{managed_by: 'faluche-seed'}}) RETURN count(n) AS count"
            ).single()["count"]
            if count != expected:
                return False
    return True


def run_legacy_import(uri: str, user: str, password: str) -> None:
    print("Import du graphe historique (import_data.py)…", flush=True)
    env = {**os.environ, "NEO4J_URI": uri, "NEO4J_USER_DB": user, "NEO4J_PWD_DB": password}
    subprocess.run([sys.executable, str(HERE / "import_data.py")], cwd=HERE, env=env, check=True)


def main() -> None:
    uri = os.getenv("NEO4J_URI") or "bolt://neo4j:7687"
    user = os.getenv("NEO4J_USER") or os.getenv("NEO4J_USER_DB") or "neo4j"
    password = os.getenv("NEO4J_PASSWORD") or os.getenv("NEO4J_PWD_DB")
    if not password:
        raise SystemExit("NEO4J_PASSWORD (ou NEO4J_PWD_DB) doit être défini.")
    force = env_flag("FORCE_REIMPORT")

    driver = GraphDatabase.driver(uri, auth=(user, password))
    try:
        wait_for_neo4j(driver)
        if env_flag("IMPORT_LEGACY_GRAPH"):
            run_legacy_import(uri, user, password)

        digest = seed_digest()
        if not force and already_imported(driver, digest):
            print("Données déjà présentes et à jour dans Neo4j : import ignoré.", flush=True)
            return
        if force:
            print("FORCE_REIMPORT=true : réimport du seed.", flush=True)

        for label, filename in LABELS.items():
            import_catalog.import_rows(driver, label, import_catalog.load_rows(filename))
        with driver.session() as session:
            session.run(
                "MERGE (m:SeedMeta {id: $id}) SET m.digest = $digest, m.imported_at = datetime()",
                id=META_ID,
                digest=digest,
            ).consume()
        print("Import terminé.", flush=True)
    finally:
        driver.close()


if __name__ == "__main__":
    main()
