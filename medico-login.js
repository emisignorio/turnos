// ============================================================
//  medico-login.js — Autenticación del médico por PIN
// ============================================================
import { MEDICO_PIN, SESSION_KEY, esMedico } from "./main.js";

// Si ya está autenticado, saltar directo a la agenda
if (esMedico()) {
  window.location.href = "medico.html";
}

const btnIngresar = document.getElementById("btn-ingresar");
const pinInput    = document.getElementById("pin");
const errorEl     = document.getElementById("pin-error");

function verificarPin() {
  const pin = pinInput.value.trim();

  if (!pin) {
    mostrarError("Por favor ingresá el código de acceso.");
    return;
  }

  if (pin === MEDICO_PIN) {
    sessionStorage.setItem(SESSION_KEY, "medico");
    window.location.href = "medico.html";
  } else {
    mostrarError("Código incorrecto. Verificá e intentá de nuevo.");
    pinInput.value = "";
    pinInput.focus();
  }
}

function mostrarError(msg) {
  errorEl.textContent = msg;
  errorEl.style.display = "block";
}

// Clic en botón
btnIngresar.addEventListener("click", verificarPin);

// Enter en el campo PIN
pinInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") verificarPin();
});

// Ocultar error al escribir
pinInput.addEventListener("input", () => {
  errorEl.style.display = "none";
});