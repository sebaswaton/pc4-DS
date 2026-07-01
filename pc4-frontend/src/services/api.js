const API_BASE_URL = "http://localhost:8000";

function authHeaders() {
  const token = localStorage.getItem("pc4_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse(response) {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || `Error ${response.status}`);
  }
  return response.json();
}

export async function registrar(email, password, role) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, role }),
  });
  return handleResponse(response);
}

export async function login(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(response);
}

export async function subirImagen(archivo) {
  const formData = new FormData();
  formData.append("imagen", archivo);
  const response = await fetch(`${API_BASE_URL}/uploads/image`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(response);
}

export async function crearReporte(payload) {
  const response = await fetch(`${API_BASE_URL}/pets/reports`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function listarReportes() {
  const response = await fetch(`${API_BASE_URL}/pets/reports`);
  return handleResponse(response);
}

export async function crearAvistamiento(payload) {
  const response = await fetch(`${API_BASE_URL}/pets/sightings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function buscarPorImagen(intencion, especie, archivo) {
  const formData = new FormData();
  formData.append("intencion", intencion);
  formData.append("especie", especie);
  if (archivo) formData.append("imagen", archivo);

  const response = await fetch(`${API_BASE_URL}/search/image`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(response);
}

export async function crearCuidador(payload) {
  const response = await fetch(`${API_BASE_URL}/caregivers`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function toggleAlertasCuidador(caregiverId, alertsEnabled) {
  const response = await fetch(`${API_BASE_URL}/caregivers/${caregiverId}/alerts-toggle`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ alerts_enabled: alertsEnabled }),
  });
  return handleResponse(response);
}

export async function crearReview(caregiverId, payload) {
  const response = await fetch(`${API_BASE_URL}/caregivers/${caregiverId}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function obtenerCuidador(caregiverId) {
  const response = await fetch(`${API_BASE_URL}/caregivers/${caregiverId}`);
  return handleResponse(response);
}

export async function listarCuidadores() {
  const response = await fetch(`${API_BASE_URL}/caregivers`);
  return handleResponse(response);
}

export async function obtenerDefaultsCuidador(tipo) {
  const response = await fetch(`${API_BASE_URL}/caregivers/defaults/${tipo}`);
  return handleResponse(response);
}

export async function validarDocumentoCuidador(caregiverId) {
  const response = await fetch(`${API_BASE_URL}/caregivers/${caregiverId}/verify-document`, {
    method: "PATCH",
    headers: { ...authHeaders() },
  });
  return handleResponse(response);
}
