import Encabezado from "../components/encabezado";
import Inicializar from "../components/inicializar";
import "./login.css";

export const metadata = { title: "Ingresar" };

export default function Login() {
  return (
    <div className="login-pagina">
      <Encabezado />
      <main className="login-centro">
        <div className="login-caja">
          <h1>Bienvenido/a</h1>
          <p className="ayuda">Ingrese para sacar o consultar sus turnos.</p>

          <div className="pestanas" role="tablist">
            <button className="pestana" id="tabIngresar" role="tab" aria-selected="true">Ingresar</button>
            <button className="pestana" id="tabCrear" role="tab" aria-selected="false">Crear cuenta</button>
          </div>

          <p id="mensaje" className="aviso" role="alert"></p>

          {/* INGRESAR (pacientes y médicos) */}
          <form id="formIngresar" noValidate>
            <label htmlFor="lEmail">Correo electrónico</label>
            <input id="lEmail" type="email" autoComplete="email" required />
            <label htmlFor="lClave">Contraseña</label>
            <div className="clave">
              <input id="lClave" type="password" autoComplete="current-password" required />
              <button type="button" className="ver" data-ver="lClave">Mostrar</button>
            </div>
            <button className="btn btn-bloque" type="submit" disabled>Ingresar</button>
          </form>

          {/* CREAR CUENTA (solo pacientes) */}
          <form id="formCrear" noValidate hidden>
            <label htmlFor="rNombre">Nombre y apellido</label>
            <input id="rNombre" type="text" autoComplete="name" required />
            <label htmlFor="rEmail">Correo electrónico (con este correo va a ingresar)</label>
            <input id="rEmail" type="email" autoComplete="email" placeholder="nombre@gmail.com" required />
            <label htmlFor="rClave">Contraseña (mínimo 6 caracteres)</label>
            <div className="clave">
              <input id="rClave" type="password" autoComplete="new-password" minLength="6" required />
              <button type="button" className="ver" data-ver="rClave">Mostrar</button>
            </div>
            <button className="btn btn-bloque" type="submit" disabled>Crear mi cuenta</button>
          </form>

          <p className="pie">El sistema lo lleva automáticamente a la sección que le corresponde.</p>
        </div>
      </main>
      <Inicializar pantalla="login" />
    </div>
  );
}
