from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.core.config import settings
from app.patterns.behavioral.alert_observer import WebSocketAlertObserver, alert_publisher

router = APIRouter(tags=["alerts"])


@router.websocket("/ws/alerts")
async def alertas_websocket(
    websocket: WebSocket,
    lat: float,
    lng: float,
    radius_km: float = settings.default_alert_radius_km,
):
    await websocket.accept()
    observer = WebSocketAlertObserver(websocket, lat, lng, radius_km)
    alert_publisher.subscribe(observer)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        alert_publisher.unsubscribe(observer)
