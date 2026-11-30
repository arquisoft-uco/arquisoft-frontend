import { describe, it, expect } from 'vitest';
import { Rol } from '../shared/models/rol';
import {
  NAV_ITEMS,
  CAPACIDAD_POR_RUTA,
  ROLES_POR_RUTA,
  agruparNavItems,
  estaDisponible,
  moduloDeLaRuta,
  navItemsDelRol,
  type NavItem,
} from './nav-items';

const icono = NAV_ITEMS[0].icon;

function item(partes: Partial<NavItem> & Pick<NavItem, 'path' | 'order'>): NavItem {
  return { label: partes.path, icon: icono, ...partes };
}

describe('nav-items', () => {
  it('estaDisponible es verdadero por defecto y falso solo con disponible: false', () => {
    expect(estaDisponible(item({ path: '/a', order: 1 }))).toBe(true);
    expect(estaDisponible(item({ path: '/a', order: 1, disponible: true }))).toBe(true);
    expect(estaDisponible(item({ path: '/a', order: 1, disponible: false }))).toBe(false);
  });

  it('navItemsDelRol filtra por rol, ordena por order y con rol nulo deja solo los ítems sin roles', () => {
    // Arrange
    const items = [
      item({ path: '/c', order: 3, roles: [Rol.Estudiante] }),
      item({ path: '/a', order: 1 }),
      item({ path: '/b', order: 2, roles: [Rol.Administrador] }),
    ];

    // Act / Assert
    expect(navItemsDelRol(Rol.Estudiante, items).map((i) => i.path)).toEqual(['/a', '/c']);
    expect(navItemsDelRol(null, items).map((i) => i.path)).toEqual(['/a']);
  });

  it('agruparNavItems separa trabajo y próximamente, y deja próximamente vacío si no hay', () => {
    const disponible = item({ path: '/a', order: 1 });
    const pendiente = item({ path: '/b', order: 2, disponible: false });

    expect(agruparNavItems([disponible, pendiente])).toEqual({
      trabajo: [disponible],
      proximamente: [pendiente],
    });
    expect(agruparNavItems([disponible]).proximamente).toEqual([]);
  });

  it('ROLES_POR_RUTA conserva la restricción de todos los módulos con roles', () => {
    const conRoles = NAV_ITEMS.filter((i) => i.roles);

    expect(conRoles.length).toBeGreaterThan(0);
    conRoles.forEach((i) => {
      expect(ROLES_POR_RUTA[i.path.slice(1)]).toEqual(i.roles);
    });
  });

  it('Biblioteca está disponible para el asesor, el bibliotecario, el coordinador y el estudiante, y no para el administrador', () => {
    // Act
    const roles = [Rol.Asesor, Rol.Bibliotecario, Rol.Coordinador, Rol.Estudiante];

    // Assert
    roles.forEach((rol) => {
      const item = navItemsDelRol(rol).find((i) => i.path === '/biblioteca');
      expect(item).toBeDefined();
      expect(estaDisponible(item!)).toBe(true);
    });
    expect(navItemsDelRol(Rol.Administrador).map((i) => i.path)).not.toContain('/biblioteca');
  });

  it('Solicitudes está disponible solo para el estudiante, el coordinador, el asesor y el administrador', () => {
    // Arrange
    const permitidos = [Rol.Estudiante, Rol.Coordinador, Rol.Asesor, Rol.Administrador];
    const excluidos = [
      Rol.AsesorFicha,
      Rol.RepresentanteComiteCurriculum,
      Rol.Jurado,
      Rol.Bibliotecario,
    ];
    const solicitudes = NAV_ITEMS.find((i) => i.path === '/solicitudes');

    // Assert
    expect([...(solicitudes?.roles ?? [])].sort()).toEqual([...permitidos].sort());
    expect([...(ROLES_POR_RUTA['solicitudes'] ?? [])].sort()).toEqual([...permitidos].sort());
    permitidos.forEach((rol) => {
      expect(navItemsDelRol(rol).map((i) => i.path)).toContain('/solicitudes');
    });
    excluidos.forEach((rol) => {
      expect(navItemsDelRol(rol).map((i) => i.path)).not.toContain('/solicitudes');
    });
  });

  it('Seguridad se habilita por capacidad: sin roles, order 11 y visible solo con la capacidad', () => {
    // Arrange
    const seguridad = NAV_ITEMS.find((i) => i.path === '/seguridad');

    // Assert
    expect(seguridad).toMatchObject({ order: 11, capacidad: 'administracion-seguridad' });
    expect(seguridad?.roles).toBeUndefined();
    expect(ROLES_POR_RUTA['seguridad']).toBeUndefined();
    expect(CAPACIDAD_POR_RUTA['seguridad']).toBe('administracion-seguridad');
    expect(navItemsDelRol(Rol.Administrador).map((i) => i.path)).not.toContain('/seguridad');
    expect(
      navItemsDelRol(Rol.Administrador, NAV_ITEMS, ['administracion-seguridad']).map((i) => i.path),
    ).toContain('/seguridad');
  });

  it('Evaluaciones está disponible para el asesor', () => {
    // Act
    const delAsesor = navItemsDelRol(Rol.Asesor).find((i) => i.path === '/evaluaciones');

    // Assert
    expect(delAsesor).toBeDefined();
    expect(estaDisponible(delAsesor!)).toBe(true);
  });

  it('Artefactos está disponible para el asesor y el estudiante', () => {
    // Act
    const delAsesor = navItemsDelRol(Rol.Asesor).find((i) => i.path === '/artefactos');
    const delEstudiante = navItemsDelRol(Rol.Estudiante).find((i) => i.path === '/artefactos');

    // Assert
    expect(delAsesor).toBeDefined();
    expect(estaDisponible(delAsesor!)).toBe(true);
    expect(delEstudiante).toBeDefined();
    expect(estaDisponible(delEstudiante!)).toBe(true);
  });

  it('Entregables está disponible para el asesor, el estudiante y el jurado', () => {
    // Act
    const delAsesor = navItemsDelRol(Rol.Asesor).find((i) => i.path === '/entregables');
    const delEstudiante = navItemsDelRol(Rol.Estudiante).find((i) => i.path === '/entregables');
    const delJurado = navItemsDelRol(Rol.Jurado).find((i) => i.path === '/entregables');

    // Assert
    expect(delAsesor).toBeDefined();
    expect(estaDisponible(delAsesor!)).toBe(true);
    expect(delEstudiante).toBeDefined();
    expect(estaDisponible(delEstudiante!)).toBe(true);
    expect(delJurado).toBeDefined();
    expect(estaDisponible(delJurado!)).toBe(true);
  });

  it('moduloDeLaRuta devuelve el módulo por prefijo de segmento', () => {
    expect(moduloDeLaRuta('/evaluaciones/x/y')?.path).toBe('/evaluaciones');
    expect(moduloDeLaRuta('/evaluaciones')?.path).toBe('/evaluaciones');
    expect(moduloDeLaRuta('/evaluacionesX')).toBeUndefined();
    expect(moduloDeLaRuta('/dashboard')?.path).toBe('/dashboard');
  });
});
