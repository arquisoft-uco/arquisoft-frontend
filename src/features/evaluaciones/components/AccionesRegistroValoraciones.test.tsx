import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '../../../test-utils/render';
import AccionesRegistroValoraciones from './AccionesRegistroValoraciones';

const BASE = { cantidad: 0, hayBorrador: false, enviando: false };

describe('AccionesRegistroValoraciones', () => {
  it('sin borrador «Descartar selección» está presente y deshabilitado, y registrar también', () => {
    // Arrange
    render(<AccionesRegistroValoraciones {...BASE} onDescartar={vi.fn()} onRegistrar={vi.fn()} />);

    // Assert
    expect(screen.getByRole('button', { name: 'Descartar selección' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Registrar valoraciones (0)' })).toBeDisabled();
  });

  it('con borrador el contador refleja la cantidad y los botones llaman a sus acciones', async () => {
    // Arrange
    const user = userEvent.setup();
    const onDescartar = vi.fn();
    const onRegistrar = vi.fn();
    render(
      <AccionesRegistroValoraciones
        {...BASE}
        cantidad={2}
        hayBorrador
        onDescartar={onDescartar}
        onRegistrar={onRegistrar}
      />,
    );

    // Act
    await user.click(screen.getByRole('button', { name: 'Descartar selección' }));
    await user.click(screen.getByRole('button', { name: 'Registrar valoraciones (2)' }));

    // Assert
    expect(onDescartar).toHaveBeenCalledTimes(1);
    expect(onRegistrar).toHaveBeenCalledTimes(1);
  });

  it('con borrador inválido (cantidad 0) permite descartar pero no registrar', () => {
    // Arrange
    render(
      <AccionesRegistroValoraciones
        {...BASE}
        hayBorrador
        onDescartar={vi.fn()}
        onRegistrar={vi.fn()}
      />,
    );

    // Assert
    expect(screen.getByRole('button', { name: 'Descartar selección' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Registrar valoraciones (0)' })).toBeDisabled();
  });
});
