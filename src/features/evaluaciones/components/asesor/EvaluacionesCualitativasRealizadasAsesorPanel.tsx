import { useEffect, useRef, useState } from 'react';
import { Pencil } from 'lucide-react';
import IconButton from '../../../../shared/components/ui/IconButton';
import Notice from '../../../../shared/components/ui/Notice';
import { useCriteriosItemCualitativoAsesor } from '../../hooks/useCriteriosItemCualitativoAsesor';
import { useEdicionCriterioEnLineaAsesor } from '../../hooks/useEdicionCriterioEnLineaAsesor';
import type { EvaluacionCualitativaAsesor } from '../../models/EvaluacionCualitativaAsesor';
import { enfocarElementoVisible } from '../../utils/enfocar-visible';
import EditorCriterioEnLinea, { BotonesEdicionEnLinea } from '../EditorCriterioEnLinea';
import ConsultarEvaluacionesCualitativasAsesor from './ConsultarEvaluacionesCualitativasAsesor';
import type { ConsultaCualitativasAsesor } from './ConsultarEvaluacionesCualitativasAsesor';
import OmitirEvaluacionesCualitativasAsesorBarra from './OmitirEvaluacionesCualitativasAsesorBarra';

const RAIZ = 'flex flex-col gap-4';
const ACCIONES = 'flex min-w-[5rem] shrink-0 items-center justify-end gap-1';

interface Props {
  evaluacionAsesorId: string;
  consulta: ConsultaCualitativasAsesor;
  finalizada: boolean;
  etiquetaVolver: string;
  onVolver: () => void;
}

export default function EvaluacionesCualitativasRealizadasAsesorPanel({
  evaluacionAsesorId,
  consulta,
  finalizada,
  etiquetaVolver,
  onVolver,
}: Props) {
  const [marcados, setMarcados] = useState<string[]>([]);
  const raiz = useRef<HTMLDivElement>(null);
  const filaAnterior = useRef<string | null>(null);
  const criterios = useCriteriosItemCualitativoAsesor();
  const { edicion, iniciar, cambiar, cancelar, guardar, guardando } =
    useEdicionCriterioEnLineaAsesor(evaluacionAsesorId);
  const idsTodas = (consulta.data ?? []).map((fila) => fila.item.id);
  const nombresPorId = new Map(
    (consulta.data ?? []).map((fila) => [fila.item.id, fila.item.nombre]),
  );
  const seleccionadas = marcados.filter((id) => idsTodas.includes(id));
  const filaEnEdicion = edicion?.filaId ?? null;

  useEffect(() => {
    if (filaAnterior.current && !filaEnEdicion) {
      enfocarElementoVisible(raiz.current, `[data-accion-fila="${filaAnterior.current}"]`);
    }
    filaAnterior.current = filaEnEdicion;
  }, [filaEnEdicion]);

  function alternar(id: string) {
    setMarcados((previos) =>
      previos.includes(id) ? previos.filter((previo) => previo !== id) : [...previos, id],
    );
  }

  const celdaCriterio = (fila: EvaluacionCualitativaAsesor) =>
    edicion?.filaId === fila.id ? (
      <EditorCriterioEnLinea
        nombreItem={edicion.nombreItem}
        criterios={criterios.data ?? []}
        valor={edicion.valor}
        error={edicion.error}
        guardando={guardando}
        onCambiar={cambiar}
        onCancelar={cancelar}
      />
    ) : null;

  const acciones = (fila: EvaluacionCualitativaAsesor) => (
    <div className={ACCIONES}>
      {edicion?.filaId === fila.id ? (
        <BotonesEdicionEnLinea
          nombreItem={edicion.nombreItem}
          guardando={guardando}
          onGuardar={guardar}
          onCancelar={cancelar}
        />
      ) : (
        <IconButton
          etiqueta={`Cambiar criterio del ítem ${fila.item.nombre}`}
          icono={Pencil}
          rotulo="Cambiar criterio"
          data-accion-fila={fila.id}
          disabled={!criterios.data}
          onClick={() => iniciar(fila)}
        />
      )}
    </div>
  );

  return (
    <div ref={raiz} className={RAIZ}>
      {!finalizada && idsTodas.length > 0 && (
        <OmitirEvaluacionesCualitativasAsesorBarra
          nombresPorId={nombresPorId}
          evaluacionAsesorId={evaluacionAsesorId}
          idsTodas={idsTodas}
          seleccionadas={seleccionadas}
          onSeleccionarTodas={() => setMarcados(idsTodas)}
          onLimpiarSeleccion={() => setMarcados([])}
        />
      )}
      {!finalizada && criterios.isError && (
        <Notice
          variante="peligro"
          accion={{ etiqueta: 'Reintentar', onClick: () => void criterios.refetch() }}
        >
          No se pudieron cargar los criterios, por eso no puedes cambiarlos ahora.
        </Notice>
      )}
      <ConsultarEvaluacionesCualitativasAsesor
        consulta={consulta}
        etiquetaVolver={etiquetaVolver}
        onVolver={onVolver}
        seleccion={
          finalizada ? undefined : { seleccionados: new Set(seleccionadas), onAlternar: alternar }
        }
        acciones={finalizada ? undefined : acciones}
        celdaCriterio={finalizada ? undefined : celdaCriterio}
      />
    </div>
  );
}
