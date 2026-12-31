import type { DocPage } from '../doc-page/doc-page.types';
import type { GuidePage } from '../guide-page/guide-page.types';
import { type Translation, translate } from '../i18n/translate';
import type { BlockPage } from '../pages/docs/blocks/block-page.types';
import { DASHBOARD_01_BLOCK } from '../pages/docs/blocks/dashboard-01.block';
import { DASHBOARD_01_BLOCK_EN } from '../pages/docs/blocks/dashboard-01.block.en';
import { KANBAN_01_BLOCK } from '../pages/docs/blocks/kanban-01.block';
import { KANBAN_01_BLOCK_EN } from '../pages/docs/blocks/kanban-01.block.en';
import { LOGIN_01_BLOCK } from '../pages/docs/blocks/login-01.block';
import { LOGIN_01_BLOCK_EN } from '../pages/docs/blocks/login-01.block.en';
import { LOGIN_02_BLOCK } from '../pages/docs/blocks/login-02.block';
import { LOGIN_02_BLOCK_EN } from '../pages/docs/blocks/login-02.block.en';
import { OTP_01_BLOCK } from '../pages/docs/blocks/otp-01.block';
import { OTP_01_BLOCK_EN } from '../pages/docs/blocks/otp-01.block.en';
import { PRICING_01_BLOCK } from '../pages/docs/blocks/pricing-01.block';
import { PRICING_01_BLOCK_EN } from '../pages/docs/blocks/pricing-01.block.en';
import { SETTINGS_01_BLOCK } from '../pages/docs/blocks/settings-01.block';
import { SETTINGS_01_BLOCK_EN } from '../pages/docs/blocks/settings-01.block.en';
import { SIGNUP_01_BLOCK } from '../pages/docs/blocks/signup-01.block';
import { SIGNUP_01_BLOCK_EN } from '../pages/docs/blocks/signup-01.block.en';
import { TABLE_01_BLOCK } from '../pages/docs/blocks/table-01.block';
import { TABLE_01_BLOCK_EN } from '../pages/docs/blocks/table-01.block.en';
import { ACCORDION_PAGE } from '../pages/docs/components/accordion/accordion.page';
import { ACCORDION_PAGE_EN } from '../pages/docs/components/accordion/accordion.page.en';
import { AVATAR_PAGE } from '../pages/docs/components/avatar/avatar.page';
import { AVATAR_PAGE_EN } from '../pages/docs/components/avatar/avatar.page.en';
import { BADGE_PAGE } from '../pages/docs/components/badge/badge.page';
import { BADGE_PAGE_EN } from '../pages/docs/components/badge/badge.page.en';
import { BUTTON_PAGE } from '../pages/docs/components/button/button.page';
import { BUTTON_PAGE_EN } from '../pages/docs/components/button/button.page.en';
import { CALENDAR_PAGE } from '../pages/docs/components/calendar/calendar.page';
import { CALENDAR_PAGE_EN } from '../pages/docs/components/calendar/calendar.page.en';
import { CARD_PAGE } from '../pages/docs/components/card/card.page';
import { CARD_PAGE_EN } from '../pages/docs/components/card/card.page.en';
import { CHECKBOX_PAGE } from '../pages/docs/components/checkbox/checkbox.page';
import { CHECKBOX_PAGE_EN } from '../pages/docs/components/checkbox/checkbox.page.en';
import { COLOR_PICKER_PAGE } from '../pages/docs/components/color-picker/color-picker.page';
import { COLOR_PICKER_PAGE_EN } from '../pages/docs/components/color-picker/color-picker.page.en';
import { COMBOBOX_PAGE } from '../pages/docs/components/combobox/combobox.page';
import { COMBOBOX_PAGE_EN } from '../pages/docs/components/combobox/combobox.page.en';
import { COMMAND_PAGE } from '../pages/docs/components/command/command.page';
import { COMMAND_PAGE_EN } from '../pages/docs/components/command/command.page.en';
import { CONFIRM_PAGE } from '../pages/docs/components/confirm/confirm.page';
import { CONFIRM_PAGE_EN } from '../pages/docs/components/confirm/confirm.page.en';
import { CONTEXT_MENU_PAGE } from '../pages/docs/components/context-menu/context-menu.page';
import { CONTEXT_MENU_PAGE_EN } from '../pages/docs/components/context-menu/context-menu.page.en';
import { DATA_TABLE_PAGE } from '../pages/docs/components/data-table/data-table.page';
import { DATA_TABLE_PAGE_EN } from '../pages/docs/components/data-table/data-table.page.en';
import { DATE_PICKER_PAGE } from '../pages/docs/components/date-picker/date-picker.page';
import { DATE_PICKER_PAGE_EN } from '../pages/docs/components/date-picker/date-picker.page.en';
import { DATE_RANGE_PAGE } from '../pages/docs/components/date-range/date-range.page';
import { DATE_RANGE_PAGE_EN } from '../pages/docs/components/date-range/date-range.page.en';
import { DIALOG_PAGE } from '../pages/docs/components/dialog/dialog.page';
import { DIALOG_PAGE_EN } from '../pages/docs/components/dialog/dialog.page.en';
import { DROPDOWN_MENU_PAGE } from '../pages/docs/components/dropdown-menu/dropdown-menu.page';
import { DROPDOWN_MENU_PAGE_EN } from '../pages/docs/components/dropdown-menu/dropdown-menu.page.en';
import { FILE_UPLOAD_PAGE } from '../pages/docs/components/file-upload/file-upload.page';
import { FILE_UPLOAD_PAGE_EN } from '../pages/docs/components/file-upload/file-upload.page.en';
import { FORM_FIELD_PAGE } from '../pages/docs/components/form-field/form-field.page';
import { FORM_FIELD_PAGE_EN } from '../pages/docs/components/form-field/form-field.page.en';
import { INPUT_MASK_PAGE } from '../pages/docs/components/input-mask/input-mask.page';
import { INPUT_MASK_PAGE_EN } from '../pages/docs/components/input-mask/input-mask.page.en';
import { INPUT_OTP_PAGE } from '../pages/docs/components/input-otp/input-otp.page';
import { INPUT_OTP_PAGE_EN } from '../pages/docs/components/input-otp/input-otp.page.en';
import { INPUT_PAGE } from '../pages/docs/components/input/input.page';
import { INPUT_PAGE_EN } from '../pages/docs/components/input/input.page.en';
import { LOADING_PAGE } from '../pages/docs/components/loading/loading.page';
import { LOADING_PAGE_EN } from '../pages/docs/components/loading/loading.page.en';
import { NUMBER_INPUT_PAGE } from '../pages/docs/components/number-input/number-input.page';
import { NUMBER_INPUT_PAGE_EN } from '../pages/docs/components/number-input/number-input.page.en';
import { PAGINATION_PAGE } from '../pages/docs/components/pagination/pagination.page';
import { PAGINATION_PAGE_EN } from '../pages/docs/components/pagination/pagination.page.en';
import { PASSWORD_PAGE } from '../pages/docs/components/password/password.page';
import { PASSWORD_PAGE_EN } from '../pages/docs/components/password/password.page.en';
import { POPOVER_PAGE } from '../pages/docs/components/popover/popover.page';
import { POPOVER_PAGE_EN } from '../pages/docs/components/popover/popover.page.en';
import { PROGRESS_PAGE } from '../pages/docs/components/progress/progress.page';
import { PROGRESS_PAGE_EN } from '../pages/docs/components/progress/progress.page.en';
import { SELECT_PAGE } from '../pages/docs/components/select/select.page';
import { SELECT_PAGE_EN } from '../pages/docs/components/select/select.page.en';
import { SEPARATOR_PAGE } from '../pages/docs/components/separator/separator.page';
import { SEPARATOR_PAGE_EN } from '../pages/docs/components/separator/separator.page.en';
import { SHEET_PAGE } from '../pages/docs/components/sheet/sheet.page';
import { SHEET_PAGE_EN } from '../pages/docs/components/sheet/sheet.page.en';
import { SKELETON_PAGE } from '../pages/docs/components/skeleton/skeleton.page';
import { SKELETON_PAGE_EN } from '../pages/docs/components/skeleton/skeleton.page.en';
import { INPUT_GROUP_PAGE } from '../pages/docs/components/input-group/input-group.page';
import { INPUT_GROUP_PAGE_EN } from '../pages/docs/components/input-group/input-group.page.en';
import { BUTTON_GROUP_PAGE } from '../pages/docs/components/button-group/button-group.page';
import { BUTTON_GROUP_PAGE_EN } from '../pages/docs/components/button-group/button-group.page.en';
import { RATING_PAGE } from '../pages/docs/components/rating/rating.page';
import { RATING_PAGE_EN } from '../pages/docs/components/rating/rating.page.en';
import { TIMELINE_PAGE } from '../pages/docs/components/timeline/timeline.page';
import { TIMELINE_PAGE_EN } from '../pages/docs/components/timeline/timeline.page.en';
import { IMAGE_PREVIEW_PAGE } from '../pages/docs/components/image-preview/image-preview.page';
import { IMAGE_PREVIEW_PAGE_EN } from '../pages/docs/components/image-preview/image-preview.page.en';
import { SIDEBAR_PAGE } from '../pages/docs/components/sidebar/sidebar.page';
import { SIDEBAR_PAGE_EN } from '../pages/docs/components/sidebar/sidebar.page.en';
import { TIME_PICKER_PAGE } from '../pages/docs/components/time-picker/time-picker.page';
import { TIME_PICKER_PAGE_EN } from '../pages/docs/components/time-picker/time-picker.page.en';
import { SCROLL_AREA_PAGE } from '../pages/docs/components/scroll-area/scroll-area.page';
import { SCROLL_AREA_PAGE_EN } from '../pages/docs/components/scroll-area/scroll-area.page.en';
import { RADIO_GROUP_PAGE } from '../pages/docs/components/radio-group/radio-group.page';
import { RADIO_GROUP_PAGE_EN } from '../pages/docs/components/radio-group/radio-group.page.en';
import { EMPTY_PAGE } from '../pages/docs/components/empty/empty.page';
import { EMPTY_PAGE_EN } from '../pages/docs/components/empty/empty.page.en';
import { SLIDER_PAGE } from '../pages/docs/components/slider/slider.page';
import { SLIDER_PAGE_EN } from '../pages/docs/components/slider/slider.page.en';
import { SORTABLE_LIST_PAGE } from '../pages/docs/components/sortable-list/sortable-list.page';
import { SORTABLE_LIST_PAGE_EN } from '../pages/docs/components/sortable-list/sortable-list.page.en';
import { STEPPER_PAGE } from '../pages/docs/components/stepper/stepper.page';
import { STEPPER_PAGE_EN } from '../pages/docs/components/stepper/stepper.page.en';
import { SWITCH_PAGE } from '../pages/docs/components/switch/switch.page';
import { SWITCH_PAGE_EN } from '../pages/docs/components/switch/switch.page.en';
import { TABLE_PAGE } from '../pages/docs/components/table/table.page';
import { TABLE_PAGE_EN } from '../pages/docs/components/table/table.page.en';
import { TABS_PAGE } from '../pages/docs/components/tabs/tabs.page';
import { TABS_PAGE_EN } from '../pages/docs/components/tabs/tabs.page.en';
import { TAGS_INPUT_PAGE } from '../pages/docs/components/tags-input/tags-input.page';
import { TAGS_INPUT_PAGE_EN } from '../pages/docs/components/tags-input/tags-input.page.en';
import { TEXTAREA_PAGE } from '../pages/docs/components/textarea/textarea.page';
import { TEXTAREA_PAGE_EN } from '../pages/docs/components/textarea/textarea.page.en';
import { TOAST_PAGE } from '../pages/docs/components/toast/toast.page';
import { TOAST_PAGE_EN } from '../pages/docs/components/toast/toast.page.en';
import { TOGGLE_GROUP_PAGE } from '../pages/docs/components/toggle-group/toggle-group.page';
import { TOGGLE_GROUP_PAGE_EN } from '../pages/docs/components/toggle-group/toggle-group.page.en';
import { TOOLBAR_PAGE } from '../pages/docs/components/toolbar/toolbar.page';
import { TOOLBAR_PAGE_EN } from '../pages/docs/components/toolbar/toolbar.page.en';
import { TOOLTIP_PAGE } from '../pages/docs/components/tooltip/tooltip.page';
import { TOOLTIP_PAGE_EN } from '../pages/docs/components/tooltip/tooltip.page.en';
import { TREE_PAGE } from '../pages/docs/components/tree/tree.page';
import { TREE_PAGE_EN } from '../pages/docs/components/tree/tree.page.en';
import { AI_EN } from '../pages/docs/guides/ai.en';
import { AI_ES } from '../pages/docs/guides/ai.es';
import { FORMS_EN } from '../pages/docs/guides/forms.en';
import { FORMS_ES } from '../pages/docs/guides/forms.es';
import { ACCESSIBILITY_EN } from '../pages/docs/guides/accessibility.en';
import { ACCESSIBILITY_ES } from '../pages/docs/guides/accessibility.es';
import { COMPATIBILITY_EN } from '../pages/docs/guides/compatibility.en';
import { COMPATIBILITY_ES } from '../pages/docs/guides/compatibility.es';
import { CUSTOMIZATION_EN } from '../pages/docs/guides/customization.en';
import { CUSTOMIZATION_ES } from '../pages/docs/guides/customization.es';
import { FOUNDATIONS_EN } from '../pages/docs/guides/foundations.en';
import { FOUNDATIONS_ES } from '../pages/docs/guides/foundations.es';
import { ICONS_EN } from '../pages/docs/guides/icons.en';
import { ICONS_ES } from '../pages/docs/guides/icons.es';
import { INSTALLATION_EN } from '../pages/docs/guides/installation.en';
import { INSTALLATION_ES } from '../pages/docs/guides/installation.es';
import { INTRODUCTION_EN } from '../pages/docs/guides/introduction.en';
import { INTRODUCTION_ES } from '../pages/docs/guides/introduction.es';
import { MANIFEST_EN } from '../pages/docs/guides/manifest.en';
import { MANIFEST_ES } from '../pages/docs/guides/manifest.es';
import { MIGRATION_EN } from '../pages/docs/guides/migration.en';
import { MIGRATION_ES } from '../pages/docs/guides/migration.es';
import { SIZES_EN } from '../pages/docs/guides/sizes.en';
import { SIZES_ES } from '../pages/docs/guides/sizes.es';
import { TESTING_EN } from '../pages/docs/guides/testing.en';
import { TESTING_ES } from '../pages/docs/guides/testing.es';
import { UPDATING_EN } from '../pages/docs/guides/updating.en';
import { UPDATING_ES } from '../pages/docs/guides/updating.es';
import { STATES_EN } from '../pages/docs/states/states.en';
import { STATES_ES } from '../pages/docs/states/states.es';
import { THEME_EN } from '../pages/docs/theme/theme.en';
import { THEME_ES } from '../pages/docs/theme/theme.es';

