import Encabezado from "../components/encabezado";
import Inicializar from "../components/inicializar";

export const metadata = { title: "Turnos del día" };

export default function Medico() {
  return (
    <>
      <Encabezado conSesion />
      <main className="contenedor">
        <section className="tarjeta">
          <div className="enc-panel">
            <h1>Turnos a atender</h1>
            <button id="hoy" className="btn btn-sec btn-chico">Ir a hoy</button>
          </div>
          <p id="aviso" className="aviso" role="alert"></p>

          <div className="semana-nav">
            <span id="semana"></span>
            <span className="flechas">
              <button id="antes" className="flecha" aria-label="Semana anterior" title="Semana anterior">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button id="despues" className="flecha" aria-label="Semana siguiente" title="Semana siguiente">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </span>
          </div>
          <div id="dias" className="dias"></div>

          <h2 id="titulo"></h2>
          <p id="resumen" className="resumen"></p>
          <div id="lista"></div>
        </section>
      </main>
      <Inicializar pantalla="medico" />
    </>
  );
}
