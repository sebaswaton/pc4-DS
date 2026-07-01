from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.caregiver import CaregiverProfile, Review
from app.models.user import User
from app.patterns.creational.caregiver_factory import CaregiverFactory
from app.schemas.caregiver import (
    AlertsToggle,
    CaregiverCreate,
    CaregiverListItem,
    CaregiverOut,
    ReviewCreate,
    ReviewOut,
)

router = APIRouter(prefix="/caregivers", tags=["caregivers"])


@router.get("/defaults/{tipo}")
def restricciones_sugeridas(tipo: str):
    """RF 3.1 (Factory Method): devuelve las restricciones por defecto sugeridas para un rol.
    El frontend las usa para precargar el formulario, y el cuidador puede editarlas (RF 3.2)."""
    try:
        perfil_tipo = CaregiverFactory.crear(tipo)
    except ValueError:
        raise HTTPException(status_code=404, detail="Tipo de cuidador invalido")
    return perfil_tipo.restricciones_por_defecto()


@router.post("", response_model=CaregiverOut, status_code=201)
def crear_cuidador(
    payload: CaregiverCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # RNF 3.1: se exige un documento de identidad; sin el, el perfil no se registra.
    if not payload.document_id.strip():
        raise HTTPException(status_code=400, detail="El documento de identidad es obligatorio (RNF 3.1)")

    # RF 3.1: se valida que el rol sea uno de los definidos por el Factory Method.
    CaregiverFactory.crear(payload.tipo)

    # RF 3.2: las restricciones las define el cuidador (el formulario las precarga con los defaults del rol).
    cuidador = CaregiverProfile(
        user_id=current_user.id,
        name=payload.name,
        tipo=payload.tipo,
        document_id=payload.document_id.strip(),
        restrictions=payload.restrictions.model_dump(),
        id_document_verified=False,
    )
    db.add(cuidador)
    db.commit()
    db.refresh(cuidador)
    return cuidador


@router.get("", response_model=list[CaregiverListItem])
def listar_cuidadores(db: Session = Depends(get_db)):
    """Listado publico de cuidadores con su estado, para poder elegir a quien dejar una resena."""
    return db.query(CaregiverProfile).order_by(CaregiverProfile.id).all()


@router.get("/{caregiver_id}", response_model=CaregiverOut)
def obtener_cuidador(caregiver_id: int, db: Session = Depends(get_db)):
    cuidador = db.get(CaregiverProfile, caregiver_id)
    if cuidador is None:
        raise HTTPException(status_code=404, detail="Cuidador no encontrado")
    # RNF 3.1: el perfil solo es publico si el documento fue validado.
    if not cuidador.id_document_verified:
        raise HTTPException(status_code=403, detail="Perfil aun no habilitado: documento sin validar (RNF 3.1)")
    return cuidador


@router.patch("/{caregiver_id}/alerts-toggle", response_model=CaregiverOut)
def toggle_alertas(
    caregiver_id: int,
    payload: AlertsToggle,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """RF 3.3: activa o desactiva la recepcion de alertas del modulo 1."""
    cuidador = db.get(CaregiverProfile, caregiver_id)
    if cuidador is None:
        raise HTTPException(status_code=404, detail="Cuidador no encontrado")
    cuidador.alerts_enabled = payload.alerts_enabled
    db.commit()
    db.refresh(cuidador)
    return cuidador


@router.patch("/{caregiver_id}/verify-document", response_model=CaregiverOut)
def verificar_documento(
    caregiver_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """RNF 3.1: valida el documento de identidad oficial y habilita el perfil publicamente."""
    cuidador = db.get(CaregiverProfile, caregiver_id)
    if cuidador is None:
        raise HTTPException(status_code=404, detail="Cuidador no encontrado")
    cuidador.id_document_verified = True
    db.commit()
    db.refresh(cuidador)
    return cuidador


@router.post("/{caregiver_id}/reviews", response_model=ReviewOut, status_code=201)
def crear_review(
    caregiver_id: int,
    payload: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cuidador = db.get(CaregiverProfile, caregiver_id)
    if cuidador is None:
        raise HTTPException(status_code=404, detail="Cuidador no encontrado")

    review = Review(caregiver_id=caregiver_id, owner_id=current_user.id, **payload.model_dump())
    db.add(review)
    db.commit()
    db.refresh(review)

    # RF 3.4: la calificacion promedio se calcula solo con resenas verificadas.
    reviews_verificadas = (
        db.query(Review).filter(Review.caregiver_id == caregiver_id, Review.verified.is_(True)).all()
    )
    if reviews_verificadas:
        cuidador.rating_avg = sum(r.rating for r in reviews_verificadas) / len(reviews_verificadas)
        db.commit()

    return review
