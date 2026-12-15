import {
  type LucideIcon,
  LucideChartColumn,
  LucideCreditCard,
  LucideHouse,
  LucideInbox,
  LucidePackage,
  LucideSettings,
  LucideUsers,
} from '@lucide/angular';

/** Un ítem del menú de los ejemplos: su nombre, su ícono y, si lo tiene, un conteo. */
export interface AppMenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

/** Los grupos del menú de una aplicación de pedidos, como en el diseño. */
export const APP_MENU: { label: string; items: AppMenuItem[] }[] = [
  {
    label: 'General',
    items: [
      { id: 'inicio', label: 'Inicio', icon: LucideHouse },
      { id: 'pedidos', label: 'Pedidos', icon: LucidePackage, badge: 12 },
      { id: 'mensajes', label: 'Mensajes', icon: LucideInbox, badge: 3 },
      { id: 'clientes', label: 'Clientes', icon: LucideUsers },
    ],
  },
  {
    label: 'Cuenta',
    items: [
      { id: 'informes', label: 'Informes', icon: LucideChartColumn },
      { id: 'facturacion', label: 'Facturación', icon: LucideCreditCard },
      { id: 'ajustes', label: 'Ajustes', icon: LucideSettings },
    ],
  },
];
