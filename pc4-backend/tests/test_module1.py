import time

from tests.conftest import registrar_y_loguear


def test_cp1_registrar_mascota_perdida_dispara_alerta_en_radio(client):
    """RF1.1, RF1.2, RF1.4, RNF1.1: la alerta debe llegar a un observador dentro del radio en <5s."""
    token = registrar_y_loguear(client, "dueno1@test.com")

    with client.websocket_connect("/ws/alerts?lat=-12.05&lng=-77.03&radius_km=2") as ws:
        inicio = time.perf_counter()
        response = client.post(
            "/pets/reports",
            json={
                "name": "Firulais",
                "species": "perro",
                "photo_url": "http://example.com/firulais.jpg",
                "lat": -12.06,
                "lng": -77.02,
                "radius_km": 3,
            },
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 201

        alerta = ws.receive_json()
        elapsed = time.perf_counter() - inicio

        assert elapsed < 5
        assert alerta["tipo"] == "mascota_perdida"
        assert alerta["name"] == "Firulais"


def test_cp2_registrar_avistamiento_anonimo(client):
    """RF1.3, RNF1.2: el avistamiento no debe exponer identidad del dueño ni de quien reporta."""
    response = client.post(
        "/pets/sightings",
        json={"photo_url": "http://example.com/avistamiento.jpg", "lat": -12.05, "lng": -77.03},
    )

    assert response.status_code == 201
    data = response.json()
    assert set(data.keys()) == {"id", "report_id", "photo_url", "lat", "lng", "created_at"}
