import Encabezado from "./components/encabezado";
import Inicializar from "./components/inicializar";

export default function Inicio() {
  return (
    <>
      <Encabezado />
      <main className="contenedor">
        <p className="ayuda" id="txt">Cargando...</p>
        <a className="btn" href="/login" id="enlace" hidden>Ir a ingresar</a>
      </main>
      <Inicializar pantalla="index" />
    </>
  );
}
