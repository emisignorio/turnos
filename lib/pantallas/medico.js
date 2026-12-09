// Panel del MÉDICO: agenda semanal con los turnos de cada día
import { auth, db } from "../firebase.js";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, collection, query, where, onSnapshot, updateDoc, writeBatch }
  from "firebase/firestore";

export default function iniciarPantalla() {
  let activa = true;
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, "0");
  const aStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const aFecha = s => new Date(s + "T00:00");
  const sumar = (s, n) => { const d = aFecha(s); d.setDate(d.getDate() + n); return aStr(d); };
  const lunesDe = s => sumar(s, -((aFecha(s).getDay() + 6) % 7));
  const habil = s => { const w = aFecha(s).getDay(); return w === 6 ? sumar(s, 2) : w === 0 ? sumar(s, 1) : s; }; // sáb/dom -> lunes
  const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  const largo = s => aFecha(s).toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const corto = s => aFecha(s).toLocaleDateString("es-AR", { day: "numeric", month: "long" });
  const aviso = (txt, tipo = "error") => { $("aviso").textContent = txt; $("aviso").className = "aviso " + (txt ? tipo : ""); };

  let seleccionado = habil(aStr(new Date()));
  let lunes = lunesDe(seleccionado);
  let turnos = [], cargado = false, listo = false, unsub = null;

  // Los botones funcionan desde el inicio
  $("salir").onclick = async () => { unsub && unsub(); try { await signOut(auth); } catch (e) { console.error(e); } location.replace("/login"); };
  $("antes").onclick = () => irSemana(-7);
  $("despues").onclick = () => irSemana(7);
  $("hoy").onclick = () => { seleccionado = habil(aStr(new Date())); lunes = lunesDe(seleccionado); suscribir(); };

  function irSemana(n) { lunes = sumar(lunes, n); seleccionado = sumar(seleccionado, n); suscribir(); }

  // Escucha en vivo los turnos de lunes a viernes de la semana mostrada
  function suscribir() {
    cargado = false; pintar();
    if (!listo) return;
    unsub && unsub();
    const q = query(collection(db, "turnos"), where("fecha", ">=", lunes), where("fecha", "<=", sumar(lunes, 4)));
    unsub = onSnapshot(q, snap => {
      turnos = snap.docs.map(d => ({ id: d.id, ...d.data() })); cargado = true; aviso(""); pintar();
    }, err => {
      console.error(err);
      aviso(err.code === "permission-denied"
        ? "No tiene permiso para ver los turnos. Revise que su perfil en Firestore tenga el campo rol con el valor medico y que las reglas estén publicadas."
        : `No se pudieron cargar los turnos (código: ${err.code || "desconocido"}). Recargue la página.`);
    });
  }

  function pintar() {
    const hoy = aStr(new Date());
    $("semana").textContent = `Semana del ${corto(lunes)} al ${corto(sumar(lunes, 4))}`;

    const tira = $("dias"); tira.innerHTML = "";
    for (let i = 0; i < 5; i++) {
      const f = sumar(lunes, i), n = turnos.filter(t => t.fecha === f).length;
      const b = document.createElement("button"); b.type = "button";
      b.className = "dia" + (f === seleccionado ? " sel" : "") + (f === hoy ? " es-hoy" : "");
      b.setAttribute("aria-pressed", f === seleccionado);
      b.setAttribute("aria-label", `${largo(f)}${f === hoy ? ", hoy" : ""}${cargado ? `, ${n} turnos` : ""}`);
      b.innerHTML = '<small class="dia-s"></small><span class="dia-n"></span><small class="dia-c"></small>';
      b.children[0].textContent = DIAS[aFecha(f).getDay()];
      b.children[1].textContent = aFecha(f).getDate();
      b.children[2].textContent = !cargado ? "" : n === 0 ? "Sin turnos" : n === 1 ? "1 turno" : `${n} turnos`;
      b.onclick = () => { seleccionado = f; pintar(); };
      tira.append(b);
    }

    $("titulo").textContent = largo(seleccionado) + (seleccionado === hoy ? " (hoy)" : "");
    const cont = $("lista"); cont.innerHTML = "";
    if (!cargado) { $("resumen").textContent = ""; cont.innerHTML = '<p class="vacio">Cargando turnos...</p>'; return; }

    const lista = turnos.filter(t => t.fecha === seleccionado).sort((a, b) => a.hora.localeCompare(b.hora));
    const hechos = lista.filter(t => t.estado === "atendido").length;
    $("resumen").textContent = lista.length ? `${hechos} atendido(s) de ${lista.length}` : "";
    if (!lista.length) { cont.innerHTML = '<p class="vacio">No hay turnos para este día.</p>'; return; }

    lista.forEach(t => {
      const row = document.createElement("div"); row.className = "turno";
      row.innerHTML = '<div class="turno-hora"></div><div class="turno-datos"><strong></strong><small></small><br><small class="mot"></small></div><div class="acciones"></div>';
      row.querySelector(".turno-hora").textContent = t.hora;
      row.querySelector("strong").textContent = t.nombre;
      row.querySelector("small").textContent = `${t.edad} años · ${t.contacto}`;
      row.querySelector(".mot").textContent = t.motivo ? "Motivo: " + t.motivo : "";
      const acc = row.querySelector(".acciones");
      const est = document.createElement("span"); est.className = "estado " + t.estado; est.textContent = t.estado === "atendido" ? "Atendido" : "Pendiente";
      acc.append(est);
      if (t.estado !== "atendido") {
        const ok = document.createElement("button"); ok.className = "btn btn-chico"; ok.textContent = "Marcar atendido";
        ok.onclick = () => updateDoc(doc(db, "turnos", t.id), { estado: "atendido" }).catch(() => aviso("No se pudo marcar como atendido. Intente de nuevo."));
        acc.append(ok);
      }
      const no = document.createElement("button"); no.className = "btn btn-peligro btn-chico"; no.textContent = "Cancelar";
      no.onclick = async () => {
        if (!confirm(`¿Cancelar el turno de ${t.nombre} a las ${t.hora}?`)) return;
        try { const w = writeBatch(db); w.delete(doc(db, "turnos", t.id)); w.delete(doc(db, "ocupados", t.id)); await w.commit(); }
        catch { aviso("No se pudo cancelar el turno. Intente de nuevo."); }
      };
      acc.append(no); cont.append(row);
    });
  }

  const detenerAuth = onAuthStateChanged(auth, async u => {
    if (!u) return location.replace("/login");
    try {
      const s = await getDoc(doc(db, "usuarios", u.uid));
      if (!activa) return;
      if (!s.exists()) { await signOut(auth); return; }
      if (s.data().rol !== "medico") return location.replace("/paciente");
      $("saludo").textContent = s.data().nombre || u.email;
      listo = true; suscribir();
    } catch (e) {
      if (!activa) return;
      console.error(e);
      aviso(`No se pudo cargar su perfil (código: ${e.code || "desconocido"}). Revise las reglas de Firestore y recargue la página.`);
    }
  });
  pintar();

  return () => {
    activa = false;
    detenerAuth();
    unsub?.();
  };
}
