import Notice from '../../../shared/components/ui/Notice';
import type { useCategoriasItemCuantitativoAsesor } from '../hooks/useCategoriasItemCuantitativoAsesor';

interface Props {
  categorias: ReturnType<typeof useCategoriasItemCuantitativoAsesor>;
}

export default function AvisosCategoriasRegistroItem({ categorias }: Props) {
  const sinCategorias = categorias.isSuccess && categorias.data.length === 0;

  return (
    <>
      {categorias.isError && (
        <Notice
          variante="advertencia"
          titulo="No se pudieron cargar las categorías"
          accion={{ etiqueta: 'Reintentar', onClick: () => void categorias.refetch() }}
        >
          Sin categoría no es posible registrar el ítem.
        </Notice>
      )}
      {sinCategorias && (
        <Notice variante="info">
          Aún no hay categorías registradas. Se necesita al menos una para registrar un ítem.
        </Notice>
      )}
    </>
  );
}
