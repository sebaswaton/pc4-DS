from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import String, DateTime, Float, ForeignKey, JSON, Boolean, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class CaregiverProfile(Base):
    __tablename__ = "caregiver_profiles"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    name: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    tipo: Mapped[str] = mapped_column(String(30))
    document_id: Mapped[Optional[str]] = mapped_column(String(60), nullable=True)
    restrictions: Mapped[dict] = mapped_column(JSON, default=dict)
    alerts_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    id_document_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    rating_avg: Mapped[float] = mapped_column(Float, default=0.0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    @property
    def status(self) -> str:
        return "activo" if self.id_document_verified else "pendiente_verificacion"


class Review(Base):
    __tablename__ = "reviews"

    id: Mapped[int] = mapped_column(primary_key=True)
    caregiver_id: Mapped[int] = mapped_column(ForeignKey("caregiver_profiles.id"))
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    rating: Mapped[int] = mapped_column()
    comment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    verified: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
