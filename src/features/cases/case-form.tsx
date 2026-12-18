'use client';

import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Field, SelectField, SuggestField, TextArea } from '@/components/field';
import { Notice } from '@/components/status';
import { linkClass } from '@/features/auth/auth-heading';
import { apiSend } from '@/lib/api-client';
import { DIVISIONS } from '@/lib/districts';
import { text } from '@/lib/format';
import { SUGGESTIONS } from '@/lib/suggestions';
import { CASE_CATEGORIES, COURT_LEVELS, PARTY_ROLES, type CaseDetail } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';

interface CaseFormProps {
  client: { id: string; name: string };
  /** Where another client can be chosen. */
  pickPath: string;
  team: { userId: string; name: string }[];
  today: string;
  value?: CaseDetail;
}

const SUPREME_COURT: readonly string[] = ['HIGH_COURT_DIVISION', 'APPELLATE_DIVISION'];
const GRID = 'grid items-start gap-4 sm:grid-cols-2 sm:gap-6';

export function CaseForm({ client, pickPath, team, today, value }: CaseFormProps) {
  const t = useTranslations('cases');
  const tc = useTranslations('common');
  const tk = useTranslations('categories');
  const tp = useTranslations('partyRoles');
  const tl = useTranslations('courtLevels');
  const td = useTranslations('districts');
  const suggest = SUGGESTIONS[useLocale()];
  const router = useRouter();
  const [courtLevel, setCourtLevel] = useState<string>(value?.courtLevel ?? 'JUDGE_COURT');
  const { submit, pending, message, invalid } = useSubmit();
  const inSupremeCourt = SUPREME_COURT.includes(courtLevel);
  const optional = (label: string) => tc('optional', { label });

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const year = text(form, 'year').trim();
    const body = {
      clientId: client.id,
      clientRole: text(form, 'clientRole'),
      opposingParty: text(form, 'opposingParty'),
      category: text(form, 'category'),
      caseType: text(form, 'caseType'),
      number: text(form, 'number'),
      year: year ? Number(year) : null,
      courtLevel,
      courtName: text(form, 'courtName'),
      district: text(form, 'district') || null,
      lawSections: text(form, 'lawSections'),
      filedOn: text(form, 'filedOn') || null,
      responsibleId: text(form, 'responsibleId') || null,
      note: text(form, 'note'),
    };
    await submit(async () => {
      const id = value?.id ?? (await apiSend<{ id: string }>('POST', '/cases', body)).id;
      if (value) await apiSend('PUT', `/cases/${id}`, body);
      router.push(`/cases/${id}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:gap-6">
      {message && <Notice tone="danger">{message}</Notice>}
      <Card title={t('parties')}>
        <p className="mb-4">
          <span className="text-muted">{t('client')}: </span>
          <span className="font-semibold">{client.name}</span>{' '}
          <Link href={pickPath} className={`${linkClass} ml-2`}>
            {t('changeClient')}
          </Link>
        </p>
        <div className={GRID}>
          <SelectField name="clientRole" defaultValue={value?.clientRole} label={t('clientRole')}>
            {PARTY_ROLES.map((role) => (
              <option key={role} value={role}>
                {tp(role)}
              </option>
            ))}
          </SelectField>
          <Field name="opposingParty" maxLength={200} autoComplete="off" required defaultValue={value?.opposingParty} label={t('opposingParty')} hint={t('opposingHint')} error={invalid('opposingParty') && t('badParty')} />
        </div>
      </Card>
      <Card title={t('caseInfo')}>
        <div className={GRID}>
          <SelectField name="category" defaultValue={value?.category} label={t('category')}>
            {CASE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {tk(category)}
              </option>
            ))}
          </SelectField>
          <SuggestField name="caseType" options={suggest.caseType} maxLength={80} defaultValue={value?.caseType ?? ''} label={optional(t('caseType'))} />
          <Field name="number" maxLength={40} autoComplete="off" defaultValue={value?.number ?? ''} label={optional(t('number'))} />
          <Field name="year" type="number" inputMode="numeric" min={1900} max={2100} defaultValue={value ? (value.year ?? '') : today.slice(0, 4)} label={optional(t('year'))} error={invalid('year') && t('badYear')} />
        </div>
      </Card>
      <Card title={t('court')}>
        <div className={GRID}>
          <SelectField name="courtLevel" value={courtLevel} onChange={(event) => setCourtLevel(event.target.value)} label={t('courtLevel')}>
            {COURT_LEVELS.map((level) => (
              <option key={level} value={level}>
                {tl(level)}
              </option>
            ))}
          </SelectField>
          {!inSupremeCourt && (
            <SelectField name="district" required defaultValue={value?.district ?? ''} label={t('district')} error={invalid('district') && t('badDistrict')}>
              <option value="" disabled>
                {tc('choose')}
              </option>
              {Object.entries(DIVISIONS).map(([division, districts]) => (
                <optgroup key={division} label={td(division as keyof typeof DIVISIONS)}>
                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {td(district)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </SelectField>
          )}
          <SuggestField name="courtName" options={suggest.courtName} maxLength={150} defaultValue={value?.courtName ?? ''} label={optional(t('courtName'))} />
        </div>
      </Card>
      <Card title={t('more')}>
        <div className={GRID}>
          <Field name="lawSections" maxLength={300} autoComplete="off" defaultValue={value?.lawSections ?? ''} label={optional(t('lawSections'))} hint={t('lawHint')} />
          <Field name="filedOn" type="date" max={today} defaultValue={value?.filedOn ?? ''} label={optional(t('filedOn'))} error={invalid('filedOn') && t('badPast')} />
          <SelectField name="responsibleId" defaultValue={value?.responsible?.userId ?? ''} label={optional(t('responsible'))}>
            <option value="">{t('nobody')}</option>
            {team.map((member) => (
              <option key={member.userId} value={member.userId}>
                {member.name}
              </option>
            ))}
          </SelectField>
          <div className="sm:col-span-2">
            <TextArea name="note" maxLength={5000} defaultValue={value?.note ?? ''} label={optional(t('note'))} />
          </div>
        </div>
      </Card>
      <Button type="submit" pending={pending} className="sm:justify-self-start">
        {tc('save')}
      </Button>
    </form>
  );
}
