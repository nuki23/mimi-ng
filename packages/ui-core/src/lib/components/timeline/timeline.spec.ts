import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MimiTimelineImports, type MimiTimelineStatus } from './timeline';
import { MIMI_TIMELINE_TEXT_ES, provideMimiTimelineText } from './timeline-texts';

@Component({
  imports: [MimiTimelineImports],
  template: `
    <ol mimiTimeline aria-label="Pedido 1024" class="mi-lista">
      @for (step of steps(); track step.title) {
        <li mimiTimelineItem [status]="step.status" class="mi-paso">
          <div mimiTimelineHeader>
            <span mimiTimelineTitle>{{ step.title }}</span>
            <time mimiTimelineTime datetime="2026-12-15T09:12">09:12</time>
          </div>
          <p mimiTimelineDescription>Texto</p>
        </li>
      }
    </ol>
    <ul mimiTimeline aria-label="Actividad">
      <li mimiTimelineItem id="avatar">
        <span mimiTimelineMarker>AO</span>
        <p mimiTimelineDescription>Ana comentó</p>
      </li>
      <li mimiTimelineItem id="plain"><p mimiTimelineDescription>Se creó</p></li>
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly steps = signal<{ title: string; status: MimiTimelineStatus }[]>([
    { title: 'Recibido', status: 'done' },
    { title: 'Enviado', status: 'current' },
    { title: 'Entregado', status: 'upcoming' },
  ]);
}

async function setup(es = false) {
  TestBed.configureTestingModule({
    providers: es ? [provideMimiTimelineText(MIMI_TIMELINE_TEXT_ES)] : [],
  });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const items = () => Array.from(el.querySelectorAll<HTMLElement>('ol > li'));
  return { fixture, el, items };
}

describe('Timeline', () => {
  it('es una lista de verdad: ol y li, con su nombre', async () => {
    const { el, items } = await setup();
    const list = el.querySelector('ol')!;
    expect(list.getAttribute('aria-label')).toBe('Pedido 1024');
    expect(list.getAttribute('role')).toBeNull();
    expect(items().length).toBe(3);
    expect(list.classList).toContain('list-none');
  });

  it('el paso actual lleva aria-current="step"; cada paso, su estado en texto', async () => {
    const { items } = await setup();
    const [done, current, upcoming] = items();
    expect(done.getAttribute('aria-current')).toBeNull();
    expect(current.getAttribute('aria-current')).toBe('step');
    expect(upcoming.getAttribute('aria-current')).toBeNull();
    const status = (li: HTMLElement) => li.querySelector('[data-slot="status"]');
    expect(status(done)!.textContent!.trim()).toBe('Completed');
    expect(status(current)!.textContent!.trim()).toBe('Current step');
    expect(status(upcoming)!.textContent!.trim()).toBe('Upcoming');
    expect(status(done)!.classList).toContain('sr-only');
    // El estado va antes del título: «Completed, Recibido».
    const content = done.querySelector('[data-slot="content"]')!;
    expect(content.firstElementChild).toBe(status(done));
  });

  it('los textos se cambian con provideMimiTimelineText', async () => {
    const { items } = await setup(true);
    expect(
      items().map((li) => li.querySelector('[data-slot="status"]')!.textContent!.trim()),
    ).toEqual(['Hecho', 'Paso actual', 'Pendiente']);
  });

  it('la marca y la línea son decorativas; data-status en cada paso', async () => {
    const { items } = await setup();
    for (const li of items()) {
      expect(li.querySelector('[data-slot="rail"]')!.getAttribute('aria-hidden')).toBe('true');
    }
    expect(items().map((li) => li.dataset['status'])).toEqual(['done', 'current', 'upcoming']);
  });

  it('el punto: hecho con check, actual con halo, por venir con borde; la línea es primary tras un paso hecho', async () => {
    const { items } = await setup();
    const [done, current, upcoming] = items();
    const dot = (li: HTMLElement) => li.querySelector<HTMLElement>('[data-slot="dot"]')!;
    const line = (li: HTMLElement) => li.querySelector<HTMLElement>('[data-slot="line"]')!;
    expect(dot(done).querySelector('svg')).not.toBeNull();
    expect(dot(done).className).toContain(
      'bg-[color:var(--mimi-timeline-done,var(--mimi-primary))]',
    );
    expect(dot(current).className).toContain(
      'ring-[color:var(--mimi-timeline-halo-color,var(--mimi-ring-soft))]',
    );
    expect(dot(current).className).toContain('bg-[color:var(--mimi-mark-bg,var(--mimi-card))]');
    expect(dot(upcoming).className).toContain(
      'border-[color:var(--mimi-timeline-upcoming,var(--mimi-input))]',
    );
    expect(line(done).className).toContain(
      'bg-[color:var(--mimi-timeline-done,var(--mimi-primary))]',
    );
    expect(line(current).className).toContain(
      'bg-[color:var(--mimi-timeline-line-color,var(--mimi-input))]',
    );
    // El último no dibuja línea hacia ningún lado.
    expect(line(upcoming).className).toContain('group-last/timeline-item:invisible');
    // Al cambiar de estado, el punto y la línea pasan con la transición de Mimi.
    expect(dot(done).classList).toContain('mimi-transition');
    expect(line(done).classList).toContain('mimi-transition');
  });

  it('al avanzar un paso, cambian el punto, aria-current y el texto', async () => {
    const { fixture, items } = await setup();
    fixture.componentInstance.steps.set([
      { title: 'Recibido', status: 'done' },
      { title: 'Enviado', status: 'done' },
      { title: 'Entregado', status: 'current' },
    ]);
    await fixture.whenStable();
    const [, sent, delivered] = items();
    expect(sent.getAttribute('aria-current')).toBeNull();
    expect(sent.querySelector('[data-slot="dot"] svg')).not.toBeNull();
    expect(delivered.getAttribute('aria-current')).toBe('step');
  });

  it('actividad: tu marca reemplaza el punto; sin marca, un punto pequeño y sin estado', async () => {
    const { el } = await setup();
    const avatar = el.querySelector<HTMLElement>('#avatar')!;
    expect(avatar.querySelector('[data-slot="dot"]')).toBeNull();
    expect(avatar.querySelector('[data-slot="rail"] [data-slot="marker"]')!.textContent).toBe('AO');
    expect(avatar.getAttribute('data-status')).toBeNull();
    expect(avatar.querySelector('[data-slot="status"]')).toBeNull();
    const plain = el.querySelector<HTMLElement>('#plain')!;
    expect(plain.querySelector('[data-slot="dot"]')!.className).toContain(
      'size-[var(--mimi-timeline-dot,0.75rem)]',
    );
  });

  it('acepta class en la lista y en cada paso (cn: las tuyas ganan)', async () => {
    const { el, items } = await setup();
    expect(el.querySelector('ol')!.classList).toContain('mi-lista');
    expect(el.querySelector('ol')!.classList).toContain('flex');
    expect(items()[0].classList).toContain('mi-paso');
    expect(items()[0].classList).toContain('gap-3');
  });

  it('el título de un paso por venir se apaga', async () => {
    const { items } = await setup();
    const title = items()[2].querySelector('[data-slot="title"]')!;
    expect(title.className).toContain(
      'group-data-[status=upcoming]/timeline-item:text-muted-foreground',
    );
  });
});
