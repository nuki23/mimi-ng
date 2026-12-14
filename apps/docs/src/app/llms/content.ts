import type { DocPage } from '../doc-page/doc-page.types';
import type { GuidePage } from '../guide-page/guide-page.types';
import type { BlockPage } from '../pages/docs/blocks/block-page.types';
import { DASHBOARD_01_BLOCK } from '../pages/docs/blocks/dashboard-01.block';
import { KANBAN_01_BLOCK } from '../pages/docs/blocks/kanban-01.block';
import { LOGIN_01_BLOCK } from '../pages/docs/blocks/login-01.block';
import { LOGIN_02_BLOCK } from '../pages/docs/blocks/login-02.block';
import { OTP_01_BLOCK } from '../pages/docs/blocks/otp-01.block';
import { PRICING_01_BLOCK } from '../pages/docs/blocks/pricing-01.block';
import { SETTINGS_01_BLOCK } from '../pages/docs/blocks/settings-01.block';
import { SIGNUP_01_BLOCK } from '../pages/docs/blocks/signup-01.block';
import { TABLE_01_BLOCK } from '../pages/docs/blocks/table-01.block';
import { ACCORDION_PAGE } from '../pages/docs/components/accordion/accordion.page';
import { AVATAR_PAGE } from '../pages/docs/components/avatar/avatar.page';
import { BADGE_PAGE } from '../pages/docs/components/badge/badge.page';
import { BUTTON_PAGE } from '../pages/docs/components/button/button.page';
import { CARD_PAGE } from '../pages/docs/components/card/card.page';
import { CHECKBOX_PAGE } from '../pages/docs/components/checkbox/checkbox.page';
import { COLOR_PICKER_PAGE } from '../pages/docs/components/color-picker/color-picker.page';
import { COMBOBOX_PAGE } from '../pages/docs/components/combobox/combobox.page';
import { COMMAND_PAGE } from '../pages/docs/components/command/command.page';
import { CONFIRM_PAGE } from '../pages/docs/components/confirm/confirm.page';
import { CONTEXT_MENU_PAGE } from '../pages/docs/components/context-menu/context-menu.page';
import { DATA_TABLE_PAGE } from '../pages/docs/components/data-table/data-table.page';
import { DATE_PICKER_PAGE } from '../pages/docs/components/date-picker/date-picker.page';
import { DATE_RANGE_PAGE } from '../pages/docs/components/date-range/date-range.page';
import { DIALOG_PAGE } from '../pages/docs/components/dialog/dialog.page';
import { DROPDOWN_MENU_PAGE } from '../pages/docs/components/dropdown-menu/dropdown-menu.page';
import { FILE_UPLOAD_PAGE } from '../pages/docs/components/file-upload/file-upload.page';
import { FORM_FIELD_PAGE } from '../pages/docs/components/form-field/form-field.page';
import { INPUT_MASK_PAGE } from '../pages/docs/components/input-mask/input-mask.page';
import { INPUT_OTP_PAGE } from '../pages/docs/components/input-otp/input-otp.page';
import { INPUT_PAGE } from '../pages/docs/components/input/input.page';
import { LOADING_PAGE } from '../pages/docs/components/loading/loading.page';
import { NUMBER_INPUT_PAGE } from '../pages/docs/components/number-input/number-input.page';
import { PAGINATION_PAGE } from '../pages/docs/components/pagination/pagination.page';
import { PASSWORD_PAGE } from '../pages/docs/components/password/password.page';
import { POPOVER_PAGE } from '../pages/docs/components/popover/popover.page';
import { PROGRESS_PAGE } from '../pages/docs/components/progress/progress.page';
import { SELECT_PAGE } from '../pages/docs/components/select/select.page';
import { SEPARATOR_PAGE } from '../pages/docs/components/separator/separator.page';
import { SHEET_PAGE } from '../pages/docs/components/sheet/sheet.page';
import { SKELETON_PAGE } from '../pages/docs/components/skeleton/skeleton.page';
import { SLIDER_PAGE } from '../pages/docs/components/slider/slider.page';
import { SORTABLE_LIST_PAGE } from '../pages/docs/components/sortable-list/sortable-list.page';
import { STEPPER_PAGE } from '../pages/docs/components/stepper/stepper.page';
import { SWITCH_PAGE } from '../pages/docs/components/switch/switch.page';
import { TABLE_PAGE } from '../pages/docs/components/table/table.page';
import { TABS_PAGE } from '../pages/docs/components/tabs/tabs.page';
import { TAGS_INPUT_PAGE } from '../pages/docs/components/tags-input/tags-input.page';
import { TEXTAREA_PAGE } from '../pages/docs/components/textarea/textarea.page';
import { TOAST_PAGE } from '../pages/docs/components/toast/toast.page';
import { TOGGLE_GROUP_PAGE } from '../pages/docs/components/toggle-group/toggle-group.page';
import { TOOLBAR_PAGE } from '../pages/docs/components/toolbar/toolbar.page';
import { TOOLTIP_PAGE } from '../pages/docs/components/tooltip/tooltip.page';
import { TREE_PAGE } from '../pages/docs/components/tree/tree.page';
import { ACCESSIBILITY_ES } from '../pages/docs/guides/accessibility.es';
import { COMPATIBILITY_ES } from '../pages/docs/guides/compatibility.es';
import { CUSTOMIZATION_ES } from '../pages/docs/guides/customization.es';
import { FOUNDATIONS_ES } from '../pages/docs/guides/foundations.es';
import { ICONS_ES } from '../pages/docs/guides/icons.es';
import { INSTALLATION_ES } from '../pages/docs/guides/installation.es';
import { INTRODUCTION_ES } from '../pages/docs/guides/introduction.es';
import { MIGRATION_ES } from '../pages/docs/guides/migration.es';
import { SIZES_ES } from '../pages/docs/guides/sizes.es';
import { STATES_ES } from '../pages/docs/states/states.es';
import { THEME_ES } from '../pages/docs/theme/theme.es';

