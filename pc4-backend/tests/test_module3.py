from tests.conftest import registrar_y_loguear


def test_cp5_registrar_cuidador_define_restricciones_y_toggle_alertas(client):
    """RF 3.1-3.3: el rol sugiere restricciones (Factory), pero el cuidador las DEFINE, y el toggle funciona."""
    token = registrar_y_loguear(client, "cuidador1@test.com", role="cuidador")
    headers = {"Authorization": f"Bearer {token}"}

    # El Factory Method sugiere las restricciones por defecto del rol (RF 3.1).
    defaults = client.get("/caregivers/defaults/profesional").json()
    assert defaults["administra_medicamentos"] is True

    # RF 3.2: el cuidador define sus propias restricciones (distintas al default) y su documento (RNF 3.1).
    restricciones_propias = {"especies": ["perro"], "tamanos": ["pequeno"], "administra_medicamentos": False}
    response = client.post(
        "/caregivers",
        json={
            "name": "Ana Quispe",
            "tipo": "profesional",
            "document_id": "DNI-12345678",
            "restrictions": restricciones_propias,
        },
        headers=headers,
    )
    assert response.status_code == 201
    cuidador = response.json()
    assert cuidador["name"] == "Ana Quispe"
    assert cuidador["restrictions"] == restricciones_propias
    assert cuidador["status"] == "pendiente_verificacion"

    # RF 3.3: activar/desactivar la recepcion de alertas.
    toggle_response = client.patch(
        f"/caregivers/{cuidador['id']}/alerts-toggle",
        json={"alerts_enabled": False},
        headers=headers,
    )
    assert toggle_response.status_code == 200
    assert toggle_response.json()["alerts_enabled"] is False


def test_cp6_documento_valida_perfil_publico_y_rating_con_resenas(client):
    """RF 3.4, RNF 3.1: el perfil solo es publico tras validar el documento, y el rating usa resenas verificadas."""
    cuidador_token = registrar_y_loguear(client, "cuidador2@test.com", role="cuidador")
    dueno_token = registrar_y_loguear(client, "dueno3@test.com")

    cuidador = client.post(
        "/caregivers",
        json={
            "name": "Refugio Kusi Wawa",
            "tipo": "solidario",
            "document_id": "RUC-20501234567",
            "restrictions": {"especies": ["perro", "gato"], "tamanos": ["pequeno"], "administra_medicamentos": False},
        },
        headers={"Authorization": f"Bearer {cuidador_token}"},
    ).json()

    # Aparece en el listado publico con estado pendiente.
    listado = client.get("/caregivers").json()
    assert any(c["id"] == cuidador["id"] and c["status"] == "pendiente_verificacion" for c in listado)

    # RNF 3.1: el perfil publico no es accesible sin validar el documento.
    assert client.get(f"/caregivers/{cuidador['id']}").status_code == 403

    # RF 3.4: resena verificada.
    review_response = client.post(
        f"/caregivers/{cuidador['id']}/reviews",
        json={"rating": 5, "comment": "Excelente cuidado", "verified": True},
        headers={"Authorization": f"Bearer {dueno_token}"},
    )
    assert review_response.status_code == 201

    # Se valida el documento y el perfil queda publico.
    client.patch(f"/caregivers/{cuidador['id']}/verify-document", headers={"Authorization": f"Bearer {cuidador_token}"})
    perfil = client.get(f"/caregivers/{cuidador['id']}")
    assert perfil.status_code == 200
    assert perfil.json()["status"] == "activo"
    assert perfil.json()["rating_avg"] == 5.0
