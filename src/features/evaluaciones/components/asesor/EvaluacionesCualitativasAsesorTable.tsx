import type { ReactNode } from 'react';
import { ClipboardList } from 'lucide-react';
import DataTable from '../../../../shared/components/ui/DataTable';
import type { ColumnaTabla } from '../../../../shared/components/ui/DataTable';
import EmptyState from '../../../../shared/components/ui/EmptyState';
import type { EvaluacionCualitativaAsesor } from '../../models/EvaluacionCualitativaAsesor';
import CasillaEvaluacionCualitativa from '../CasillaEvaluacionCualitativa';
import type { SeleccionCualitativas } from '../EvaluacionesCualitativasJuradoTable';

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

function criterioDe(
  fila: EvaluacionCualitativaAsesor,
  editable: boolean,
  celdaCriterio?: (fila: EvaluacionCualitativaAsesor) => ReactNode,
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

function columnasBase(
  editable: boolean,
  celdaCriterio?: (fila: EvaluacionCualitativaAsesor) => ReactNode,
): ColumnaTabla<EvaluacionCualitativaAsesor>[] {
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

interface Props {
  evaluaciones: EvaluacionCualitativaAsesor[];
  cargando: boolean;
  seleccion?: SeleccionCualitativas;
  acciones?: (fila: EvaluacionCualitativaAsesor) => ReactNode;
  celdaCriterio?: (fila: EvaluacionCualitativaAsesor) => ReactNode;
  etiqueta?: string;
  vacio?: ReactNode;
}

export default function EvaluacionesCualitativasAsesorTable({
  evaluaciones,
  cargando,
  seleccion,
  acciones,
  celdaCriterio,
  etiqueta,
  vacio,
}: Props) {
  const editable = acciones !== undefined;
  const casilla = (fila: EvaluacionCualitativaAsesor) =>
    seleccion ? (
      <CasillaEvaluacionCualitativa
        fila={{ id: fila.item.id, item: fila.item }}
        marcada={seleccion.seleccionados.has(fila.item.id)}
        onAlternar={seleccion.onAlternar}
      />
    ) : null;
  const columnas: ColumnaTabla<EvaluacionCualitativaAsesor>[] = seleccion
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
      etiqueta={etiqueta ?? 'Evaluaciones cualitativas del asesor'}
      columnas={columnas}
      filas={evaluaciones}
      idDeFila={(fila) => fila.id}
      cargando={cargando}
      acciones={acciones}
      encabezadoAcciones={acciones ? 'Acciones' : undefined}
      anchoAcciones={acciones ? 'w-28' : undefined}
      vacio={
        vacio ?? (
          <EmptyState
            icono={ClipboardList}
            titulo="Aún no hay evaluaciones cualitativas"
            descripcion="Aparecerán aquí cuando registres tus valoraciones cualitativas."
          />
        )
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
