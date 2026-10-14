FROM python:3.11-slim
WORKDIR /data
RUN pip install --no-cache-dir 'neo4j>=5,<7'
COPY import_catalog.py ./
COPY seed ./seed
CMD ["python", "import_catalog.py"]
