import { Routes } from '@angular/router';
import { loadComponentsStyles } from './core/components-styles';
import { DEV_ROUTES } from './dev/dev.routes';
import { byLocale } from './i18n/locale';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: byLocale(
      'Mimi · Componentes para Angular y Tailwind CSS',
      'Mimi · Components for Angular and Tailwind CSS',
    ),
    loadComponent: () => import('./pages/home-page').then((m) => m.HomePage),
  },
  // El editor de temas (1.0-30), a todo el ancho: fuera de la documentación, sin sus menús.
  {
    path: 'docs/theme/editor',
    title: byLocale('Editor de temas · Mimi', 'Theme editor · Mimi'),
    canActivate: [loadComponentsStyles],
    loadComponent: () => import('./pages/docs/theme/editor/editor-page').then((m) => m.EditorPage),
  },
  {
    path: 'docs',
    loadComponent: () => import('./layout/docs-layout').then((m) => m.DocsLayout),
    // Las páginas de componentes llevan sus clases en components.css (M.23), no en el CSS global.
    canActivateChild: [loadComponentsStyles],
    // Las páginas de la documentación, en su propio archivo y diferidas: la tabla de rutas no
    // va en main (M.13). Una página nueva se agrega en pages/docs/docs.routes.ts.
    loadChildren: () => import('./pages/docs/docs.routes').then((m) => m.DOCS_ROUTES),
  },
  // Vista previa de un Block a pantalla completa, sin el shell (App lo oculta): la carga el
  // iframe de la página del Block (B.1-g). En inglés en los dos idiomas: los Blocks están en
  // inglés (el título y `<html lang="en">`, revisión de accesibilidad de la 1.0-22).
  {
    path: 'preview/blocks/:name',
    title: 'Block preview · Mimi',
    loadComponent: () => import('./preview/block-preview-page').then((m) => m.BlockPreviewPage),
  },
  // Los controles que van en una fila, juntos: la miden las pruebas (e2e/sizes.spec.ts). Sin enlaces.
  {
    path: 'preview/sizes',
    title: 'Size preview · Mimi',
    canActivate: [loadComponentsStyles],
    loadComponent: () => import('./preview/size-row-page').then((m) => m.SizeRowPage),
  },
  // Uso interno, solo en desarrollo: no aparecen en el menú (dev/dev.routes.ts).
  ...DEV_ROUTES,
  {
    path: '**',
    title: byLocale('Página no encontrada · Mimi', 'Page not found · Mimi'),
    loadComponent: () => import('./pages/not-found-page').then((m) => m.NotFoundPage),
  },
];
