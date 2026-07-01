from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, caregivers, pets, search, ws_alerts

app = FastAPI(title="pc4-ds API", description="Mascotas perdidas, buscador por imagen y red de cuidadores")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(pets.router)
app.include_router(search.router)
app.include_router(caregivers.router)
app.include_router(ws_alerts.router)


@app.get("/health")
def health():
    return {"status": "ok"}
