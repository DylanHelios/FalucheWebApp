FROM python:3.11-slim

WORKDIR /import

# Dépendances Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Données et scripts d'import
#  - seed/ + import_catalog.py + docker_seed.py : import utilisé par l'API (par défaut)
#  - TXT/ + images/ + import_data.py : graphe historique, uniquement si IMPORT_LEGACY_GRAPH=true
COPY seed/ ./seed/
COPY TXT/ ./TXT/
COPY images/ ./images/
COPY import_catalog.py import_data.py docker_seed.py ./

# Ce conteneur importe les données au premier lancement puis se termine (exit 0).
# Il est idempotent : si la base est déjà à jour, il ne fait rien (sauf FORCE_REIMPORT=true).
CMD ["python", "-u", "docker_seed.py"]