import {
  BLOCKS_EN,
  BLOCKS_ES,
  COMPONENTS_EN,
  COMPONENTS_ES,
} from '../pages/docs/catalog/catalog.pages';

/**
 * Las páginas con su configuración, para `llms.txt`, `llms-full.txt` y el `.md` de cada página
 * (1.0-18), en los dos idiomas (1.0-22: `en`, la traducción de la página). Solo lo importan el
 * script del build (`apps/docs/scripts/llms.mjs`) y las pruebas: nunca la app (traería todas las
 * páginas al bundle). `llms.spec.ts` comprueba que cada página del menú está aquí, y
 * `translations.spec.ts`, que cada traducción está completa.
 */
export type ContentEntry =
  | { kind: 'guide'; path: string; page: GuidePage; en?: Translation<GuidePage> }
  | { kind: 'component'; path: string; page: DocPage; en?: Translation<DocPage> }
  | { kind: 'block'; path: string; page: BlockPage; en?: Translation<BlockPage> };

const guide = (path: string, page: GuidePage, en: Translation<GuidePage>): ContentEntry => ({
  kind: 'guide',
  path,
  page,
  en,
});
const component = ([page, en]: [DocPage, Translation<DocPage>]): ContentEntry => ({
  kind: 'component',
  path: `/docs/components/${page.install}`,
  page,
  en,
});
const block = ([page, en]: [BlockPage, Translation<BlockPage>]): ContentEntry => ({
  kind: 'block',
  path: `/docs/blocks/${page.name}`,
  page,
  en,
});

