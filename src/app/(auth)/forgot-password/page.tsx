import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { AuthHeading, linkClass } from '@/features/auth/auth-heading';
import { ResetForm } from '@/features/auth/reset-form';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('auth'))('resetTitle') };
}

export default async function ForgotPasswordPage() {
  const t = await getTranslations('auth');
  return (
    <>
      <AuthHeading title={t('resetTitle')}>{t('resetText')}</AuthHeading>
      <ResetForm />
      <p className="mt-4 border-t border-line pt-4">
        <Link href="/login" className={linkClass}>
          {t('backToLogin')}
        </Link>
      </p>
    </>
  );
}
