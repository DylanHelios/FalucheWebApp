from dotenv import load_dotenv
from neo4j import GraphDatabase
import os
from pathlib import Path

# The host process is normally started from API/, while the shared local
# configuration lives at the repository root. Compose-provided environment
# variables keep precedence over this file.
ROOT_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(ROOT_ENV_FILE)

class ConnectionNeo4j:
    def __init__(self):
        self.uri = os.getenv("NEO4J_URI")
        self.user = os.getenv("NEO4J_USER")
        self.password = os.getenv("NEO4J_PASSWORD")
        self.driver = None

    def connect(self):
        if not self.driver:
            if not self.uri or not self.user or not self.password:
                raise ValueError("Configuration Neo4j manquante")
            driver = GraphDatabase.driver(
                self.uri,
                auth=(self.user, self.password)
            )
            try:
                driver.verify_connectivity()
            except Exception:
                driver.close()
                raise
            self.driver = driver

    def run_query(self, query, params=None):
        self.connect()
        with self.driver.session() as session:
            result = session.run(query, params or {})
            return [record.data() for record in result]

    def close(self):
        if self.driver:
            self.driver.close()
            self.driver = None
