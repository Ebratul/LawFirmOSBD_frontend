/** +8801712345678 becomes 01712-345678. */
export const formatPhone = (phone: string): string => `${phone.slice(3, 8)}-${phone.slice(8)}`;

/** Text value of a form field. */
export const text = (form: FormData, name: string): string => String(form.get(name) ?? '');

/** Number options for a price in taka, without ".00" on whole amounts. Pass poisha / 100. */
export const TAKA = {
  style: 'currency',
  currency: 'BDT',
  currencyDisplay: 'narrowSymbol',
  trailingZeroDisplay: 'stripIfInteger',
} as const;

/** The calendar day in Dhaka as YYYY-MM-DD, for date inputs. */
export const dhakaDay = (date: Date): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(date);

/** A page number from the address bar, made safe. */
export const pageNumber = (value: string | undefined): number =>
  Math.min(Math.max(Math.trunc(Number(value)) || 1, 1), 10_000);

/** A moment inside a plain "YYYY-MM-DD" day in Dhaka, so it can be formatted. */
export const dayToDate = (day: string): Date => new Date(`${day}T12:00:00+06:00`);

/** A moment with this "HH:MM" in Dhaka, so the time can be formatted. */
export const timeToDate = (time: string): Date => new Date(`2000-01-01T${time}:00+06:00`);

/** Moves a "YYYY-MM-DD" day forward, or back with a negative number. */
export const shiftDay = (day: string, days: number): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** A real calendar day between 1950 and 2099. The comparison refuses days such as 30 February, which JavaScript moves to March. */
export const isDay = (value: string | undefined): value is string =>
  /^(19[5-9]\d|20\d\d)-(0[1-9]|1[0-2])-\d\d$/.test(value ?? '') && shiftDay(`${value?.slice(0, 8)}01`, Number(value?.slice(8)) - 1) === value;

/** Shows digits the way the reader's language writes them. For text such as a case number. */
export const localDigits = (value: string, locale: string): string =>
  locale === 'bn' ? value.replace(/\d/g, (digit) => String.fromCharCode(0x09e6 + Number(digit))) : value;
