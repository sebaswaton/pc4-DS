import { useState } from "react";
import { buscarPorImagen } from "../services/api";
import { Banner, EmptyState, IntentCard, Spinner, SubSection } from "../components/ui";

const INTENCIONES = [
  { value: "adopcion", label: "Adopcion", tone: "forest", description: "Solo protectoras y ONGs (RF 2.3)" },
  { value: "venta", label: "Venta", tone: "gold", description: "Solo criaderos certificados (RF 2.4)" },
  { value: "verificar_perdida", label: "Verificar perdida", tone: "rust", description: "Contrasta con alertas activas (RF 2.5)" },
];

export default function Buscador() {
  const [intencion, setIntencion] = useState("adopcion");
  const [especie, setEspecie] = useState("");
  const [archivo, setArchivo] = useState(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [resultados, setResultados] = useState(null);
  const [mensaje, setMensaje] = useState(null);

  function onDragOver(e) {
    e.preventDefault();
    setArrastrando(true);
  }

  function onDragLeave(e) {
    e.preventDefault();
    setArrastrando(false);
  }

  function onDrop(e) {
    e.preventDefault();
    setArrastrando(false);
    const archivoSoltado = e.dataTransfer.files?.[0];
    if (archivoSoltado) setArchivo(archivoSoltado);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensaje(null);
    setResultados(null);
    setCargando(true);
    try {
      const data = await buscarPorImagen(intencion, especie, archivo);
      setResultados(data);
    } catch (err) {
      setMensaje({ tone: "error", text: err.message });
    } finally {
      setCargando(false);
    }
  }

  return (
    <SubSection
      rf="RF 2.1 · RF 2.2"
      titulo="Cargar imagen y elegir intencion"
      descripcion="Interfaz unica para cargar una imagen JPEG/PNG. El usuario debe elegir una de tres intenciones excluyentes; cada una consulta una fuente distinta a traves de un motor de busqueda intercambiable (RNF 2.1)."
    >
      <div className="intent-grid">
        {INTENCIONES.map((op) => (
          <IntentCard
            key={op.value}
            tone={op.tone}
            title={op.label}
            description={op.description}
            selected={intencion === op.value}
            onClick={() => setIntencion(op.value)}
          />
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <div
          className={`dropzone ${arrastrando ? "is-active" : ""}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          {archivo ? (
            <div className="dropzone__selected">
              <p className="dropzone__filename">{archivo.name}</p>
              <div className="btn-row" style={{ justifyContent: "center" }}>
                <label className="btn btn--secondary">
                  Cambiar imagen
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    hidden
                    onChange={(e) => setArchivo(e.target.files[0] ?? null)}
                  />
                </label>
                <button type="button" className="btn btn--ghost" onClick={() => setArchivo(null)}>
                  Quitar imagen
                </button>
              </div>
            </div>
          ) : (
            <label className="dropzone__prompt">
              <p>Arrastra una imagen JPEG/PNG aqui, o haz clic para elegirla</p>
              <input
                type="file"
                accept="image/jpeg,image/png"
                hidden
                onChange={(e) => setArchivo(e.target.files[0] ?? null)}
              />
            </label>
          )}
        </div>

        <label className="field" style={{ maxWidth: 260 }}>
          Especie
          <input value={especie} onChange={(e) => setEspecie(e.target.value)} required />
        </label>

        <button type="submit" className="btn btn--primary">
          Buscar
        </button>
      </form>

      <Banner tone={mensaje?.tone}>{mensaje?.text}</Banner>

      {cargando && <Spinner label="Comparando con el catalogo..." />}

      {resultados && resultados.resultados.length === 0 && (
        <EmptyState title="Sin coincidencias" description="No se encontraron resultados para esta busqueda." />
      )}

      {resultados && resultados.resultados.length > 0 && (
        <div className="result-grid">
          {resultados.resultados.map((r, i) => (
            <div className="result-card" key={i}>
              <p style={{ fontFamily: "var(--display)", fontWeight: 600 }}>{r.nombre}</p>
              <p className="section-subtitle">{r.detalle}</p>
              <div className="result-card__score">
                <div className="result-card__score-fill" style={{ width: `${r.score * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </SubSection>
  );
}
