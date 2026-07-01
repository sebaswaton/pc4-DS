from abc import ABC, abstractmethod


class ImageSearchEngine(ABC):
    """Interfaz estandar (RNF2.1) que el resto del sistema conoce y contra la que programa."""

    @abstractmethod
    def buscar(self, metadata: dict, intencion: str, contexto: dict) -> list[dict]:
        ...


class LegacyPetMatchingEngine:
    """Simula un motor de terceros con una interfaz propia, incompatible con ImageSearchEngine."""

    def match_ongs(self, metadata_json: dict) -> list[dict]:
        especie = metadata_json.get("especie", "desconocida")
        return [
            {"fuente": "ong", "nombre": f"Refugio Patitas ({especie})", "detalle": "Disponible para adopcion", "score": 0.92},
            {"fuente": "ong", "nombre": f"Protectora Huellas ({especie})", "detalle": "Disponible para adopcion", "score": 0.81},
        ]

    def match_criaderos(self, metadata_json: dict) -> list[dict]:
        especie = metadata_json.get("especie", "desconocida")
        return [
            {"fuente": "criadero_certificado", "nombre": f"Criadero El Buen Amigo ({especie})", "detalle": "Certificado legalmente", "score": 0.88},
        ]

    def match_alertas_activas(self, metadata_json: dict, alertas_activas: list[dict]) -> list[dict]:
        especie = metadata_json.get("especie")
        return [
            {
                "fuente": "alerta_activa",
                "nombre": alerta["name"],
                "detalle": f"Reporte activo #{alerta['id']}",
                "score": 0.75,
            }
            for alerta in alertas_activas
            if alerta.get("species") == especie
        ]


class MockImageSearchAdapter(ImageSearchEngine):
    """Adapta LegacyPetMatchingEngine a la interfaz ImageSearchEngine; permite cambiar el motor
    concreto en el futuro (ej. uno basado en ML real) sin tocar el router de busqueda."""

    def __init__(self, engine: LegacyPetMatchingEngine | None = None):
        self._engine = engine or LegacyPetMatchingEngine()

    def buscar(self, metadata: dict, intencion: str, contexto: dict) -> list[dict]:
        if intencion == "adopcion":
            return self._engine.match_ongs(metadata)
        if intencion == "venta":
            return self._engine.match_criaderos(metadata)
        if intencion == "verificar_perdida":
            return self._engine.match_alertas_activas(metadata, contexto.get("alertas_activas", []))
        raise ValueError(f"Intencion invalida: {intencion}")
