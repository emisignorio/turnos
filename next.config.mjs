import { networkInterfaces } from "node:os";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

const rutas = [
  ["/index.html", "/"],
  ["/login.html", "/login"],
  ["/paciente.html", "/paciente"],
  ["/medico.html", "/medico"],
];

const nextConfig = {
  async redirects() {
    return rutas.map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
};

export default function config(phase) {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return nextConfig;

  const privateIPv4 = /^(?:10\.|172\.(?:1[6-9]|2[0-9]|3[01])\.|192\.168\.)/;
  const allowedDevOrigins = Object.values(networkInterfaces())
    .flat()
    .filter(({ family, internal, address }) =>
      family === "IPv4" && !internal && privateIPv4.test(address)
    )
    .map(({ address }) => address);

  return { ...nextConfig, allowedDevOrigins };
}
