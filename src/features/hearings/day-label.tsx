import { useFormatter, useTranslations } from 'next-intl';
import { dayToDate } from '@/lib/format';

/** A date, and how far it is from today. */
export function DayLabel({ day, today }: { day: string; today: string }) {
  const t = useTranslations('hearings');
  const tc = useTranslations('common');
  const format = useFormatter();
  const days = Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);
  const distance =
    days === 0 ? tc('today') : days === 1 ? t('tomorrow') : days > 0 ? t('inDays', { count: days }) : t('daysAgo', { count: -days });
  return (
    <p>
      <time dateTime={day} className="font-medium">
        {format.dateTime(dayToDate(day), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
      </time>{' '}
      <span className="text-sm whitespace-nowrap text-muted">({distance})</span>
    </p>
  );
}
