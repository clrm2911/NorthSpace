import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf-parse usa pdfjs-dist, que carga su worker desde su propia carpeta: empaquetado por Next lo pierde.
  // @napi-rs/canvas es nativo (lo usa pdf-parse/worker): también va fuera del bundle para que Vercel lo incluya.
  serverExternalPackages: ["pdf-parse", "@napi-rs/canvas"],
};

export default nextConfig;
