// Sección del PACIENTE: sacar turnos y ver/cancelar los propios
import { auth, db } from "../firebase.js";
import { CONFIG, horarios } from "../config.js";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, collection, query, where, onSnapshot, writeBatch, updateDoc, serverTimestamp }
  from "firebase/firestore";

export default function iniciarPantalla() {
  // ---- Configuración del consultorio (editable) ----
  const HORARIOS = horarios();

  const eventos = new AbortController();
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, "0");
  const hoyStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const fmtFecha = f => new Date(f + "T00:00").toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" });
  const aviso = (el, txt, tipo = "error") => { el.textContent = txt; el.className = "aviso " + (txt ? tipo : ""); };
  const idTurno = (f, h) => `${f}_${h.replace(":", "")}`;

  let unsubTurnos;
  let usuario, ocupados = new Set(), horaSel = null, unsubOcup = null;

  const detenerAuth = onAuthStateChanged(auth, async u => {
    if (!u) return location.replace("/login");
    const s = await getDoc(doc(db, "usuarios", u.uid));
    if (eventos.signal.aborted) return;
    if (!s.exists()) { await signOut(auth); return; }
    usuario = { uid: u.uid, ...s.data() };
    if (usuario.rol === "medico") return location.replace("/medico");
    iniciar();
  });

  function iniciar() {
    $("saludo").textContent = usuario.nombre;
    const h = CONFIG.horario;
    $("horarioTxt").textContent = `Atendemos de lunes a viernes, de ${h.inicio} a ${h.fin} (turnos de ${h.duracionMin} minutos).`;
    $("nombre").value = usuario.nombre || "";
    $("edad").value = usuario.edad ?? "";
    $("contacto").value = usuario.contacto || usuario.telefono || usuario.email || "";
    $("fecha").min = hoyStr();
    $("fecha").max = (() => { const d = new Date(); d.setDate(d.getDate() + CONFIG.diasMaximos); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; })();
    $("salir").onclick = async () => { try { await signOut(auth); } catch (e) { console.error(e); } location.replace("/login"); };
    $("fecha").addEventListener("change", elegirFecha, { signal: eventos.signal });
    $("formTurno").addEventListener("submit", confirmar, { signal: eventos.signal });

    unsubTurnos?.();
    unsubTurnos = onSnapshot(query(collection(db, "turnos"), where("uid", "==", usuario.uid)), snap => {
      const todos = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const lista = todos.filter(t => t.fecha >= hoyStr()).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
      const pasados = todos.filter(t => t.fecha < hoyStr()).sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora)).slice(0, 5);
      const ant = $("anteriores"); ant.innerHTML = "";
      pasados.forEach(t => { const p = document.createElement("p"); p.className = "vacio"; p.textContent = `${fmtFecha(t.fecha)} a las ${t.hora}`; ant.append(p); });
      $("tituloAnteriores").hidden = !pasados.length;
      const cont = $("misTurnos"); cont.innerHTML = "";
      if (!lista.length) { cont.innerHTML = '<p class="vacio">Todavía no tiene turnos. Elija un día y un horario arriba.</p>'; return; }
      lista.forEach(t => {
        const row = document.createElement("div"); row.className = "turno";
        row.innerHTML = '<div class="turno-hora"></div><div class="turno-datos"><strong></strong><small></small></div><div class="acciones"></div>';
        row.querySelector(".turno-hora").textContent = t.hora;
        row.querySelector("strong").textContent = fmtFecha(t.fecha);
        row.querySelector("small").textContent = t.estado === "atendido" ? "Atendido" : "Turno confirmado";
        const b = document.createElement("button"); b.className = "btn btn-peligro btn-chico"; b.textContent = "Cancelar turno";
        b.onclick = async () => {
          if (!confirm(`¿Cancelar el turno del ${fmtFecha(t.fecha)} a las ${t.hora}?`)) return;
          try { const w = writeBatch(db); w.delete(doc(db, "turnos", t.id)); w.delete(doc(db, "ocupados", t.id)); await w.commit(); }
          catch { alert("No se pudo cancelar. Intente de nuevo."); }
        };
        row.querySelector(".acciones").append(b); cont.append(row);
      });
    });
  }

  function elegirFecha() {
    horaSel = null; unsubOcup && unsubOcup(); $("horarios").innerHTML = "";
    const f = $("fecha").value;
    if (!f) return;
    const dia = new Date(f + "T00:00").getDay();
    if (f < hoyStr()) return aviso($("msgFecha"), "Esa fecha ya pasó. Elija una fecha de hoy en adelante.");
    if (f > $("fecha").max) return aviso($("msgFecha"), `Solo se pueden sacar turnos hasta dentro de ${CONFIG.diasMaximos} días.`);
    if (!CONFIG.diasAtencion.includes(dia)) return aviso($("msgFecha"), "No atendemos sábados ni domingos. Elija un día de lunes a viernes.");
    aviso($("msgFecha"), "");
    $("ayudaHora").textContent = "Toque el horario que prefiera. Los tachados ya están ocupados.";
    unsubOcup = onSnapshot(query(collection(db, "ocupados"), where("fecha", "==", f)), snap => {
      ocupados = new Set(snap.docs.map(d => d.data().hora)); dibujar();
    });
  }

  function dibujar() {
    const f = $("fecha").value, ahora = new Date(), cont = $("horarios"); cont.innerHTML = "";
    HORARIOS.forEach(h => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = h;
      b.className = "hora" + (h === horaSel ? " sel" : "");
      const pasado = f === hoyStr() && h <= `${pad(ahora.getHours())}:${pad(ahora.getMinutes())}`;
      if (ocupados.has(h) || pasado) { b.disabled = true; b.title = "No disponible"; }
      b.onclick = () => { horaSel = h; dibujar(); };
      cont.append(b);
    });
  }

  async function confirmar(e) {
    e.preventDefault();
    const msg = $("msgTurno"), f = $("fecha").value;
    const nombre = $("nombre").value.trim(), edad = Number($("edad").value), contacto = $("contacto").value.trim();
    if (!f || !horaSel) return aviso(msg, "Elija un día y un horario antes de confirmar.");
    if (!nombre || !contacto || !(edad >= 0 && edad <= 120)) return aviso(msg, "Complete nombre, edad y teléfono o correo.");
    const btn = e.submitter; btn.disabled = true; btn.textContent = "Guardando...";
    try {
      const id = idTurno(f, horaSel), w = writeBatch(db);
      w.set(doc(db, "turnos", id), { uid: usuario.uid, fecha: f, hora: horaSel, nombre, edad, contacto, motivo: $("motivo").value.trim(), estado: "pendiente", creado: serverTimestamp() });
      w.set(doc(db, "ocupados", id), { fecha: f, hora: horaSel });
      await w.commit();
      updateDoc(doc(db, "usuarios", usuario.uid), { edad, contacto }).catch(() => {}); // recuerda los datos para la próxima vez
      aviso(msg, `¡Listo! Su turno es el ${fmtFecha(f)} a las ${horaSel}.`, "ok");
      horaSel = null; $("motivo").value = ""; dibujar();
    } catch { aviso(msg, "Ese horario acaba de ser tomado por otra persona. Elija otro, por favor."); }
    btn.disabled = false; btn.textContent = "Confirmar turno";
  }

  return () => {
    eventos.abort();
    detenerAuth();
    unsubTurnos?.();
    unsubOcup?.();
  };
}
