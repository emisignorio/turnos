// Datos del consultorio: edite SOLO este archivo para cambiar nombre y horarios
export const CONFIG = {
  nombre: "Consultorio Alba",
  especialidad: "Medicina general",
  horario: { inicio: "09:00", fin: "18:00", duracionMin: 30, pausa: ["13:00", "14:00"] },
  diasAtencion: [1, 2, 3, 4, 5], // 0 = domingo ... 6 = sábado
  diasMaximos: 60                // hasta cuántos días hacia adelante se puede sacar turno
};

const aMin = h => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
const aHora = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export function horarios() {
  const { inicio, fin, duracionMin, pausa } = CONFIG.horario, out = [];
  for (let m = aMin(inicio); m + duracionMin <= aMin(fin); m += duracionMin) {
    if (pausa && m >= aMin(pausa[0]) && m < aMin(pausa[1])) continue;
    out.push(aHora(m));
  }
  return out;
}
