import { useEffect, useState } from "react";
import { crearReporte, listarReportes } from "../services/api";
import { Banner, Chip, EmptyState, Spinner, SubSection } from "../components/ui";
import ImageUpload from "../components/ImageUpload";

export default function ReportarPerdida() {
  const [form, setForm] = useState({
    name: "",
    species: "",
    breed: "",
    photo_url: "",
    description: "",
    lat: "",
    lng: "",
    radius_km: 1,
  });
  const [reportes, setReportes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState(null);

  useEffect(() => {
    cargarReportes();
  }, []);

  async function cargarReportes() {
    setCargando(true);
    try {
      setReportes(await listarReportes());
    } catch (err) {
      setMensaje({ tone: "error", text: err.message });
    } finally {
      setCargando(false);
    }
  }

  function usarUbicacionActual() {
    navigator.geolocation.getCurrentPosition((pos) => {
      setForm((f) => ({ ...f, lat: pos.coords.latitude, lng: pos.coords.longitude }));
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensaje(null);
    if (!form.photo_url) {
      setMensaje({ tone: "error", text: "Sube una foto de la mascota antes de reportar." });
      return;
    }
    try {
      await crearReporte({ ...form, lat: Number(form.lat), lng: Number(form.lng), radius_km: Number(form.radius_km) });
      setMensaje({ tone: "success", text: "Reporte creado y alerta enviada a quienes esten en el radio." });
      cargarReportes();
    } catch (err) {
      setMensaje({ tone: "error", text: err.message });
    }
  }

  return (
    <SubSection
      rf="RF 1.1 · RF 1.2"
      titulo="Reportar mascota perdida"
      descripcion="El dueno registra nombre, especie, raza, foto y descripcion, y captura las coordenadas del reporte por GPS o manualmente."
    >
      <form onSubmit={handleSubmit}>
        <div className="ev-datos" data-ev="rf-1-1">
          <div className="field-row">
            <label className="field">
              Nombre
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="field">
              Especie
              <input value={form.species} onChange={(e) => setForm({ ...form, species: e.target.value })} required />
            </label>
          </div>
          <label className="field">
            Raza
            <input value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })} />
          </label>
          <ImageUpload label="Foto de la mascota" value={form.photo_url} onChange={(url) => setForm({ ...form, photo_url: url })} />
          <label className="field">
            Descripcion
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
        </div>

        <div className="ev-coords" data-ev="rf-1-2">
          <div className="btn-row">
            <button type="button" className="btn btn--ghost" onClick={usarUbicacionActual}>
              Usar GPS del dispositivo
            </button>
          </div>

          <div className="field-row">
            <label className="field">
              Latitud
              <input value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} required />
            </label>
            <label className="field">
              Longitud
              <input value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} required />
            </label>
          </div>
          <label className="field" style={{ maxWidth: 200 }}>
            Radio de alerta (km)
            <input type="number" step="0.1" value={form.radius_km} onChange={(e) => setForm({ ...form, radius_km: e.target.value })} />
          </label>
        </div>

        <button type="submit" className="btn btn--primary">
          Reportar mascota perdida
        </button>
      </form>
      <Banner tone={mensaje?.tone}>{mensaje?.text}</Banner>

      <h4 className="mini-title">Reportes activos</h4>
      {cargando ? (
        <Spinner label="Buscando reportes activos..." />
      ) : reportes.length === 0 ? (
        <EmptyState title="Aun no hay reportes activos" description="Se el primero en avisar si tu mascota se perdio." />
      ) : (
        <div className="card-grid">
          {reportes.map((r) => (
            <div className="report-card" key={r.id}>
              <p className="report-card__title">{r.name}</p>
              <p className="section-subtitle">#{r.id} · {r.species}</p>
              <div className="report-card__meta">
                <Chip tone={r.status === "perdida" ? "rust" : "neutral"}>{r.status}</Chip>
                <Chip tone="neutral">radio {r.radius_km} km</Chip>
              </div>
            </div>
          ))}
        </div>
      )}
    </SubSection>
  );
}
