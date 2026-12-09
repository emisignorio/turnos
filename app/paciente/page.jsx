import Encabezado from "../components/encabezado";
import Inicializar from "../components/inicializar";

export const metadata = { title: "Sacar turno" };

export default function Paciente() {
  return (
    <>
      <Encabezado conSesion />
      <main className="contenedor">
        <section className="tarjeta">
          <h1>Sacar un turno</h1>
          <p className="ayuda" id="horarioTxt"></p>

          <h2>1. Elija el día</h2>
          <label htmlFor="fecha" className="sr" style={{ marginTop: 0 }}>Fecha del turno</label>
          <input id="fecha" type="date" />
          <p id="msgFecha" className="aviso" role="alert"></p>

          <h2>2. Elija el horario</h2>
          <p id="ayudaHora" className="ayuda">Primero elija un día.</p>
          <div id="horarios" className="grilla-horarios"></div>

          <h2>3. Confirme sus datos</h2>
          <form id="formTurno" noValidate>
            <label htmlFor="nombre">Nombre y apellido</label>
            <input id="nombre" required />
            <div className="fila">
              <div>
                <label htmlFor="edad">Edad</label>
                <input id="edad" type="number" min="0" max="120" inputMode="numeric" required />
              </div>
              <div>
                <label htmlFor="contacto">Teléfono o correo</label>
                <input id="contacto" required />
              </div>
            </div>
            <label htmlFor="motivo">Motivo de la consulta (opcional)</label>
            <textarea id="motivo"></textarea>
            <p id="msgTurno" className="aviso" role="alert"></p>
            <button className="btn btn-bloque" type="submit">Confirmar turno</button>
          </form>
        </section>

        <section className="tarjeta">
          <h2 style={{ marginTop: 0 }}>Mis turnos</h2>
          <div id="misTurnos"></div>
          <h3 id="tituloAnteriores" hidden style={{ marginTop: "1.8rem" }}>Turnos anteriores</h3>
          <div id="anteriores"></div>
        </section>
      </main>
      <Inicializar pantalla="paciente" />
    </>
  );
}
