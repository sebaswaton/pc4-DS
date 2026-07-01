import { useState } from "react";
import { crearAvistamiento } from "../services/api";
import { Banner, Chip, SubSection } from "../components/ui";
import ImageUpload from "../components/ImageUpload";

export default function RegistrarAvistamiento() {
  const [form, setForm] = useState({ photo_url: "", lat: "", lng: "" });
  const [mensaje, setMensaje] = useState(null);

  function usarUbicacionActual() {
    navigator.geolocation.getCurrentPosition((pos) => {
      setForm((f) => ({ ...f, lat: pos.coords.latitude, lng: pos.coords.longitude }));
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensaje(null);
    if (!form.photo_url) {
      setMensaje({ tone: "error", text: "Sube una foto del avistamiento antes de registrar." });
      return;
    }
    try {
      await crearAvistamiento({ ...form, lat: Number(form.lat), lng: Number(form.lng) });
      setMensaje({ tone: "success", text: "Avistamiento registrado de forma anonima. Gracias por avisar." });
      setForm({ photo_url: "", lat: "", lng: "" });
    } catch (err) {
      setMensaje({ tone: "error", text: err.message });
    }
  }

  return (
    <SubSection
      rf="RF 1.3 · RNF 1.2"
      titulo="Avistamiento anonimo"
      descripcion="Cualquier ciudadano puede reportar un avistamiento con foto y ubicacion. No se solicita ni se guarda su identidad, y los datos del dueno permanecen anonimos."
      accent="forest"
    >
      <div className="ev-anon" data-ev="rnf-1-2">
        <Chip tone="forest">100% anonimo</Chip>
        <p className="restriction-line" style={{ marginTop: "0.5rem" }}>
          El formulario no pide cuenta ni datos personales; el reportante permanece anonimo y los datos del dueno no se exponen.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ marginTop: "1.1rem" }}>
        <div className="ev-avist-form" data-ev="rf-1-3">
          <ImageUpload label="Foto del avistamiento" value={form.photo_url} onChange={(url) => setForm({ ...form, photo_url: url })} />

          <div className="btn-row">
            <button type="button" className="btn btn--ghost" onClick={usarUbicacionActual}>
              Usar mi ubicacion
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
        </div>

        <button type="submit" className="btn btn--primary" style={{ background: "var(--forest)" }}>
          Registrar avistamiento
        </button>
      </form>
      <Banner tone={mensaje?.tone}>{mensaje?.text}</Banner>
    </SubSection>
  );
}
