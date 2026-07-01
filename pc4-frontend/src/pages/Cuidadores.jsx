import { useEffect, useState } from "react";
import {
  crearCuidador,
  crearReview,
  listarCuidadores,
  obtenerDefaultsCuidador,
  toggleAlertasCuidador,
  validarDocumentoCuidador,
} from "../services/api";
import { Banner, Chip, IntentCard, Spinner, SubSection, Switch } from "../components/ui";

const TIPOS = [
  { value: "solidario", label: "Solidario", tone: "forest", description: "Cuidado vecinal, especies comunes" },
  { value: "profesional", label: "Profesional", tone: "sky", description: "Mas especies, administra medicamentos" },
  { value: "especializado", label: "Especializado", tone: "gold", description: "Especies exoticas y casos complejos" },
];

function aLista(texto) {
  return texto.split(",").map((s) => s.trim()).filter(Boolean);
}

export default function Cuidadores() {
  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState("solidario");
  const [especies, setEspecies] = useState("");
  const [tamanos, setTamanos] = useState("");
  const [administraMed, setAdministraMed] = useState(false);
  const [documento, setDocumento] = useState("");

  const [cuidadores, setCuidadores] = useState([]);
  const [cargandoLista, setCargandoLista] = useState(true);

  const [reviewId, setReviewId] = useState("");
  const [review, setReview] = useState({ rating: 5, comment: "", verified: false });
  const [mensaje, setMensaje] = useState(null);

  useEffect(() => {
    cargarLista();
  }, []);

  // RF 3.1 + RF 3.2: al elegir un rol, el Factory sugiere restricciones que luego el cuidador puede editar.
  useEffect(() => {
    obtenerDefaultsCuidador(tipo)
      .then((d) => {
        setEspecies((d.especies || []).join(", "));
        setTamanos((d.tamanos || []).join(", "));
        setAdministraMed(Boolean(d.administra_medicamentos));
      })
      .catch(() => {});
  }, [tipo]);

  async function cargarLista() {
    setCargandoLista(true);
    try {
      setCuidadores(await listarCuidadores());
    } catch (err) {
      setMensaje({ tone: "error", text: err.message });
    } finally {
      setCargandoLista(false);
    }
  }

  async function handleCrearCuidador(e) {
    e.preventDefault();
    setMensaje(null);
    try {
      await crearCuidador({
        name: nombre,
        tipo,
        document_id: documento,
        restrictions: {
          especies: aLista(especies),
          tamanos: aLista(tamanos),
          administra_medicamentos: administraMed,
        },
      });
      setMensaje({ tone: "success", text: "Cuidador registrado. Queda pendiente de validacion de documento." });
      setNombre("");
      setDocumento("");
      cargarLista();
    } catch (err) {
      setMensaje({ tone: "error", text: err.message });
    }
  }

  async function handleToggle(id, valor) {
    try {
      await toggleAlertasCuidador(id, valor);
      cargarLista();
    } catch (err) {
      setMensaje({ tone: "error", text: err.message });
    }
  }

  async function handleValidar(id) {
    try {
      await validarDocumentoCuidador(id);
      setMensaje({ tone: "success", text: `Documento del cuidador #${id} validado. Perfil habilitado.` });
      cargarLista();
    } catch (err) {
      setMensaje({ tone: "error", text: err.message });
    }
  }

  async function handleReview(e) {
    e.preventDefault();
    setMensaje(null);
    try {
      await crearReview(reviewId, { ...review, rating: Number(review.rating) });
      setMensaje({ tone: "success", text: "Resena registrada." });
      cargarLista();
    } catch (err) {
      setMensaje({ tone: "error", text: err.message });
    }
  }

  return (
    <>
      <SubSection
        rf="RF 3.1 · RF 3.2 · RNF 3.1"
        titulo="Registro de cuidador"
        descripcion="El cuidador elige un rol, que sugiere sus restricciones por defecto, y luego las define a su medida. El documento de identidad es obligatorio; el perfil queda pendiente hasta validarlo."
        accent="sky"
      >
        <form onSubmit={handleCrearCuidador}>
          <label className="field">
            Nombre del cuidador
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </label>

          <p className="field" style={{ marginBottom: "0.4rem" }}>Rol (RF 3.1)</p>
          <div className="intent-grid">
            {TIPOS.map((op) => (
              <IntentCard
                key={op.value}
                tone={op.tone}
                title={op.label}
                description={op.description}
                selected={tipo === op.value}
                onClick={() => setTipo(op.value)}
              />
            ))}
          </div>

          <div className="restriction-editor">
            <p className="restriction-editor__title">Restricciones de servicio (RF 3.2) — editables</p>
            <div className="field-row">
              <label className="field">
                Especies aceptadas (separadas por coma)
                <input value={especies} onChange={(e) => setEspecies(e.target.value)} />
              </label>
              <label className="field">
                Tamanos aceptados (separados por coma)
                <input value={tamanos} onChange={(e) => setTamanos(e.target.value)} />
              </label>
            </div>
            <Switch checked={administraMed} onChange={setAdministraMed} label="Administra medicamentos" />
          </div>

          <label className="field" style={{ maxWidth: 320, marginTop: "1.1rem" }}>
            Documento de identidad oficial (RNF 3.1)
            <input value={documento} onChange={(e) => setDocumento(e.target.value)} placeholder="DNI / RUC" required />
          </label>

          <button type="submit" className="btn btn--primary">
            Registrar cuidador
          </button>
        </form>
        <Banner tone={mensaje?.tone}>{mensaje?.text}</Banner>
      </SubSection>

      <SubSection
        rf="RF 3.3 · RNF 3.1"
        titulo="Cuidadores registrados"
        descripcion="Listado de cuidadores con su estado. Cada uno controla la recepcion de alertas con un interruptor; los perfiles pendientes se habilitan al validar su documento."
        accent="forest"
      >
        {cargandoLista ? (
          <Spinner label="Cargando cuidadores..." />
        ) : cuidadores.length === 0 ? (
          <p className="section-subtitle">Aun no hay cuidadores registrados.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Calificacion</th>
                  <th>Alertas</th>
                  <th>Accion</th>
                </tr>
              </thead>
              <tbody>
                {cuidadores.map((c) => (
                  <tr key={c.id}>
                    <td>#{c.id}</td>
                    <td>{c.name || "-"}</td>
                    <td>{c.tipo}</td>
                    <td>
                      <Chip tone={c.status === "activo" ? "forest" : "gold"}>{c.status}</Chip>
                    </td>
                    <td>
                      {c.rating_avg > 0 ? (
                        <strong>{c.rating_avg.toFixed(1)} / 5</strong>
                      ) : (
                        <span className="section-subtitle">Sin resenas</span>
                      )}
                    </td>
                    <td>
                      <Switch checked={c.alerts_enabled} onChange={(v) => handleToggle(c.id, v)} />
                    </td>
                    <td>
                      {c.id_document_verified ? (
                        <span className="section-subtitle">Validado</span>
                      ) : (
                        <button className="btn btn--secondary btn--sm" onClick={() => handleValidar(c.id)}>
                          Validar documento
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SubSection>

      <SubSection
        rf="RF 3.4"
        titulo="Dejar una resena"
        descripcion="Elige un cuidador de la lista por su ID. La calificacion promedio del perfil se calcula solo con las resenas verificadas."
        accent="gold"
      >
        <form onSubmit={handleReview}>
          <div className="field-row">
            <label className="field">
              ID de cuidador
              <input value={reviewId} onChange={(e) => setReviewId(e.target.value)} required />
            </label>
            <label className="field">
              Calificacion (1-5)
              <input
                type="number"
                min="1"
                max="5"
                value={review.rating}
                onChange={(e) => setReview({ ...review, rating: e.target.value })}
              />
            </label>
          </div>
          <label className="field">
            Comentario
            <textarea value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
          </label>
          <Switch checked={review.verified} onChange={(v) => setReview({ ...review, verified: v })} label="Resena verificada" />
          <div style={{ marginTop: "1rem" }}>
            <button type="submit" className="btn btn--primary" style={{ background: "var(--gold-dark)" }}>
              Dejar resena
            </button>
          </div>
        </form>
        <Banner tone={mensaje?.tone}>{mensaje?.text}</Banner>
      </SubSection>
    </>
  );
}
