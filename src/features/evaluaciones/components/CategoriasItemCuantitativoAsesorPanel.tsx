import { useState } from 'react';
import { SearchX, Tags } from 'lucide-react';
import Button from '../../../shared/components/ui/Button';
import EmptyState from '../../../shared/components/ui/EmptyState';
import ErrorState from '../../../shared/components/ui/ErrorState';
import FilterBar from '../../../shared/components/ui/FilterBar';
import Skeleton from '../../../shared/components/ui/Skeleton';
import { getApiErrorMessage } from '../../../shared/utils/api-error';
import { useConsultarCategoriasItemCuantitativoAsesor } from '../hooks/useConsultarCategoriasItemCuantitativoAsesor';
import CategoriasItemCuantitativoAsesorTable from './CategoriasItemCuantitativoAsesorTable';

const RAIZ = 'flex flex-col gap-4';

export default function CategoriasItemCuantitativoAsesorPanel() {
  const [nombre, setNombre] = useState('');
  const { data, isLoading, isError, error, refetch } =
    useConsultarCategoriasItemCuantitativoAsesor(nombre);

  const hayFiltro = nombre.trim().length > 0;

  function limpiar() {
    setNombre('');
  }

  return (
    <div className={RAIZ}>
      <div className="section-header">
        <p className="text-sm text-on-surface-secondary">
          Categorías con las que se agrupan los ítems cuantitativos.
        </p>
      </div>

      <FilterBar
        busqueda={{
          valor: nombre,
          onCambiar: setNombre,
          etiqueta: 'Buscar categoría por nombre',
          placeholder: 'Buscar por nombre',
        }}
        aplicados={[]}
        onLimpiar={limpiar}
        totalResultados={data?.length}
      />

      {isLoading && <Skeleton variante="tabla" etiqueta="Cargando categorías" />}

      {isError && (
        <ErrorState
          titulo="No se pudieron cargar las categorías."
          descripcion={getApiErrorMessage(error, 'Intenta nuevamente.')}
          onReintentar={() => void refetch()}
        />
      )}

      {data && data.length === 0 && !hayFiltro && (
        <EmptyState icono={Tags} titulo="No hay categorías registradas" />
      )}

      {data && data.length === 0 && hayFiltro && (
        <EmptyState
          icono={SearchX}
          titulo="No hay categorías que coincidan con la búsqueda"
          accion={
            <Button variante="secundario" onClick={limpiar}>
              Limpiar filtros
            </Button>
          }
        />
      )}

      {data && data.length > 0 && <CategoriasItemCuantitativoAsesorTable categorias={data} />}
    </div>
  );
}
