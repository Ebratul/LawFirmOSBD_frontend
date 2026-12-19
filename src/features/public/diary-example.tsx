import { Gavel, MessageSquareText } from 'lucide-react';
import { useFormatter, useLocale, useNow, useTranslations } from 'next-intl';
import { dayToDate, dhakaDay, localDigits, shiftDay } from '@/lib/format';

const ROWS = [
  { number: '214/2025', key: 'first' },
  { number: '87/2026', key: 'second' },
  { number: '1032/2024', key: 'third' },
] as const;

/** Shows the idea: what the lawyer sees, and what the client gets. Labelled as an example. */
export function DiaryExample() {
  const t = useTranslations('landing.example');
  const format = useFormatter();
  const locale = useLocale();
  const tomorrow = shiftDay(dhakaDay(useNow()), 1);
  const smsDay = tomorrow.split('-').reverse().join('/');
  return (
    <figure className="min-w-0 rounded-card border border-line bg-canvas p-4 sm:p-6">
      <figcaption className="text-sm text-muted">{t('label')}</figcaption>
      <div className="mt-3 rounded-control border border-line bg-white">
        <p className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3 font-semibold">
          <Gavel aria-hidden className="size-5 text-green" />
          {t('tomorrow')}
          <span className="ml-auto font-normal text-muted">
            {format.dateTime(dayToDate(tomorrow), { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
        </p>
        <ul>
          {ROWS.map(({ number, key }) => (
            <li key={key} className="grid grid-cols-[auto_1fr] gap-x-4 border-b border-line px-4 py-3 last:border-b-0">
              <span className="row-span-2 min-w-20 font-semibold text-green">{localDigits(number, locale)}</span>
              <span>{t(`${key}Court`)}</span>
              <span className="text-sm text-muted">{t(`${key}Purpose`)}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-4 flex items-center gap-2 text-sm text-muted">
        <MessageSquareText aria-hidden className="size-5 shrink-0" />
        {t('smsLabel')}
      </p>
      {/* The SMS is always in Bangla. The same words as the API's reminder.text.ts. */}
      <p lang="bn" className="mt-2 max-w-[26rem] rounded-card rounded-tl-none bg-green px-4 py-3 text-white">
        আগামীকাল {localDigits(smsDay, 'bn')} আপনার মামলার তারিখ। মামলা ২১৪/২০২৫, ২য় যুগ্ম জেলা জজ আদালত। - আপনার চেম্বারের নাম
      </p>
    </figure>
  );
}
