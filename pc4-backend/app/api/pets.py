from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.pet import PetReport, Sighting
from app.models.user import User
from app.patterns.behavioral.alert_observer import alert_publisher
from app.schemas.pet import PetReportCreate, PetReportOut, SightingCreate, SightingOut

router = APIRouter(prefix="/pets", tags=["pets"])


@router.post("/reports", response_model=PetReportOut, status_code=201)
async def crear_reporte(
    payload: PetReportCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reporte = PetReport(owner_id=current_user.id, **payload.model_dump())
    db.add(reporte)
    db.commit()
    db.refresh(reporte)

    alerta = {
        "tipo": "mascota_perdida",
        "report_id": reporte.id,
        "name": reporte.name,
        "species": reporte.species,
        "lat": reporte.lat,
        "lng": reporte.lng,
        "radius_km": reporte.radius_km,
    }
    await alert_publisher.publish(alerta, origin_lat=reporte.lat, origin_lng=reporte.lng)

    return reporte


@router.get("/reports/{report_id}", response_model=PetReportOut)
def obtener_reporte(report_id: int, db: Session = Depends(get_db)):
    reporte = db.get(PetReport, report_id)
    if reporte is None:
        raise HTTPException(status_code=404, detail="Reporte no encontrado")
    return reporte


@router.get("/reports", response_model=list[PetReportOut])
def listar_reportes(status_filtro: str | None = None, db: Session = Depends(get_db)):
    query = db.query(PetReport)
    if status_filtro:
        query = query.filter(PetReport.status == status_filtro)
    return query.all()


@router.post("/sightings", response_model=SightingOut, status_code=201)
def crear_avistamiento(payload: SightingCreate, db: Session = Depends(get_db)):
    avistamiento = Sighting(**payload.model_dump())
    db.add(avistamiento)
    db.commit()
    db.refresh(avistamiento)
    return avistamiento
