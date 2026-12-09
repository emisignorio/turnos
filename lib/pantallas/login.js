import { auth, db } from "../firebase.js";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut }
  from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp }
  from "firebase/firestore";

export default function iniciarPantalla() {
  const eventos = new AbortController();
  const $ = id => document.getElementById(id);
  let ocupado = false; // evita redirecciones mientras se crea la cuenta

  // Cada error dice QUÉ pasó y QUÉ hacer
  const ERRORES = {
    "auth/invalid-email": "El correo no es válido. Revise que tenga el formato nombre@gmail.com.",
    "auth/invalid-credential": "Correo o contraseña incorrectos. Revise ambos o cree una cuenta nueva.",
    "auth/user-not-found": "No existe una cuenta con ese correo. Toque “Crear cuenta” para registrarse.",
    "auth/wrong-password": "La contraseña es incorrecta. Vuelva a escribirla.",
    "auth/email-already-in-use": "Ya existe una cuenta con ese correo. Toque “Ingresar” y use su contraseña.",
    "auth/weak-password": "La contraseña es muy corta. Use al menos 6 caracteres.",
    "auth/too-many-requests": "Hubo demasiados intentos. Espere unos minutos e intente de nuevo.",
    "auth/network-request-failed": "No hay conexión a internet. Revise su conexión e intente de nuevo.",
    "auth/operation-not-allowed": "El ingreso con correo no está activado. En Firebase: Authentication > Método de acceso > Correo electrónico/contraseña.",
    "auth/invalid-api-key": "Las claves de Firebase son incorrectas. Revise la configuración de Firebase.",
    "auth/api-key-not-valid.-please-pass-a-valid-api-key.": "Las claves de Firebase son incorrectas. Revise la configuración de Firebase.",
    "permission-denied": "Firebase no permitió guardar su perfil. Comuníquese con el consultorio.",
    "failed-precondition": "Falta crear la base de datos. En Firebase: Firestore Database > Crear base de datos.",
    "not-found": "Falta crear la base de datos. En Firebase: Firestore Database > Crear base de datos.",
    "unavailable": "No se pudo conectar con el servidor. Revise internet e intente de nuevo.",
    "sin-perfil": "Su cuenta existe pero no tiene perfil. Si es paciente, cree la cuenta de nuevo; si es médico, falta cargar su perfil en Firestore."
  };
  const mostrar = (txt, tipo = "error") => { $("mensaje").textContent = txt; $("mensaje").className = "aviso " + (txt ? tipo : ""); };
  const errTxt = e => { console.error(e); return ERRORES[e.code] || `No pudimos completar la acción (código: ${e.code || "desconocido"}). Intente de nuevo.`; };
  const falta = (id, txt) => { mostrar(txt); $(id).focus(); };
  const irA = rol => location.replace(rol === "medico" ? "/medico" : "/paciente");

  async function entrar(uid) {
    const s = await getDoc(doc(db, "usuarios", uid));
    if (!s.exists()) { await signOut(auth); throw { code: "sin-perfil" }; }
    irA(s.data().rol);
  }

  // Si ya hay sesión iniciada, saltea el login
  const detenerAuth = onAuthStateChanged(auth, u => { if (u && !ocupado) entrar(u.uid).catch(e => mostrar(errTxt(e))); });

  // Pestañas
  function pestana(ingresar) {
    $("formIngresar").hidden = !ingresar; $("formCrear").hidden = ingresar;
    $("tabIngresar").setAttribute("aria-selected", ingresar); $("tabCrear").setAttribute("aria-selected", !ingresar);
    mostrar("");
  }
  $("tabIngresar").onclick = () => pestana(true);
  $("tabCrear").onclick = () => pestana(false);

  // Mostrar / ocultar contraseña
  document.querySelectorAll(".ver").forEach(b => b.onclick = () => {
    const i = $(b.dataset.ver); const oculto = i.type === "password";
    i.type = oculto ? "text" : "password"; b.textContent = oculto ? "Ocultar" : "Mostrar";
  });

  const emailOk = v => /^\S+@\S+\.\S+$/.test(v);

  // Ingresar
  $("formIngresar").addEventListener("submit", async e => {
    e.preventDefault(); mostrar("");
    const email = $("lEmail").value.trim(), clave = $("lClave").value;
    if (!emailOk(email)) return falta("lEmail", "Escriba su correo completo, por ejemplo nombre@gmail.com.");
    if (!clave) return falta("lClave", "Escriba su contraseña.");
    const btn = e.submitter; btn.disabled = true; btn.textContent = "Ingresando...";
    try {
      ocupado = true;
      const cred = await signInWithEmailAndPassword(auth, email, clave);
      await entrar(cred.user.uid);
    } catch (err) { ocupado = false; mostrar(errTxt(err)); btn.disabled = false; btn.textContent = "Ingresar"; }
  }, { signal: eventos.signal });

  // Crear cuenta (siempre rol paciente)
  $("formCrear").addEventListener("submit", async e => {
    e.preventDefault(); mostrar("");
    const nombre = $("rNombre").value.trim(), email = $("rEmail").value.trim(), clave = $("rClave").value;
    if (nombre.length < 3) return falta("rNombre", "Escriba su nombre y apellido.");
    if (!emailOk(email)) return falta("rEmail", "Escriba un correo válido, por ejemplo nombre@gmail.com.");
    if (clave.length < 6) return falta("rClave", "La contraseña debe tener al menos 6 caracteres.");
    const btn = e.submitter; btn.disabled = true; btn.textContent = "Creando cuenta...";
    let cred;
    try {
      ocupado = true;
      cred = await createUserWithEmailAndPassword(auth, email, clave);
      await setDoc(doc(db, "usuarios", cred.user.uid), { nombre, email, rol: "paciente", creado: serverTimestamp() });
      irA("paciente");
    } catch (err) {
      // Si la cuenta se creó pero el perfil no se pudo guardar, se borra para poder reintentar sin problemas
      if (cred) await cred.user.delete().catch(() => {});
      ocupado = false; mostrar(errTxt(err)); btn.disabled = false; btn.textContent = "Crear mi cuenta";
    }
  }, { signal: eventos.signal });

  return () => {
    eventos.abort();
    detenerAuth();
  };
}
