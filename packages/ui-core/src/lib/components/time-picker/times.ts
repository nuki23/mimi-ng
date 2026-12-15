/** Una hora del día, `'HH:mm'` en 24 horas (`'09:30'`, `'21:05'`). */
export type MimiTime = string;

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** ¿Es una hora `'HH:mm'` válida? */
export function mimiIsTime(value: unknown): value is MimiTime {
  return typeof value === 'string' && TIME.test(value);
}

/** Minutos desde las 00:00, o `null` si no es una hora válida. */
export function mimiTimeToMinutes(value: unknown): number | null {
  if (!mimiIsTime(value)) return null;
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

/** `'HH:mm'` a partir de la hora y los minutos. */
export function mimiTime(hours: number, minutes: number): MimiTime {
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** La hora con el formato del idioma: en 24 horas con dos cifras («09:30»); en 12, «9:30 a. m.». */
export function mimiFormatTime(value: MimiTime, locale: string, hour12: boolean): string {
  const minutes = mimiTimeToMinutes(value);
  if (minutes === null) return '';
  const date = new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60);
  return new Intl.DateTimeFormat(locale, {
    hour: hour12 ? 'numeric' : '2-digit',
    minute: '2-digit',
    hourCycle: hour12 ? 'h12' : 'h23',
  }).format(date);
}

/** ¿El idioma usa 12 horas? */
export function mimiUses12Hours(locale: string): boolean {
  const cycle = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hourCycle;
  return cycle === 'h12' || cycle === 'h11';
}

/** Los nombres de a. m. y p. m. en el idioma. */
export function mimiDayPeriods(locale: string): [am: string, pm: string] {
  const name = (hour: number) =>
    new Intl.DateTimeFormat(locale, { hour: 'numeric', hourCycle: 'h12' })
      .formatToParts(new Date(2000, 0, 1, hour))
      .find((part) => part.type === 'dayPeriod')?.value ?? (hour < 12 ? 'AM' : 'PM');
  return [name(9), name(21)];
}
