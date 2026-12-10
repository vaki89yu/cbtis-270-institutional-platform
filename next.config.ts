import type { NextConfig } from "next";

/**
 * Orígenes autorizados durante el desarrollo (túneles de previsualización o
 * pruebas desde la red local). Se declaran en la variable ALLOWED_DEV_ORIGINS,
 * separados por comas y con comodín cuando sea necesario:
 *
 *   ALLOWED_DEV_ORIGINS="https://*.midominio.dev,http://192.168.1.20:3000"
 */
const origenesDesarrollo = (process.env.ALLOWED_DEV_ORIGINS ?? "")
  .split(",")
  .map((origen) => origen.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins: origenesDesarrollo,
};

export default nextConfig;
