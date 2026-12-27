import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  MIMI_PAGINATION_TEXT,
  MIMI_PAGINATION_TEXT_EN,
  MIMI_PAGINATION_TEXT_ES,
} from '@/components/ui/pagination/pagination-texts';
import {
  MIMI_SELECT_TEXT,
  MIMI_SELECT_TEXT_EN,
  MIMI_SELECT_TEXT_ES,
} from '@/components/ui/select/select-texts';
import {
  MIMI_SLIDER_TEXT,
  MIMI_SLIDER_TEXT_EN,
  MIMI_SLIDER_TEXT_ES,
} from '@/components/ui/slider/slider-texts';
import { localText } from '../editor-text';
import { Screens1 } from './screens-1';
import { Screens2 } from './screens-2';
import { Screens3 } from './screens-3';

/** Página 02 del lienzo, «Pantallas»: las piezas juntas, como en el panel de una app. */
@Component({
  selector: 'app-samples-screens',
  imports: [Screens1, Screens2, Screens3],
  template: `<app-screens-1 /><app-screens-2 /><app-screens-3 />`,
  providers: [
    localText(MIMI_PAGINATION_TEXT, MIMI_PAGINATION_TEXT_EN, MIMI_PAGINATION_TEXT_ES),
    localText(MIMI_SELECT_TEXT, MIMI_SELECT_TEXT_EN, MIMI_SELECT_TEXT_ES),
    localText(MIMI_SLIDER_TEXT, MIMI_SLIDER_TEXT_EN, MIMI_SLIDER_TEXT_ES),
  ],
  host: { class: 'grid grid-cols-4 gap-5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SamplesScreens {}
