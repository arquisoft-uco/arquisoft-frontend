import { ClipboardList } from 'lucide-react';
import type { ReactNode } from 'react';
import DataTable from '../../../shared/components/ui/DataTable';
import type { ColumnaTabla } from '../../../shared/components/ui/DataTable';
import EmptyState from '../../../shared/components/ui/EmptyState';
import type { EvaluacionCualitativaJurado } from '../models/EvaluacionCualitativaJurado';
import CasillaEvaluacionCualitativa from './CasillaEvaluacionCualitativa';

const NOMBRE = 'font-medium text-on-surface';
const DESCRIPCION = 'text-[13px] text-on-surface-secondary';
const BLOQUE = 'flex flex-col gap-0.5';
const BLOQUE_PARTIBLE = [BLOQUE, 'break-words'].join(' ');
const ANCHO_CRITERIO = 'w-[45%]';
const ROTULO = 'text-xs font-medium text-on-surface-secondary';

interface BloqueProps {
  nombre: string;
  descripcion: string;
  partible: boolean;
}

function Bloque({ nombre, descripcion, partible }: BloqueProps) {
  return (
    <div className={partible ? BLOQUE_PARTIBLE : BLOQUE}>
      <span className={NOMBRE}>{nombre}</span>
      <span className={DESCRIPCION}>{descripcion}</span>
    </div>
  );
}

function columnasBase(
  editable: boolean,
  celdaCriterio?: (fila: EvaluacionCualitativaJurado) => ReactNode,
): ColumnaTabla<EvaluacionCualitativaJurado>[] {
  return [
    {
      id: 'item',
      encabezado: 'Ítem',
      celda: (fila) => (
        <Bloque nombre={fila.item.nombre} descripcion={fila.item.descripcion} partible={editable} />
      ),
    },
    {
      id: 'criterio',
      encabezado: 'Criterio',
      ancho: editable ? ANCHO_CRITERIO : undefined,
      celda: (fila) => criterioDe(fila, editable, celdaCriterio),
    },
  ];
}

function criterioDe(
  fila: EvaluacionCualitativaJurado,
  editable: boolean,
  celdaCriterio?: (fila: EvaluacionCualitativaJurado) => ReactNode,
) {
  return (
    celdaCriterio?.(fila) ?? (
      <Bloque
        nombre={fila.criterio.nombre}
        descripcion={fila.criterio.descripcion}
        partible={editable}
      />
    )
  );
}

export interface SeleccionCualitativas {
  seleccionados: ReadonlySet<string>;
  onAlternar: (id: string) => void;
}

interface Props {
  evaluaciones: EvaluacionCualitativaJurado[];
  cargando: boolean;
  seleccion?: SeleccionCualitativas;
  acciones?: (fila: EvaluacionCualitativaJurado) => ReactNode;
  celdaCriterio?: (fila: EvaluacionCualitativaJurado) => ReactNode;
}

export default function EvaluacionesCualitativasJuradoTable({
  evaluaciones,
  cargando,
  seleccion,
  acciones,
  celdaCriterio,
}: Props) {
  const editable = acciones !== undefined;
  const casilla = (fila: EvaluacionCualitativaJurado) =>
    seleccion ? (
      <CasillaEvaluacionCualitativa
        fila={fila}
        marcada={seleccion.seleccionados.has(fila.id)}
        onAlternar={seleccion.onAlternar}
      />
    ) : null;
  const columnas: ColumnaTabla<EvaluacionCualitativaJurado>[] = seleccion
    ? [
        {
          id: 'seleccionar',
          encabezado: 'Seleccionar',
          ancho: editable ? 'w-26' : undefined,
          celda: casilla,
        },
        ...columnasBase(editable, celdaCriterio),
      ]
    : columnasBase(editable, celdaCriterio);

  return (
    <DataTable
      etiqueta="Evaluaciones cualitativas del jurado"
      columnas={columnas}
      filas={evaluaciones}
      idDeFila={(fila) => fila.id}
      cargando={cargando}
      acciones={acciones}
      encabezadoAcciones={acciones ? 'Acciones' : undefined}
      anchoAcciones={acciones ? 'w-28' : undefined}
      vacio={
        <EmptyState
          icono={ClipboardList}
          titulo="Aún no hay evaluaciones cualitativas"
          descripcion="Aparecerán aquí cuando el jurado registre sus valoraciones."
        />
      }
      tarjeta={(fila) => (
        <>
          {casilla(fila)}
          <span className={ROTULO}>Ítem</span>
          <Bloque
            nombre={fila.item.nombre}
            descripcion={fila.item.descripcion}
            partible={editable}
          />
          <span className={ROTULO}>Criterio</span>
          {criterioDe(fila, editable, celdaCriterio)}
        </>
      )}
    />
  );
}
