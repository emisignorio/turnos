// ============================================================
//  doctor.js — Lógica exclusiva de doctor.html
// ============================================================

import { KEY_ROL, cerrarSesion } from "./main.js";
import {
  obtenerTodosTurnos,
  eliminarTurno,
  formatearFecha,
  fechaMinHoy
} from "./javascript.js";

// ── Al cargar la página ───────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  // Verificar rol
  if (sessionStorage.getItem(KEY_ROL) !== "medico") {
    window.location.href = "index.html";
    return;
  }

  // Fecha mínima del filtro
  const filtro = document.getElementById("filtro-fecha");
  if (filtro) filtro.min = fechaMinHoy();

  // Eventos
  document.getElementById("btn-filtrar").addEventListener("click", () => {
    const fecha = document.getElementById("filtro-fecha").value;
    cargarTurnos(fecha);
  });

  document.getElementById("btn-ver-todos").addEventListener("click", () => {
    document.getElementById("filtro-fecha").value = "";
    cargarTurnos();
  });

  document.getElementById("btn-salir").addEventListener("click", () => cerrarSesion());

  // Cargar todos al iniciar
  cargarTurnos();
});

// ── Cargar turnos ─────────────────────────────────────────
async function cargarTurnos(filtroFecha = "") {
  const lista = document.getElementById("lista-turnos-doctor");
  lista.innerHTML = "<p class='cargando'>Cargando agenda...</p>";

  try {
    const turnos = await obtenerTodosTurnos(filtroFecha);
    renderTurnos(turnos, lista);
  } catch (e) {
    console.error(e);
    lista.innerHTML = "<p class='error-msg'>No se pudo cargar la agenda. Verificá la conexión.</p>";
  }
}

// ── Render de tarjetas ────────────────────────────────────
function renderTurnos(turnos, contenedor) {
  if (!turnos.length) {
    contenedor.innerHTML = `
      <div class="sin-turnos">
        <span class="sin-turnos-icono">📅</span>
        <p>No hay turnos para mostrar.</p>
      </div>`;
    return;
  }

  // Agrupar por fecha
  const porFecha = {};
  turnos.forEach((t) => {
    if (!porFecha[t.fecha]) porFecha[t.fecha] = [];
    porFecha[t.fecha].push(t);
  });

  contenedor.innerHTML = "";

  Object.entries(porFecha).forEach(([fecha, lista]) => {
    // Encabezado de fecha
    const header = document.createElement("div");
    header.className = "grupo-fecha-header";
    header.innerHTML = `<span>${formatearFecha(fecha)}</span><span class="grupo-cantidad">${lista.length} turno${lista.length > 1 ? "s" : ""}</span>`;
    contenedor.appendChild(header);

    lista.forEach((t) => {
      const card = document.createElement("div");
      card.className = "tarjeta-turno";
      card.dataset.id = t.id;
      card.innerHTML = `
        <div class="turno-fecha-hora">
          <span class="turno-fecha">${formatearFecha(t.fecha)}</span>
          <span class="turno-hora">${t.hora} hs</span>
        </div>
        <div class="turno-datos">
          <p class="turno-nombre">${t.nombre}</p>
          <p class="turno-detalle">Edad: ${t.edad} años &nbsp;·&nbsp; Contacto: ${t.contacto}</p>
          ${t.motivo ? `<p class="turno-motivo">"${t.motivo}"</p>` : ""}
        </div>
        <button class="btn-cancelar" data-id="${t.id}">Eliminar</button>`;
      contenedor.appendChild(card);
    });
  });

  // Eventos de eliminación
  contenedor.querySelectorAll(".btn-cancelar").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("¿Eliminás este turno de la agenda?")) return;
      btn.disabled = true;
      btn.textContent = "Eliminando...";
      try {
        await eliminarTurno(btn.dataset.id);
        const card = btn.closest(".tarjeta-turno");
        // Si era el único del grupo, eliminar también el header
        const prev = card.previousElementSibling;
        const next = card.nextElementSibling;
        if (prev?.classList.contains("grupo-fecha-header") &&
            (!next || next?.classList.contains("grupo-fecha-header"))) {
          prev.remove();
        }
        card.remove();
      } catch {
        btn.disabled = false;
        btn.textContent = "Eliminar";
        alert("No se pudo eliminar. Intentá de nuevo.");
      }
    });
  });
}