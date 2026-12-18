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
