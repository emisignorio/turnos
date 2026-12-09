import { CONFIG } from "../lib/config";
import "./global.css";

export const metadata = {
  title: {
    default: CONFIG.nombre,
    template: "%s | " + CONFIG.nombre,
  },
};

export default function Layout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
