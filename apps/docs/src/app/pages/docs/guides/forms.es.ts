import type { GuidePage } from '../../../guide-page/guide-page.types';
import { FormsAddressSignalExample } from './forms/forms-address-signal.example';
import { FormsDatesSignalExample } from './forms/forms-dates-signal.example';
import { FormsLoginSignalExample } from './forms/forms-login-signal.example';
import { FormsPlanSignalExample } from './forms/forms-plan-signal.example';
import { FormsSignupSignalExample } from './forms/forms-signup-signal.example';
import { FormsTeamSignalExample } from './forms/forms-team-signal.example';
// El código de cada ejemplo se importa también como texto: la pestaña muestra el archivo real.
// TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import addressReactive from './forms/forms-address-reactive.example' with { loader: 'text' };
// @ts-expect-error
import addressSignal from './forms/forms-address-signal.example' with { loader: 'text' };
// @ts-expect-error
import datesReactive from './forms/forms-dates-reactive.example' with { loader: 'text' };
// @ts-expect-error
import datesSignal from './forms/forms-dates-signal.example' with { loader: 'text' };
// @ts-expect-error
import loginReactive from './forms/forms-login-reactive.example' with { loader: 'text' };
// @ts-expect-error
import loginSignal from './forms/forms-login-signal.example' with { loader: 'text' };
// @ts-expect-error
import planReactive from './forms/forms-plan-reactive.example' with { loader: 'text' };
// @ts-expect-error
import planSignal from './forms/forms-plan-signal.example' with { loader: 'text' };
// @ts-expect-error
import signupReactive from './forms/forms-signup-reactive.example' with { loader: 'text' };
// @ts-expect-error
import signupSignal from './forms/forms-signup-signal.example' with { loader: 'text' };
// @ts-expect-error
import teamReactive from './forms/forms-team-reactive.example' with { loader: 'text' };
// @ts-expect-error
import teamSignal from './forms/forms-team-signal.example' with { loader: 'text' };

/** Las dos pestañas de un ejemplo: Signal Forms primero (la vista previa) y Reactive Forms. */
const tabs = (signal: unknown, reactive: unknown) => [
  { name: 'Signal Forms', code: signal as string },
  { name: 'Reactive Forms', code: reactive as string },
];

