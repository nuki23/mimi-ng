import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiSelectImports } from '@/components/ui/select';

@Component({
  selector: 'app-country',
  imports: [MimiSelectImports],
  template: `
    <mimi-select aria-label="País" [(value)]="country">
      <mimi-option value="CO">Colombia</mimi-option>
      <mimi-option value="MX">México</mimi-option>
    </mimi-select>
  `,
})
class Country {
  readonly country = signal<string | null>(null);
}

it('elige un país', async () => {
  const fixture = TestBed.createComponent(Country);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  root.querySelector<HTMLElement>('[role="combobox"]')!.click();
  // El panel está al final del <body>, no dentro del componente.
  const option = await vi.waitFor(() => {
    const options = [...document.querySelectorAll<HTMLElement>('[role="option"]')];
    return options.find((o) => o.textContent?.includes('México')) ?? expect.fail('sin abrir');
  });
  option.click();
  await fixture.whenStable();
  expect(fixture.componentInstance.country()).toBe('MX');
});
