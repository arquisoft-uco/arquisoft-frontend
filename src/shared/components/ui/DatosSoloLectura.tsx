import type { ReactNode } from 'react';

const DATO = 'flex flex-col gap-1';
const ETIQUETA = 'text-sm text-on-surface-secondary';
const VALOR = 'break-words text-base font-medium text-on-surface';

interface Dato {
  etiqueta: string;
  valor: ReactNode;
}

export default function DatosSoloLectura({ datos }: { datos: Dato[] }) {
  return (
    <dl className="flex flex-col gap-3">
      {datos.map(({ etiqueta, valor }) => (
        <div key={etiqueta} className={DATO}>
          <dt className={ETIQUETA}>{etiqueta}</dt>
          <dd className={VALOR}>{valor}</dd>
        </div>
      ))}
    </dl>
  );
}
