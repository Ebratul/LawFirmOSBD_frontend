import { useLocale, useTranslations } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { localDigits } from '@/lib/format';
import type { CaseSummary } from '@/lib/types';

/** These bring the case, so their name is written first in the title. */
const FIRST_SIDE: readonly string[] = ['PLAINTIFF', 'COMPLAINANT', 'PETITIONER', 'APPELLANT'];

type Translate<N extends 'cases' | 'courtLevels' | 'districts'> = ReturnType<typeof useTranslations<N>>;

function build(t: Translate<'cases'>, tl: Translate<'courtLevels'>, td: Translate<'districts'>, locale: string) {
  const number = (c: CaseSummary) =>
    c.number ? localDigits(c.year ? `${c.number}/${c.year}` : c.number, locale) : t('noNumber');
  return {
    title: ({ clientRole, client, opposingParty }: CaseSummary) =>
      FIRST_SIDE.includes(clientRole)
        ? t('versus', { first: client.name, second: opposingParty })
        : t('versus', { first: opposingParty, second: client.name }),
    number,
    /** Such as "Title suit 123/2024". */
    reference: (c: CaseSummary) => [c.caseType, number(c)].filter(Boolean).join(' '),
    court: (c: CaseSummary) => [c.courtName ?? tl(c.courtLevel), c.district && td(c.district)].filter(Boolean).join(', '),
  };
}

export const useCaseText = () =>
  build(useTranslations('cases'), useTranslations('courtLevels'), useTranslations('districts'), useLocale());

/** The same, for async server components. */
export const getCaseText = async () =>
  build(await getTranslations('cases'), await getTranslations('courtLevels'), await getTranslations('districts'), await getLocale());
