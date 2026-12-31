import { Routes } from '@angular/router';
import { NAV_TITLES_EN } from '../../i18n/en/nav';
import { byLocale } from '../../i18n/locale';
import { blockRouteTitle } from '../../layout/docs-nav';

/** El título de la pestaña de una guía, en el idioma de esta carga: «Tema · Mimi» / «Theme · Mimi». */
function guideTitle(es: string): string {
  return `${byLocale(es, NAV_TITLES_EN[es] ?? es)} · Mimi`;
}

/**
 * Rutas de la documentación (/docs/...). Se cargan con loadChildren desde app.routes.ts, así
 * que esta tabla (una entrada y un título por página) no viaja en main: cada página nueva suma
 * aquí, en un chunk que solo se pide al entrar en /docs (tarea M.13).
 */
export const DOCS_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'introduction' },
  {
    path: 'introduction',
    title: guideTitle('Introducción'),
    loadComponent: () => import('./introduction-page').then((m) => m.IntroductionPage),
  },
  {
    path: 'installation',
    title: guideTitle('Instalación'),
    loadComponent: () => import('./installation-page').then((m) => m.InstallationPage),
  },
  {
    path: 'foundations',
    title: guideTitle('Fundamentos'),
    loadComponent: () => import('./foundations-page').then((m) => m.FoundationsPage),
  },
  {
    path: 'sizes',
    title: guideTitle('Tamaños'),
    loadComponent: () => import('./sizes-page').then((m) => m.SizesPage),
  },
  {
    path: 'states',
    title: guideTitle('Estados'),
    loadComponent: () => import('./states/states-page').then((m) => m.StatesPage),
  },
  {
    path: 'theme',
    title: guideTitle('Tema'),
    loadComponent: () => import('./theme/theme-page').then((m) => m.ThemePage),
  },
  // Guías de «Primeros pasos» con la plantilla de guías (guide-page/; tanda 3 de la 0.9.0).
  {
    path: 'customization',
    title: guideTitle('Personalización'),
    loadComponent: () => import('./guides/customization-page').then((m) => m.CustomizationPage),
  },
  {
    path: 'icons',
    title: guideTitle('Iconos'),
    loadComponent: () => import('./guides/icons-page').then((m) => m.IconsPage),
  },
  {
    path: 'updating',
    title: guideTitle('Actualizar'),
    loadComponent: () => import('./guides/updating-page').then((m) => m.UpdatingPage),
  },
  {
    path: 'testing',
    title: guideTitle('Pruebas'),
    loadComponent: () => import('./guides/testing-page').then((m) => m.TestingPage),
  },
  {
    path: 'forms',
    title: guideTitle('Formularios'),
    loadComponent: () => import('./guides/forms-page').then((m) => m.FormsPage),
  },
  {
    path: 'accessibility',
    title: guideTitle('Accesibilidad'),
    loadComponent: () => import('./guides/accessibility-page').then((m) => m.AccessibilityPage),
  },
  {
    path: 'compatibility',
    title: guideTitle('Compatibilidad'),
    loadComponent: () => import('./guides/compatibility-page').then((m) => m.CompatibilityPage),
  },
  {
    path: 'migration',
    title: guideTitle('Migrar desde PrimeNG / NG-ZORRO'),
    loadComponent: () => import('./guides/migration-page').then((m) => m.MigrationPage),
  },
  {
    path: 'ai',
    title: guideTitle('Para IA'),
    loadComponent: () => import('./guides/ai-page').then((m) => m.AiPage),
  },
  {
    path: 'ai/manifest',
    title: guideTitle('mimi.json'),
    loadComponent: () => import('./guides/manifest-page').then((m) => m.ManifestPage),
  },
  // Las listas de componentes y de Blocks.
  {
    path: 'components',
    title: guideTitle('Componentes'),
    loadComponent: () => import('./catalog/components-page').then((m) => m.ComponentsPage),
  },
  {
    path: 'blocks',
    title: guideTitle('Blocks'),
    loadComponent: () => import('./catalog/blocks-page').then((m) => m.BlocksPage),
  },
  {
    path: 'components/button',
    title: 'Button · Mimi',
    loadComponent: () => import('./components/button/button-page').then((m) => m.ButtonPage),
  },
  {
    path: 'components/input',
    title: 'Input · Mimi',
    loadComponent: () => import('./components/input/input-page').then((m) => m.InputPage),
  },
  {
    path: 'components/textarea',
    title: 'Textarea · Mimi',
    loadComponent: () => import('./components/textarea/textarea-page').then((m) => m.TextareaPage),
  },
  {
    path: 'components/badge',
    title: 'Badge · Mimi',
    loadComponent: () => import('./components/badge/badge-page').then((m) => m.BadgePage),
  },
  {
    path: 'components/card',
    title: 'Card · Mimi',
    loadComponent: () => import('./components/card/card-page').then((m) => m.CardPage),
  },
  {
    path: 'components/popover',
    title: 'Popover · Mimi',
    loadComponent: () => import('./components/popover/popover-page').then((m) => m.PopoverPage),
  },
  {
    path: 'components/tooltip',
    title: 'Tooltip · Mimi',
    loadComponent: () => import('./components/tooltip/tooltip-page').then((m) => m.TooltipPage),
  },
  {
    path: 'components/dropdown-menu',
    title: 'Dropdown Menu · Mimi',
    loadComponent: () =>
      import('./components/dropdown-menu/dropdown-menu-page').then((m) => m.DropdownMenuPage),
  },
  {
    path: 'components/context-menu',
    title: 'Context Menu · Mimi',
    loadComponent: () =>
      import('./components/context-menu/context-menu-page').then((m) => m.ContextMenuPage),
  },
  {
    path: 'components/dialog',
    title: 'Dialog · Mimi',
    loadComponent: () => import('./components/dialog/dialog-page').then((m) => m.DialogPage),
  },
  {
    path: 'components/confirm',
    title: 'Confirm · Mimi',
    loadComponent: () => import('./components/confirm/confirm-page').then((m) => m.ConfirmPage),
  },
  {
    path: 'components/tabs',
    title: 'Tabs · Mimi',
    loadComponent: () => import('./components/tabs/tabs-page').then((m) => m.TabsPage),
  },
  {
    path: 'components/pagination',
    title: 'Pagination · Mimi',
    loadComponent: () =>
      import('./components/pagination/pagination-page').then((m) => m.PaginationPage),
  },
  {
    path: 'components/toolbar',
    title: 'Toolbar · Mimi',
    loadComponent: () => import('./components/toolbar/toolbar-page').then((m) => m.ToolbarPage),
  },
  {
    path: 'components/input-mask',
    title: 'Input Mask · Mimi',
    loadComponent: () =>
      import('./components/input-mask/input-mask-page').then((m) => m.InputMaskPage),
  },
  {
    path: 'components/input-otp',
    title: 'Input OTP · Mimi',
    loadComponent: () =>
      import('./components/input-otp/input-otp-page').then((m) => m.InputOtpPage),
  },
  {
    path: 'components/number-input',
    title: 'Number Input · Mimi',
    loadComponent: () =>
      import('./components/number-input/number-input-page').then((m) => m.NumberInputPage),
  },
  {
    path: 'components/password',
    title: 'Password · Mimi',
    loadComponent: () => import('./components/password/password-page').then((m) => m.PasswordPage),
  },
  {
    path: 'components/progress',
    title: 'Progress · Mimi',
    loadComponent: () => import('./components/progress/progress-page').then((m) => m.ProgressPage),
  },
  {
    path: 'components/slider',
    title: 'Slider · Mimi',
    loadComponent: () => import('./components/slider/slider-page').then((m) => m.SliderPage),
  },
  {
    path: 'components/combobox',
    title: 'Combobox · Mimi',
    loadComponent: () => import('./components/combobox/combobox-page').then((m) => m.ComboboxPage),
  },
  {
    path: 'components/sheet',
    title: 'Sheet · Mimi',
    loadComponent: () => import('./components/sheet/sheet-page').then((m) => m.SheetPage),
  },
  {
    path: 'components/accordion',
    title: 'Accordion · Mimi',
    loadComponent: () =>
      import('./components/accordion/accordion-page').then((m) => m.AccordionPage),
  },
  {
    path: 'components/stepper',
    title: 'Stepper · Mimi',
    loadComponent: () => import('./components/stepper/stepper-page').then((m) => m.StepperPage),
  },
  {
    path: 'components/loading',
    title: 'Loading · Mimi',
    loadComponent: () => import('./components/loading/loading-page').then((m) => m.LoadingPage),
  },
  {
    path: 'components/table',
    title: 'Table · Mimi',
    loadComponent: () => import('./components/table/table-page').then((m) => m.TablePage),
  },
  {
    path: 'components/data-table',
    title: 'Data Table · Mimi',
    loadComponent: () =>
      import('./components/data-table/data-table-page').then((m) => m.DataTablePage),
  },
  {
    path: 'components/command',
    title: 'Command · Mimi',
    loadComponent: () => import('./components/command/command-page').then((m) => m.CommandPage),
  },
  {
    path: 'components/calendar',
    title: 'Calendar · Mimi',
    loadComponent: () => import('./components/calendar/calendar-page').then((m) => m.CalendarPage),
  },
  {
    path: 'components/date-picker',
    title: 'Date Picker · Mimi',
    loadComponent: () =>
      import('./components/date-picker/date-picker-page').then((m) => m.DatePickerPage),
  },
  {
    path: 'components/date-range',
    title: 'Date Range · Mimi',
    loadComponent: () =>
      import('./components/date-range/date-range-page').then((m) => m.DateRangePage),
  },
  {
    path: 'components/file-upload',
    title: 'File Upload · Mimi',
    loadComponent: () =>
      import('./components/file-upload/file-upload-page').then((m) => m.FileUploadPage),
  },
  {
    path: 'components/color-picker',
    title: 'Color Picker · Mimi',
    loadComponent: () =>
      import('./components/color-picker/color-picker-page').then((m) => m.ColorPickerPage),
  },
  {
    path: 'components/tree',
    title: 'Tree · Mimi',
    loadComponent: () => import('./components/tree/tree-page').then((m) => m.TreePage),
  },
  {
    path: 'components/sortable-list',
    title: 'Sortable List · Mimi',
    loadComponent: () =>
      import('./components/sortable-list/sortable-list-page').then((m) => m.SortableListPage),
  },
  {
    path: 'components/tags-input',
    title: 'Tags Input · Mimi',
    loadComponent: () =>
      import('./components/tags-input/tags-input-page').then((m) => m.TagsInputPage),
  },
  {
    path: 'components/toggle-group',
    title: 'Toggle Group · Mimi',
    loadComponent: () =>
      import('./components/toggle-group/toggle-group-page').then((m) => m.ToggleGroupPage),
  },
  {
    path: 'components/toast',
    title: 'Toast · Mimi',
    loadComponent: () => import('./components/toast/toast-page').then((m) => m.ToastPage),
  },
  {
    path: 'components/select',
    title: 'Select · Mimi',
    loadComponent: () => import('./components/select/select-page').then((m) => m.SelectPage),
  },
  {
    path: 'components/separator',
    title: 'Separator · Mimi',
    loadComponent: () =>
      import('./components/separator/separator-page').then((m) => m.SeparatorPage),
  },
  {
    path: 'components/skeleton',
    title: 'Skeleton · Mimi',
    loadComponent: () => import('./components/skeleton/skeleton-page').then((m) => m.SkeletonPage),
  },
  {
    path: 'components/empty',
    title: 'Empty · Mimi',
    loadComponent: () => import('./components/empty/empty-page').then((m) => m.EmptyPage),
  },
  {
    path: 'components/input-group',
    title: 'Input Group · Mimi',
    loadComponent: () =>
      import('./components/input-group/input-group-page').then((m) => m.InputGroupPage),
  },
  {
    path: 'components/button-group',
    title: 'Button Group · Mimi',
    loadComponent: () =>
      import('./components/button-group/button-group-page').then((m) => m.ButtonGroupPage),
  },
  {
    path: 'components/radio-group',
    title: 'Radio Group · Mimi',
    loadComponent: () =>
      import('./components/radio-group/radio-group-page').then((m) => m.RadioGroupPage),
  },
  {
    path: 'components/scroll-area',
    title: 'Scroll Area · Mimi',
    loadComponent: () =>
      import('./components/scroll-area/scroll-area-page').then((m) => m.ScrollAreaPage),
  },
  {
    path: 'components/time-picker',
    title: 'Time Picker · Mimi',
    loadComponent: () =>
      import('./components/time-picker/time-picker-page').then((m) => m.TimePickerPage),
  },
  {
    path: 'components/rating',
    title: 'Rating · Mimi',
    loadComponent: () => import('./components/rating/rating-page').then((m) => m.RatingPage),
  },
  {
    path: 'components/timeline',
    title: 'Timeline · Mimi',
    loadComponent: () => import('./components/timeline/timeline-page').then((m) => m.TimelinePage),
  },
  {
    path: 'components/image-preview',
    title: 'Image Preview · Mimi',
    loadComponent: () =>
      import('./components/image-preview/image-preview-page').then((m) => m.ImagePreviewPage),
  },
  {
    path: 'components/sidebar',
    title: 'Sidebar · Mimi',
    loadComponent: () => import('./components/sidebar/sidebar-page').then((m) => m.SidebarPage),
  },
  {
    path: 'components/avatar',
    title: 'Avatar · Mimi',
    loadComponent: () => import('./components/avatar/avatar-page').then((m) => m.AvatarPage),
  },
  {
    path: 'components/switch',
    title: 'Switch · Mimi',
    loadComponent: () => import('./components/switch/switch-page').then((m) => m.SwitchPage),
  },
  {
    path: 'components/checkbox',
    title: 'Checkbox · Mimi',
    loadComponent: () => import('./components/checkbox/checkbox-page').then((m) => m.CheckboxPage),
  },
  {
    path: 'components/form-field',
    title: 'FormField · Mimi',
    loadComponent: () =>
      import('./components/form-field/form-field-page').then((m) => m.FormFieldPage),
  },
  // Blocks (B.1): una página por Block, con la plantilla BlockDoc. El título de la pestaña lleva
  // el nombre del menú y el id (D-4): «Inicio de sesión (login-01) · Blocks · Mimi».
  {
    path: 'blocks/login-01',
    title: blockRouteTitle('login-01'),
    loadComponent: () => import('./blocks/login-01-page').then((m) => m.Login01Page),
  },
  {
    path: 'blocks/login-02',
    title: blockRouteTitle('login-02'),
    loadComponent: () => import('./blocks/login-02-page').then((m) => m.Login02Page),
  },
  {
    path: 'blocks/signup-01',
    title: blockRouteTitle('signup-01'),
    loadComponent: () => import('./blocks/signup-01-page').then((m) => m.Signup01Page),
  },
  {
    path: 'blocks/otp-01',
    title: blockRouteTitle('otp-01'),
    loadComponent: () => import('./blocks/otp-01-page').then((m) => m.Otp01Page),
  },
  {
    path: 'blocks/settings-01',
    title: blockRouteTitle('settings-01'),
    loadComponent: () => import('./blocks/settings-01-page').then((m) => m.Settings01Page),
  },
  {
    path: 'blocks/table-01',
    title: blockRouteTitle('table-01'),
    loadComponent: () => import('./blocks/table-01-page').then((m) => m.Table01Page),
  },
  {
    path: 'blocks/kanban-01',
    title: blockRouteTitle('kanban-01'),
    loadComponent: () => import('./blocks/kanban-01-page').then((m) => m.Kanban01Page),
  },
  {
    path: 'blocks/dashboard-01',
    title: blockRouteTitle('dashboard-01'),
    loadComponent: () => import('./blocks/dashboard-01-page').then((m) => m.Dashboard01Page),
  },
  {
    path: 'blocks/pricing-01',
    title: blockRouteTitle('pricing-01'),
    loadComponent: () => import('./blocks/pricing-01-page').then((m) => m.Pricing01Page),
  },
];
