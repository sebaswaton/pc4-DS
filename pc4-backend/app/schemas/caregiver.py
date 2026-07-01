from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

TipoCuidador = Literal["solidario", "profesional", "especializado"]


class Restricciones(BaseModel):
    especies: list[str] = Field(default_factory=list)
    tamanos: list[str] = Field(default_factory=list)
    administra_medicamentos: bool = False


class CaregiverCreate(BaseModel):
    name: str
    tipo: TipoCuidador
    document_id: str
    restrictions: Restricciones


class CaregiverOut(BaseModel):
    id: int
    user_id: int
    name: Optional[str] = None
    tipo: str
    document_id: Optional[str] = None
    restrictions: dict
    alerts_enabled: bool
    id_document_verified: bool
    status: str
    rating_avg: float
    created_at: datetime

    class Config:
        from_attributes = True


class CaregiverListItem(BaseModel):
    id: int
    name: Optional[str] = None
    tipo: str
    status: str
    alerts_enabled: bool
    id_document_verified: bool
    rating_avg: float

    class Config:
        from_attributes = True


class AlertsToggle(BaseModel):
    alerts_enabled: bool


class ReviewCreate(BaseModel):
    rating: int
    comment: Optional[str] = None
    verified: bool = False


class ReviewOut(BaseModel):
    id: int
    caregiver_id: int
    owner_id: int
    rating: int
    comment: Optional[str] = None
    verified: bool
    created_at: datetime

    class Config:
        from_attributes = True
