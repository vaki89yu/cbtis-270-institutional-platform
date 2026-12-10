/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SessionSync } from "@/components/session-sync";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITIO_URL ?? "https://cbtis-270-institutional-platform.vercel.app",
  ),
  title: {
    default: "JEMCIS SYSTEM · Plataforma de Logística",
    template: "%s · JEMCIS SYSTEM",
  },
  description:
    "JEMCIS SYSTEM · Logística inteligente, sin límites. Plataforma educativa de la carrera técnica en Logística: cadena de suministro, almacenes, inventarios, transporte, compras y comercio exterior.",
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "JEMCIS SYSTEM",
    title: "JEMCIS SYSTEM · Plataforma de Logística",
    description:
      "Logística inteligente, sin límites. Aulas, asistencias, calificaciones, formatos, rastreo de embarques y expedientes para la carrera técnica en Logística.",
    images: [
      {
        url: "/marca/og-jemcis.jpg",
        width: 1200,
        height: 630,
        alt: "JEMCIS SYSTEM · Logística inteligente, sin límites",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "JEMCIS SYSTEM · Plataforma de Logística",
    description: "Logística inteligente, sin límites.",
    images: ["/marca/og-jemcis.jpg"],
  },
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
