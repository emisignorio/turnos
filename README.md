# Turnos del Consultorio Alba

Aplicación Next.js con Firebase Authentication y Cloud Firestore. Los pacientes pueden reservar y cancelar sus propios turnos. El equipo médico tiene una agenda semanal con las opciones de marcar turnos como atendidos y cancelarlos.

## Desarrollo local

Con Node.js 24.12 o una versión posterior de la serie 24, ejecutar:

```sh
npm ci
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000). Para probar la compilación de producción, ejecutar `npm run build` y luego `npm start`.

El nombre y los horarios se editan en `lib/config.js`. La aplicación usa la configuración web del proyecto Firebase existente en `lib/firebase.js`, por lo que también apunta a ese mismo proyecto cuando se ejecuta de forma local.

## Despliegue en Vercel

Importar el repositorio desde GitHub, usar el preset **Next.js** y la versión **24.x** de Node.js. La raíz del repositorio es la raíz del proyecto. Firebase se conecta desde el navegador con la configuración web incluida. Revisar las restricciones de dominio de la clave en Google Cloud si Firebase rechaza el dominio del despliegue.

Se conservan las colecciones `usuarios`, `turnos` y `ocupados` y los roles existentes. Los enlaces anteriores terminados en `.html` redirigen a las rutas nuevas.