/**
 * Las páginas con su configuración, para `llms.txt`, `llms-full.txt` y el `.md` de cada página
 * (1.0-18). Solo lo importan el script del build (`apps/docs/scripts/llms.mjs`) y las pruebas:
 * nunca la app (traería todas las páginas al bundle). `llms.spec.ts` comprueba que cada página del
 * menú está aquí.
 */
export type ContentEntry =
  | { kind: 'guide'; path: string; page: GuidePage }
  | { kind: 'component'; path: string; page: DocPage }
  | { kind: 'block'; path: string; page: BlockPage };

const guide = (path: string, page: GuidePage): ContentEntry => ({ kind: 'guide', path, page });
const component = (page: DocPage): ContentEntry => ({
  kind: 'component',
  path: `/docs/components/${page.install}`,
  page,
});
const block = (page: BlockPage): ContentEntry => ({
  kind: 'block',
  path: `/docs/blocks/${page.name}`,
  page,
});

export const CONTENT_ES: readonly ContentEntry[] = [
  guide('/docs/introduction', INTRODUCTION_ES),
  guide('/docs/installation', INSTALLATION_ES),
  guide('/docs/theme', THEME_ES),
  guide('/docs/foundations', FOUNDATIONS_ES),
  guide('/docs/customization', CUSTOMIZATION_ES),
  guide('/docs/sizes', SIZES_ES),
  guide('/docs/states', STATES_ES),
  guide('/docs/icons', ICONS_ES),
  guide('/docs/accessibility', ACCESSIBILITY_ES),
  guide('/docs/compatibility', COMPATIBILITY_ES),
  guide('/docs/migration', MIGRATION_ES),
  ...[
    ACCORDION_PAGE,
    AVATAR_PAGE,
    BADGE_PAGE,
    BUTTON_PAGE,
    CARD_PAGE,
    CHECKBOX_PAGE,
    COLOR_PICKER_PAGE,
    COMBOBOX_PAGE,
    COMMAND_PAGE,
    CONFIRM_PAGE,
    CONTEXT_MENU_PAGE,
    DATA_TABLE_PAGE,
    DATE_PICKER_PAGE,
    DATE_RANGE_PAGE,
    DIALOG_PAGE,
    DROPDOWN_MENU_PAGE,
    FILE_UPLOAD_PAGE,
    FORM_FIELD_PAGE,
    INPUT_MASK_PAGE,
    INPUT_OTP_PAGE,
    INPUT_PAGE,
    LOADING_PAGE,
    NUMBER_INPUT_PAGE,
    PAGINATION_PAGE,
    PASSWORD_PAGE,
    POPOVER_PAGE,
    PROGRESS_PAGE,
    SELECT_PAGE,
    SEPARATOR_PAGE,
    SHEET_PAGE,
    SKELETON_PAGE,
    SLIDER_PAGE,
    SORTABLE_LIST_PAGE,
    STEPPER_PAGE,
    SWITCH_PAGE,
    TABLE_PAGE,
    TABS_PAGE,
    TAGS_INPUT_PAGE,
    TEXTAREA_PAGE,
    TOAST_PAGE,
    TOGGLE_GROUP_PAGE,
    TOOLBAR_PAGE,
    TOOLTIP_PAGE,
    TREE_PAGE,
  ].map(component),
  ...[
    LOGIN_01_BLOCK,
    LOGIN_02_BLOCK,
    SIGNUP_01_BLOCK,
    OTP_01_BLOCK,
    DASHBOARD_01_BLOCK,
    SETTINGS_01_BLOCK,
    TABLE_01_BLOCK,
    KANBAN_01_BLOCK,
    PRICING_01_BLOCK,
  ].map(block),
];
