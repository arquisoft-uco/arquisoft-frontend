import { useEffect, useId, useRef } from 'react';
import ErrorState from '../../../../shared/components/ui/ErrorState';
import { getApiErrorMessage } from '../../../../shared/utils/api-error';
import { useBorradorEvaluacionesCuantitativasAsesor } from '../../hooks/useBorradorEvaluacionesCuantitativasAsesor';
import type { useItemsCuantitativosPendientesAsesor } from '../../hooks/useItemsCuantitativosPendientesAsesor';
import { enfocarElementoVisible } from '../../utils/enfocar-visible';
import AccionesRegistroValoraciones from '../AccionesRegistroValoraciones';
import EstadoItemsCuantitativosAsesorTable from './EstadoItemsCuantitativosAsesorTable';

const RAIZ = 'flex flex-col gap-4';
const TITULO = 'text-base font-semibold text-on-surface';
const RAZON = 'text-[13px] text-on-surface-secondary';

interface Props {
  evaluacionAsesorId: string;
  proyecto: string;
  consulta: ReturnType<typeof useItemsCuantitativosPendientesAsesor>;
  finalizada: boolean;
}

export default function ItemsPorEvaluarCuantitativosAsesorSeccion({
  evaluacionAsesorId,
  proyecto,
  consulta,
  finalizada,
}: Props) {
  const idTitulo = useId();
  const idRazon = `${idTitulo}-razon`;
  const raiz = useRef<HTMLElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const estabaEnviando = useRef(false);
  const borrador = useBorradorEvaluacionesCuantitativasAsesor({
    evaluacionAsesorId,
    proyecto,
    filas: consulta.filas,
  });
  const { cantidad, enviando } = borrador;

  useEffect(() => {
    if (estabaEnviando.current && !enviando && cantidad === 0) titulo.current?.focus();
    estabaEnviando.current = enviando;
  }, [enviando, cantidad]);

  const puedeRegistrar =
    !finalizada &&
    !consulta.isError &&
    !consulta.isLoading &&
    consulta.filas.some((f) => f.pendiente);

  function registrar() {
    const itemInvalido = borrador.registrar();
    if (itemInvalido) {
      enfocarElementoVisible(raiz.current, `[data-valoracion-item="${itemInvalido}"]`);
    }
  }

  return (
    <section ref={raiz} aria-labelledby={idTitulo} className={RAIZ}>
      <div className="section-header">
        <h2 id={idTitulo} ref={titulo} tabIndex={-1} className={TITULO}>
          Ítems del catálogo
        </h2>
        {puedeRegistrar && (
          <AccionesRegistroValoraciones
            cantidad={cantidad}
            hayBorrador={borrador.hayBorrador}
            enviando={enviando}
            idRazon={idRazon}
            onDescartar={borrador.descartar}
            onRegistrar={registrar}
          />
        )}
      </div>
      {puedeRegistrar && (
        <p
          id={idRazon}
          aria-hidden={cantidad > 0 ? true : undefined}
          className={cantidad > 0 ? `${RAZON} invisible` : RAZON}
        >
          {borrador.hayBorrador && cantidad === 0
            ? 'Corrige los puntajes marcados para poder registrar.'
            : 'Escribe el puntaje de al menos un ítem pendiente.'}
        </p>
      )}
      {consulta.isError ? (
        <ErrorState
          titulo="No se pudieron cargar los ítems cuantitativos"
          descripcion={getApiErrorMessage(consulta.error, 'Inténtalo nuevamente.')}
          onReintentar={consulta.refetch}
        />
      ) : (
        <EstadoItemsCuantitativosAsesorTable
          filas={consulta.filas}
          cargando={consulta.isLoading}
          soloLectura={finalizada}
          deshabilitado={enviando}
          borrador={borrador.borrador}
          errores={borrador.errores}
          onCambiar={borrador.cambiar}
          onSalirDelCampo={borrador.validarFila}
        />
      )}
    </section>
  );
}
