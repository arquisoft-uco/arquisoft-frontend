import Button from '../../../shared/components/ui/Button';

interface Props {
  cantidad: number;
  hayBorrador: boolean;
  enviando: boolean;
  idRazon?: string;
  onDescartar: () => void;
  onRegistrar: () => void;
}

export default function AccionesRegistroValoraciones({
  cantidad,
  hayBorrador,
  enviando,
  idRazon,
  onDescartar,
  onRegistrar,
}: Props) {
  return (
    <div className="header-action actions-row">
      <Button variante="secundario" disabled={!hayBorrador || enviando} onClick={onDescartar}>
        Descartar selección
      </Button>
      <Button
        cargando={enviando}
        disabled={cantidad === 0}
        aria-describedby={cantidad === 0 ? idRazon : undefined}
        onClick={onRegistrar}
      >
        {enviando ? 'Registrando…' : `Registrar valoraciones (${cantidad})`}
      </Button>
    </div>
  );
}