/** La guía «Formularios» (G5.13): formularios completos, cada uno con Signal y Reactive Forms. */
export const FORMS_ES: GuidePage = {
  group: 'Guías',
  name: 'Formularios',
  lead: 'Formularios completos con Mimi: inicio de sesión, registro, una dirección, fechas, una lista que crece y un plan, cada uno con Signal Forms y con Reactive Forms.',
  sections: [
    {
      id: 'basics',
      title: 'Lo que tienen en común',
      blocks: [
        {
          kind: 'text',
          text: 'Cada campo va dentro de [Form Field](/docs/components/form-field), que pone la etiqueta, la ayuda y el primer error, y los anuncia. El error se ve cuando el campo es inválido y ya se tocó, o al enviar. Con Signal Forms, el mensaje sale del esquema (`required(p.email, { message })`); con Reactive Forms, de `provideMimiErrorMessages`, o del propio error si trae `message`.',
        },
        {
          kind: 'text',
          text: 'Los ejemplos son archivos completos: cópialos tal cual. La vista previa es la versión con Signal Forms; la de Reactive Forms hace lo mismo. Cómo conectan los controles con los tres sistemas, en [Fundamentos](/docs/foundations).',
        },
      ],
    },
    {
      id: 'good-to-know',
      title: 'Lo que conviene saber',
      blocks: [
        {
          kind: 'list',
          items: [
            'Si falta el import de un control de Mimi, la compilación no avisa: el error sale al abrir la página, NG01203 («No value accessor») con `formControlName` y `[(ngModel)]`, o NG01914 con `[formField]`. Agrega el control a `imports`; no escribas un `ControlValueAccessor`.',
            'Con `[formField]`, deshabilitar y solo lectura van en el esquema: `disabled(p.campo)` y `readonly(p.campo)`. Angular no deja escribir `[disabled]` ni `[readonly]` en la plantilla junto a `[formField]`.',
            'En Signal Forms, `required()` acepta una lista vacía. Para pedir al menos un elemento (Combobox múltiple, Tags Input, Tree con casillas), usa `minLength(p.campo, 1)`. En Reactive Forms, `Validators.required` sí la rechaza.',
            'Un [Slider](/docs/components/slider) de rango con `[formField]` toma sus límites de `[bounds]="[18, 99]"`: `min()` y `max()` del esquema son para un solo número.',
            'Calendar no es un control de formulario: en un formulario usa [Date Picker](/docs/components/date-picker) o [Date Range](/docs/components/date-range).',
            'Un error del grupo (dos campos que no coinciden) no es de ningún control. Muéstralo con `[showError]` en el control y en Form Field, y escribe el texto en `<mimi-form-error>`.',
          ],
        },
      ],
    },
    {
      id: 'login',
      title: 'Inicio de sesión',
      blocks: [
        {
          kind: 'text',
          text: 'Correo y contraseña obligatorios, con `autocomplete` para que el navegador los rellene. Al enviar con errores, `submit()` (o `markAllAsTouched()` en Reactive Forms) marca los campos como tocados y se ven todos los mensajes.',
        },
        {
          kind: 'example',
          label: 'Inicio de sesión',
          component: FormsLoginSignalExample,
          tabs: tabs(loginSignal, loginReactive),
        },
      ],
    },
    {
      id: 'signup',
      title: 'Registro con validación',
      blocks: [
        {
          kind: 'text',
          text: 'La contraseña repetida tiene que coincidir. En Signal Forms, `validate()` lee el otro campo con `valueOf()` y se vuelve a evaluar solo cuando cambia. En Reactive Forms, el validador va en el campo que repite (así Form Field muestra su error) y se vuelve a validar cuando cambia la contraseña.',
        },
        {
          kind: 'example',
          label: 'Registro con validación',
          component: FormsSignupSignalExample,
          tabs: tabs(signupSignal, signupReactive),
        },
      ],
    },
    {
      id: 'address',
      title: 'Campos que dependen de otros',
      blocks: [
        {
          kind: 'text',
          text: 'La ciudad depende del país: sin país está deshabilitada, sus opciones son las del país elegido y, al cambiar de país, se borra. En Signal Forms, `disabled()` en el esquema y el evento `valueChange` de [Select](/docs/components/select); en Reactive Forms, `valueChanges` del país. La ciudad es un [Combobox](/docs/components/combobox), con búsqueda.',
        },
        {
          kind: 'example',
          label: 'Dirección',
          component: FormsAddressSignalExample,
          tabs: tabs(addressSignal, addressReactive),
        },
      ],
    },
    {
      id: 'dates',
      title: 'Fechas',
      blocks: [
        {
          kind: 'text',
          text: 'Una fecha entre el 10/12/2025 y hoy, y un periodo con dos [Date Picker](/docs/components/date-picker). `minDate` y `maxDate` solo bloquean el calendario: un valor puesto por código no pasa por ellos, así que la misma regla va también en el formulario, con su mensaje. «Hoy» sale de `MIMI_TODAY`, el día del navegador (nunca de `toISOString()`, que da el día en UTC).',
        },
        {
          kind: 'text',
          text: 'En el periodo, cada fecha limita el calendario de la otra, y un validador en «Fecha final» la marca si queda antes de la inicial. Si es un solo periodo, [Date Range](/docs/components/date-range) es más simple: ya garantiza que el inicio no pase del fin.',
        },
        {
          kind: 'example',
          label: 'Fechas',
          component: FormsDatesSignalExample,
          tabs: tabs(datesSignal, datesReactive),
        },
      ],
    },
    {
      id: 'list',
      title: 'Una lista que crece',
      blocks: [
        {
          kind: 'text',
          text: 'Correos que se agregan y se quitan, cada uno con sus reglas. En Signal Forms, la lista es un arreglo del modelo y `applyEach()` aplica las reglas a cada ítem, también a los nuevos. En Reactive Forms, un `FormArray`. El botón de quitar tiene su nombre («Quitar el correo 2») y no deja la lista vacía.',
        },
        {
          kind: 'example',
          label: 'Lista de correos',
          component: FormsTeamSignalExample,
          tabs: tabs(teamSignal, teamReactive),
        },
      ],
    },
    {
      id: 'plan',
      title: 'Opciones en tarjetas',
      blocks: [
        {
          kind: 'text',
          text: 'Un [Radio Group](/docs/components/radio-group) con `variant="card"` para elegir el plan, y un [Checkbox](/docs/components/checkbox) para los términos. Dentro de Form Field, la etiqueta nombra el grupo y el error lo describe. En Signal Forms, los términos se validan con `validate()`; en Reactive Forms, con `Validators.requiredTrue`.',
        },
        {
          kind: 'example',
          label: 'Plan con Radio Group en tarjetas',
          component: FormsPlanSignalExample,
          tabs: tabs(planSignal, planReactive),
        },
      ],
    },
  ],
};
