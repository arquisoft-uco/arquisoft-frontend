import type { NotasEvaluacion } from '../models/NotasEvaluacion';
import type { NotasEvaluador } from '../models/NotasEvaluador';

export function formatearNota(valor: number | null): string {
  return valor === null ? '—' : valor.toFixed(2).replace('.', ',');
}

const NBSP = ' ';

function parte(etiqueta: string, valor: number | null): string {
  return `${etiqueta}${NBSP}${formatearNota(valor)}`;
}

export function textoDesgloseNotasEvaluacion(notas: NotasEvaluacion): string {
  return `${parte('Asesor', notas.notaAsesor)} · ${parte('Jurados', notas.notaJurados)}`;
}

export function textoDesgloseNotasEvaluador(notas: NotasEvaluador): string {
  return `${parte('Cualitativa', notas.resumenCualitativo)} · ${parte('Cuantitativa', notas.resumenCuantitativo)}`;
}
