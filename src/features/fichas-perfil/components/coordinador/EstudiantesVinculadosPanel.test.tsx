import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '../../../../test-utils/render';
import EstudiantesVinculadosPanel from './EstudiantesVinculadosPanel';
import { useEstudiantesVinculados } from '../../hooks/useEstudiantesVinculados';
import { useRemoverEstudiante } from '../../hooks/useRemoverEstudiante';
import { toast } from '../../../../shared/hooks/useToast';
import type { EstudianteVinculado } from '../../models/EstudianteVinculado';

vi.mock('../../hooks/useEstudiantesVinculados', () => ({ useEstudiantesVinculados: vi.fn() }));
vi.mock('../../hooks/useRemoverEstudiante', () => ({ useRemoverEstudiante: vi.fn() }));
vi.mock('./AsignarEstudianteForm', () => ({
  default: () => <p>Formulario para asignar</p>,
}));
vi.mock('../../../../shared/hooks/useToast', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn(), debug: vi.fn(), dismiss: vi.fn() },
}));

const FICHA = { id: 'f-1', titulo: 'Sistema de monitoreo' };
const CARLOS: EstudianteVinculado = {
  idVinculo: 'v-1',
  id: 'e-1',
  nombre: 'Carlos Ruiz',
  email: 'carlos@uco.edu.co',
};

type ResultadoConsulta = ReturnType<typeof useEstudiantesVinculados>;
type ResultadoMutacion = ReturnType<typeof useRemoverEstudiante>;

function mockConsulta(parcial: Partial<ResultadoConsulta> = {}) {
  vi.mocked(useEstudiantesVinculados).mockReturnValue({
    data: [CARLOS],
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
    ...parcial,
  } as ResultadoConsulta);
}

function mockQuitar(mutate = vi.fn()) {
  vi.mocked(useRemoverEstudiante).mockReturnValue({
    data: undefined,
    error: null,
    variables: undefined,
    context: undefined,
    failureCount: 0,
    failureReason: null,
    isPaused: false,
    submittedAt: 0,
    status: 'idle',
    isError: false,
    isIdle: true,
    isPending: false,
    isSuccess: false,
    mutate,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
  } as ResultadoMutacion);
  return mutate;
}

describe('EstudiantesVinculadosPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConsulta();
    mockQuitar();
  });

  it('muestra el título de la ficha, los estudiantes vinculados y el formulario para asignar', () => {
    // Act
    render(
      <EstudiantesVinculadosPanel
        fichaId={FICHA.id}
        titulo={FICHA.titulo}
        admiteAsignar
        onCerrar={vi.fn()}
      />,
    );

    // Assert
    expect(screen.getByRole('dialog', { name: 'Estudiantes de la ficha' })).toBeInTheDocument();
    expect(screen.getByText('Sistema de monitoreo')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Estudiantes vinculados' })).toHaveTextContent(
      'Carlos Ruiz',
    );
    expect(screen.getByText('Formulario para asignar')).toBeInTheDocument();
  });

  it('muestra un estado de carga accesible mientras llegan los estudiantes', () => {
    // Arrange
    mockConsulta({ data: undefined, isLoading: true });

    // Act
    render(
      <EstudiantesVinculadosPanel
        fichaId={FICHA.id}
        titulo={FICHA.titulo}
        admiteAsignar
        onCerrar={vi.fn()}
      />,
    );

    // Assert
    expect(screen.getByRole('status')).toHaveTextContent('Cargando estudiantes vinculados…');
  });

  it('muestra el error con "Reintentar" que vuelve a consultar', async () => {
    // Arrange
    const user = userEvent.setup();
    const refetch = vi.fn();
    mockConsulta({ data: undefined, isError: true, refetch });
    render(
      <EstudiantesVinculadosPanel
        fichaId={FICHA.id}
        titulo={FICHA.titulo}
        admiteAsignar
        onCerrar={vi.fn()}
      />,
    );

    // Act
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));

    // Assert
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudieron cargar los estudiantes');
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('sin estudiantes vinculados muestra el vacío y sigue ofreciendo asignar', () => {
    // Arrange
    mockConsulta({ data: [] });

    // Act
    render(
      <EstudiantesVinculadosPanel
        fichaId={FICHA.id}
        titulo={FICHA.titulo}
        admiteAsignar
        onCerrar={vi.fn()}
      />,
    );

    // Assert
    expect(screen.getByText('Aún no hay estudiantes vinculados')).toBeInTheDocument();
    expect(screen.getByText('Formulario para asignar')).toBeInTheDocument();
  });

  it('con la ficha fuera de construcción no ofrece asignar, pero sí quitar', () => {
    // Act
    render(
      <EstudiantesVinculadosPanel
        fichaId={FICHA.id}
        titulo={FICHA.titulo}
        admiteAsignar={false}
        onCerrar={vi.fn()}
      />,
    );

    // Assert
    expect(screen.queryByText('Formulario para asignar')).not.toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(
      'Solo se pueden asignar estudiantes mientras la ficha está en construcción.',
    );
    expect(
      screen.getByRole('button', { name: 'Quitar a Carlos Ruiz de la ficha' }),
    ).toBeInTheDocument();
  });

  it('quitar pide confirmación, y al confirmar notifica el éxito sin cerrar el panel', async () => {
    // Arrange
    const user = userEvent.setup();
    const onCerrar = vi.fn();
    const mutate = mockQuitar(
      vi.fn((_id: string, opciones?: { onSuccess?: () => void }) => opciones?.onSuccess?.()),
    );
    render(
      <EstudiantesVinculadosPanel
        fichaId={FICHA.id}
        titulo={FICHA.titulo}
        admiteAsignar
        onCerrar={onCerrar}
      />,
    );

    // Act
    await user.click(screen.getByRole('button', { name: 'Quitar a Carlos Ruiz de la ficha' }));

    // Assert
    expect(screen.getByRole('alertdialog')).toHaveTextContent(
      'Carlos Ruiz será quitado de esta ficha de perfil.',
    );
    expect(mutate).not.toHaveBeenCalled();

    // Act
    await user.click(screen.getByRole('button', { name: 'Quitar' }));

    // Assert
    expect(mutate).toHaveBeenCalledWith('e-1', expect.anything());
    expect(toast.success).toHaveBeenCalledWith('Estudiante quitado', expect.any(String));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(onCerrar).not.toHaveBeenCalled();
  });

  it('si quitar falla muestra el error en un toast y cierra el diálogo', async () => {
    // Arrange
    const user = userEvent.setup();
    mockQuitar(
      vi.fn((_id: string, opciones?: { onError?: (error: Error) => void }) =>
        opciones?.onError?.(new Error('fallo')),
      ),
    );
    render(
      <EstudiantesVinculadosPanel
        fichaId={FICHA.id}
        titulo={FICHA.titulo}
        admiteAsignar
        onCerrar={vi.fn()}
      />,
    );

    // Act
    await user.click(screen.getByRole('button', { name: 'Quitar a Carlos Ruiz de la ficha' }));
    await user.click(screen.getByRole('button', { name: 'Quitar' }));

    // Assert
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'No se pudo quitar al estudiante',
        expect.any(String),
      ),
    );
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('"Cancelar" cierra el panel', async () => {
    // Arrange
    const user = userEvent.setup();
    const onCerrar = vi.fn();
    render(
      <EstudiantesVinculadosPanel
        fichaId={FICHA.id}
        titulo={FICHA.titulo}
        admiteAsignar
        onCerrar={onCerrar}
      />,
    );

    // Act
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    // Assert
    expect(onCerrar).toHaveBeenCalledTimes(1);
  });
});
