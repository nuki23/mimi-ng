import { Component, Directive, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiOutlet } from '@/components/ui/utils/outlet';

@Directive({ selector: '[place]' })
class Place {}

let created = 0;

@Component({ selector: 'probe', template: '{{ place }}' })
class Probe {
  protected readonly place = inject(Place, { optional: true }) ? 'dentro' : 'fuera';
  constructor() {
    created++;
  }
}

@Component({
  imports: [MimiOutlet, Place, Probe],
  template: `
    <ng-template #one let-name let-n="n">{{ name }} {{ n }} <probe /></ng-template>
    <ng-template #two>otra</ng-template>
    <div place data-test="plain">
      <ng-container
        [mimiOutlet]="other() ? two : one"
        [mimiOutletContext]="{ $implicit: name(), n: n() }"
      />
    </div>
    <div place data-test="here"><ng-container [mimiOutlet]="one" mimiOutletHere /></div>
  `,
})
class Host {
  readonly name = signal('Ana');
  readonly n = signal(1);
  readonly other = signal(false);
}

describe('MimiOutlet', () => {
  async function setup() {
    created = 0;
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const text = (test: string) =>
      (fixture.nativeElement as HTMLElement)
        .querySelector(`[data-test="${test}"]`)!
        .textContent!.trim();
    return { fixture, host: fixture.componentInstance, text };
  }

  it('actualiza el contexto sin volver a crear la plantilla', async () => {
    const { fixture, host, text } = await setup();
    expect(text('plain')).toBe('Ana 1 fuera');
    const before = created;
    host.name.set('Luis');
    host.n.set(2);
    await fixture.whenStable();
    expect(text('plain')).toBe('Luis 2 fuera');
    expect(created).toBe(before);
  });

  it('con otra plantilla quita la anterior, y vuelve con el contexto de ahora', async () => {
    const { fixture, host, text } = await setup();
    host.other.set(true);
    await fixture.whenStable();
    expect(text('plain')).toBe('otra');
    host.name.set('Eva');
    host.other.set(false);
    await fixture.whenStable();
    expect(text('plain')).toBe('Eva 1 fuera');
  });

  it('con mimiOutletHere, el contenido encuentra lo de donde se pinta', async () => {
    const { text } = await setup();
    expect(text('here')).toBe('dentro');
  });
});
