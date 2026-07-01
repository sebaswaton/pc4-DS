import { ModuleHeader } from "../components/ui";
import ReportarPerdida from "./ReportarPerdida";
import RegistrarAvistamiento from "./RegistrarAvistamiento";
import Alertas from "./Alertas";

export default function Modulo1() {
  return (
    <div>
      <ModuleHeader
        numero={1}
        titulo="Reporte de Animales Perdidos y Alertas"
        descripcion="Los duenos reportan mascotas perdidas, los ciudadanos registran avistamientos anonimos, y el sistema notifica en tiempo real a quienes esten dentro del radio configurado."
      />
      <ReportarPerdida />
      <RegistrarAvistamiento />
      <Alertas />
    </div>
  );
}
