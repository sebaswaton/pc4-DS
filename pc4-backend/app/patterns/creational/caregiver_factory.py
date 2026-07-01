from abc import ABC, abstractmethod


class CaregiverProfileBase(ABC):
    tipo: str

    @abstractmethod
    def restricciones_por_defecto(self) -> dict:
        ...


class CuidadorSolidario(CaregiverProfileBase):
    tipo = "solidario"

    def restricciones_por_defecto(self) -> dict:
        return {
            "especies": ["perro", "gato"],
            "tamanos": ["pequeno", "mediano"],
            "administra_medicamentos": False,
        }


class CuidadorProfesional(CaregiverProfileBase):
    tipo = "profesional"

    def restricciones_por_defecto(self) -> dict:
        return {
            "especies": ["perro", "gato", "ave", "roedor"],
            "tamanos": ["pequeno", "mediano", "grande"],
            "administra_medicamentos": True,
        }


class CuidadorEspecializado(CaregiverProfileBase):
    tipo = "especializado"

    def restricciones_por_defecto(self) -> dict:
        return {
            "especies": ["exoticos", "reptiles", "aves_rapaces"],
            "tamanos": ["pequeno", "mediano", "grande"],
            "administra_medicamentos": True,
        }


class CaregiverFactory:
    _tipos: dict[str, type[CaregiverProfileBase]] = {
        "solidario": CuidadorSolidario,
        "profesional": CuidadorProfesional,
        "especializado": CuidadorEspecializado,
    }

    @classmethod
    def crear(cls, tipo: str) -> CaregiverProfileBase:
        clase = cls._tipos.get(tipo)
        if clase is None:
            raise ValueError(f"Tipo de cuidador invalido: {tipo}")
        return clase()
