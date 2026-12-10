"use client";

/**
 * Plataforma de Logística · CBTIS No. 270
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import { useCallback, useSyncExternalStore } from "react";

type TipoAlmacen = "local" | "session";

/**
 * Suscriptores activos. Se comparten entre instancias para que una preferencia
 * guardada en una parte de la interfaz se refleje de inmediato en las demás,
 * sin necesidad de recargar la página.
 */
const oyentes = new Set<() => void>();

function avisarCambio() {
  for (const oyente of oyentes) oyente();
}

function suscribir(oyente: () => void) {
  oyentes.add(oyente);
  window.addEventListener("storage", oyente);
  return () => {
    oyentes.delete(oyente);
    window.removeEventListener("storage", oyente);
  };
}

function almacenDe(tipo: TipoAlmacen): Storage | null {
  try {
    return tipo === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function leer(tipo: TipoAlmacen, clave: string, porDefecto: boolean): boolean {
  const valor = almacenDe(tipo)?.getItem(clave);
  if (valor === null || valor === undefined) return porDefecto;
  return valor === "1";
}

function escribir(tipo: TipoAlmacen, clave: string, valor: boolean) {
  try {
    almacenDe(tipo)?.setItem(clave, valor ? "1" : "0");
  } catch {
    // El almacenamiento puede estar bloqueado (modo privado, políticas del
    // navegador); en ese caso la preferencia sólo vive durante la sesión.
  }
  avisarCambio();
}

/**
 * Lee y escribe un valor booleano en localStorage o sessionStorage.
 *
 * Usa useSyncExternalStore para que el primer render del servidor coincida con
 * el del cliente y para que el cambio se propague entre componentes.
 */
export function useValorAlmacenado(
  tipo: TipoAlmacen,
  clave: string,
  porDefecto = false,
): [boolean, (valor: boolean) => void] {
  const leerValor = useCallback(() => leer(tipo, clave, porDefecto), [tipo, clave, porDefecto]);
  const valor = useSyncExternalStore(suscribir, leerValor, () => porDefecto);
  const definir = useCallback((nuevo: boolean) => escribir(tipo, clave, nuevo), [tipo, clave]);
  return [valor, definir];
}
