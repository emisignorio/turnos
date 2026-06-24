// ============================================================
//  login.js  —  Autenticación con Firebase Auth
// ============================================================
 
import { auth } from "./firebase-config.js";
import { DOCTOR_EMAILS } from "./main.js";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
 
// ── Mostrar / ocultar registro ────────────────────────────
export function toggleRegistro() {
  const seccion = document.getElementById("seccion-registro");
  const visible = seccion.style.display === "block";
  seccion.style.display = visible ? "none" : "block";
  document.getElementById("btn-toggle-registro").textContent = visible
    ? "¿No tenés cuenta? Registrate"
    : "Ya tengo cuenta";
}
 
// ── Iniciar sesión ────────────────────────────────────────
export async function iniciarSesion() {
  const email = document.getElementById("login-email").value.trim();
  const pass  = document.getElementById("login-pass").value;
  const error = document.getElementById("login-error");
 
  if (!email || !pass) {
    mostrarError(error, "Por favor completá todos los campos.");
    return;
  }
 
  try {
    setBtnLoading("btn-login", true);
    const cred = await signInWithEmailAndPassword(auth, email, pass);
    const isDoctor = DOCTOR_EMAILS.includes(cred.user.email);
    window.location.href = isDoctor ? "doctor.html" : "paciente.html";
  } catch (e) {
    mostrarError(error, mensajeError(e.code));
    setBtnLoading("btn-login", false);
  }
}
 
// ── Registrarse (pacientes) ───────────────────────────────
export async function registrarse() {
  const email = document.getElementById("reg-email").value.trim();
  const pass  = document.getElementById("reg-pass").value;
  const pass2 = document.getElementById("reg-pass2").value;
  const error = document.getElementById("reg-error");
 
  if (!email || !pass || !pass2) {
    mostrarError(error, "Por favor completá todos los campos.");
    return;
  }
  if (pass !== pass2) {
    mostrarError(error, "Las contraseñas no coinciden.");
    return;
  }
  if (pass.length < 6) {
    mostrarError(error, "La contraseña debe tener al menos 6 caracteres.");
    return;
  }
 
  try {
    setBtnLoading("btn-registrarse", true);
    await createUserWithEmailAndPassword(auth, email, pass);
    window.location.href = "paciente.html";
  } catch (e) {
    mostrarError(error, mensajeError(e.code));
    setBtnLoading("btn-registrarse", false);
  }
}
 
// ── Cerrar sesión (usada desde otras páginas) ─────────────
export async function cerrarSesion() {
  await signOut(auth);
  window.location.href = "login.html";
}
 
// ── Helpers ───────────────────────────────────────────────
function mostrarError(el, msg) {
  el.textContent = msg;
  el.style.display = "block";
}
 
function setBtnLoading(id, loading) {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.disabled = loading;
  btn.textContent = loading ? "Cargando..." : btn.dataset.label;
}
 
function mensajeError(code) {
  const mapa = {
    "auth/user-not-found":    "No existe una cuenta con ese email.",
    "auth/wrong-password":    "Contraseña incorrecta.",
    "auth/email-already-in-use": "Ese email ya está registrado.",
    "auth/invalid-email":     "El email no es válido.",
    "auth/too-many-requests": "Demasiados intentos. Esperá unos minutos.",
  };
  return mapa[code] || "Ocurrió un error. Intentá de nuevo.";
}
