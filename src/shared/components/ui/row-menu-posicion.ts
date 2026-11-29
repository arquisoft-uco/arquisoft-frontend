export const ANCHO_INICIAL = 224;
const SEPARACION = 4;
const MARGEN = 8;

export function itemsHabilitados(menu: HTMLElement | null): HTMLButtonElement[] {
  if (!menu) return [];
  return [...menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')];
}

export function indiceDestino(tecla: string, actual: number, total: number): number | null {
  if (tecla === 'ArrowDown') return (actual + 1) % total;
  if (tecla === 'ArrowUp') return actual < 0 ? total - 1 : (actual - 1 + total) % total;
  if (tecla === 'Home') return 0;
  return tecla === 'End' ? total - 1 : null;
}

export function posicionar(ancla: DOMRect, alto: number, ancho: number) {
  const izquierdaMaxima = window.innerWidth - ancho - MARGEN;
  const left = Math.max(MARGEN, Math.min(ancla.right - ancho, izquierdaMaxima));
  const debajo = ancla.bottom + SEPARACION;
  const cabeDebajo = debajo + alto <= window.innerHeight - MARGEN;
  const top = cabeDebajo ? debajo : Math.max(MARGEN, ancla.top - SEPARACION - alto);
  return { top, left };
}
