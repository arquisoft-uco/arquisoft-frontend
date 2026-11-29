import type { LucideIcon } from 'lucide-react';
import {
  House,
  FileText,
  GraduationCap,
  Folder,
  Send,
  ClipboardCheck,
  Map,
  CloudUpload,
  BookOpen,
  ClipboardList,
  Users,
  ShieldCheck,
} from 'lucide-react';
import type { Capacidad } from '../auth/proveedores/proveedor';
import { Rol } from '../shared/models/rol';

export interface NavItem {
  label: string;
  icon: LucideIcon;
  path: string;
  order: number;
  roles?: Rol[];
  capacidad?: Capacidad;
  disponible?: boolean;
}

// Roles que ven los módulos generales; AsesorFicha queda fuera porque solo ve «Fichas de perfil».
const ROLES_GENERALES = [Rol.Administrador, Rol.Asesor, Rol.Estudiante, Rol.Coordinador];

// Definición estática del menú; un módulo con disponible: false aún no tiene pantalla.
export const NAV_ITEMS: NavItem[] = [
  { label: 'Inicio', icon: House, path: '/dashboard', order: 0 },
  {
    label: 'Fichas de perfil',
    icon: FileText,
    path: '/fichas-perfil',
    order: 1,
    roles: [
      Rol.Administrador,
      Rol.Coordinador,
      Rol.Estudiante,
      Rol.AsesorFicha,
      Rol.RepresentanteComiteCurriculum,
    ],
  },
  {
    label: 'Proyectos de grado',
    icon: GraduationCap,
    path: '/proyectos-grado',
    order: 2,
    roles: [Rol.Coordinador, Rol.Estudiante, Rol.Asesor],
  },
  {
    label: 'Artefactos',
    icon: Folder,
    path: '/artefactos',
    order: 3,
    roles: [Rol.Asesor, Rol.Estudiante],
  },
  {
    label: 'Entregables',
    icon: Send,
    path: '/entregables',
    order: 4,
    roles: [Rol.Asesor, Rol.Estudiante, Rol.Jurado],
  },
  {
    label: 'Evaluaciones',
    icon: ClipboardCheck,
    path: '/evaluaciones',
    order: 5,
    roles: [Rol.Administrador, Rol.Asesor, Rol.Coordinador, Rol.Estudiante, Rol.Jurado],
  },
  {
    label: 'Mapas de ruta',
    icon: Map,
    path: '/mapas-ruta',
    order: 6,
    roles: [Rol.Coordinador, Rol.Estudiante, Rol.Asesor],
  },
  {
    label: 'Repositorio',
    icon: CloudUpload,
    path: '/repositorio-artefactos',
    order: 7,
    roles: [Rol.Administrador],
  },
  {
    label: 'Biblioteca',
    icon: BookOpen,
    path: '/biblioteca',
    order: 8,
    roles: [Rol.Asesor, Rol.Bibliotecario, Rol.Coordinador, Rol.Estudiante],
  },
  {
    label: 'Solicitudes',
    icon: ClipboardList,
    path: '/solicitudes',
    order: 9,
    // Los roles que reconoce SolicitudesRoles del backend
    roles: ROLES_GENERALES,
  },
  { label: 'Usuarios', icon: Users, path: '/usuarios', order: 10, roles: [Rol.Administrador] },
  {
    label: 'Seguridad',
    icon: ShieldCheck,
    path: '/seguridad',
    order: 11,
    capacidad: 'administracion-seguridad',
  },
];

// Ruta (sin barra inicial) → roles permitidos, derivada de todos los ítems; sin entrada = sin restricción.
export const ROLES_POR_RUTA: Record<string, Rol[]> = Object.fromEntries(
  NAV_ITEMS.filter((item) => item.roles).map((item) => [item.path.slice(1), item.roles!]),
);

// Ruta (sin barra inicial) → capacidad del proveedor que la habilita.
export const CAPACIDAD_POR_RUTA: Record<string, Capacidad> = Object.fromEntries(
  NAV_ITEMS.filter((item) => item.capacidad).map((item) => [item.path.slice(1), item.capacidad!]),
);

export function moduloDeLaRuta(
  pathname: string,
  items: NavItem[] = NAV_ITEMS,
): NavItem | undefined {
  return items
    .filter((item) => pathname === item.path || pathname.startsWith(`${item.path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0];
}

export function estaDisponible(item: NavItem): boolean {
  return item.disponible !== false;
}

export function navItemsDelRol(
  rol: Rol | null,
  items: NavItem[] = NAV_ITEMS,
  capacidades: readonly Capacidad[] = [],
): NavItem[] {
  return items
    .filter((item) => !item.roles || (rol !== null && item.roles.includes(rol)))
    .filter((item) => !item.capacidad || capacidades.includes(item.capacidad))
    .sort((a, b) => a.order - b.order);
}

export function agruparNavItems(items: NavItem[]): {
  trabajo: NavItem[];
  proximamente: NavItem[];
} {
  return {
    trabajo: items.filter(estaDisponible),
    proximamente: items.filter((item) => !estaDisponible(item)),
  };
}
