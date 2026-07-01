from typing import Optional

from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.pet import PetReport
from app.patterns.structural.image_search_adapter import ImageSearchEngine, MockImageSearchAdapter
from app.schemas.search import Intencion, SearchResponse, SearchResultItem

router = APIRouter(prefix="/search", tags=["search"])


def get_search_engine() -> ImageSearchEngine:
    return MockImageSearchAdapter()


@router.post("/image", response_model=SearchResponse)
async def buscar_por_imagen(
    intencion: Intencion = Form(...),
    especie: str = Form(...),
    imagen: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    engine: ImageSearchEngine = Depends(get_search_engine),
):
    metadata = {
        "especie": especie,
        "archivo": imagen.filename if imagen else None,
        "content_type": imagen.content_type if imagen else None,
    }

    contexto = {}
    if intencion == "verificar_perdida":
        activos = db.query(PetReport).filter(PetReport.status == "perdida").all()
        contexto["alertas_activas"] = [
            {"id": r.id, "name": r.name, "species": r.species} for r in activos
        ]

    resultados = engine.buscar(metadata, intencion, contexto)
    return SearchResponse(intencion=intencion, resultados=[SearchResultItem(**r) for r in resultados])
