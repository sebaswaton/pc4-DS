# pc4-ds

Plataforma de mascotas perdidas y alertas, buscador multiproposito por imagen, y red de cuidadores. Prototipo/MVP arquitectonico.

## Stack

- Backend: Python 3.13, FastAPI, SQLAlchemy 2.0, Alembic, JWT.
- Frontend: React (Vite).
- Base de datos: PostgreSQL.

## Puertos

- Backend: `8000`
- Frontend: `3001`
- PostgreSQL: `5433`

## Estructura

```
pc4-ds/
├── docs/               requerimientos, casos de uso, casos de prueba
│   └── informes/        informes PDF (requerimientos, casos de uso, casos de prueba, informe general) + evidencia
├── pc4-backend/         API FastAPI
├── pc4-frontend/        SPA React
└── docker-compose.yml   PostgreSQL
```

## Ejecucion

### 1. Base de datos

```bash
docker compose up -d
```

### 2. Backend

```bash
cd pc4-backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Documentacion interactiva: http://localhost:8000/docs

### 3. Frontend

```bash
cd pc4-frontend
npm install
npm run dev
```

App: http://localhost:3001

### 4. Tests (backend)

```bash
cd pc4-backend
source .venv/bin/activate
pytest -v
```

6 casos de prueba (2 por modulo), documentados en `docs/03-casos-de-prueba.md`.

## Patrones de diseño

- **Creacional — Factory Method**: `pc4-backend/app/patterns/creational/caregiver_factory.py`
- **Estructural — Adapter**: `pc4-backend/app/patterns/structural/image_search_adapter.py`
- **Comportamiento — Observer**: `pc4-backend/app/patterns/behavioral/alert_observer.py`

## Control de versiones

Repositorio a subir con modelo GitFlow (ramas `main`, `develop`, `feature/*`, `release/*`, `hotfix/*`), unico colaborador `sebaswaton`.
