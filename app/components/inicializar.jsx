"use client";

import { useEffect } from "react";

const pantallas = {
  index: () => import("../../lib/pantallas/index"),
  login: () => import("../../lib/pantallas/login"),
  paciente: () => import("../../lib/pantallas/paciente"),
  medico: () => import("../../lib/pantallas/medico"),
};

export default function Inicializar({ pantalla }) {
  useEffect(() => {
    let activa = true;
    let limpiar;

    pantallas[pantalla]()
      .then(({ default: iniciar }) => {
        if (activa) limpiar = iniciar();
      })
      .catch((error) => {
        if (!activa) return;

        console.error(error);
        const aviso = document.querySelector("main [role=alert]");
        if (aviso) {
          aviso.textContent = "No se pudo cargar. Revise su conexión y recargue la página.";
          aviso.classList.add("error");
        } else {
          document.getElementById("txt").textContent = "No se pudo cargar. Revise su conexión.";
          document.getElementById("enlace").hidden = false;
        }
      });

    return () => {
      activa = false;
      limpiar?.();
    };
  }, [pantalla]);

  return null;
}
