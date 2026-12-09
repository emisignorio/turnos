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

export default nextConfig;
