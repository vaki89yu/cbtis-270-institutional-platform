"use client";

/**
 * JEMCIS SYSTEM · Plataforma de Logística
 * © 2026 Josue Vaca Valencia · Todos los derechos reservados
 */

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  retraso?: number;
};

/**
 * Aparición sobria al entrar en pantalla: sólo cambia la opacidad, el texto no
 * se desplaza. El estado vive en una clase del propio nodo para no provocar
 * renders adicionales durante el desplazamiento.
 */
export function Revelar({ children, className = "", retraso = 0 }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento) return;

    const mostrar = () => elemento.classList.add("revelar-visible");

    if (typeof IntersectionObserver === "undefined") {
      mostrar();
      return;
    }

    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
          mostrar();
          observador.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ transitionDelay: `${retraso}ms` }} className={`revelar ${className}`}>
      {children}
    </div>
  );
}
