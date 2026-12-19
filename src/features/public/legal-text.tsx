import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { PrintButton } from '@/components/print-button';
import { Notice } from '@/components/status';
import { dayToDate } from '@/lib/format';
import { getSite } from '@/lib/site';

export interface LegalDocument {
  title: string;
  intro: string;
  sections: { title: string; list?: string[]; text?: string[] }[];
}

const FACTS = ['operator', 'address', 'phone', 'country'] as const;
type Fact = (typeof FACTS)[number];

/** Puts the operator's details into the text. One that is not decided yet stands out. */
function Filled({ children }: { children: string }) {
  const t = useTranslations('legal');
  const site = getSite(useLocale());
  return children.split(/\{(\w+)\}/).map((part, index) => {
    if (index % 2 === 0) return part;
    if (!FACTS.includes(part as Fact)) throw new Error(`Unknown detail in a legal text: ${part}`);
    const fact = part as Fact;
    return site[fact] ?? <mark key={index} className="rounded bg-gold-tint px-1 text-gold-text">[{t(fact)}]</mark>;
  });
}

export function LegalText({ document }: { document: LegalDocument }) {
  const t = useTranslations('legal');
  const format = useFormatter();
  const { legalDate } = getSite(useLocale());
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1>{document.title}</h1>
        <div className="print:hidden">
          <PrintButton />
        </div>
      </div>
      {legalDate ? (
        <p className="mt-2 text-muted">{t('since', { date: format.dateTime(dayToDate(legalDate), { dateStyle: 'long' }) })}</p>
      ) : (
        <div data-draft className="mt-4">
          <Notice tone="pending">{t('draft')}</Notice>
        </div>
      )}
      <p className="mt-6 text-lg">{document.intro}</p>
      <ol>
        {document.sections.map(({ title, list, text }, index) => (
          <li key={title} className="mt-8 break-inside-avoid">
            <h2>
              {format.number(index + 1)}. {title}
            </h2>
            {list && (
              <ul className="mt-2 grid list-disc gap-2 pl-6 marker:text-muted">
                {list.map((line) => (
                  <li key={line}>
                    <Filled>{line}</Filled>
                  </li>
                ))}
              </ul>
            )}
            {text?.map((line) => (
              <p key={line} className="mt-2">
                <Filled>{line}</Filled>
              </p>
            ))}
          </li>
        ))}
      </ol>
    </article>
  );
}
