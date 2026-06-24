// ============================================================
//  paciente.js — Lógica exclusiva de paciente.html
// ============================================================

import { cerrarSesion } from "./main.js";
import {
  guardarTurno,
  obtenerTurnosPorNombre,
  eliminarTurno,
  formatearFecha,
  fechaMinHoy
} from "./javascript.js";

// ── Al cargar la página ───────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {

  // Fecha mínima = hoy
  const campoFecha = document.getElementById("fecha");
  if (campoFecha) campoFecha.min = fechaMinHoy();

  // Botón salir → siempre vuelve a index.html
  const btnSalir = document.getElementById("btn-salir");
  if (btnSalir) {
    btnSalir.addEventListener("click", () => cerrarSesion());
  }

  // Botón guardar turno
  const btnGuardar = document.getElementById("btn-guardar");
  if (btnGuardar) {
    btnGuardar.addEventListener("click", handleGuardar);
  }
});

// ── Guardar turno ─────────────────────────────────────────
async function handleGuardar() {
  const nombre   = document.getElementById("nombre").value.trim();
  const edad     = document.getElementById("edad").value.trim();
  const contacto = document.getElementById("contacto").value.trim();
  const fecha    = document.getElementById("fecha").value;
  const hora     = document.getElementById("hora").value;
  const motivo   = document.getElementById("motivo").value.trim();
  const feedback = document.getElementById("form-feedback");

  // Validaciones
  if (!nombre || !edad || !contacto || !fecha || !hora) {
    mostrarFeedback(feedback, "Por favor completá todos los campos obligatorios.", "error");
    return;
  }
  if (isNaN(edad) || +edad < 0 || +edad > 120) {
    mostrarFeedback(feedback, "Ingresá una edad válida.", "error");
    return;
  }

  const btn = document.getElementById("btn-guardar");
  setLoading(btn, true, "Guardando...");

  try {
    await guardarTurno({ nombre, edad, contacto, fecha, hora, motivo });

    // ✅ Confirmación visible
    mostrarConfirmacion({ nombre, fecha, hora });

    // Limpiar el formulario (pero no el nombre)
    document.getElementById("form-turno").reset();
    document.getElementById("nombre").value = nombre;
    document.getElementById("fecha").min = fechaMinHoy();

    // Recargar lista de turnos
    await cargarMisTurnos(nombre);

  } catch (e) {
    console.error(e);
    mostrarFeedback(feedback, "No se pudo guardar el turno. Verificá la conexión e intentá de nuevo.", "error");
  } finally {
    setLoading(btn, false, "Confirmar turno");
  }
}

// ── Confirmación visual tras reservar ────────────────────
function mostrarConfirmacion({ nombre, fecha, hora }) {
  const feedback = document.getElementById("form-feedback");
  const [y, m, d] = fecha.split("-");
  const meses = ["enero","febrero","marzo","abril","mayo","junio",
                  "julio","agosto","septiembre","octubre","noviembre","diciembre"];
  const fechaLegible = `${parseInt(d)} de ${meses[parseInt(m)-1]} de ${y}`;

  feedback.innerHTML = `
    <strong>✓ Turno confirmado</strong><br>
    ${nombre}, tu turno quedó agendado para el <strong>${fechaLegible}</strong> a las <strong>${hora} hs</strong>.<br>
    <span style="font-size:0.88rem; opacity:0.85;">Te recordamos que podés cancelarlo desde la lista de abajo.</span>
  `;
  feedback.className = "form-feedback exito";
  feedback.style.display = "block";

  // Scroll suave al mensaje
  feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });

  // Desaparece a los 8 segundos
  setTimeout(() => {
    feedback.style.opacity = "0";
    feedback.style.transition = "opacity 0.6s";
    setTimeout(() => {
      feedback.style.display = "none";
      feedback.style.opacity = "1";
      feedback.style.transition = "";
    }, 600);
  }, 8000);
}

// ── Cargar mis turnos ─────────────────────────────────────
async function cargarMisTurnos(nombre) {
  const lista = document.getElementById("lista-turnos");
  lista.innerHTML = "<p class='cargando'>Cargando turnos...</p>";

  try {
    const turnos = await obtenerTurnosPorNombre(nombre);
    renderTurnos(turnos, lista);
  } catch (e) {
    console.error(e);
    lista.innerHTML = "<p class='error-msg'>No se pudieron cargar los turnos.</p>";
  }
}

// ── Render de tarjetas ────────────────────────────────────
function renderTurnos(turnos, contenedor) {
  if (!turnos.length) {
    contenedor.innerHTML = `
      <div class="sin-turnos">
        <span class="sin-turnos-icono">📅</span>
        <p>No tenés turnos agendados.</p>
        <p style="font-size:0.9rem; margin-top:0.3rem;">Usá el formulario de arriba para reservar uno.</p>
      </div>`;
    return;
  }

  contenedor.innerHTML = "";
  turnos.forEach((t) => {
    const card = document.createElement("div");
    card.className = "tarjeta-turno";
    card.innerHTML = `
      <div class="turno-fecha-hora">
        <span class="turno-fecha">${formatearFecha(t.fecha)}</span>
        <span class="turno-hora">${t.hora} hs</span>
      </div>
      <div class="turno-datos">
        <p class="turno-nombre">${t.nombre}</p>
        <p class="turno-detalle">Edad: ${t.edad} años &nbsp;·&nbsp; ${t.contacto}</p>
        ${t.motivo ? `<p class="turno-motivo">"${t.motivo}"</p>` : ""}
      </div>
      <button class="btn-cancelar" data-id="${t.id}">Cancelar turno</button>`;
    contenedor.appendChild(card);
  });

  // Eventos cancelación
  contenedor.querySelectorAll(".btn-cancelar").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("¿Confirmás la cancelación de este turno?")) return;
      btn.disabled = true;
      btn.textContent = "Cancelando...";
      try {
        await eliminarTurno(btn.dataset.id);
        const card = btn.closest(".tarjeta-turno");
        card.style.opacity = "0";
        card.style.transition = "opacity 0.3s";
        setTimeout(() => card.remove(), 300);
      } catch {
        btn.disabled = false;
        btn.textContent = "Cancelar turno";
        alert("No se pudo cancelar. Intentá de nuevo.");
      }
    });
  });
}

// ── Helpers ───────────────────────────────────────────────
function mostrarFeedback(el, msg, tipo) {
  el.innerHTML = msg;
  el.className = `form-feedback ${tipo}`;
  el.style.display = "block";
  el.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function setLoading(btn, loading, label) {
  btn.disabled = loading;
  btn.textContent = label;
}