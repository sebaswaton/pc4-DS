from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class PetReportCreate(BaseModel):
    name: str
    species: str
    breed: Optional[str] = None
    photo_url: str
    description: Optional[str] = None
    lat: float
    lng: float
    radius_km: float = 1.0


class PetReportOut(BaseModel):
    id: int
    owner_id: int
    name: str
    species: str
    breed: Optional[str] = None
    photo_url: str
    description: Optional[str] = None
    lat: float
    lng: float
    radius_km: float
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class SightingCreate(BaseModel):
    report_id: Optional[int] = None
    photo_url: str
    lat: float
    lng: float


class SightingOut(BaseModel):
    id: int
    report_id: Optional[int] = None
    photo_url: str
    lat: float
    lng: float
    created_at: datetime

    class Config:
        from_attributes = True
