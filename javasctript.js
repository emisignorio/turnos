// ============================================================
//  javascript.js — Lógica de turnos (guardar, cargar, eliminar)
//  Usada tanto por paciente.js como doctor.js
// ============================================================

import { db } from "./firebase-config.js";
import {
  collection, addDoc, getDocs, deleteDoc,
  doc, query, where, orderBy, Timestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const COLECCION = "turnos";

// ── Guardar turno nuevo ───────────────────────────────────
export async function guardarTurno({ nombre, edad, contacto, fecha, hora, motivo }) {
  const fechaHora = new Date(`${fecha}T${hora}:00`);

  await addDoc(collection(db, COLECCION), {
    nombre,
    edad:      parseInt(edad),
    contacto,
    fecha,
    hora,
    motivo:    motivo || "",
    fechaHora: Timestamp.fromDate(fechaHora),
    creadoEn:  Timestamp.now()
  });
}

// ── Cargar todos los turnos (médico) ──────────────────────
export async function obtenerTodosTurnos(filtroFecha = "") {
  let q;
  if (filtroFecha) {
    q = query(
      collection(db, COLECCION),
      where("fecha", "==", filtroFecha),
      orderBy("hora", "asc")
    );
  } else {
    q = query(collection(db, COLECCION), orderBy("fechaHora", "asc"));
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ── Cargar turnos por nombre de paciente ──────────────────
export async function obtenerTurnosPorNombre(nombre) {
  const q = query(
    collection(db, COLECCION),
    where("nombre", "==", nombre),
    orderBy("fechaHora", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ── Eliminar turno ────────────────────────────────────────
export async function eliminarTurno(id) {
  await deleteDoc(doc(db, COLECCION, id));
}

// ── Utilidades de fecha ───────────────────────────────────
export function formatearFecha(fechaStr) {
  if (!fechaStr) return "";
  const [y, m, d] = fechaStr.split("-");
  const meses = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  return `${d} ${meses[parseInt(m) - 1]} ${y}`;
}

export function fechaMinHoy() {
  return new Date().toISOString().split("T")[0];
}