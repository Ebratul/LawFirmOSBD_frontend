import { DatabaseBackup, FilePlus2, KeyRound, MessageSquareText, NotebookPen, ReceiptText, Scale, ShieldCheck, Smartphone, UserRoundX, type LucideIcon } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { buttonClass } from '@/components/button';
import { DiaryExample } from '@/features/public/diary-example';
import { Prices } from '@/features/public/prices';
import { NAV } from '@/features/shell/nav-items';
import { isSignedIn, publicGet } from '@/lib/api-server';
import type { Offer } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('landing');
  return { title: { absolute: t('metaTitle') }, description: t('metaText') };
}

const DAY = [
  ['morning', NotebookPen],
  ['court', FilePlus2],
  ['evening', ReceiptText],
  ['night', MessageSquareText],
] as const satisfies [string, LucideIcon][];

const SAFETY = [
  ['separate', UserRoundX],
  ['admin', ShieldCheck],
  ['login', KeyRound],
  ['receipt', ReceiptText],
  ['backup', DatabaseBackup],
  ['phone', Smartphone],
] as const satisfies [string, LucideIcon][];

const MODULES = ['clients', 'cases', 'hearings', 'documents', 'tasks', 'calendar', 'communication', 'fees', 'reports'] as const;
const QUESTIONS = ['clerk', 'trialEnd', 'leave', 'smart', 'reminder'] as const;
const icons = new Map(NAV.app.flatMap((group) => group.items).map((item) => [item.key, item.icon]));

const section = 'mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16';

export default async function LandingPage() {
  // Somebody who is signed in wants the diary, not the advertisement.
  if ((await cookies()).has('lfos_session') && (await isSignedIn().catch(() => false))) redirect('/dashboard');

  const t = await getTranslations('landing');
  const tn = await getTranslations('nav');
  const offer = await publicGet<Offer>('/plans');
  return (
    <>
      <div className="border-b border-line bg-white">
        <div className={`${section} grid items-center gap-8 lg:grid-cols-2 lg:gap-12`}>
          <div className="grid justify-items-start gap-4">
            <h1 className="text-[32px] leading-[1.35] text-balance sm:text-[44px]">{t('title')}</h1>
            <p className="max-w-[34rem] text-lg text-muted">{t('lead')}</p>
            <Link href="/signup" className={`${buttonClass()} mt-2`}>
              {t('start')}
            </Link>
            <p className="text-sm text-muted">{t('startNote')}</p>
          </div>
          <DiaryExample />
        </div>
      </div>

      <section id="work" className={section}>
        <h2 className="text-2xl">{t('dayTitle')}</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {DAY.map(([key, Icon]) => (
            <li key={key} className="rounded-card border border-line bg-white p-4 sm:p-6">
              <Icon aria-hidden className="size-5 text-green" />
              <h3 className="mt-3 text-lg font-semibold">{t(`${key}Title`)}</h3>
              <p className="mt-1 text-muted">{t(`${key}Text`)}</p>
            </li>
          ))}
        </ol>

        <h2 className="mt-12 text-2xl">{t('modulesTitle')}</h2>
        <ul className="mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((key) => {
            const Icon = icons.get(key) ?? Scale;
            return (
              <li key={key} className="flex gap-3 border-b border-line py-4">
                <Icon aria-hidden className="mt-1 size-5 shrink-0 text-green" />
                <div>
                  <h3 className="font-semibold">{tn(key)}</h3>
                  <p className="text-muted">{t(`modules.${key}`)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="safety" className="border-y border-line bg-green-tint">
        <div className={section}>
          <h2 className="text-2xl">{t('safetyTitle')}</h2>
          <p className="mt-1 max-w-[42rem]">{t('safetyText')}</p>
          <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {SAFETY.map(([key, Icon]) => (
              <li key={key} className="flex gap-3">
                <Icon aria-hidden className="mt-1 size-5 shrink-0 text-green" />
                <div>
                  <h3 className="font-semibold">{t(`safety.${key}Title`)}</h3>
                  <p>{t(`safety.${key}Text`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="price" className={section}>
        <h2 className="text-2xl">{t('priceTitle')}</h2>
        <Prices offer={offer} />
      </section>

      <section className={`${section} pt-0 sm:pt-0`}>
        <h2 className="text-2xl">{t('questionsTitle')}</h2>
        <div className="mt-4 max-w-3xl">
          {QUESTIONS.map((key) => (
            <details key={key} className="border-b border-line">
              <summary className="cursor-pointer py-4 font-semibold">{t(`questions.${key}`)}</summary>
              <p className="pb-4 text-muted">{t(`answers.${key}`)}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
