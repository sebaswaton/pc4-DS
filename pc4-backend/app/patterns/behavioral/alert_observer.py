from typing import Protocol

from app.services.geo import haversine_km


class AlertObserver(Protocol):
    lat: float
    lng: float
    radius_km: float

    async def notify(self, alert: dict) -> None:
        ...


class WebSocketAlertObserver:
    def __init__(self, websocket, lat: float, lng: float, radius_km: float):
        self.websocket = websocket
        self.lat = lat
        self.lng = lng
        self.radius_km = radius_km

    async def notify(self, alert: dict) -> None:
        await self.websocket.send_json(alert)


class AlertPublisher:
    """Sujeto del patron Observer: desacopla la creacion de un PetReport (RF1.4) de la
    entrega de la notificacion a cada observador conectado dentro de su radio."""

    def __init__(self):
        self._observers: list[AlertObserver] = []

    def subscribe(self, observer: AlertObserver) -> None:
        self._observers.append(observer)

    def unsubscribe(self, observer: AlertObserver) -> None:
        if observer in self._observers:
            self._observers.remove(observer)

    async def publish(self, alert: dict, origin_lat: float, origin_lng: float) -> int:
        notificados = 0
        for observer in list(self._observers):
            radio = min(observer.radius_km, alert.get("radius_km", observer.radius_km))
            distancia = haversine_km(origin_lat, origin_lng, observer.lat, observer.lng)
            if distancia <= radio:
                await observer.notify(alert)
                notificados += 1
        return notificados


alert_publisher = AlertPublisher()
