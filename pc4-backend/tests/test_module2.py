from tests.conftest import registrar_y_loguear


def test_cp3_buscar_por_imagen_intencion_adopcion(client):
    """RF2.1-2.3: con intencion 'adopcion' solo deben aparecer resultados de fuente 'ong'."""
    response = client.post(
        "/search/image",
        data={"intencion": "adopcion", "especie": "perro"},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["intencion"] == "adopcion"
    assert len(data["resultados"]) > 0
    assert all(r["fuente"] == "ong" for r in data["resultados"])


def test_cp4_buscar_por_imagen_intencion_verificar_perdida(client):
    """RF2.5, RNF2.1: con intencion 'verificar_perdida' se contrasta contra alertas activas via el adapter."""
    token = registrar_y_loguear(client, "dueno2@test.com")
    client.post(
        "/pets/reports",
        json={
            "name": "Michi",
            "species": "gato",
            "photo_url": "http://example.com/michi.jpg",
            "lat": -12.05,
            "lng": -77.03,
            "radius_km": 1,
        },
        headers={"Authorization": f"Bearer {token}"},
    )

    response = client.post(
        "/search/image",
        data={"intencion": "verificar_perdida", "especie": "gato"},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["intencion"] == "verificar_perdida"
    assert any(r["fuente"] == "alerta_activa" and "Michi" in r["nombre"] for r in data["resultados"])
