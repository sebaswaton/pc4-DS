import { useState } from "react";
import { subirImagen } from "../services/api";

export default function ImageUpload({ value, onChange, label = "Foto" }) {
  const [arrastrando, setArrastrando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState(null);

  async function procesar(archivo) {
    if (!archivo) return;
    setError(null);
    setSubiendo(true);
    try {
      const data = await subirImagen(archivo);
      onChange(data.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubiendo(false);
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setArrastrando(false);
    procesar(e.dataTransfer.files?.[0]);
  }

  return (
    <div className="field" style={{ marginBottom: "1.1rem" }}>
      {label}
      <div
        className={`dropzone ${arrastrando ? "is-active" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
        onDragLeave={(e) => { e.preventDefault(); setArrastrando(false); }}
        onDrop={onDrop}
      >
        {value ? (
          <div className="dropzone__selected">
            <img src={value} alt="Vista previa" className="dropzone__preview" />
            <div className="btn-row" style={{ justifyContent: "center" }}>
              <label className="btn btn--secondary btn--sm">
                Cambiar imagen
                <input type="file" accept="image/jpeg,image/png" hidden onChange={(e) => procesar(e.target.files[0])} />
              </label>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange("")}>
                Quitar
              </button>
            </div>
          </div>
        ) : (
          <label className="dropzone__prompt">
            <p>{subiendo ? "Subiendo imagen..." : "Arrastra una imagen JPEG/PNG aqui, o haz clic para subirla"}</p>
            <input type="file" accept="image/jpeg,image/png" hidden onChange={(e) => procesar(e.target.files[0])} />
          </label>
        )}
      </div>
      {error && <span className="banner banner--error">{error}</span>}
    </div>
  );
}
