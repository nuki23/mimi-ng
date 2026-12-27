import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  MIMI_CALENDAR_TEXT,
  MIMI_CALENDAR_TEXT_EN,
  MIMI_CALENDAR_TEXT_ES,
} from '@/components/ui/calendar/calendar-texts';
import {
  MIMI_CHIP_TEXT,
  MIMI_CHIP_TEXT_EN,
  MIMI_CHIP_TEXT_ES,
} from '@/components/ui/chip/chip-texts';
import {
  MIMI_COLOR_PICKER_TEXT,
  MIMI_COLOR_PICKER_TEXT_EN,
  MIMI_COLOR_PICKER_TEXT_ES,
} from '@/components/ui/color-picker/color-picker-texts';
import {
  MIMI_COMBOBOX_TEXT,
  MIMI_COMBOBOX_TEXT_EN,
  MIMI_COMBOBOX_TEXT_ES,
} from '@/components/ui/combobox/combobox-texts';
import {
  MIMI_COMMAND_TEXT,
  MIMI_COMMAND_TEXT_EN,
  MIMI_COMMAND_TEXT_ES,
} from '@/components/ui/command/command-texts';
import {
  MIMI_DATA_TABLE_TEXT,
  MIMI_DATA_TABLE_TEXT_EN,
  MIMI_DATA_TABLE_TEXT_ES,
} from '@/components/ui/data-table/data-table-texts';
import {
  MIMI_FILE_UPLOAD_TEXT,
  MIMI_FILE_UPLOAD_TEXT_EN,
  MIMI_FILE_UPLOAD_TEXT_ES,
} from '@/components/ui/file-upload/file-upload-texts';
import {
  MIMI_PAGINATION_TEXT,
  MIMI_PAGINATION_TEXT_EN,
  MIMI_PAGINATION_TEXT_ES,
} from '@/components/ui/pagination/pagination-texts';
import {
  MIMI_PASSWORD_TEXT,
  MIMI_PASSWORD_TEXT_EN,
  MIMI_PASSWORD_TEXT_ES,
} from '@/components/ui/password/password-texts';
import {
  MIMI_SELECT_TEXT,
  MIMI_SELECT_TEXT_EN,
  MIMI_SELECT_TEXT_ES,
} from '@/components/ui/select/select-texts';
import {
  MIMI_SORTABLE_TEXT,
  MIMI_SORTABLE_TEXT_EN,
  MIMI_SORTABLE_TEXT_ES,
} from '@/components/ui/sortable-list/sortable-list-texts';
import {
  MIMI_STEPPER_TEXT,
  MIMI_STEPPER_TEXT_EN,
  MIMI_STEPPER_TEXT_ES,
} from '@/components/ui/stepper/stepper-texts';
import {
  MIMI_TAGS_INPUT_TEXT,
  MIMI_TAGS_INPUT_TEXT_EN,
  MIMI_TAGS_INPUT_TEXT_ES,
} from '@/components/ui/tags-input/tags-input-texts';
import { localText } from '../editor-text';
import { Forms1 } from './forms-1';
import { Forms2 } from './forms-2';
import { Forms3 } from './forms-3';
import { Forms4 } from './forms-4';

/** Página 03 del lienzo, «Formularios y datos»: formularios completos, listas, fechas y tablas. */
@Component({
  selector: 'app-samples-forms',
  imports: [Forms1, Forms2, Forms3, Forms4],
  template: `<app-forms-1 /><app-forms-2 /><app-forms-3 /><app-forms-4 />`,
  providers: [
    localText(MIMI_CALENDAR_TEXT, MIMI_CALENDAR_TEXT_EN, MIMI_CALENDAR_TEXT_ES),
    localText(MIMI_CHIP_TEXT, MIMI_CHIP_TEXT_EN, MIMI_CHIP_TEXT_ES),
    localText(MIMI_COLOR_PICKER_TEXT, MIMI_COLOR_PICKER_TEXT_EN, MIMI_COLOR_PICKER_TEXT_ES),
    localText(MIMI_COMBOBOX_TEXT, MIMI_COMBOBOX_TEXT_EN, MIMI_COMBOBOX_TEXT_ES),
    localText(MIMI_COMMAND_TEXT, MIMI_COMMAND_TEXT_EN, MIMI_COMMAND_TEXT_ES),
    localText(MIMI_DATA_TABLE_TEXT, MIMI_DATA_TABLE_TEXT_EN, MIMI_DATA_TABLE_TEXT_ES),
    localText(MIMI_FILE_UPLOAD_TEXT, MIMI_FILE_UPLOAD_TEXT_EN, MIMI_FILE_UPLOAD_TEXT_ES),
    localText(MIMI_PAGINATION_TEXT, MIMI_PAGINATION_TEXT_EN, MIMI_PAGINATION_TEXT_ES),
    localText(MIMI_PASSWORD_TEXT, MIMI_PASSWORD_TEXT_EN, MIMI_PASSWORD_TEXT_ES),
    localText(MIMI_SELECT_TEXT, MIMI_SELECT_TEXT_EN, MIMI_SELECT_TEXT_ES),
    localText(MIMI_SORTABLE_TEXT, MIMI_SORTABLE_TEXT_EN, MIMI_SORTABLE_TEXT_ES),
    localText(MIMI_STEPPER_TEXT, MIMI_STEPPER_TEXT_EN, MIMI_STEPPER_TEXT_ES),
    localText(MIMI_TAGS_INPUT_TEXT, MIMI_TAGS_INPUT_TEXT_EN, MIMI_TAGS_INPUT_TEXT_ES),
  ],
  host: { class: 'grid grid-cols-4 gap-5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SamplesForms {}
