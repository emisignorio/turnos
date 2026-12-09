import { CONFIG } from "../../lib/config";

export default function Encabezado({ conSesion = false }) {
  return (
    <header className="cab">
      <div className="cab-in">
        <a className="logo" href="/" aria-label={CONFIG.nombre + ", inicio"}>
          <svg className="logo-ico" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="none" stroke="#4A90B8" strokeWidth="2" />
            <circle cx="24" cy="24" r="17" fill="#2C4A6E" />
            <path d="M24 15v18M15 24h18" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <span className="logo-txt">
            <span className="marca">{CONFIG.nombre}</span>
            <small>{CONFIG.especialidad}</small>
          </span>
        </a>
        {conSesion && (
          <div className="usuario">
            <span id="saludo"></span>
            <button id="salir" className="btn btn-sec btn-chico">Salir</button>
          </div>
        )}
      </div>
    </header>
  );
}
