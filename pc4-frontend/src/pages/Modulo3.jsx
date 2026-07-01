import { ModuleHeader } from "../components/ui";
import Cuidadores from "./Cuidadores";

export default function Modulo3() {
  return (
    <div>
      <ModuleHeader
        numero={3}
        titulo="Red de Cuidadores de Mascotas"
        descripcion="Los cuidadores se registran con un rol y sus restricciones de servicio, controlan la recepcion de alertas, y construyen su reputacion con resenas verificadas."
      />
      <Cuidadores />
    </div>
  );
}
