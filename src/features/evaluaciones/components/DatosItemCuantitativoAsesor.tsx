import DatosSoloLectura from '../../../shared/components/ui/DatosSoloLectura';
import { useCategoriasItemCuantitativoAsesor } from '../hooks/useCategoriasItemCuantitativoAsesor';
import type { ItemCuantitativoAsesor } from '../models/ItemCuantitativoAsesor';

const CATEGORIA_NO_DISPONIBLE = 'No disponible';

const CATEGORIA_CARGANDO = (
  <>
    <span aria-hidden="true">—</span>
    <span className="sr-only">Cargando categoría</span>
  </>
);

export default function DatosItemCuantitativoAsesor({ item }: { item: ItemCuantitativoAsesor }) {
  const categorias = useCategoriasItemCuantitativoAsesor();
  const nombreCategoria = categorias.isLoading
    ? CATEGORIA_CARGANDO
    : (categorias.data?.find((categoria) => categoria.id === item.categoriaId)?.nombre ??
      CATEGORIA_NO_DISPONIBLE);

  return (
    <DatosSoloLectura
      datos={[
        { etiqueta: 'Nombre', valor: item.nombre },
        { etiqueta: 'Categoría', valor: nombreCategoria },
        { etiqueta: 'Valor máximo', valor: item.valor },
      ]}
    />
  );
}
