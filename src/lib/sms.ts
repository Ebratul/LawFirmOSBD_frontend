import { localDigits } from './format';

/** The longest text the API takes, without the name of the chamber. */
export const MAX_SMS = 500;

/** What a template can leave open, in both languages. The API has the same list. */
export const BLANKS = {
  bn: { name: '{নাম}', case: '{মামলা}', date: '{তারিখ}' },
  en: { name: '{name}', case: '{case}', date: '{date}' },
} as const;

export interface BlankValues {
  name: string;
  /** Such as "45/2026". */
  case?: string;
  /** The next date, "YYYY-MM-DD". */
  date?: string;
}

/** Fills in what is known. The rest stays, and the API refuses the message until the sender writes it. */
export function fillBlanks(text: string, values: BlankValues): string {
  // The SMS is read by the client, so its own language counts, not the language of the screen.
  const locale = /[\u0980-\u09ff]/.test(text) ? 'bn' : 'en';
  const ready = {
    name: values.name,
    case: values.case && localDigits(values.case, locale),
    date: values.date && localDigits(values.date.split('-').reverse().join('/'), locale),
  };
  let filled = text;
  for (const blanks of Object.values(BLANKS)) {
    for (const key of ['name', 'case', 'date'] as const) filled = filled.replaceAll(blanks[key], () => ready[key] || blanks[key]);
  }
  return filled;
}

/** Exactly what the client gets. */
export const signSms = (text: string, firmName: string): string => `${text.trim()}\n- ${firmName}`;

/** How many SMS the phone company counts. The same rule as `smsParts` in the API. */
export function smsParts(text: string): number {
  const [single, each] = /^[\n !-Z_a-z]*$/.test(text) ? [160, 153] : [70, 67];
  return text.length <= single ? 1 : Math.ceil(text.length / each);
}
