import { describe, it, expect } from 'vitest';
import { render, screen } from '../../../test-utils/render';
import NotaEvaluacion from './NotaEvaluacion';

describe('NotaEvaluacion', () => {
  it('muestra la nota con su desglose, y avisa cuando no hay cálculo', () => {
    // Arrange
    const desglose = 'Asesor 4,00 · Jurados 3,50';

    // Act
    const { rerender } = render(<NotaEvaluacion valor={3.75} desglose={desglose} />);

    // Assert
    expect(screen.getByText('3,75')).toBeInTheDocument();
    expect(screen.getByText(desglose)).toBeInTheDocument();

    // Act
    rerender(<NotaEvaluacion valor={null} />);

    // Assert
    expect(screen.getByText('Sin calcular')).toBeInTheDocument();
  });
});
