import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("pc4_token"));

  function guardarSesion(nuevoToken) {
    localStorage.setItem("pc4_token", nuevoToken);
    setToken(nuevoToken);
  }

  function cerrarSesion() {
    localStorage.removeItem("pc4_token");
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ token, guardarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
