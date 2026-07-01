import uuid
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile

router = APIRouter(prefix="/uploads", tags=["uploads"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED = {"image/jpeg": ".jpg", "image/png": ".png"}


@router.post("/image")
async def subir_imagen(imagen: UploadFile = File(...)):
    """Recibe una imagen JPEG/PNG, la guarda y devuelve su URL publica."""
    extension = ALLOWED.get(imagen.content_type)
    if extension is None:
        raise HTTPException(status_code=400, detail="Solo se permiten imagenes JPEG o PNG")

    nombre = f"{uuid.uuid4().hex}{extension}"
    destino = UPLOAD_DIR / nombre
    contenido = await imagen.read()
    destino.write_bytes(contenido)

    return {"url": f"http://localhost:8000/uploads/{nombre}", "filename": imagen.filename}
