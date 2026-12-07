import { useEffect } from 'react';

// Reduce el tamaño general de la pantalla (todo lo que usa rem) mientras esa pantalla está abierta.
export function useEscalaPortal(factor = 0.88) {
  useEffect(() => {
    const el = document.documentElement;
    const antes = el.style.fontSize;
    el.style.fontSize = `${16 * factor}px`;
    return () => { el.style.fontSize = antes; };
  }, [factor]);
}
