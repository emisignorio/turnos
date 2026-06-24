// ============================================================
//  main.js — Constantes y utilidades compartidas
// ============================================================

// PIN de acceso para médicos (cambiarlo en producción)
export const MEDICO_PIN = "1234";

// Claves de sessionStorage
export const SESSION_KEY = "consultorio_rol";
export const KEY_ROL     = "consultorio_rol";   // alias para compatibilidad

export function esMedico() {
  return sessionStorage.getItem(SESSION_KEY) === "medico";
}

export function cerrarSesion() {
  sessionStorage.clear();
  window.location.href = "index.html";
}

// Alias
export const cerrarSesionMedico = cerrarSesion;

// Formatear fecha legible
export function formatearFecha(fechaStr) {
  if (!fechaStr) return "";
  const [y, m, d] = fechaStr.split("-");
  const meses = ["Ene","Feb","Mar","Abr","May","Jun",
                  "Jul","Ago","Sep","Oct","Nov","Dic"];
  return `${d} ${meses[parseInt(m) - 1]} ${y}`;
}

// Fecha mínima = hoy
export function setFechaMinima(inputId) {
  const input = document.getElementById(inputId);
  if (input) input.min = new Date().toISOString().split("T")[0];
}