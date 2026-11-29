import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { render, screen, waitFor } from '../../../test-utils/render';
import RegistrarItemCualitativoAsesorPanel from './RegistrarItemCualitativoAsesorPanel';
import { useRegistrarItemCualitativoAsesor } from '../hooks/useRegistrarItemCualitativoAsesor';
import { toast } from '../../../shared/hooks/useToast';
import { LIMITES, MENSAJES_VALIDACION } from '../../../shared/validation';
import type { ApiError } from '../../../shared/models/api-response';

vi.mock('../hooks/useRegistrarItemCualitativoAsesor', () => ({
  useRegistrarItemCualitativoAsesor: vi.fn(),
}));
vi.mock('../../../shared/hooks/useToast', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn(), debug: vi.fn(), dismiss: vi.fn() },
}));

const useRegistrarMock = vi.mocked(useRegistrarItemCualitativoAsesor);

function crearErrorApi(cuerpo: ApiError) {
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    data: cuerpo,
    status: cuerpo.status,
    statusText: 'Error',
    headers: {},
    config: { headers: new AxiosHeaders() },
  });
}

type MutateOptions = {
  onSuccess?: () => void;
  onError?: (err: unknown) => void;
};

type Mutacion = ReturnType<typeof useRegistrarItemCualitativoAsesor>;

function mockMutacion(mutate = vi.fn(), isPending = false) {
  useRegistrarMock.mockReturnValue({
    data: undefined,
    error: null,
    status: isPending ? 'pending' : 'idle',
    isError: false,
    isIdle: !isPending,
    isPending,
    isSuccess: false,
    mutate,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
  } as Partial<Mutacion> as Mutacion);
  return mutate;
}

async function llenarValido(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Nombre'), 'Claridad');
  await user.type(screen.getByLabelText('Descripción'), 'Se comprende sin ambigüedades.');
  await user.type(screen.getByLabelText('Peso'), '120');
}

describe('RegistrarItemCualitativoAsesorPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exige nombre y descripción al salir del campo y limita la longitud con LIMITES', async () => {
    // Arrange
    mockMutacion();
    const user = userEvent.setup();
    render(<RegistrarItemCualitativoAsesorPanel onCerrar={vi.fn()} />);
    const nombre = screen.getByLabelText('Nombre');
    const descripcion = screen.getByLabelText('Descripción');

    // Act
    await user.type(nombre, 'a');
    await user.clear(nombre);
    await user.type(descripcion, '   ');
    await user.tab();

    // Assert
    expect(await screen.findAllByRole('alert')).toHaveLength(2);
    expect(screen.getAllByText(MENSAJES_VALIDACION.requerido)).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Registrar ítem' })).toBeEnabled();
    expect(nombre).toHaveAttribute('maxlength', String(LIMITES.ITEM_CUALITATIVO_ASESOR_NOMBRE_MAX));
    expect(descripcion).toHaveAttribute(
      'maxlength',
      String(LIMITES.ITEM_CUALITATIVO_ASESOR_DESCRIPCION_MAX),
    );
  });

  it('arranca con el peso vacío y con ayuda, y no envía un peso inválido', async () => {
    // Arrange
    const mutate = mockMutacion();
    const user = userEvent.setup();
    render(<RegistrarItemCualitativoAsesorPanel onCerrar={vi.fn()} />);
    const peso = screen.getByLabelText('Peso');

    // Act
    const inicial = (peso as HTMLInputElement).value;
    await user.type(screen.getByLabelText('Nombre'), 'Claridad');
    await user.type(screen.getByLabelText('Descripción'), 'Se comprende.');
    await user.type(peso, '501');
    await user.click(screen.getByRole('button', { name: 'Registrar ítem' }));

    // Assert
    expect(inicial).toBe('');
    expect(peso).toHaveAccessibleDescription(MENSAJES_VALIDACION.valorEntre(1, 500));
    expect(peso).toHaveAttribute('aria-invalid', 'true');
    expect(mutate).not.toHaveBeenCalled();
  });

  it('envía con datos válidos, notifica el éxito y cierra el formulario', async () => {
    // Arrange
    const mutate = vi.fn((_req: unknown, opciones?: MutateOptions) => opciones?.onSuccess?.());
    mockMutacion(mutate);
    const onCerrar = vi.fn();
    const user = userEvent.setup();
    render(<RegistrarItemCualitativoAsesorPanel onCerrar={onCerrar} />);

    // Act
    await llenarValido(user);
    await user.click(screen.getByRole('button', { name: 'Registrar ítem' }));

    // Assert
    expect(mutate).toHaveBeenCalledWith(
      { nombre: 'Claridad', descripcion: 'Se comprende sin ambigüedades.', peso: 120 },
      expect.anything(),
    );
    expect(toast.success).toHaveBeenCalledWith(
      'Ítem registrado',
      expect.stringContaining('Claridad'),
    );
    expect(onCerrar).toHaveBeenCalledTimes(1);
  });

  it('pinta el 422 de nombre duplicado en el campo nombre, lanza toast y no cierra', async () => {
    // Arrange
    const mensaje = 'Ya existe un ítem con ese nombre.';
    const mutate = vi.fn((_req: unknown, opciones?: MutateOptions) =>
      opciones?.onError?.(
        crearErrorApi({
          error: 'Unprocessable Entity',
          errorCode: 'ITEM_CUALITATIVO_ASESOR_NOMBRE_DUPLICADO',
          message: mensaje,
          status: 422,
        }),
      ),
    );
    mockMutacion(mutate);
    const onCerrar = vi.fn();
    const user = userEvent.setup();
    render(<RegistrarItemCualitativoAsesorPanel onCerrar={onCerrar} />);

    // Act
    await llenarValido(user);
    await user.click(screen.getByRole('button', { name: 'Registrar ítem' }));

    // Assert
    await waitFor(() =>
      expect(screen.getByLabelText('Nombre')).toHaveAttribute('aria-invalid', 'true'),
    );
    expect(screen.getByLabelText('Nombre')).toHaveAccessibleDescription(mensaje);
    expect(screen.getByLabelText('Nombre')).toHaveValue('Claridad');
    expect(toast.error).toHaveBeenCalledWith('No se pudo registrar el ítem', mensaje);
    expect(onCerrar).not.toHaveBeenCalled();
  });

  it('pinta el error 400 de fieldErrors en el campo indicado', async () => {
    // Arrange
    const mutate = vi.fn((_req: unknown, opciones?: MutateOptions) =>
      opciones?.onError?.(
        crearErrorApi({
          error: 'Bad Request',
          message: 'Datos inválidos',
          status: 400,
          fieldErrors: [{ field: 'peso', message: 'Peso fuera de rango' }],
        }),
      ),
    );
    mockMutacion(mutate);
    const user = userEvent.setup();
    render(<RegistrarItemCualitativoAsesorPanel onCerrar={vi.fn()} />);

    // Act
    await llenarValido(user);
    await user.click(screen.getByRole('button', { name: 'Registrar ítem' }));

    // Assert
    await waitFor(() =>
      expect(screen.getByLabelText('Peso')).toHaveAttribute('aria-invalid', 'true'),
    );
    expect(screen.getByLabelText('Peso')).toHaveAccessibleDescription('Peso fuera de rango');
    expect(screen.getByLabelText('Nombre')).toHaveAttribute('aria-invalid', 'false');
    expect(toast.error).toHaveBeenCalledWith('No se pudo registrar el ítem', 'Datos inválidos');
  });

  it('durante el envío deshabilita el botón y marca el formulario como ocupado', () => {
    // Arrange
    mockMutacion(vi.fn(), true);

    // Act
    render(<RegistrarItemCualitativoAsesorPanel onCerrar={vi.fn()} />);

    // Assert
    expect(screen.getByRole('button', { name: 'Registrando…' })).toBeDisabled();
    expect(
      screen.getByRole('form', { name: 'Registro de ítem cualitativo del asesor' }),
    ).toHaveAttribute('aria-busy', 'true');
  });

  it('al cancelar cierra el formulario sin enviar', async () => {
    // Arrange
    const mutate = mockMutacion();
    const onCerrar = vi.fn();
    const user = userEvent.setup();
    render(<RegistrarItemCualitativoAsesorPanel onCerrar={onCerrar} />);

    // Act
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    // Assert
    expect(onCerrar).toHaveBeenCalledTimes(1);
    expect(mutate).not.toHaveBeenCalled();
  });
});
