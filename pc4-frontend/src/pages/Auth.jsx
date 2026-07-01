import { useState } from "react";
import { login, registrar } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Banner } from "../components/ui";

export default function Auth() {
  const { guardarSesion } = useAuth();
  const [modo, setModo] = useState("ingresar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("dueno");
  const [mensaje, setMensaje] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setMensaje(null);
    try {
      const data = modo === "registrar" ? await registrar(email, password, role) : await login(email, password);
      guardarSesion(data.access_token);
    } catch (err) {
      setMensaje({ tone: "error", text: err.message });
    }
  }

  return (
    <div className="auth-card">
      <div className="tabs">
        <button className={modo === "ingresar" ? "is-active" : ""} onClick={() => setModo("ingresar")} type="button">
          Iniciar sesion
        </button>
        <button className={modo === "registrar" ? "is-active" : ""} onClick={() => setModo("registrar")} type="button">
          Registrarme
        </button>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <label className="field">
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="field">
          Contrasena
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {modo === "registrar" && (
          <label className="field">
            Rol
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="dueno">Dueno</option>
              <option value="cuidador">Cuidador</option>
            </select>
          </label>
        )}
        <button className="btn btn--primary" type="submit">
          {modo === "registrar" ? "Crear cuenta" : "Ingresar"}
        </button>
      </form>
      <Banner tone={mensaje?.tone}>{mensaje?.text}</Banner>
    </div>
  );
}
