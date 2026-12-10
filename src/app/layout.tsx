/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SessionSync } from "@/components/session-sync";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "JEMCIS SYSTEM · Plataforma de Logística",
    template: "%s · JEMCIS SYSTEM",
  },
  description:
    "JEMCIS SYSTEM es la plataforma educativa de la carrera técnica en Logística: cadena de suministro, almacenes, inventarios, transporte, compras y comercio exterior. Su primera instalación está en el CBTIS No. 270.",
  applicationName: "JEMCIS SYSTEM",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "JEMCIS SYSTEM",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#1d5bd5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-MX">
      <body className="min-h-screen text-slate-900 antialiased">
        <SessionSync />
        {children}
      </body>
    </html>
  );
}
