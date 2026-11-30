import { describe, it, expect } from 'vitest';
import { render, screen } from '../../../test-utils/render';
import DatosSoloLectura from './DatosSoloLectura';

describe('DatosSoloLectura', () => {
  it('muestra cada dato con su etiqueta y su valor', () => {
    render(
      <DatosSoloLectura
        datos={[
          { etiqueta: 'Nombre', valor: 'Ítem uno' },
          { etiqueta: 'Valor máximo', valor: 10 },
        ]}
      />,
    );

    expect(screen.getByText('Nombre').tagName).toBe('DT');
    expect(screen.getByText('Ítem uno').tagName).toBe('DD');
    expect(screen.getByText('Valor máximo')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
  });
});
