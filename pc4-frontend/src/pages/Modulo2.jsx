import { ModuleHeader } from "../components/ui";
import Buscador from "./Buscador";

export default function Modulo2() {
  return (
    <div>
      <ModuleHeader
        numero={2}
        titulo="Buscador Multiproposito por Imagen"
        descripcion="Una sola interfaz para cargar una imagen y, segun la intencion elegida, consultar catalogos distintos a traves de un motor de busqueda intercambiable."
      />
      <Buscador />
    </div>
  );
}
