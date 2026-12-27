import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  afterNextRender,
  inject,
} from '@angular/core';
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
  MIMI_CONFIRM_TEXT,
  MIMI_CONFIRM_TEXT_EN,
  MIMI_CONFIRM_TEXT_ES,
} from '@/components/ui/confirm/confirm-texts';
import {
  MIMI_DIALOG_TEXT,
  MIMI_DIALOG_TEXT_EN,
  MIMI_DIALOG_TEXT_ES,
} from '@/components/ui/dialog/dialog-texts';
import {
  MIMI_NUMBER_INPUT_TEXT,
  MIMI_NUMBER_INPUT_TEXT_EN,
  MIMI_NUMBER_INPUT_TEXT_ES,
} from '@/components/ui/number-input/number-input-texts';
import {
  MIMI_SELECT_TEXT,
  MIMI_SELECT_TEXT_EN,
  MIMI_SELECT_TEXT_ES,
} from '@/components/ui/select/select-texts';
import {
  MIMI_STEPPER_TEXT,
  MIMI_STEPPER_TEXT_EN,
  MIMI_STEPPER_TEXT_ES,
} from '@/components/ui/stepper/stepper-texts';
import { localText } from '../editor-text';
import { Components1 } from './components-1';
import { Components2 } from './components-2';
import { Components3 } from './components-3';
import { Components4 } from './components-4';
import { showForcedFocus } from './forced-focus';

/** Página 01 del lienzo, «Componentes»: cada pieza en sus estados, en cuatro columnas. */
@Component({
  selector: 'app-samples-components',
  imports: [Components1, Components2, Components3, Components4],
  template: `<app-components-1 /><app-components-2 /><app-components-3 /><app-components-4 />`,
  providers: [
    localText(MIMI_CALENDAR_TEXT, MIMI_CALENDAR_TEXT_EN, MIMI_CALENDAR_TEXT_ES),
    localText(MIMI_CHIP_TEXT, MIMI_CHIP_TEXT_EN, MIMI_CHIP_TEXT_ES),
    localText(MIMI_CONFIRM_TEXT, MIMI_CONFIRM_TEXT_EN, MIMI_CONFIRM_TEXT_ES),
    localText(MIMI_DIALOG_TEXT, MIMI_DIALOG_TEXT_EN, MIMI_DIALOG_TEXT_ES),
    localText(MIMI_NUMBER_INPUT_TEXT, MIMI_NUMBER_INPUT_TEXT_EN, MIMI_NUMBER_INPUT_TEXT_ES),
    localText(MIMI_SELECT_TEXT, MIMI_SELECT_TEXT_EN, MIMI_SELECT_TEXT_ES),
    localText(MIMI_STEPPER_TEXT, MIMI_STEPPER_TEXT_EN, MIMI_STEPPER_TEXT_ES),
  ],
  host: { class: 'grid grid-cols-4 gap-5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SamplesComponents {
  constructor() {
    const document = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    // Para ver el estado «foco» sin tenerlo.
    afterNextRender(() => destroyRef.onDestroy(showForcedFocus(document)));
  }
}
