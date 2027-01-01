import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  type Type,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { MIMI_THEME_SIMPLE } from '@/components/ui/theme/simple';
import { provideMimiTheme } from '@/components/ui/theme/provider';
import {
  BenchCombobox,
  BenchCommand,
  BenchDataTable,
  BenchSelect,
  BenchTableState,
  BenchTree,
  CASE,
} from './cases';
import { BenchMount } from './mount';

const CASES: Record<string, Type<unknown>> = {
  select: BenchSelect,
  combobox: BenchCombobox,
  command: BenchCommand,
  table: BenchDataTable,
  state: BenchTableState,
  tree: BenchTree,
  mount: BenchMount,
};

@Component({
  selector: 'app-root',
  imports: [NgComponentOutlet],
  template: '<main class="p-6"><ng-container [ngComponentOutlet]="shown" /></main>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class App {
  protected readonly shown = CASES[CASE] ?? BenchSelect;
}

bootstrapApplication(App, {
  providers: [provideBrowserGlobalErrorListeners(), provideMimiTheme(MIMI_THEME_SIMPLE)],
}).catch((error) => console.error(error));
