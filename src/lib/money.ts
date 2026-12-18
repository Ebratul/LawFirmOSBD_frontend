/** Turns typed taka into poisha. Accepts ১২,৫০০.৫০ and 12500. Undefined when it is not an amount above zero. */
export function toPoisha(typed: string): number | undefined {
  const latin = typed.replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6)).replace(/[\s,৳]/g, '');
  const match = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(latin);
  const poisha = match ? Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0')) : 0;
  return poisha > 0 ? poisha : undefined;
}

/** For a text field: 1250050 becomes "12500.50". */
export const toTyped = (poisha: number): string => (poisha % 100 === 0 ? String(poisha / 100) : (poisha / 100).toFixed(2));

/** Bangla has its own word for every number up to 99. */
const BANGLA = `শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ
বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ
চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বায়ান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট
ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি
আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই`.split(/\s+/);

const ONES = `zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen
seventeen eighteen nineteen`.split(/\s+/);
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

const english = (n: number): string =>
  n < 20 ? ONES[n]! : n % 10 === 0 ? TENS[n / 10]! : `${TENS[Math.floor(n / 10)]}-${ONES[n % 10]}`;

const LANGUAGES = {
  bn: { below100: (n: number) => BANGLA[n]!, units: ['কোটি', 'লাখ', 'হাজার', 'শ'], join: '' },
  en: { below100: english, units: ['crore', 'lakh', 'thousand', 'hundred'], join: ' ' },
};

const SIZES = [1_00_00_000, 1_00_000, 1000, 100];

function whole(n: number, locale: 'bn' | 'en'): string {
  const { below100, units, join } = LANGUAGES[locale];
  if (n === 0) return below100(0);
  const words: string[] = [];
  SIZES.forEach((size, i) => {
    const count = Math.floor(n / size);
    n %= size;
    // A crore is the only unit that can be counted above 99.
    if (count > 0) words.push(`${whole(count, locale)}${size === 100 ? join : ' '}${units[i]}`);
  });
  if (n > 0) words.push(below100(n));
  return words.join(' ');
}

/** The amount written out, as on a receipt: "বারো হাজার পাঁচশ টাকা" or "Twelve thousand five hundred taka". */
export function amountInWords(poisha: number, locale: string): string {
  const taka = Math.floor(poisha / 100);
  const rest = poisha % 100;
  const inBangla = locale === 'bn';
  const language = inBangla ? 'bn' : 'en';
  const parts = [
    ...(taka > 0 ? [`${whole(taka, language)} ${inBangla ? 'টাকা' : 'taka'}`] : []),
    ...(rest > 0 ? [`${whole(rest, language)} ${inBangla ? 'পয়সা' : 'poisha'}`] : []),
  ].join(inBangla ? ' ' : ' and ');
  return parts.charAt(0).toUpperCase() + parts.slice(1);
}
