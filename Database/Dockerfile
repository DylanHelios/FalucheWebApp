FROM python:3.11-slim

WORKDIR /import

# Dépendances Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Données nécessaires à l'import (fichiers texte + images en base64)
COPY TXT/ ./TXT/
COPY images/ ./images/
COPY import_data.py .

# Ce conteneur ne fait qu'importer les données puis se termine (exit 0).
# Il est lancé une seule fois au démarrage grâce à docker-compose
# (depends_on: neo4j en state "healthy"), et il est idempotent : si les
# données sont déjà présentes, il ne fait rien (sauf FORCE_REIMPORT=true).
CMD ["python", "import_data.py"]