export const CONTENT_ES: readonly ContentEntry[] = [
  guide('/docs/components', COMPONENTS_ES, COMPONENTS_EN),
  guide('/docs/blocks', BLOCKS_ES, BLOCKS_EN),
  guide('/docs/introduction', INTRODUCTION_ES, INTRODUCTION_EN),
  guide('/docs/installation', INSTALLATION_ES, INSTALLATION_EN),
  guide('/docs/theme', THEME_ES, THEME_EN),
  guide('/docs/foundations', FOUNDATIONS_ES, FOUNDATIONS_EN),
  guide('/docs/customization', CUSTOMIZATION_ES, CUSTOMIZATION_EN),
  guide('/docs/sizes', SIZES_ES, SIZES_EN),
  guide('/docs/states', STATES_ES, STATES_EN),
  guide('/docs/forms', FORMS_ES, FORMS_EN),
  guide('/docs/icons', ICONS_ES, ICONS_EN),
  guide('/docs/updating', UPDATING_ES, UPDATING_EN),
  guide('/docs/testing', TESTING_ES, TESTING_EN),
  guide('/docs/accessibility', ACCESSIBILITY_ES, ACCESSIBILITY_EN),
  guide('/docs/compatibility', COMPATIBILITY_ES, COMPATIBILITY_EN),
  guide('/docs/migration', MIGRATION_ES, MIGRATION_EN),
  guide('/docs/ai', AI_ES, AI_EN),
  guide('/docs/ai/manifest', MANIFEST_ES, MANIFEST_EN),
  ...(
    [
      [ACCORDION_PAGE, ACCORDION_PAGE_EN],
      [AVATAR_PAGE, AVATAR_PAGE_EN],
      [BADGE_PAGE, BADGE_PAGE_EN],
      [BUTTON_PAGE, BUTTON_PAGE_EN],
      [CALENDAR_PAGE, CALENDAR_PAGE_EN],
      [CARD_PAGE, CARD_PAGE_EN],
      [CHECKBOX_PAGE, CHECKBOX_PAGE_EN],
      [COLOR_PICKER_PAGE, COLOR_PICKER_PAGE_EN],
      [COMBOBOX_PAGE, COMBOBOX_PAGE_EN],
      [COMMAND_PAGE, COMMAND_PAGE_EN],
      [CONFIRM_PAGE, CONFIRM_PAGE_EN],
      [CONTEXT_MENU_PAGE, CONTEXT_MENU_PAGE_EN],
      [DATA_TABLE_PAGE, DATA_TABLE_PAGE_EN],
      [DATE_PICKER_PAGE, DATE_PICKER_PAGE_EN],
      [DATE_RANGE_PAGE, DATE_RANGE_PAGE_EN],
      [DIALOG_PAGE, DIALOG_PAGE_EN],
      [DROPDOWN_MENU_PAGE, DROPDOWN_MENU_PAGE_EN],
      [FILE_UPLOAD_PAGE, FILE_UPLOAD_PAGE_EN],
      [FORM_FIELD_PAGE, FORM_FIELD_PAGE_EN],
      [INPUT_GROUP_PAGE, INPUT_GROUP_PAGE_EN],
      [INPUT_MASK_PAGE, INPUT_MASK_PAGE_EN],
      [INPUT_OTP_PAGE, INPUT_OTP_PAGE_EN],
      [INPUT_PAGE, INPUT_PAGE_EN],
      [LOADING_PAGE, LOADING_PAGE_EN],
      [NUMBER_INPUT_PAGE, NUMBER_INPUT_PAGE_EN],
      [PAGINATION_PAGE, PAGINATION_PAGE_EN],
      [PASSWORD_PAGE, PASSWORD_PAGE_EN],
      [POPOVER_PAGE, POPOVER_PAGE_EN],
      [PROGRESS_PAGE, PROGRESS_PAGE_EN],
      [SELECT_PAGE, SELECT_PAGE_EN],
      [SEPARATOR_PAGE, SEPARATOR_PAGE_EN],
      [SHEET_PAGE, SHEET_PAGE_EN],
      [SKELETON_PAGE, SKELETON_PAGE_EN],
      [EMPTY_PAGE, EMPTY_PAGE_EN],
      [BUTTON_GROUP_PAGE, BUTTON_GROUP_PAGE_EN],
      [RADIO_GROUP_PAGE, RADIO_GROUP_PAGE_EN],
      [SCROLL_AREA_PAGE, SCROLL_AREA_PAGE_EN],
      [TIME_PICKER_PAGE, TIME_PICKER_PAGE_EN],
      [RATING_PAGE, RATING_PAGE_EN],
      [TIMELINE_PAGE, TIMELINE_PAGE_EN],
      [IMAGE_PREVIEW_PAGE, IMAGE_PREVIEW_PAGE_EN],
      [SIDEBAR_PAGE, SIDEBAR_PAGE_EN],
      [SLIDER_PAGE, SLIDER_PAGE_EN],
      [SORTABLE_LIST_PAGE, SORTABLE_LIST_PAGE_EN],
      [STEPPER_PAGE, STEPPER_PAGE_EN],
      [SWITCH_PAGE, SWITCH_PAGE_EN],
      [TABLE_PAGE, TABLE_PAGE_EN],
      [TABS_PAGE, TABS_PAGE_EN],
      [TAGS_INPUT_PAGE, TAGS_INPUT_PAGE_EN],
      [TEXTAREA_PAGE, TEXTAREA_PAGE_EN],
      [TOAST_PAGE, TOAST_PAGE_EN],
      [TOGGLE_GROUP_PAGE, TOGGLE_GROUP_PAGE_EN],
      [TOOLBAR_PAGE, TOOLBAR_PAGE_EN],
      [TOOLTIP_PAGE, TOOLTIP_PAGE_EN],
      [TREE_PAGE, TREE_PAGE_EN],
    ] as [DocPage, Translation<DocPage>][]
  ).map(component),
  ...(
    [
      [LOGIN_01_BLOCK, LOGIN_01_BLOCK_EN],
      [LOGIN_02_BLOCK, LOGIN_02_BLOCK_EN],
      [SIGNUP_01_BLOCK, SIGNUP_01_BLOCK_EN],
      [OTP_01_BLOCK, OTP_01_BLOCK_EN],
      [DASHBOARD_01_BLOCK, DASHBOARD_01_BLOCK_EN],
      [SETTINGS_01_BLOCK, SETTINGS_01_BLOCK_EN],
      [TABLE_01_BLOCK, TABLE_01_BLOCK_EN],
      [KANBAN_01_BLOCK, KANBAN_01_BLOCK_EN],
      [PRICING_01_BLOCK, PRICING_01_BLOCK_EN],
    ] as [BlockPage, Translation<BlockPage>][]
  ).map(block),
];

/** Las mismas páginas en inglés (1.0-22): cada configuración con su traducción. */
export const CONTENT_EN: readonly ContentEntry[] = CONTENT_ES.map(
  (entry) => ({ ...entry, page: translate(entry.page, entry.en as never) }) as ContentEntry,
);
