import { useRef, useState } from "react";
import { conectarAlertas } from "../services/socket";
import { EmptyState, SubSection } from "../components/ui";

export default function Alertas() {
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [radiusKm, setRadiusKm] = useState(2);
  const [conectado, setConectado] = useState(false);
  const [alertas, setAlertas] = useState([]);
  const socketRef = useRef(null);

  function conectar() {
    socketRef.current = conectarAlertas(lat, lng, radiusKm, (alerta) => {
      setAlertas((prev) => [alerta, ...prev]);
    });
    socketRef.current.onopen = () => setConectado(true);
    socketRef.current.onclose = () => setConectado(false);
  }

  function desconectar() {
    socketRef.current?.close();
  }

  function usarUbicacionActual() {
    navigator.geolocation.getCurrentPosition((pos) => {
      setLat(pos.coords.latitude);
      setLng(pos.coords.longitude);
    });
  }

  return (
    <SubSection
      rf="RF 1.4 · RNF 1.1"
      titulo="Alertas en tiempo real"
      descripcion="El sistema notifica automaticamente a los usuarios dentro de un radio configurable, distribuyendo la alerta en menos de 5 segundos mediante WebSocket."
      accent="forest"
    >
      <span className={`status-pill ${conectado ? "status-pill--on" : "status-pill--off"}`}>
        <span className="status-pill__dot" />
        {conectado ? "Escuchando alertas" : "Desconectado"}
      </span>

      <div style={{ marginTop: "1.25rem" }}>
        <div className="btn-row">
          <button type="button" className="btn btn--ghost" onClick={usarUbicacionActual}>
            Usar mi ubicacion
          </button>
        </div>
        <div className="field-row">
          <label className="field">
            Latitud
            <input value={lat} onChange={(e) => setLat(e.target.value)} />
          </label>
          <label className="field">
            Longitud
            <input value={lng} onChange={(e) => setLng(e.target.value)} />
          </label>
        </div>
        <label className="field" style={{ maxWidth: 160 }}>
          Radio (km)
          <input type="number" step="0.1" value={radiusKm} onChange={(e) => setRadiusKm(e.target.value)} />
        </label>
      </div>

      {!conectado ? (
        <button className="btn btn--primary" style={{ background: "var(--forest)" }} onClick={conectar}>
          Conectar a alertas
        </button>
      ) : (
        <button className="btn btn--secondary" onClick={desconectar}>
          Desconectar
        </button>
      )}

      <h4 className="mini-title">Alertas recibidas</h4>
      {alertas.length === 0 ? (
        <EmptyState title="Sin alertas todavia" description="Recibiras un aviso apenas alguien reporte una mascota cerca de tu ubicacion." />
      ) : (
        <ul className="alert-feed">
          {alertas.map((a, i) => (
            <li key={i}>
              <strong>{a.name}</strong> ({a.species}) — reporte #{a.report_id}
            </li>
          ))}
        </ul>
      )}
    </SubSection>
  );
}
