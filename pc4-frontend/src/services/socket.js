const WS_BASE_URL = "ws://localhost:8000";

export function conectarAlertas(lat, lng, radiusKm, onAlerta) {
  const socket = new WebSocket(
    `${WS_BASE_URL}/ws/alerts?lat=${lat}&lng=${lng}&radius_km=${radiusKm}`
  );

  socket.onmessage = (event) => {
    const alerta = JSON.parse(event.data);
    onAlerta(alerta);
  };

  return socket;
}
