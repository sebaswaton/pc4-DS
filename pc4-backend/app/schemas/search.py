from typing import Literal

from pydantic import BaseModel

Intencion = Literal["adopcion", "venta", "verificar_perdida"]


class SearchResultItem(BaseModel):
    fuente: str
    nombre: str
    detalle: str
    score: float


class SearchResponse(BaseModel):
    intencion: Intencion
    resultados: list[SearchResultItem]
