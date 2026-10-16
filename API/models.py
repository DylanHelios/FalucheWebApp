from typing import Literal

from pydantic import BaseModel, Field


class SourceRef(BaseModel):
    document: str
    edition: str
    article: str | None = None
    articleOriginal: str | None = None
    page: int | None = None
    scope: Literal["national", "dijon"]
    status: Literal["current", "local", "official", "unofficial", "review", "inactive", "conflict", "historical"]


class CatalogueEntry(BaseModel):
    id: str
    name: str
    meaning: str | None = None
    category: str
    discipline: str | None = None
    material: str | None = None
    colors: list[str] = Field(default_factory=list)
    placement: str | None = None
    award: str | None = None
    iconography: str | None = None
    iconographySource: str | None = None
    imageUrl: str | None = None
    source: SourceRef


class DijonEntry(BaseModel):
    id: str
    group: str
    text: str
    source: SourceRef
