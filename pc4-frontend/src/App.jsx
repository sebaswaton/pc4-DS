import { useEffect, useState } from "react";
import "./App.css";
import { useAuth } from "./context/AuthContext";
import Auth from "./pages/Auth";
import Modulo1 from "./pages/Modulo1";
import Modulo2 from "./pages/Modulo2";
import Modulo3 from "./pages/Modulo3";

const MODULOS = [
  { id: 1, label: "Reporte y Alertas", component: Modulo1 },
  { id: 2, label: "Buscador por Imagen", component: Modulo2 },
  { id: 3, label: "Red de Cuidadores", component: Modulo3 },
];

function App() {
  const { token, cerrarSesion } = useAuth();
  const [moduloActivo, setModuloActivo] = useState(1);
  const [mostrarAuth, setMostrarAuth] = useState(false);

  useEffect(() => {
    if (token) setMostrarAuth(false);
  }, [token]);

  const ModuloActual = MODULOS.find((m) => m.id === moduloActivo).component;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand__name">Huella</span>
          <span className="brand__tag">Reporte y Red de Mascotas Perdidas</span>
        </div>

        <div className="session">
          {token ? (
            <>
              <span className="session__chip">Sesion activa</span>
              <button className="btn btn--secondary btn--sm" onClick={cerrarSesion}>
                Cerrar sesion
              </button>
            </>
          ) : (
            <button className="btn btn--primary btn--sm" onClick={() => setMostrarAuth((v) => !v)}>
              {mostrarAuth ? "Ocultar acceso" : "Iniciar sesion / Registrarse"}
            </button>
          )}
        </div>
      </header>

      {!token && mostrarAuth && (
        <div className="auth-panel">
          <Auth />
        </div>
      )}

      <nav className="module-tabs">
        {MODULOS.map((m) => (
          <button
            key={m.id}
            className={`module-tab${moduloActivo === m.id ? " is-active" : ""}`}
            onClick={() => setModuloActivo(m.id)}
          >
            <span className="module-tab__num">{m.id}</span>
            {m.label}
          </button>
        ))}
      </nav>

      <main className="module-content">
        <ModuloActual />
      </main>
    </div>
  );
}

export default App;
