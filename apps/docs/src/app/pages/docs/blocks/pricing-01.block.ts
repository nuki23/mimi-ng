import type { BlockPage } from './block-page.types';
// Los archivos reales del Block, como texto (spec 10: TypeScript no tipa los import attributes).
// @ts-expect-error
import tsSource from '@/blocks/pricing-01/pricing-01' with { loader: 'text' };
// @ts-expect-error
import htmlSource from '@/blocks/pricing-01/pricing-01.html' with { loader: 'text' };
// @ts-expect-error
import indexSource from '@/blocks/pricing-01/index' with { loader: 'text' };

/** El Block pricing-01 (B.7), una sección, como configuración (1.0-20; D-6). */
export const PRICING_01_BLOCK: BlockPage = {
  name: 'pricing-01',
  kind: 'section',
  description:
    'Tres planes con un interruptor mensual/anual; el destacado con la insignia «Most popular» y un borde de color. Los planes son datos y los precios se escriben con Intl.',
  purpose: 'Compara tres planes con su precio, por mes o por año, para elegir uno',
  whenToUse: [
    'La página de precios de un producto por suscripción',
    'Una sección de planes dentro de tu página de inicio',
  ],
  whenNotToUse: [
    { when: 'Elegir un plan dentro de un formulario', use: ['radio-group'] },
    { when: 'Comparar muchas características fila por fila', use: ['table'] },
    { when: 'Mostrar el plan actual en los ajustes', use: ['settings-01'] },
  ],
  keywords: ['precios', 'planes', 'suscripción', 'tarifas', 'mensual', 'anual'],
  usage: {
    note: 'Dale tus planes con `plans` (sin ellos, los tres del ejemplo), la moneda con `currency` y el idioma de los números con `locale` (por defecto, el `LOCALE_ID` de tu app). El borde del destacado es estático; el que gira (Border Beam) llegará con Mimi Effects.',
    code: [
      "import { Pricing01 } from './blocks/pricing-01';",
      "import { Billing } from './billing';",
      '',
      '@Component({',
      "  selector: 'app-my-pricing',",
      '  imports: [Pricing01],',
      '  template: `',
      '    <mimi-pricing-01',
      '      [plans]="billing.plans()"',
      '      currency="EUR"',
      '      [(period)]="period"',
      '      (planSelected)="billing.checkout($event.plan.id, $event.period)"',
      '    />',
      '  `,',
      '})',
      'export class MyPricing {',
      '  protected readonly billing = inject(Billing);',
      "  protected readonly period = signal<'monthly' | 'yearly'>('monthly');",
      '}',
    ].join('\n'),
  },
  accessibility: [
    'El periodo es un Toggle Group con nombre («Billing period») y sus flechas; el «−17%» va dentro del botón Anual y se lee.',
    'Cada plan es una región con el nombre del plan.',
    'Cada característica dice «Included» o «Not included» en texto para lectores (el ícono es decorativo).',
    'El precio cambia con el periodo sin anunciarse: el cambio lo hizo quien usa la página.',
  ],
  components: ['toggle-group', 'badge', 'button'],
  files: [
    { name: 'pricing-01/pricing-01.ts', code: tsSource as string, lang: 'angular-ts' },
    { name: 'pricing-01/pricing-01.html', code: htmlSource as string, lang: 'angular-html' },
    { name: 'pricing-01/index.ts', code: indexSource as string, lang: 'typescript' },
  ],
  states: [
    { id: 'yearly', label: 'Anual' },
    { id: 'loading', label: 'Cargando' },
  ],
  inputs: [
    {
      name: 'plans',
      type: 'Pricing01Plan[]',
      default: 'los tres del ejemplo',
      description:
        'id, name, description, monthly, yearly (null: «Custom»), featured, cta, features.',
    },
    {
      name: 'period',
      type: "'monthly' | 'yearly'",
      default: "'monthly'",
      description: 'El periodo. Admite [(period)].',
    },
    { name: 'currency', type: 'string', default: "'USD'", description: 'Moneda (ISO 4217).' },
    {
      name: 'locale',
      type: 'string',
      default: 'LOCALE_ID',
      description: 'Idioma de los números (Intl.NumberFormat).',
    },
    { name: 'faqHref', type: 'string', default: "'#'", description: 'Enlace «FAQ» del pie.' },
    { name: 'class', type: 'string', default: "''", description: 'Se mezcla con cn().' },
  ],
  outputs: [
    {
      name: 'planSelected',
      type: '{ plan, period }',
      default: '—',
      description: 'El botón de un plan (Pricing01Selection).',
    },
  ],
};
