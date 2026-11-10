import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.catalogue import router as catalogue_router

app = FastAPI(title="API Faluche")

# The browser normally uses Vite's same-origin /api proxy. These origins also
# allow direct local API checks and can be extended for a custom local port.
_default_cors_origins = (
    "http://127.0.0.1:3000,http://localhost:3000,"
    "http://127.0.0.1:3001,http://localhost:3001,"
    "http://127.0.0.1:3003,http://localhost:3003,"
    "http://127.0.0.1:4173,http://localhost:4173"
)
cors_origins = [
    origin.strip()
    for origin in os.getenv("FALUCHE_CORS_ORIGINS", _default_cors_origins).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(catalogue_router)

@app.get("/")
def root():
    return {"status": "API en ligne 🚀"}

