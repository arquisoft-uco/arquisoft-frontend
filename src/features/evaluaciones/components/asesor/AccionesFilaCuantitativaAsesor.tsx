import { MessageSquare, Pencil } from 'lucide-react';
import IconButton from '../../../../shared/components/ui/IconButton';
import type { EvaluacionCuantitativaAsesor } from '../../models/EvaluacionCuantitativaAsesor';

const ACCIONES = 'flex shrink-0 items-center justify-end gap-1';

interface Props {
  fila: EvaluacionCuantitativaAsesor;
  puedeEditar: boolean;
  onVerObservaciones: () => void;
  onEditar: () => void;
}

export default function AccionesFilaCuantitativaAsesor({
  fila,
  puedeEditar,
  onVerObservaciones,
  onEditar,
}: Props) {
  return (
    <div className={ACCIONES}>
      <IconButton
        etiqueta={`Ver observaciones de ${fila.item.nombre}`}
        icono={MessageSquare}
        rotulo="Ver observaciones"
        onClick={onVerObservaciones}
      />
      {puedeEditar && (
        <IconButton
          etiqueta={`Cambiar puntaje del ítem ${fila.item.nombre}`}
          icono={Pencil}
          rotulo="Cambiar puntaje"
          data-accion-fila={fila.id}
          onClick={onEditar}
        />
      )}
    </div>
  );
}
