import type { Translation } from '../../../i18n/translate';
import type { PRICING_01_BLOCK } from './pricing-01.block';

/** El Block pricing-01 en inglés (1.0-22): solo los textos, con la forma de `pricing-01.block.ts`. */
export const PRICING_01_BLOCK_EN: Translation<typeof PRICING_01_BLOCK> = {
  description:
    'Three plans with a monthly/yearly switch; the featured one with a "Most popular" badge and a colored border. The plans are data and prices are written with Intl.',
  purpose: 'Compares three plans with their price, per month or per year, to pick one',
  whenToUse: [
    'The pricing page of a subscription product',
    'A plans section inside your landing page',
  ],
  whenNotToUse: [
    { when: 'Picking a plan inside a form' },
    { when: 'Comparing many features row by row' },
    { when: 'Showing the current plan in the settings' },
  ],
  keywords: ['pricing', 'plans', 'subscription', 'rates', 'monthly', 'yearly'],
  usage: {
    note: 'Give it your plans with `plans` (without them, the example’s three), the currency with `currency` and the number language with `locale` (by default, your app’s `LOCALE_ID`). The featured border is static; the rotating one (Border Beam) will come with Mimi Effects.',
  },
  accessibility: [
    'The period is a named Toggle Group ("Billing period") with its arrow keys; the "−17%" is inside the yearly button and is read.',
    'Each plan is a region named after the plan.',
    'Each feature says "Included" or "Not included" in screen reader text (the icon is decorative).',
    'The price changes with the period without being announced: the person using the page made the change.',
  ],
  states: [{ label: 'Yearly' }, { label: 'Loading' }],
  inputs: [
    {
      default: 'the example’s three',
      description:
        'id, name, description, monthly, yearly (null: "Custom"), featured, cta, features.',
    },
    { description: 'The period. Supports [(period)].' },
    { description: 'Currency (ISO 4217).' },
    { description: 'Number language (Intl.NumberFormat).' },
    { description: 'Footer "FAQ" link.' },
    { description: 'Merged with cn().' },
  ],
  outputs: [{ description: 'A plan’s button (Pricing01Selection).' }],
};
