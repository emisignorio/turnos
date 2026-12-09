// Punto de entrada: decide a dónde enviar según la sesión y el rol
import { auth, db } from "../firebase.js";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
export default function iniciarPantalla() {
  return onAuthStateChanged(auth, async u => {
    if (!u) return location.replace("/login");
    try {
      const s = await getDoc(doc(db, "usuarios", u.uid));
      location.replace(s.exists() && s.data().rol === "medico" ? "/medico" : "/paciente");
    } catch {
      document.getElementById("txt").textContent = "No se pudo cargar. Revise su conexión.";
      document.getElementById("enlace").hidden = false;
    }
  });
}
